import React, { useState, useEffect, useRef } from 'react';
import JSZip from 'jszip';
import { Download, RefreshCw, Grid, CheckCircle } from 'lucide-react';
import { DropZone } from '../components/DropZone';
import { ProgressBar } from '../components/ProgressBar';
import { SEO } from '../components/SEO';
import { ToolGuide } from '../components/ToolGuide';
import { DemoPreview } from '../components/DemoPreview';

export const GridSplitter: React.FC = () => {
  const [originalFile, setOriginalFile] = useState<File | null>(null);
  const [originalUrl, setOriginalUrl] = useState<string>('');
  const [gridSize, setGridSize] = useState<number>(3); // 3x3 default
  const [tiles, setTiles] = useState<string[]>([]);
  const [isProcessing, setIsProcessing] = useState<boolean>(false);
  const [zippingProgress, setZippingProgress] = useState<number>(0);
  const [isZipping, setIsZipping] = useState<boolean>(false);

  const handleFilesSelected = (files: File[]) => {
    if (files.length > 0) {
      const file = files[0];
      setOriginalFile(file);
      setOriginalUrl(URL.createObjectURL(file));
    }
  };

  useEffect(() => {
    if (!originalUrl) return;

    const generatePreviewTiles = () => {
      setIsProcessing(true);
      const img = new Image();
      img.src = originalUrl;
      img.onload = () => {
        // Clear previous tiles
        tiles.forEach((t) => URL.revokeObjectURL(t));

        // For Instagram grid splitting, we crop to a center square first, or split full image
        // Center square split is standard for Instagram, since tiles must be square.
        const size = Math.min(img.naturalWidth, img.naturalHeight);
        const startX = (img.naturalWidth - size) / 2;
        const startY = (img.naturalHeight - size) / 2;
        const tileSize = size / gridSize;

        const promises: Promise<string>[] = [];

        for (let row = 0; row < gridSize; row++) {
          for (let col = 0; col < gridSize; col++) {
            const canvas = document.createElement('canvas');
            canvas.width = 300; // Preview size is constant
            canvas.height = 300;
            const ctx = canvas.getContext('2d');

            if (ctx) {
              // Crop from original image center
              ctx.drawImage(
                img,
                startX + col * tileSize,
                startY + row * tileSize,
                tileSize,
                tileSize,
                0,
                0,
                300,
                300
              );

              promises.push(
                new Promise<string>((resolve) => {
                  canvas.toBlob((blob) => {
                    if (blob) {
                      resolve(URL.createObjectURL(blob));
                    } else {
                      resolve('');
                    }
                  }, 'image/jpeg', 0.85);
                })
              );
            }
          }
        }

        Promise.all(promises).then((urls) => {
          const validUrls = urls.filter((url) => url !== '');
          setTiles((prev) => {
            prev.forEach((t) => URL.revokeObjectURL(t));
            return validUrls;
          });
          setIsProcessing(false);
        });
      };
    };

    generatePreviewTiles();
  }, [originalUrl, gridSize]);

  const handleDownloadAll = async () => {
    if (!originalUrl || !originalFile || tiles.length === 0) return;
    setIsZipping(true);
    setZippingProgress(10);

    const img = new Image();
    img.src = originalUrl;
    img.onload = async () => {
      const zip = new JSZip();
      
      const size = Math.min(img.naturalWidth, img.naturalHeight);
      const startX = (img.naturalWidth - size) / 2;
      const startY = (img.naturalHeight - size) / 2;
      const tileSize = size / gridSize;

      const blobPromises: Promise<{ name: string; blob: Blob }>[] = [];

      let count = 0;
      const totalTiles = gridSize * gridSize;

      for (let row = 0; row < gridSize; row++) {
        for (let col = 0; col < gridSize; col++) {
          const canvas = document.createElement('canvas');
          canvas.width = tileSize;
          canvas.height = tileSize;
          const ctx = canvas.getContext('2d');

          if (ctx) {
            ctx.drawImage(
              img,
              startX + col * tileSize,
              startY + row * tileSize,
              tileSize,
              tileSize,
              0,
              0,
              tileSize,
              tileSize
            );

            // Calculate grid number based on Instagram upload order (bottom-right goes first)
            // Or normal grid layout index: row1 (1,2,3), row2 (4,5,6), row3 (7,8,9)
            // Instagram grids are posted from bottom to top, left to right.
            // Let's name them chronologically by tile index.
            const tileIndex = row * gridSize + col + 1;
            
            blobPromises.push(
              new Promise((resolve) => {
                canvas.toBlob((blob) => {
                  count++;
                  setZippingProgress(Math.round(20 + (count / totalTiles) * 50));
                  resolve({
                    name: `grid_tile_${tileIndex}.png`,
                    blob: blob as Blob
                  });
                }, 'image/png');
              })
            );
          }
        }
      }

      const results = await Promise.all(blobPromises);
      results.forEach((item) => {
        zip.file(item.name, item.blob);
      });

      setZippingProgress(80);
      const content = await zip.generateAsync({ type: 'blob' }, (metadata) => {
        setZippingProgress(Math.round(80 + metadata.percent * 0.2));
      });

      const url = URL.createObjectURL(content);
      const lastDot = originalFile.name.lastIndexOf('.');
      const baseName = lastDot > 0 ? originalFile.name.substring(0, lastDot) : originalFile.name;
      const link = document.createElement('a');
      link.href = url;
      link.download = `${baseName}_${gridSize}x${gridSize}_grid.zip`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
      
      setIsZipping(false);
      setZippingProgress(100);
    };
  };

  const handleReset = () => {
    tiles.forEach((t) => URL.revokeObjectURL(t));
    if (originalUrl) URL.revokeObjectURL(originalUrl);
    setOriginalFile(null);
    setOriginalUrl('');
    setTiles([]);
    setGridSize(3);
    setIsZipping(false);
  };

  const tilesRef = useRef<string[]>(tiles);
  const originalUrlRef = useRef<string>(originalUrl);

  useEffect(() => {
    tilesRef.current = tiles;
  }, [tiles]);

  useEffect(() => {
    originalUrlRef.current = originalUrl;
  }, [originalUrl]);

  useEffect(() => {
    return () => {
      tilesRef.current.forEach((t: string) => URL.revokeObjectURL(t));
      if (originalUrlRef.current) URL.revokeObjectURL(originalUrlRef.current);
    };
  }, []);

  const gridSchema = {
    '@context': 'https://schema.org',
    '@type': 'SoftwareApplication',
    'name': 'Instagram Grid Splitter - ImagePlumber',
    'applicationCategory': 'MultimediaApplication',
    'operatingSystem': 'Web Browser',
    'offers': {
      '@type': 'Offer',
      'price': '0',
      'priceCurrency': 'USD'
    },
    'description': 'Split any photo into 3x3, 4x4, or 5x5 grids for Instagram feed posts. Download all tiles as a ZIP file instantly. Works 100% in your browser.',
    'featureList': [
      'Split into 3x3, 4x4, or 5x5 equal grid tiles',
      'Instant client-side ZIP compilation via JSZip',
      'High-resolution source file mapping',
      'No watermark placement on output images'
    ]
  };

  return (
    <div className="w-full">
      <SEO 
        title="Free Instagram Grid Splitter - 9Cut Grid Maker Alternative" 
        description="Split photos into 3x3, 4x4, or 5x5 grid tiles for Instagram feed posts. An offline, free alternative to 9Cut, Grids for Instagram, and paid image splitters." 
        keywords="Instagram grid splitter, split image for Instagram, Instagram grid maker, photo grid splitter, Instagram puzzle feed, grid layout maker, image splitter, Instagram post splitter, 3x3 grid, free Instagram tools, no watermark grid splitter, 9Cut alternative, Grids for Instagram alternative, Preview app alternative, split image offline"
schema={gridSchema}
      />

      <div className="max-w-4xl mx-auto">
        
        {/* Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-sky-50 dark:bg-sky-500/15 border border-sky-200 dark:border-sky-400/30 rounded-full text-xs font-bold text-sky-800 dark:text-sky-300 shadow-2xs mb-3">
            <span className="w-1.5 h-1.5 rounded-full bg-sky-500 animate-pulse" />
            <span>Layout &amp; Formats · 3×3 / 4×4 / 5×5 Slicer</span>
          </div>
          <h1 className="text-3xl md:text-4xl font-extrabold text-slate-950 dark:text-white mt-1 mb-2 tracking-tight">
            Instagram Grid Splitter
          </h1>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 font-medium max-w-xl mx-auto leading-relaxed">
            Crop images into modular square tiles for Instagram profile feeds. Processed locally in high resolution.
          </p>
        </div>

        {!originalFile ? (
          <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-stretch max-w-5xl mx-auto">
            <div className="md:col-span-7 flex">
              <DropZone
                onFilesSelected={handleFilesSelected}
                title="Drop image to split into grid"
                subtitle="JPG, PNG, WebP up to 40MB"
              />
            </div>
            <div className="md:col-span-5 flex">
              <div className="studio-card rounded-2xl p-6 flex flex-col justify-between w-full relative overflow-hidden">
                <div className="absolute top-0 inset-x-0 h-[3px] bg-gradient-to-r from-sky-500 to-cyan-500" />
                <div className="space-y-2.5">
                  <div className="text-[10px] font-extrabold text-sky-800 dark:text-sky-300 bg-sky-50 dark:bg-sky-500/15 border border-sky-200 dark:border-sky-400/30 px-2.5 py-0.5 rounded-md uppercase tracking-wider inline-block">
                    Demo Preview
                  </div>
                  <h2 className="text-base font-extrabold text-slate-950 dark:text-white">How Grid Splitter Works</h2>
                  <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed font-medium">
                    Segment large photos into 3×3, 4×4, or 5×5 Instagram feeds. Preview every tile, then download all lossless slices inside a single ZIP archive.
                  </p>
                </div>
                <DemoPreview toolId="splitter" alt="Grid Splitter Demo" />
              </div>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Left Controls */}
            <div className="lg:col-span-4 flex flex-col gap-6 order-2 lg:order-1">
              <div className="studio-card p-6 rounded-2xl space-y-6">
                <h2 className="font-extrabold text-slate-900 dark:text-white border-b border-slate-200/80 dark:border-slate-800 pb-3 flex items-center gap-2 text-sm">
                  <Grid className="w-4 h-4 text-sky-600 dark:text-sky-400" />
                  Grid Configuration
                </h2>

                {/* Grid Type Select */}
                <div className="space-y-2.5">
                  <label className="text-[11px] font-extrabold text-slate-600 dark:text-slate-400 uppercase tracking-widest block">
                    Grid Layout Size
                  </label>
                  <div className="grid grid-cols-3 gap-2">
                    {[3, 4, 5].map((size) => (
                      <button
                        key={size}
                        type="button"
                        onClick={() => setGridSize(size)}
                        className={`py-2.5 min-h-[44px] px-3 rounded-xl text-xs font-bold border transition-all cursor-pointer active:scale-95 ${
                          gridSize === size
                            ? 'bg-sky-600 border-sky-500 text-white shadow-md shadow-sky-500/20'
                            : 'bg-slate-50 dark:bg-slate-800/80 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-sky-400'
                        }`}
                      >
                        {size} × {size}
                      </button>
                    ))}
                  </div>
                  <span className="text-xs text-slate-500 dark:text-slate-400 mt-1 block font-medium">
                    Splits image into {gridSize * gridSize} square tiles.
                  </span>
                </div>

                {/* Stats / Details */}
                <div className="bg-slate-50 dark:bg-slate-900/80 border border-slate-200/80 dark:border-slate-800 rounded-xl p-4 space-y-2.5">
                  <div className="flex justify-between items-center text-xs font-semibold">
                    <span className="text-slate-500 dark:text-slate-400">Original File:</span>
                    <span className="font-mono text-slate-800 dark:text-slate-100 text-right truncate max-w-[140px]" title={originalFile.name}>
                      {originalFile.name}
                    </span>
                  </div>
                  <div className="flex justify-between items-center text-xs font-semibold">
                    <span className="text-slate-500 dark:text-slate-400">Total Tiles:</span>
                    <span className="font-bold font-mono tabular-nums text-sky-700 dark:text-sky-300">{gridSize * gridSize} Squares</span>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex flex-col gap-2.5 pt-1">
                  <button
                    type="button"
                    onClick={handleDownloadAll}
                    disabled={isProcessing || isZipping}
                    className="w-full min-h-[46px] py-3 bg-gradient-to-r from-sky-600 via-blue-600 to-cyan-600 hover:from-sky-500 hover:to-cyan-500 disabled:opacity-50 text-xs font-bold uppercase tracking-wider text-white rounded-xl shadow-md active:scale-[0.98] transition-all flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <Download className="w-4 h-4" />
                    Download ZIP Package
                  </button>

                  <button
                    type="button"
                    onClick={handleReset}
                    className="w-full min-h-[44px] py-2.5 bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 rounded-xl transition flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <RefreshCw className="w-4 h-4" />
                    Upload Different Image
                  </button>
                </div>
              </div>
            </div>

            {/* Right Preview */}
            <div className="lg:col-span-8 space-y-4 order-1 lg:order-2">
              {isZipping && (
                <div className="studio-card p-6 rounded-2xl">
                  <ProgressBar
                    progress={zippingProgress}
                    label="Generating ZIP Archive"
                    subLabel="Rendering PNG tiles at high resolution..."
                  />
                </div>
              )}

              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 sm:gap-2 studio-card rounded-2xl px-4 py-3">
                <span className="text-xs font-bold text-slate-900 dark:text-white">
                  Cropped Grid Layout Preview
                </span>
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Center-square crop matches feed dimensions
                </span>
              </div>

              {isProcessing ? (
                <div className="w-full h-[400px] border border-slate-200 dark:border-slate-800 rounded-2xl bg-slate-100/60 dark:bg-slate-900/60 flex items-center justify-center">
                  <div className="flex flex-col items-center gap-2.5">
                    <RefreshCw className="w-8 h-8 text-sky-600 dark:text-sky-400 animate-spin" />
                    <span className="text-xs font-bold text-slate-700 dark:text-slate-300">Slicing images...</span>
                  </div>
                </div>
              ) : (
                <div
                  className="w-full max-w-[500px] mx-auto aspect-square border border-slate-200 dark:border-slate-800 rounded-2xl bg-slate-100/70 dark:bg-slate-900/70 p-4 grid gap-1.5"
                  style={{
                    gridTemplateColumns: `repeat(${gridSize}, minmax(0, 1fr))`,
                  }}
                >
                  {tiles.map((tile, i) => (
                    <div
                      key={i}
                      className="aspect-square bg-white dark:bg-slate-800 rounded-lg overflow-hidden border border-slate-200 dark:border-slate-700 hover:border-sky-500 group relative transition-colors shadow-xs"
                    >
                      <img
                        src={tile}
                        alt={`Tile ${i + 1}`}
                        className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-200"
                      />
                      <div className="absolute bottom-1 right-1 bg-slate-950/85 text-[10px] font-mono font-bold px-1.5 py-0.5 rounded text-white">
                        #{i + 1}
                      </div>
                    </div>
                  ))}
                </div>
              )}

              <div className="text-center flex justify-center items-center gap-1.5 text-xs text-slate-600 dark:text-slate-400 font-medium">
                <CheckCircle className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                <span>Preview renders JPG slices. Download package yields lossless high-res PNG tiles.</span>
              </div>
            </div>
          </div>
        )}

        <ToolGuide
          toolName="Instagram Grid Splitter"
          introText="Slice your images into perfect square tiles to create visual grids and puzzle feeds on Instagram. Instantly download the cropped slices packed in a ZIP folder."
          competitorComparison={{
            alternatives: ['9Cut', 'Grids for Instagram', 'Preview App Grid Maker'],
            benefit: 'Most grid splitter apps force ads, require account registrations, or place ugly watermarks on your slices unless you pay. ImagePlumber splits your photos locally in high resolution, completely free, offline, and with absolutely no watermarks.'
          }}
          steps={[
            {
              title: 'Upload Photo',
              description: 'Select your photo (PNG, JPEG, WebP) by dropping it onto the card upload canvas.'
            },
            {
              title: 'Select Grid Config',
              description: 'Choose your preferred layout grid: 3x3 (9 tiles), 4x4 (16 tiles), or 5x5 (25 tiles) layout structures.'
            },
            {
              title: 'Download ZIP',
              description: 'Review the visual tile grid cuts, then click "Download All Tiles (ZIP)" to instantly package and save the cropped images.'
            }
          ]}
          features={[
            'Generate 3x3, 4x4, or 5x5 grids suitable for Instagram carousel puzzle feeds.',
            'Compiles output tiles on-the-fly into a clean ZIP folder via client-side JSZip script.',
            'Preserves full original photo resolution without forced downscaling or compression.',
            'Dotted alignment guidelines overlay for an intuitive visual check before slicing.',
            'Operates completely on-device for total privacy and zero server loading.'
          ]}
          faq={[
            {
              q: 'What image formats can I upload?',
              a: 'You can upload JPEG, PNG, or WebP. The output tiles will be formatted as clean, web-optimized PNG files for maximum fidelity.'
            },
            {
              q: 'Are my images watermarked?',
              a: 'No. We do not insert any branding, logo, or watermark on your images. The output is 100% clean.'
            },
            {
              q: 'Does this run on mobile browsers?',
              a: 'Yes, it is fully optimized for mobile devices so you can split photos and upload directly from your phone.'
            }
          ]}
        />

      </div>
    </div>
  );
};
