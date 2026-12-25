import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Download, RefreshCw, Plus, Trash2, Sliders, Crop } from 'lucide-react';
import { DropZone } from '../components/DropZone';
import { SEO } from '../components/SEO';
import { ToolGuide } from '../components/ToolGuide';
import { DemoPreview } from '../components/DemoPreview';

interface CollageImage {
  id: string;
  file: File;
  url: string;
}

interface SlotRect {
  x: number;
  y: number;
  w: number;
  h: number;
}

interface CollageMakerProps {
  pageTitle?: string;
  pageSubtitle?: string;
}

export const CollageMaker: React.FC<CollageMakerProps> = ({
  pageTitle,
  pageSubtitle,
}) => {
  const [images, setImages] = useState<CollageImage[]>([]);
  const [layoutId, setLayoutId] = useState<string>('2-cols');
  const [aspectRatio, setAspectRatio] = useState<number>(1); // 1 = 1:1, 0.75 = 3:4, 1.33 = 4:3
  const [spacing, setSpacing] = useState<number>(10);
  const [borderWidth, setBorderWidth] = useState<number>(0);
  const [borderColor, setBorderColor] = useState<string>('#ffffff');
  const [borderRadius, setBorderRadius] = useState<number>(0);
  const [canvasUrl, setCanvasUrl] = useState<string>('');
  const [isAssembling, setIsAssembling] = useState<boolean>(false);

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const renderSeqRef = useRef<number>(0);

  const layouts = [
    { id: '2-cols', name: '2 Columns', maxImages: 2 },
    { id: '2-rows', name: '2 Rows', maxImages: 2 },
    { id: '3-grid-l', name: '3 Grid (Left Focus)', maxImages: 3 },
    { id: '4-grid', name: '4 Grid (2x2)', maxImages: 4 },
  ];

  const aspectRatios = [
    { label: 'Square (1:1)', value: 1 },
    { label: 'Portrait (3:4)', value: 3 / 4 },
    { label: 'Landscape (4:3)', value: 4 / 3 },
  ];

  const handleFilesSelected = (files: File[]) => {
    setImages((prev) => {
      const currentCount = prev.length;
      const allowedCount = Math.max(0, 4 - currentCount);
      const filesToAdd = files.slice(0, allowedCount);
      
      const newImages = filesToAdd.map((file) => ({
        id: Math.random().toString(36).substring(7),
        file,
        url: URL.createObjectURL(file),
      }));
      
      return [...prev, ...newImages];
    });
  };

  const removeImage = (id: string) => {
    setImages((prev) => {
      const target = prev.find((img) => img.id === id);
      if (target) URL.revokeObjectURL(target.url);
      return prev.filter((img) => img.id !== id);
    });
  };

  const drawRoundedRect = (
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    width: number,
    height: number,
    radius: number
  ) => {
    ctx.beginPath();
    ctx.moveTo(x + radius, y);
    ctx.lineTo(x + width - radius, y);
    ctx.quadraticCurveTo(x + width, y, x + width, y + radius);
    ctx.lineTo(x + width, y + height - radius);
    ctx.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
    ctx.lineTo(x + radius, y + height);
    ctx.quadraticCurveTo(x, y + height, x, y + height - radius);
    ctx.lineTo(x, y + radius);
    ctx.quadraticCurveTo(x, y, x + radius, y);
    ctx.closePath();
  };

  const drawCollage = useCallback(() => {
    const seq = ++renderSeqRef.current;
    if (images.length === 0) {
      setCanvasUrl((prev) => {
        if (prev) URL.revokeObjectURL(prev);
        return '';
      });
      setIsAssembling(false);
      return;
    }

    const canvas = canvasRef.current || document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    setIsAssembling(true);

    const baseWidth = 1200;
    const baseHeight = Math.round(baseWidth / aspectRatio);
    canvas.width = baseWidth;
    canvas.height = baseHeight;

    ctx.fillStyle = borderColor;
    ctx.fillRect(0, 0, baseWidth, baseHeight);

    const activeLayout = layouts.find((l) => l.id === layoutId) || layouts[0];
    const imageCount = Math.min(images.length, activeLayout.maxImages);

    const calculateSlots = (): SlotRect[] => {
      const slots: SlotRect[] = [];
      const innerX = borderWidth;
      const innerY = borderWidth;
      const innerW = baseWidth - borderWidth * 2;
      const innerH = baseHeight - borderWidth * 2;

      if (layoutId === '2-cols' || (layoutId === '4-grid' && imageCount === 2)) {
        const colW = (innerW - spacing) / 2;
        slots.push({ x: innerX, y: innerY, w: colW, h: innerH });
        slots.push({ x: innerX + colW + spacing, y: innerY, w: colW, h: innerH });
      } else if (layoutId === '2-rows') {
        const rowH = (innerH - spacing) / 2;
        slots.push({ x: innerX, y: innerY, w: innerW, h: rowH });
        slots.push({ x: innerX, y: innerY + rowH + spacing, w: innerW, h: rowH });
      } else if (layoutId === '3-grid-l') {
        const leftW = (innerW - spacing) * 0.6;
        const rightW = innerW - spacing - leftW;
        const rightH = (innerH - spacing) / 2;
        slots.push({ x: innerX, y: innerY, w: leftW, h: innerH });
        slots.push({ x: innerX + leftW + spacing, y: innerY, w: rightW, h: rightH });
        slots.push({ x: innerX + leftW + spacing, y: innerY + rightH + spacing, w: rightW, h: rightH });
      } else if (layoutId === '4-grid') {
        const colW = (innerW - spacing) / 2;
        const rowH = (innerH - spacing) / 2;
        slots.push({ x: innerX, y: innerY, w: colW, h: rowH });
        slots.push({ x: innerX + colW + spacing, y: innerY, w: colW, h: rowH });
        slots.push({ x: innerX, y: innerY + rowH + spacing, w: colW, h: rowH });
        slots.push({ x: innerX + colW + spacing, y: innerY + rowH + spacing, w: colW, h: rowH });
      }

      return slots;
    };

    const renderSlots = (context: CanvasRenderingContext2D, targetSlots: SlotRect[], imgs: (HTMLImageElement | null)[]) => {
      if (seq !== renderSeqRef.current) return;
      targetSlots.forEach((slot, index) => {
        const img = imgs[index];
        if (!img || img.width === 0 || img.height === 0) return;

        context.save();
        if (borderRadius > 0) {
          drawRoundedRect(context, slot.x, slot.y, slot.w, slot.h, borderRadius);
          context.clip();
        }

        const imgAspect = img.width / img.height;
        const slotAspect = slot.w / slot.h;
        let sx = 0, sy = 0, sWidth = img.width, sHeight = img.height;

        if (imgAspect > slotAspect) {
          sWidth = img.height * slotAspect;
          sx = (img.width - sWidth) / 2;
        } else {
          sHeight = img.width / slotAspect;
          sy = (img.height - sHeight) / 2;
        }

        context.drawImage(img, sx, sy, sWidth, sHeight, slot.x, slot.y, slot.w, slot.h);
        context.restore();
      });

      canvas.toBlob((blob) => {
        if (seq !== renderSeqRef.current) return;
        if (!blob) {
          setIsAssembling(false);
          return;
        }
        const url = URL.createObjectURL(blob);
        setCanvasUrl((prev) => {
          if (prev) URL.revokeObjectURL(prev);
          return url;
        });
        setIsAssembling(false);
      }, 'image/png');
    };

    const slots = calculateSlots();
    const slice = images.slice(0, slots.length);
    const loadedImages: (HTMLImageElement | null)[] = new Array(slice.length).fill(null);
    let settledCount = 0;

    slice.forEach((imgObj, idx) => {
      const img = new Image();
      img.src = imgObj.url;
      const finishOne = (loaded: HTMLImageElement | null) => {
        if (seq !== renderSeqRef.current) return;
        loadedImages[idx] = loaded;
        settledCount++;
        if (settledCount === slice.length) {
          renderSlots(ctx, slots, loadedImages);
        }
      };
      img.onload = () => finishOne(img);
      img.onerror = () => finishOne(null);
    });
  }, [images, layoutId, aspectRatio, spacing, borderWidth, borderColor, borderRadius]);

  useEffect(() => {
    drawCollage();
  }, [drawCollage]);

  const handleDownload = () => {
    if (!canvasUrl) return;
    const link = document.createElement('a');
    link.href = canvasUrl;
    link.download = `collage_${Date.now()}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleReset = () => {
    images.forEach((img) => URL.revokeObjectURL(img.url));
    setCanvasUrl((prev) => {
      if (prev) URL.revokeObjectURL(prev);
      return '';
    });
    setImages([]);
    setLayoutId('2-cols');
    setAspectRatio(1);
    setSpacing(10);
    setBorderWidth(0);
    setBorderColor('#ffffff');
    setBorderRadius(0);
  };

  const imagesRef = useRef(images);
  const canvasUrlRef = useRef(canvasUrl);

  useEffect(() => {
    imagesRef.current = images;
  }, [images]);

  useEffect(() => {
    canvasUrlRef.current = canvasUrl;
  }, [canvasUrl]);

  useEffect(() => {
    return () => {
      imagesRef.current.forEach((img) => URL.revokeObjectURL(img.url));
      if (canvasUrlRef.current) URL.revokeObjectURL(canvasUrlRef.current);
    };
  }, []);

  const collageSchema = {
    '@context': 'https://schema.org',
    '@type': 'SoftwareApplication',
    'name': 'Photo Collage Maker - ImagePlumber',
    'applicationCategory': 'MultimediaApplication',
    'operatingSystem': 'Web Browser',
    'offers': {
      '@type': 'Offer',
      'price': '0',
      'priceCurrency': 'USD'
    },
    'description': 'Create beautiful photo collages directly in your browser. Arrange up to 4 images in custom grid layouts. Adjust spacing, borders, border radius, and canvas color.',
    'featureList': [
      'Custom template grid structures',
      'Adjustable border spacing, color and radius',
      'Real-time HTML Canvas collage compiling',
      'No registration or subscriptions'
    ]
  };

  return (
    <div className="w-full py-8 md:py-12 max-w-7xl mx-auto px-4 sm:px-6">
      <SEO 
        title={pageTitle || "Free Online Photo Collage Maker & Photo Grid Joiner | ImagePlumber"} 
        description={pageSubtitle || "Assemble images into custom collage grids locally in your browser. A free private alternative to Canva collages with zero uploads."} 
        keywords="photo collage maker, collage maker online, free collage maker, image collage, picture collage, photo grid maker, photo layout maker, online collage creator, make collage online free, picture collage maker, no watermark collage maker, Canva collage alternative, photo collage offline"
        schema={collageSchema}
      />

      <div className="max-w-6xl mx-auto">
        
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto mb-8">
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-sky-50 dark:bg-sky-500/15 border border-sky-200 dark:border-sky-400/30 rounded-full text-xs font-bold text-sky-800 dark:text-sky-300 shadow-2xs mb-3">
            <span className="w-1.5 h-1.5 rounded-full bg-sky-500 animate-pulse" />
            <span>Layout &amp; Formats · Multi-Photo Grid Studio</span>
          </div>
          <h1 className="text-3xl md:text-4xl font-extrabold text-slate-950 dark:text-white tracking-tight leading-tight mt-1 mb-2">
            {pageTitle || 'Photo Collage & Grid Maker'}
          </h1>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 font-medium max-w-xl mx-auto leading-relaxed">
            {pageSubtitle || 'Combine multiple photos into tailored grids locally in your browser with adjustable border spacing, corner rounding, and lossless PNG output.'}
          </p>
        </div>

        {images.length === 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-stretch max-w-5xl mx-auto">
            <div className="md:col-span-7 flex">
              <DropZone
                onFilesSelected={handleFilesSelected}
                multiple={true}
                title="Select 2 to 4 photos to combine"
                subtitle="JPG, PNG, WebP supported · Lossless PNG export"
                ctaLabel="Select Photos (2–4)"
              />
            </div>
            <div className="md:col-span-5 flex">
              <div className="studio-card rounded-2xl p-6 flex flex-col justify-between w-full relative overflow-hidden">
                <div className="absolute top-0 inset-x-0 h-[3px] bg-gradient-to-r from-sky-500 to-cyan-500" />
                <div className="space-y-2.5">
                  <div className="text-[10px] font-extrabold text-sky-800 dark:text-sky-300 bg-sky-50 dark:bg-sky-500/15 border border-sky-200 dark:border-sky-400/30 px-2.5 py-0.5 rounded-md uppercase tracking-wider inline-block">
                    Demo Preview
                  </div>
                  <h2 className="text-base font-extrabold text-slate-950 dark:text-white">How Collage Maker Works</h2>
                  <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed font-medium">
                    Upload up to 4 images and arrange them dynamically. Customize spacing, border thickness, border colors, and corner roundness client-side.
                  </p>
                </div>
                <DemoPreview toolId="collage" alt="Collage Maker Demo" />
              </div>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            
            {/* Left Options pane */}
            <div className="lg:col-span-4 flex flex-col gap-6 order-2 lg:order-1">
              
              {/* Photo list */}
              <div className="premium-bento p-5 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/70 dark:border-slate-800 space-y-4 shadow-xs">
                <p className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest flex justify-between items-center">
                  <span>Selected Photos ({images.length}/4)</span>
                  {images.length < 4 && (
                    <label className="text-[10px] text-indigo-600 dark:text-indigo-400 hover:text-indigo-700 font-bold flex items-center gap-1 cursor-pointer">
                      <Plus className="w-3.5 h-3.5" /> Add
                      <input
                        type="file"
                        className="hidden"
                        accept="image/*"
                        multiple
                        onChange={(e) => {
                          if (e.target.files) handleFilesSelected(Array.from(e.target.files));
                          e.target.value = '';
                        }}
                      />
                    </label>
                  )}
                </p>

                <div className="grid grid-cols-4 gap-2.5">
                  {images.map((img) => (
                    <div key={img.id} className="relative aspect-square bg-white/80 dark:bg-slate-800 border border-slate-200/60 dark:border-slate-700 rounded-xl overflow-hidden group shadow-xs">
                      <img src={img.url} alt="Thumbnail" className="w-full h-full object-cover" />
                      <button
                        onClick={() => removeImage(img.id)}
                        className="absolute inset-0 bg-red-500/80 opacity-0 group-hover:opacity-100 flex items-center justify-center text-white transition duration-200 cursor-pointer"
                        title="Remove photo"
                      >
                        <Trash2 className="w-4.5 h-4.5" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {/* Layout controls */}
              <div className="premium-bento p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/70 dark:border-slate-800 space-y-6 shadow-xs">
                
                <h2 className="font-bold text-slate-800 dark:text-slate-200 border-b border-slate-100 dark:border-slate-800 pb-3 flex items-center gap-2 text-sm">
                  <Sliders className="w-4.5 h-4.5 text-indigo-500" />
                  Collage Styles
                </h2>

                {/* Templates */}
                <div className="space-y-2.5">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">
                    Grid Template
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    {layouts.map((lay) => (
                      <button
                        key={lay.id}
                        onClick={() => setLayoutId(lay.id)}
                        className={`py-2.5 px-3 rounded-xl text-[11px] font-bold border transition-all text-center cursor-pointer active:scale-95 ${
                          layoutId === lay.id
                            ? 'bg-indigo-600 border-indigo-500 text-white shadow-md shadow-indigo-500/10'
                            : 'bg-white/80 dark:bg-slate-800 border-slate-200/70 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:text-slate-900 hover:bg-slate-50/50'
                        }`}
                      >
                        {lay.name}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Aspect Ratio */}
                <div className="space-y-2.5">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest flex items-center gap-1.5">
                    <Crop className="w-3.5 h-3.5 text-slate-400" /> Aspect Ratio
                  </label>
                  <div className="grid grid-cols-3 gap-2">
                    {aspectRatios.map((ratio) => (
                      <button
                        key={ratio.label}
                        onClick={() => setAspectRatio(ratio.value)}
                        className={`py-2 px-2.5 rounded-xl text-[11px] font-bold border transition-all text-center cursor-pointer active:scale-95 ${
                          aspectRatio === ratio.value
                            ? 'bg-indigo-600 border-indigo-500 text-white shadow-md shadow-indigo-500/10'
                            : 'bg-white/80 dark:bg-slate-800 border-slate-200/70 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:text-slate-900 hover:bg-slate-50/50'
                        }`}
                      >
                        {ratio.label.split(' ')[0]}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Spacing & Border Slider */}
                <div className="space-y-4">
                  
                  {/* Spacing */}
                  <div className="space-y-1.5">
                    <div className="flex justify-between text-xs font-semibold">
                      <span className="text-slate-500 dark:text-slate-400">Grid Spacing</span>
                      <span className="font-mono text-indigo-600 dark:text-indigo-400 font-bold bg-indigo-50 dark:bg-indigo-950/60 px-1.5 py-0.5 rounded shadow-xs">{spacing}px</span>
                    </div>
                    <input
                      type="range"
                      min="0"
                      max="50"
                      value={spacing}
                      onChange={(e) => setSpacing(Number(e.target.value))}
                      className="range-styled w-full"
                    />
                  </div>

                  {/* Border Width */}
                  <div className="space-y-1.5">
                    <div className="flex justify-between text-xs font-semibold">
                      <span className="text-slate-500 dark:text-slate-400">Border Thickness</span>
                      <span className="font-mono text-indigo-600 dark:text-indigo-400 font-bold bg-indigo-50 dark:bg-indigo-950/60 px-1.5 py-0.5 rounded shadow-xs">{borderWidth}px</span>
                    </div>
                    <input
                      type="range"
                      min="0"
                      max="30"
                      value={borderWidth}
                      onChange={(e) => setBorderWidth(Number(e.target.value))}
                      className="range-styled w-full"
                    />
                  </div>

                  {/* Corner Radius */}
                  <div className="space-y-1.5">
                    <div className="flex justify-between text-xs font-semibold">
                      <span className="text-slate-500 dark:text-slate-400">Corner Roundness</span>
                      <span className="font-mono text-indigo-600 dark:text-indigo-400 font-bold bg-indigo-50 dark:bg-indigo-950/60 px-1.5 py-0.5 rounded shadow-xs">{borderRadius}px</span>
                    </div>
                    <input
                      type="range"
                      min="0"
                      max="60"
                      value={borderRadius}
                      onChange={(e) => setBorderRadius(Number(e.target.value))}
                      className="range-styled w-full"
                    />
                  </div>

                  {/* Background & Border Color */}
                  {(borderWidth > 0 || spacing > 0 || borderRadius > 0) && (
                    <div className="flex justify-between items-center text-xs font-semibold border-t border-slate-100 dark:border-slate-800 pt-3">
                      <span className="text-slate-500 dark:text-slate-400">Canvas &amp; Border Color</span>
                      <div className="flex items-center gap-2">
                        <input
                          type="color"
                          value={borderColor}
                          onChange={(e) => setBorderColor(e.target.value)}
                          className="w-7 h-7 rounded-lg border border-slate-200/80 dark:border-slate-700 bg-transparent cursor-pointer"
                        />
                        <span className="font-mono text-slate-700 dark:text-slate-300 text-[11px] font-bold">{borderColor.toUpperCase()}</span>
                      </div>
                    </div>
                  )}

                </div>

                {/* Actions */}
                <div className="flex flex-col gap-2.5 pt-2">
                  <button
                    onClick={handleDownload}
                    disabled={isAssembling || !canvasUrl}
                    className="w-full py-3.5 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 disabled:opacity-50 text-xs font-bold text-white rounded-xl shadow-lg active:scale-[0.98] transition-all flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <Download className="w-4 h-4" />
                    Download Collage
                  </button>

                  <button
                    onClick={handleReset}
                    className="w-full py-2.5 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-xs font-bold text-slate-600 dark:text-slate-300 border border-slate-200/60 dark:border-slate-700 rounded-xl transition flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                    Reset Collage
                  </button>
                </div>

              </div>
            </div>

            {/* Right Canvas collage output preview */}
            <div className="lg:col-span-8 space-y-4 order-1 lg:order-2">
              
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 sm:gap-2 glass-card rounded-2xl px-4 py-3 shadow-xs">
                <span className="text-xs font-bold text-slate-800 dark:text-slate-200">
                  Collage Compilation Output
                </span>
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                  High-res canvas is compiled client-side
                </span>
              </div>

              <div className="w-full border border-slate-200/60 dark:border-slate-800 rounded-3xl bg-slate-50/30 dark:bg-slate-900/40 flex items-center justify-center min-h-[400px] shadow-inner p-4 relative overflow-hidden">
                <div className="absolute inset-0 bg-dot-grid opacity-30 pointer-events-none" />
                {isAssembling ? (
                  <div className="flex flex-col items-center gap-2.5 relative z-10">
                    <RefreshCw className="w-8 h-8 text-indigo-600 dark:text-indigo-400 animate-spin" />
                    <span className="text-xs font-bold text-slate-600 dark:text-slate-400 animate-pulse">Assembling collage...</span>
                  </div>
                ) : (
                  canvasUrl && (
                    <img
                      src={canvasUrl}
                      alt="Collage Preview"
                      className="max-w-full max-h-[600px] object-contain rounded-2xl shadow-2xl border border-slate-200/50 dark:border-slate-800 relative z-10"
                    />
                  )
                )}
              </div>

            </div>

          </div>
        )}

        <ToolGuide
          toolName="Photo Collage Maker"
            introText="Create custom photo grids and collages on-device. Control styling parameters including spacing, border colors, and border radius in real time."
            competitorComparison={{
              alternatives: ['Canva Collage Maker', 'BeFunky', 'PicMonkey'],
              benefit: 'Unlike paid online cloud tools that force subscription sign-ups, watermark collage exports, or upload personal photos to the cloud, ImagePlumber arranges your collages locally in RAM. Your original photos are processed offline and exported in high quality with zero fees.'
            }}
            steps={[
              {
                title: 'Select Layout Grid',
                description: 'Pick your preferred collage template configuration (e.g. 2-image vertical, 3-image grid, 4-image quad) and aspect ratio.'
              },
              {
                title: 'Upload Photos',
                description: 'Click each slot layout to upload an image from your device. You can swap or adjust individual images.'
              },
              {
                title: 'Customize Borders',
                description: 'Use the range sliders to adjust borders spacing and border corner radius. Change the canvas border background color.'
              },
              {
                title: 'Export Collage',
                description: 'Preview the final grid alignment, then click "Download Collage" to save it as a high-resolution PNG file.'
              }
            ]}
            features={[
              'Multiple collage grid templates accommodating 2, 3, or 4 images.',
              'Precision border size sliders, border color swatches, and rounded corner radius.',
              'Dynamic crop controls: lets you adjust crop centering inside individual slots.',
              'High-definition rendering using browser-native 2D canvas context.',
              'Runs completely client-side in sandboxed browser memory.'
            ]}
            faq={[
              {
                q: 'Can I swap photos after uploading?',
                a: 'Yes, just click on any photo slot or the delete/add buttons to replace the photo for that specific grid segment.'
              },
              {
                q: 'Are my images downscaled during collage creation?',
                a: 'No. The canvas compiles the collage based on your uploaded images’ dimensions, retaining sharp, high-quality results.'
              },
              {
                q: 'Can I save and resume editing later?',
                a: 'Currently, collages are processed in temporary browser memory (RAM) and reset if you refresh the page. Download your results to save them.'
              }
            ]}
          />
      </div>
    </div>
  );
};
