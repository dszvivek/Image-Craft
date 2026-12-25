import React, { useState, useRef, useEffect } from 'react';
import { Download, RefreshCw, Lock, Unlock, Key, Copy, Check, AlertCircle } from 'lucide-react';
import { DropZone } from '../components/DropZone';
import { SEO } from '../components/SEO';
import { ToolGuide } from '../components/ToolGuide';
import { DemoPreview } from '../components/DemoPreview';
import { stripFileExtension } from '../utils/canvasExport';

const MAGIC_HEADER = [0x53, 0x54, 0x45, 0x47]; // "STEG"

interface ImageSteganographyProps {
  initialMode?: 'encode' | 'decode';
  pageTitle?: string;
  pageSubtitle?: string;
}

export const ImageSteganography: React.FC<ImageSteganographyProps> = ({
  initialMode = 'encode',
  pageTitle,
  pageSubtitle,
}) => {
  const [activeTab, setActiveTab] = useState<'encode' | 'decode'>(initialMode);

  // Encode State
  const [encodeFile, setEncodeFile] = useState<File | null>(null);
  const [encodeImageUrl, setEncodeImageUrl] = useState<string>('');
  const [encodeImageSize, setEncodeImageSize] = useState<{ width: number; height: number }>({ width: 0, height: 0 });
  const [opaquePixelCount, setOpaquePixelCount] = useState<number>(0);
  const [secretMessage, setSecretMessage] = useState<string>('');
  const [encodePassword, setEncodePassword] = useState<string>('');
  const [encodedResultUrl, setEncodedResultUrl] = useState<string>('');
  const [encodeError, setEncodeError] = useState<string | null>(null);
  const [isEncoding, setIsEncoding] = useState<boolean>(false);

  // Decode State
  const [decodeFile, setDecodeFile] = useState<File | null>(null);
  const [decodeImageUrl, setDecodeImageUrl] = useState<string>('');
  const [decodePassword, setDecodePassword] = useState<string>('');
  const [extractedMessage, setExtractedMessage] = useState<string | null>(null);
  const [decodeError, setDecodeError] = useState<string | null>(null);
  const [isDecoding, setIsDecoding] = useState<boolean>(false);
  const [isCopied, setIsCopied] = useState<boolean>(false);

  const encodeImageUrlRef = useRef<string>('');
  const encodedResultUrlRef = useRef<string>('');
  const decodeImageUrlRef = useRef<string>('');

  useEffect(() => {
    encodeImageUrlRef.current = encodeImageUrl;
  }, [encodeImageUrl]);

  useEffect(() => {
    encodedResultUrlRef.current = encodedResultUrl;
  }, [encodedResultUrl]);

  useEffect(() => {
    decodeImageUrlRef.current = decodeImageUrl;
  }, [decodeImageUrl]);

  useEffect(() => {
    return () => {
      if (encodeImageUrlRef.current) URL.revokeObjectURL(encodeImageUrlRef.current);
      if (encodedResultUrlRef.current) URL.revokeObjectURL(encodedResultUrlRef.current);
      if (decodeImageUrlRef.current) URL.revokeObjectURL(decodeImageUrlRef.current);
    };
  }, []);

  // Calculate max capacity in UTF-8 bytes using fully opaque pixels
  const maxCapacityBytes = Math.max(0, Math.floor((opaquePixelCount * 3 - 64) / 8));
  const secretByteLength = new TextEncoder().encode(secretMessage).length;

  const handleEncodeFiles = (files: File[]) => {
    if (files.length > 0) {
      if (encodeImageUrl) URL.revokeObjectURL(encodeImageUrl);
      if (encodedResultUrl) URL.revokeObjectURL(encodedResultUrl);
      const f = files[0];
      setEncodeFile(f);
      const url = URL.createObjectURL(f);
      setEncodeImageUrl(url);
      setEncodedResultUrl('');
      setEncodeError(null);

      const img = new Image();
      img.onload = () => {
        setEncodeImageSize({ width: img.naturalWidth, height: img.naturalHeight });
        // Count fully opaque pixels (alpha === 255) so transparent PNGs never lose RGB LSBs
        const c = document.createElement('canvas');
        c.width = img.naturalWidth;
        c.height = img.naturalHeight;
        const cctx = c.getContext('2d');
        if (cctx) {
          cctx.drawImage(img, 0, 0);
          const d = cctx.getImageData(0, 0, c.width, c.height).data;
          let count = 0;
          for (let p = 3; p < d.length; p += 4) {
            if (d[p] === 255) count++;
          }
          setOpaquePixelCount(count);
        } else {
          setOpaquePixelCount(img.naturalWidth * img.naturalHeight);
        }
      };
      img.onerror = () => {
        setEncodeError('Failed to decode the selected image.');
      };
      img.src = url;
    }
  };

  const handleDecodeFiles = (files: File[]) => {
    if (files.length > 0) {
      if (decodeImageUrl) URL.revokeObjectURL(decodeImageUrl);
      const f = files[0];
      setDecodeFile(f);
      const url = URL.createObjectURL(f);
      setDecodeImageUrl(url);
      setExtractedMessage(null);
      setDecodeError(null);
    }
  };

  // Helper for XOR key encryption
  const xorEncrypt = (bytes: Uint8Array, key: string): Uint8Array => {
    if (!key) return bytes;
    const keyBytes = new TextEncoder().encode(key);
    const result = new Uint8Array(bytes.length);
    for (let i = 0; i < bytes.length; i++) {
      result[i] = bytes[i] ^ keyBytes[i % keyBytes.length];
    }
    return result;
  };

  // Encode Secret Message into LSB
  const handleEncode = () => {
    if (!encodeImageUrl || !secretMessage.trim()) return;
    setIsEncoding(true);
    setEncodeError(null);

    const img = new Image();
    img.onerror = () => {
      setEncodeError('Could not load carrier image for encoding.');
      setIsEncoding(false);
    };
    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = img.naturalWidth;
      canvas.height = img.naturalHeight;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        setEncodeError('Canvas context unavailable.');
        setIsEncoding(false);
        return;
      }

      ctx.drawImage(img, 0, 0);
      const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
      const data = imgData.data;

      // 1. Prepare raw payload bytes: MAGIC_HEADER (4 bytes) + Length (4 bytes) + Encrypted Text (N bytes)
      const rawTextBytes = new TextEncoder().encode(secretMessage);
      const encryptedBytes = xorEncrypt(rawTextBytes, encodePassword);
      const payloadLength = encryptedBytes.length;

      const totalHeaderSize = 4 + 4; // 8 bytes = 64 bits
      const totalBitsNeeded = (totalHeaderSize + payloadLength) * 8;

      let usableOpaquePixels = 0;
      for (let p = 3; p < data.length; p += 4) {
        if (data[p] === 255) usableOpaquePixels++;
      }
      const totalBitsAvailable = usableOpaquePixels * 3; // 3 bits per fully opaque pixel (R, G, B)

      if (totalBitsNeeded > totalBitsAvailable) {
        setEncodeError('Message is too long for the opaque pixel capacity of this image. Choose a larger image or shorten the message.');
        setIsEncoding(false);
        return;
      }

      const payload = new Uint8Array(totalHeaderSize + payloadLength);
      // Magic Header
      payload.set(MAGIC_HEADER, 0);
      // Length (unsigned 32-bit integer, Big Endian)
      payload[4] = (payloadLength >>> 24) & 0xff;
      payload[5] = (payloadLength >>> 16) & 0xff;
      payload[6] = (payloadLength >>> 8) & 0xff;
      payload[7] = payloadLength & 0xff;
      // Encrypted Text
      payload.set(encryptedBytes, 8);

      // 2. Embed payload into LSB of RGB channels on fully opaque pixels
      let bitIndex = 0;
      const totalBits = payload.length * 8;

      for (let p = 0; p < data.length && bitIndex < totalBits; p += 4) {
        // Skip transparent/semi-transparent pixels so PNG alpha premultiplication never corrupts LSBs
        if (data[p + 3] !== 255) continue;

        for (let c = 0; c < 3 && bitIndex < totalBits; c++) {
          const byteIdx = Math.floor(bitIndex / 8);
          const bitOffset = 7 - (bitIndex % 8);
          const bitValue = (payload[byteIdx] >> bitOffset) & 1;

          data[p + c] = (data[p + c] & 0xfe) | bitValue;
          bitIndex++;
        }
      }

      ctx.putImageData(imgData, 0, 0);

      // Lossless PNG export
      canvas.toBlob((blob) => {
        if (!blob) {
          setEncodeError('Failed to export encoded PNG.');
          setIsEncoding(false);
          return;
        }
        if (encodedResultUrl) URL.revokeObjectURL(encodedResultUrl);
        const resUrl = URL.createObjectURL(blob);
        setEncodedResultUrl(resUrl);
        setIsEncoding(false);
      }, 'image/png');
    };
    img.src = encodeImageUrl;
  };

  // Decode Secret Message from LSB
  const handleDecode = () => {
    if (!decodeImageUrl) return;
    setIsDecoding(true);
    setExtractedMessage(null);
    setDecodeError(null);

    const img = new Image();
    img.onerror = () => {
      setDecodeError('Could not load image for decoding.');
      setIsDecoding(false);
    };
    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = img.naturalWidth;
      canvas.height = img.naturalHeight;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        setDecodeError('Canvas context unavailable.');
        setIsDecoding(false);
        return;
      }

      ctx.drawImage(img, 0, 0);
      const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
      const data = imgData.data;

      // Helper to read bits sequentially from opaque RGB channels
      const extractBits = (startBit: number, bitCount: number): Uint8Array | null => {
        const byteLen = Math.ceil(bitCount / 8);
        const out = new Uint8Array(byteLen);
        let seenBits = 0;
        let writtenBits = 0;

        for (let p = 0; p < data.length && writtenBits < bitCount; p += 4) {
          if (data[p + 3] !== 255) continue;

          for (let c = 0; c < 3 && writtenBits < bitCount; c++) {
            if (seenBits >= startBit) {
              const bitValue = data[p + c] & 1;
              const byteIdx = Math.floor(writtenBits / 8);
              out[byteIdx] = (out[byteIdx] << 1) | bitValue;
              writtenBits++;
            }
            seenBits++;
          }
        }

        return writtenBits === bitCount ? out : null;
      };

      // 1. Read first 64 bits (Magic Header + 32-bit Payload Length)
      const headerBytes = extractBits(0, 64);
      if (!headerBytes) {
        setDecodeError('Image is too small to contain a steganographic payload.');
        setIsDecoding(false);
        return;
      }

      const isMagicValid =
        headerBytes[0] === MAGIC_HEADER[0] &&
        headerBytes[1] === MAGIC_HEADER[1] &&
        headerBytes[2] === MAGIC_HEADER[2] &&
        headerBytes[3] === MAGIC_HEADER[3];

      if (!isMagicValid) {
        setDecodeError('No hidden steganographic message detected in this image.');
        setIsDecoding(false);
        return;
      }

      const payloadLength =
        ((headerBytes[4] << 24) |
          (headerBytes[5] << 16) |
          (headerBytes[6] << 8) |
          headerBytes[7]) >>> 0;

      let usableOpaquePixels = 0;
      for (let p = 3; p < data.length; p += 4) {
        if (data[p] === 255) usableOpaquePixels++;
      }
      const maxPossiblePayloadBytes = Math.max(0, Math.floor((usableOpaquePixels * 3 - 64) / 8));

      if (payloadLength <= 0 || payloadLength > maxPossiblePayloadBytes) {
        setDecodeError('Corrupted or invalid hidden data structure.');
        setIsDecoding(false);
        return;
      }

      // 2. Read Encrypted Text Payload Bits starting strictly at bit offset 64
      const payloadBytes = extractBits(64, payloadLength * 8);
      if (!payloadBytes) {
        setDecodeError('Truncated steganographic payload.');
        setIsDecoding(false);
        return;
      }

      // 3. Decrypt and Decode UTF-8
      try {
        const decryptedBytes = xorEncrypt(payloadBytes, decodePassword);
        const decodedText = new TextDecoder('utf-8', { fatal: true }).decode(decryptedBytes);
        setExtractedMessage(decodedText);
      } catch {
        setDecodeError('Incorrect password or corrupted ciphertext payload.');
      }

      setIsDecoding(false);
    };
    img.src = decodeImageUrl;
  };

  const handleCopyText = () => {
    if (!extractedMessage || !navigator.clipboard) return;
    navigator.clipboard
      .writeText(extractedMessage)
      .then(() => {
        setIsCopied(true);
        setTimeout(() => setIsCopied(false), 2000);
      })
      .catch(() => {
        // Clipboard permission denied
      });
  };

  const handleDownloadStego = () => {
    if (!encodedResultUrl) return;
    const a = document.createElement('a');
    a.href = encodedResultUrl;
    const baseName = encodeFile ? stripFileExtension(encodeFile.name) : 'image';
    a.download = `${baseName}-stego.png`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  const handleResetEncode = () => {
    if (encodeImageUrl) URL.revokeObjectURL(encodeImageUrl);
    if (encodedResultUrl) URL.revokeObjectURL(encodedResultUrl);
    setEncodeFile(null);
    setEncodeImageUrl('');
    setEncodeImageSize({ width: 0, height: 0 });
    setOpaquePixelCount(0);
    setSecretMessage('');
    setEncodePassword('');
    setEncodedResultUrl('');
    setEncodeError(null);
  };

  const handleResetDecode = () => {
    if (decodeImageUrl) URL.revokeObjectURL(decodeImageUrl);
    setDecodeFile(null);
    setDecodeImageUrl('');
    setDecodePassword('');
    setExtractedMessage(null);
    setDecodeError(null);
  };

  const stegoSchema = {
    '@context': 'https://schema.org',
    '@type': 'SoftwareApplication',
    'name': 'Image Steganography Hidden Message Encoder & Decoder - ImagePlumber',
    'applicationCategory': 'SecurityApplication',
    'operatingSystem': 'Web Browser',
    'offers': {
      '@type': 'Offer',
      'price': '0',
      'priceCurrency': 'USD',
    },
    'description': 'Hide secret text messages inside images using Least Significant Bit (LSB) steganography and password encryption. 100% private in-browser tool.',
    'featureList': [
      'Least Significant Bit (LSB) invisible text embedding',
      'Optional password encryption and scramble key',
      'Instant hidden text extraction and decoder',
      'Lossless PNG export with zero image distortion'
    ]
  };

  return (
    <div className="py-8 md:py-12 max-w-7xl mx-auto px-4 sm:px-6">
      <SEO
        title={pageTitle || "Image Steganography - Hide Text in Image Online Free | ImagePlumber"}
        description={pageSubtitle || "Hide secret text messages inside images using LSB steganography with optional password encryption. 100% private in-browser encoder and decoder."}
schema={stegoSchema}
      />

      {/* Header */}
      <div className="text-center max-w-3xl mx-auto mb-8">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-50 dark:bg-emerald-500/15 border border-emerald-200 dark:border-emerald-400/30 text-emerald-800 dark:text-emerald-300 text-xs font-bold tracking-wide mb-3">
          <Lock className="w-3.5 h-3.5 shrink-0" />
          <span>Privacy &amp; Docs · LSB Steganography</span>
        </div>
        <h1 className="text-3xl md:text-4xl font-extrabold text-slate-950 dark:text-white tracking-tight leading-tight mb-2.5">
          {pageTitle || 'Image Steganography Studio'}
        </h1>
        <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 max-w-2xl mx-auto font-medium leading-relaxed">
          {pageSubtitle || 'Embed secret text messages inside the Least Significant Bits (LSB) of photos with 0% visible change, or extract hidden messages with a passcode.'}
        </p>

        {/* Responsive Tab Switcher (Stack cleanly on narrow mobile, never squish icons!) */}
        <div className="w-full sm:w-auto inline-flex flex-col sm:flex-row items-stretch sm:items-center gap-1.5 p-1.5 bg-white dark:bg-slate-900 rounded-2xl mt-5 border border-slate-200 dark:border-slate-800 shadow-xs max-w-md sm:max-w-none mx-auto">
          <button
            type="button"
            onClick={() => setActiveTab('encode')}
            className={`py-2.5 px-5 min-h-[44px] rounded-xl text-xs font-extrabold transition-all cursor-pointer flex items-center justify-center gap-2 ${
              activeTab === 'encode'
                ? 'bg-emerald-700 text-white shadow-sm'
                : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            <Lock className="w-4 h-4 shrink-0" />
            <span>Encode · Hide Secret Message</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('decode')}
            className={`py-2.5 px-5 min-h-[44px] rounded-xl text-xs font-extrabold transition-all cursor-pointer flex items-center justify-center gap-2 ${
              activeTab === 'decode'
                ? 'bg-emerald-700 text-white shadow-sm'
                : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            <Unlock className="w-4 h-4 shrink-0" />
            <span>Decode · Reveal Message</span>
          </button>
        </div>
      </div>

      <div className="max-w-5xl mx-auto">
        {/* ENCODE MODE */}
        {activeTab === 'encode' && (
          <div>
            {!encodeImageUrl ? (
              <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-stretch max-w-5xl mx-auto">
                <div className="md:col-span-7 flex">
                  <DropZone
                    onFilesSelected={handleEncodeFiles}
                    title="Drop photo to hide message inside"
                    subtitle="PNG, JPG, WebP supported · Exports lossless PNG"
                  />
                </div>
                <div className="md:col-span-5 flex">
                  <div className="studio-card rounded-2xl p-6 flex flex-col justify-between w-full relative overflow-hidden">
                    <div className="absolute top-0 inset-x-0 h-[3px] bg-gradient-to-r from-emerald-500 to-teal-500" />
                    <div className="space-y-2.5">
                      <div className="text-[10px] font-extrabold text-emerald-800 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-500/15 border border-emerald-200 dark:border-emerald-400/30 px-2.5 py-0.5 rounded-md uppercase tracking-wider inline-block">
                        Invisible Bit Storage
                      </div>
                      <h2 className="text-base font-extrabold text-slate-950 dark:text-white">Zero Visual Distortion</h2>
                      <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed font-medium">
                        LSB Steganography modifies only the lowest binary bit of RGB color values, making the embedded data completely invisible to the human eye.
                      </p>
                    </div>
                    <DemoPreview toolId="stego" alt="Steganography Preview" />
                  </div>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                {/* Form Controls (6 cols) */}
                <div className="lg:col-span-6 space-y-6">
                  <div className="premium-bento p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 space-y-5 shadow-xl shadow-slate-200/20 dark:shadow-none">
                    
                    {/* Secret Message Input */}
                    <div className="space-y-2">
                      <div className="flex justify-between text-xs font-bold text-slate-700 dark:text-slate-300">
                        <span>Secret Text Message</span>
                        <span className={`font-mono text-[11px] ${secretByteLength > maxCapacityBytes ? 'text-rose-600' : 'text-emerald-600'}`}>
                          {secretByteLength.toLocaleString()} / {maxCapacityBytes.toLocaleString()} bytes
                        </span>
                      </div>
                      {encodeError && (
                        <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 flex items-start gap-2 text-rose-600 dark:text-rose-300 text-xs">
                          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                          <span>{encodeError}</span>
                        </div>
                      )}
                      <textarea
                        rows={5}
                        value={secretMessage}
                        onChange={(e) => setSecretMessage(e.target.value)}
                        placeholder="Type your secret message, recovery seed phrase, or private note here..."
                        className="w-full p-3 rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-mono leading-relaxed resize-none"
                      />
                    </div>

                    {/* Optional Passcode */}
                    <div className="space-y-2 pt-1 border-t border-slate-100 dark:border-slate-800">
                      <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block flex items-center gap-1.5">
                        <Key className="w-3.5 h-3.5 text-emerald-500" />
                        <span>Optional Encryption Password</span>
                      </label>
                      <input
                        type="password"
                        value={encodePassword}
                        onChange={(e) => setEncodePassword(e.target.value)}
                        placeholder="Leave blank for unencrypted LSB"
                        className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-bold"
                      />
                      <p className="text-[10px] text-slate-400 leading-normal">
                        If password is set, the recipient must provide the exact same password to decode the hidden text.
                      </p>
                    </div>

                    {/* Actions */}
                    <div className="flex gap-3 pt-2">
                      <button
                        onClick={handleResetEncode}
                        className="flex-1 py-3 px-4 rounded-2xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-slate-700 dark:text-slate-300 font-bold text-sm transition-all cursor-pointer flex items-center justify-center gap-2"
                      >
                        <RefreshCw className="w-4 h-4" />
                        <span>Reset</span>
                      </button>
                      <button
                        onClick={handleEncode}
                        disabled={isEncoding || !secretMessage.trim()}
                        className="flex-2 py-3 px-4 rounded-2xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white font-bold text-sm shadow-lg shadow-emerald-500/20 transition-all cursor-pointer flex items-center justify-center gap-2 disabled:opacity-50"
                      >
                        <Lock className="w-4 h-4" />
                        <span>{isEncoding ? 'Embedding Bits...' : 'Hide Message in Photo'}</span>
                      </button>
                    </div>

                  </div>
                </div>

                {/* Stage Preview (6 cols) */}
                <div className="lg:col-span-6 space-y-6">
                  <div className="relative rounded-3xl bg-slate-950/5 dark:bg-slate-950/50 border border-slate-200/80 dark:border-slate-800 p-4 min-h-[320px] flex flex-col items-center justify-center overflow-hidden">
                    <img
                      src={encodedResultUrl || encodeImageUrl}
                      alt="Steganography Carrier"
                      className="max-w-full max-h-[380px] object-contain rounded-2xl shadow-xl select-none"
                    />

                    {encodedResultUrl && (
                      <div className="absolute top-4 right-4 bg-emerald-500 text-white text-xs font-bold px-3 py-1 rounded-full shadow-lg flex items-center gap-1.5">
                        <Check className="w-3.5 h-3.5" />
                        <span>Message Encoded!</span>
                      </div>
                    )}
                  </div>

                  {encodedResultUrl ? (
                    <button
                      onClick={handleDownloadStego}
                      className="w-full py-3.5 px-4 rounded-2xl bg-gradient-to-r from-emerald-600 via-teal-600 to-emerald-700 text-white font-bold text-sm shadow-xl shadow-emerald-500/25 transition-all cursor-pointer flex items-center justify-center gap-2"
                    >
                      <Download className="w-4 h-4" />
                      <span>Download Steganographic PNG</span>
                    </button>
                  ) : (
                    <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 px-2 font-medium">
                      <span>Dimensions: {encodeImageSize.width} × {encodeImageSize.height} px</span>
                      <span>Lossless PNG Output</span>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        )}

        {/* DECODE MODE */}
        {activeTab === 'decode' && (
          <div>
            {!decodeImageUrl ? (
              <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-stretch max-w-5xl mx-auto">
                <div className="md:col-span-7 flex flex-col justify-center">
                  <DropZone
                    onFilesSelected={handleDecodeFiles}
                    title="Drop steganographic image to decode"
                    subtitle="PNG image with hidden LSB payload"
                  />
                </div>
                <div className="md:col-span-5 flex">
                  <div className="premium-bento rounded-3xl p-6 bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800 flex flex-col justify-between w-full shadow-sm">
                    <div className="space-y-4">
                      <div className="text-[10px] font-bold text-teal-600 dark:text-teal-400 bg-teal-50 dark:bg-teal-950/50 border border-teal-100 dark:border-teal-900 px-2 py-0.5 rounded uppercase tracking-wider inline-block">
                        Payload Extraction
                      </div>
                      <h2 className="text-base font-extrabold text-slate-900 dark:text-slate-100">Extract Secret Payloads</h2>
                      <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed font-medium">
                        Upload any image created with our encoder, supply the optional passcode, and read the secret text.
                      </p>
                    </div>
                    <DemoPreview toolId="stego-decode" alt="Steganography Decode Preview" />
                  </div>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                {/* Decode Controls (6 cols) */}
                <div className="lg:col-span-6 space-y-6">
                  <div className="premium-bento p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 space-y-5 shadow-xl shadow-slate-200/20 dark:shadow-none">
                    
                    <div className="space-y-2">
                      <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block flex items-center gap-1.5">
                        <Key className="w-3.5 h-3.5 text-teal-500" />
                        <span>Decryption Password (If applicable)</span>
                      </label>
                      <input
                        type="password"
                        value={decodePassword}
                        onChange={(e) => setDecodePassword(e.target.value)}
                        placeholder="Enter password if one was set"
                        className="w-full px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-bold"
                      />
                    </div>

                    {decodeError && (
                      <div className="p-3.5 rounded-2xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800 flex items-start gap-2.5 text-red-600 dark:text-red-300 text-xs leading-relaxed">
                        <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                        <span>{decodeError}</span>
                      </div>
                    )}

                    {extractedMessage && (
                      <div className="space-y-2 pt-1 border-t border-slate-100 dark:border-slate-800">
                        <div className="flex justify-between items-center text-xs font-bold text-emerald-600">
                          <span className="flex items-center gap-1">
                            <Check className="w-3.5 h-3.5" />
                            <span>Hidden Message Revealed</span>
                          </span>
                          <span className="font-mono text-[10px] text-slate-400">
                            {extractedMessage.length} characters
                          </span>
                        </div>
                        <div className="p-3.5 rounded-2xl bg-slate-900 text-emerald-400 font-mono text-xs leading-relaxed break-all max-h-48 overflow-y-auto border border-slate-800">
                          {extractedMessage}
                        </div>
                        <button
                          onClick={handleCopyText}
                          className="w-full py-2.5 px-3 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-slate-700 dark:text-slate-300 font-bold text-xs transition-all cursor-pointer flex items-center justify-center gap-1.5"
                        >
                          {isCopied ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
                          <span>{isCopied ? 'Copied to Clipboard!' : 'Copy Secret Message'}</span>
                        </button>
                      </div>
                    )}

                    {/* Actions */}
                    <div className="flex gap-3 pt-2">
                      <button
                        onClick={handleResetDecode}
                        className="flex-1 py-3 px-4 rounded-2xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-slate-700 dark:text-slate-300 font-bold text-sm transition-all cursor-pointer flex items-center justify-center gap-2"
                      >
                        <RefreshCw className="w-4 h-4" />
                        <span>Reset</span>
                      </button>
                      <button
                        onClick={handleDecode}
                        disabled={isDecoding}
                        className="flex-2 py-3 px-4 rounded-2xl bg-gradient-to-r from-teal-600 to-emerald-600 hover:from-teal-700 hover:to-emerald-700 text-white font-bold text-sm shadow-lg shadow-teal-500/20 transition-all cursor-pointer flex items-center justify-center gap-2 disabled:opacity-50"
                      >
                        <Unlock className="w-4 h-4" />
                        <span>{isDecoding ? 'Extracting...' : 'Extract Hidden Message'}</span>
                      </button>
                    </div>

                  </div>
                </div>

                {/* Preview Image (6 cols) */}
                <div className="lg:col-span-6 space-y-4">
                  <div className="relative rounded-3xl bg-slate-950/5 dark:bg-slate-950/50 border border-slate-200/80 dark:border-slate-800 p-4 min-h-[320px] flex items-center justify-center overflow-hidden">
                    <img
                      src={decodeImageUrl}
                      alt="Steganography Image"
                      className="max-w-full max-h-[380px] object-contain rounded-2xl shadow-xl select-none"
                    />
                  </div>
                  <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 px-2 font-medium">
                    <span>{decodeFile?.name || 'Stego Image'}</span>
                    <span>Decoded in Local RAM</span>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* SEO Guide Section */}
        <div className="mt-16 border-t border-slate-200/60 dark:border-slate-800 pt-12">
          <ToolGuide
            toolName="Image Steganography & Secret Text Encoder/Decoder"
            introText="Invisibly embed secret text, passwords, and private recovery phrases inside images using Least Significant Bit (LSB) steganography."
            competitorComparison={{
              alternatives: ['Steganography Online', 'Mobile Stego Apps', 'QuickStego'],
              benefit: 'Our steganography tool processes encryption and pixel bit embedding 100% client-side in your browser memory without uploading sensitive files or passcodes to external servers.',
            }}
            steps={[
              { title: 'Upload Carrier Image', description: 'Choose any clear photo or graphic.' },
              { title: 'Type Secret Message', description: 'Enter the text you wish to hide and set an optional password.' },
              { title: 'Download Stego PNG', description: 'Save the image as a lossless PNG (lossless format is required to preserve individual bit states).' },
              { title: 'Decode Anytime', description: 'Switch to the Decode tab, upload the PNG, enter your password, and read the extracted text.' },
            ]}
            features={[
              'Least Significant Bit (LSB) invisible text embedding',
              'Optional XOR key password encryption',
              'Instant hidden text extraction and decoder',
              'Lossless PNG export with zero image distortion'
            ]}
            faq={[
              { q: 'Will the image look different after hiding text in it?', a: 'No. LSB steganography only changes the lowest binary bit in color channels, resulting in color variations of at most 1/255th of a value, which is undetectable by the human eye.' },
              { q: 'Why is PNG format required for steganography?', a: 'JPEG uses lossy compression that alters pixel values and destroys the embedded bits. Lossless PNG preserves every pixel bit exactly.' }
            ]}
          />
        </div>

      </div>
    </div>
  );
};
