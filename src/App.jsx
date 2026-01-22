import React, { useState, useRef, useEffect, useCallback } from 'react';
import { 
  Zap, 
  Pipette, 
  Download, 
  Trash2, 
  ImageIcon, 
  Sparkles, 
  CheckCircle2,
  Upload,
  Layers,
  MousePointer2
} from 'lucide-react';

const App = () => {
  const [sourceImage, setSourceImage] = useState(null);
  const [targetColor, setTargetColor] = useState({ r: 255, g: 255, b: 255 });
  const [tolerance, setTolerance] = useState(30);
  const [isProcessing, setIsProcessing] = useState(false);
  const [isDone, setIsDone] = useState(false);
  
  // New state for manual color picking mode
  const [isPicking, setIsPicking] = useState(false);

  const canvasRef = useRef(null);
  const displayCanvasRef = useRef(null);
  const fileInputRef = useRef(null);

  // --- Core Processing Logic ---
  const processImage = useCallback(() => {
    if (!sourceImage || !canvasRef.current || !displayCanvasRef.current) return;

    setIsProcessing(true);
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    const { width, height } = sourceImage;

    canvas.width = width;
    canvas.height = height;
    ctx.drawImage(sourceImage, 0, 0);

    const imageData = ctx.getImageData(0, 0, width, height);
    const data = imageData.data;

    const { r: tr, g: tg, b: tb } = targetColor;
    
    // Using a modified Euclidean distance for better visual matching
    const tVal = tolerance * 1.5; 

    for (let i = 0; i < data.length; i += 4) {
      const r = data[i];
      const g = data[i + 1];
      const b = data[i + 2];

      const distance = Math.sqrt(
        Math.pow(r - tr, 2) + 
        Math.pow(g - tg, 2) + 
        Math.pow(b - tb, 2)
      );

      if (distance < tVal) {
        // Soft edge calculation based on distance within tolerance
        const alpha = Math.max(0, Math.min(255, (distance / tVal) * 255 * 0.2)); 
        // For strict removal as requested, we'll go fully transparent if under threshold
        if (distance < tVal * 0.8) {
            data[i + 3] = 0;
        } else {
            // Slight smoothing for edges
            data[i + 3] = alpha;
        }
      }
    }

    ctx.putImageData(imageData, 0, 0);
    
    // Update the visual preview canvas
    const displayCanvas = displayCanvasRef.current;
    const displayCtx = displayCanvas.getContext('2d');
    displayCanvas.width = width;
    displayCanvas.height = height;
    displayCtx.clearRect(0, 0, width, height);
    displayCtx.drawImage(canvas, 0, 0);

    setIsProcessing(false);
    setIsDone(true);
  }, [sourceImage, targetColor, tolerance]);

  // Handle Upload and Auto-Sampling
  const handleUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const img = new Image();
      img.onload = () => {
        setSourceImage(img);
        
        // Auto-sample top-left pixel
        const tempCanvas = document.createElement('canvas');
        const tempCtx = tempCanvas.getContext('2d');
        tempCtx.drawImage(img, 0, 0, 1, 1);
        const [r, g, b] = tempCtx.getImageData(0, 0, 1, 1).data;
        setTargetColor({ r, g, b });
      };
      img.src = event.target.result;
    };
    reader.readAsDataURL(file);
  };

  // Handle Manual Color Picking from Image click
  const handleImageClick = (e) => {
    if (!isPicking || !sourceImage) return;

    // Get click coordinates relative to the displayed image
    // nativeEvent.offsetX handles coordinates within the target element padding edge
    const { offsetX, offsetY } = e.nativeEvent;
    const { clientWidth, clientHeight } = e.target;

    // Map displayed coordinates to intrinsic image coordinates
    const scaleX = sourceImage.width / clientWidth;
    const scaleY = sourceImage.height / clientHeight;

    const targetX = Math.floor(offsetX * scaleX);
    const targetY = Math.floor(offsetY * scaleY);

    // Create a temp canvas to extract the exact pixel color safely
    const canvas = document.createElement('canvas');
    canvas.width = 1;
    canvas.height = 1;
    const ctx = canvas.getContext('2d');
    
    // Draw only the 1x1 pixel we need
    ctx.drawImage(sourceImage, targetX, targetY, 1, 1, 0, 0, 1, 1);
    const [r, g, b] = ctx.getImageData(0, 0, 1, 1).data;

    setTargetColor({ r, g, b });
    setIsPicking(false); // Turn off picking mode after selection
  };

  useEffect(() => {
    if (sourceImage) {
      const timer = setTimeout(processImage, 50); // Small debounce
      return () => clearTimeout(timer);
    }
  }, [sourceImage, targetColor, tolerance, processImage]);

  const downloadResult = () => {
    if (!canvasRef.current) return;
    const link = document.createElement('a');
    link.download = 'pure-eraser-transparent.png';
    link.href = canvasRef.current.toDataURL('image/png');
    link.click();
  };

  const clearAll = () => {
    setSourceImage(null);
    setIsDone(false);
    setIsPicking(false);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  return (
    <div className="flex h-screen bg-[#020617] text-slate-100 font-sans overflow-hidden">
      {/* Processing Engine (Hidden) */}
      <canvas ref={canvasRef} className="hidden" />

      {/* --- SIDEBAR --- */}
      <aside className="w-80 bg-[#0f172a] border-r border-slate-800 p-6 flex flex-col gap-8 shadow-2xl z-20">
        <div className="flex items-center gap-3">
          <div className="bg-blue-600 p-2 rounded-xl shadow-lg shadow-blue-500/20">
            <Zap className="w-6 h-6 text-white fill-current" />
          </div>
          <h1 className="text-2xl font-black tracking-tight bg-gradient-to-r from-white to-slate-400 bg-clip-text text-transparent">
            PureEraser
          </h1>
        </div>

        <div className="space-y-8 flex-1">
          {/* Target Color Section */}
          <section>
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-[10px] font-bold text-slate-500 uppercase tracking-[0.2em]">Target Color</h3>
              {isPicking && <span className="text-[10px] text-blue-400 font-bold animate-pulse">PICKING...</span>}
            </div>
            <div className="bg-[#1e293b] p-4 rounded-2xl border border-slate-700/50 shadow-inner flex flex-col gap-4">
              <div className="flex items-center gap-4">
                <div 
                  className="w-14 h-14 rounded-xl border-2 border-slate-600 shadow-lg transition-colors duration-300"
                  style={{ backgroundColor: `rgb(${targetColor.r}, ${targetColor.g}, ${targetColor.b})` }}
                />
                <div className="flex-1">
                  <p className="text-xs font-mono text-slate-400">HEX: #{targetColor.r.toString(16).padStart(2, '0')}{targetColor.g.toString(16).padStart(2, '0')}{targetColor.b.toString(16).padStart(2, '0')}</p>
                  <p className="text-[10px] text-slate-500 uppercase mt-1">
                    {isPicking ? 'Click Image to Sample' : 'Color Selected'}
                  </p>
                </div>
              </div>
              
              <button 
                onClick={() => setIsPicking(!isPicking)}
                disabled={!sourceImage}
                className={`w-full flex items-center justify-center gap-2 py-2.5 rounded-lg transition-all text-xs font-semibold border ${
                  isPicking 
                    ? 'bg-blue-600 text-white border-blue-500 ring-2 ring-blue-500/50 shadow-[0_0_15px_rgba(37,99,235,0.5)]' 
                    : 'bg-slate-800 hover:bg-slate-700 text-slate-200 border-slate-700 disabled:opacity-50 disabled:cursor-not-allowed'
                }`}
              >
                {isPicking ? (
                   <><MousePointer2 className="w-3.5 h-3.5 animate-bounce" /> Tap Image to Sample</>
                ) : (
                   <><Pipette className="w-3.5 h-3.5" /> Pick Color</>
                )}
              </button>
            </div>
          </section>

          {/* Tolerance Section */}
          <section>
            <div className="flex justify-between items-end mb-4">
              <h3 className="text-[10px] font-bold text-slate-500 uppercase tracking-[0.2em]">Tolerance</h3>
              <span className="text-blue-400 font-mono font-bold text-sm bg-blue-500/10 px-2 py-0.5 rounded-md">
                {tolerance}
              </span>
            </div>
            <div className="relative pt-1">
              <input 
                type="range" 
                min="1" 
                max="120" 
                value={tolerance} 
                onChange={(e) => setTolerance(parseInt(e.target.value))}
                className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-blue-500"
              />
              <div className="flex justify-between mt-3 text-[9px] text-slate-500 font-black tracking-widest">
                <span>STRICT</span>
                <span>LOOSE</span>
              </div>
            </div>
          </section>

          {/* Status & Export */}
          <div className="space-y-4">
            {isDone && sourceImage && (
              <div className="flex items-center gap-3 text-emerald-400 bg-emerald-500/10 p-3.5 rounded-xl border border-emerald-500/20 text-xs font-medium animate-in fade-in slide-in-from-bottom-2">
                <div className="bg-emerald-500 rounded-full p-0.5">
                  <CheckCircle2 className="w-3 h-3 text-[#0f172a]" />
                </div>
                Ready to export
              </div>
            )}
            
            <button 
              onClick={downloadResult}
              disabled={!isDone || !sourceImage}
              className="w-full bg-blue-600 hover:bg-blue-500 disabled:opacity-30 disabled:cursor-not-allowed py-4 rounded-2xl font-bold flex items-center justify-center gap-3 transition-all shadow-xl shadow-blue-600/20 group active:scale-95"
            >
              <Download className="w-5 h-5 group-hover:translate-y-0.5 transition-transform" /> 
              Export PNG
            </button>

            <button 
              onClick={clearAll}
              className="w-full text-slate-500 hover:text-red-400 py-2 rounded-xl text-xs font-semibold flex items-center justify-center gap-2 transition-colors"
            >
              <Trash2 className="w-3.5 h-3.5" /> Clear All
            </button>
          </div>
        </div>

        <div className="text-[10px] text-slate-600 text-center font-medium">
          PureEraser v1.0 • Client-side Processing
        </div>
      </aside>

      {/* --- MAIN CANVAS AREA --- */}
      <main className="flex-1 p-10 overflow-hidden bg-[radial-gradient(circle_at_40%_10%,_#1e293b_0%,_#020617_100%)]">
        {!sourceImage ? (
          <div 
            onClick={() => fileInputRef.current?.click()}
            className="h-full border-2 border-dashed border-slate-800/50 rounded-[2.5rem] flex flex-col items-center justify-center cursor-pointer hover:border-blue-500/40 hover:bg-blue-500/5 transition-all group relative overflow-hidden bg-slate-900/20"
          >
            <div className="absolute inset-0 bg-grid-slate-800/[0.05] [mask-image:linear-gradient(0deg,transparent,black)]"></div>
            <div className="relative bg-slate-800/50 p-8 rounded-3xl mb-6 group-hover:scale-110 transition-transform duration-500 border border-slate-700/50">
              <Upload className="w-12 h-12 text-slate-500 group-hover:text-blue-400" />
            </div>
            <p className="text-xl font-semibold text-slate-300 relative">Drop image here or click</p>
            <p className="text-sm text-slate-500 mt-2 relative">Transparent PNGs generated instantly</p>
            <input 
              type="file" 
              ref={fileInputRef} 
              className="hidden" 
              accept="image/*" 
              onChange={handleUpload} 
            />
          </div>
        ) : (
          <div className="grid grid-rows-2 gap-8 h-full">
            {/* SOURCE IMAGE VIEW */}
            <div className={`bg-slate-900/40 rounded-[2rem] border overflow-hidden flex flex-col shadow-2xl transition-all duration-300 ${isPicking ? 'border-blue-500/50 shadow-blue-900/20 ring-1 ring-blue-500/30' : 'border-slate-800/50'}`}>
              <div className="flex items-center justify-between px-6 py-4 bg-slate-900/80 border-b border-slate-800/50 backdrop-blur-md transition-colors">
                <div className="flex items-center gap-2">
                  <ImageIcon className={`w-4 h-4 ${isPicking ? 'text-blue-400' : 'text-slate-400'}`} />
                  <span className={`text-[10px] font-black uppercase tracking-[0.2em] ${isPicking ? 'text-blue-400' : 'text-slate-500'}`}>
                    {isPicking ? 'Click Pixel to Sample' : 'Source Image'}
                  </span>
                </div>
                <span className="text-[10px] text-slate-600 font-mono">{sourceImage.width} x {sourceImage.height}px</span>
              </div>
              <div className={`flex-1 flex items-center justify-center p-8 bg-slate-950/20 relative cursor-default`}>
                <div className="relative max-h-full max-w-full group">
                    <img 
                      src={sourceImage.src} 
                      alt="Source" 
                      onClick={handleImageClick}
                      className={`max-h-full max-w-full object-contain rounded-lg shadow-2xl border transition-all duration-200 
                        ${isPicking 
                          ? 'cursor-crosshair border-blue-500 ring-4 ring-blue-500/20 scale-[1.01]' 
                          : 'cursor-default border-slate-800/50'}`}
                      style={{ maxHeight: 'calc(40vh - 100px)' }}
                    />
                    {isPicking && (
                      <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                        <div className="bg-black/60 text-white px-4 py-2 rounded-full backdrop-blur-md text-xs font-bold animate-pulse">
                          TAP ANY COLOR
                        </div>
                      </div>
                    )}
                </div>
              </div>
            </div>

            {/* RESULT VIEW */}
            <div className="bg-slate-900/40 rounded-[2rem] border border-slate-800/50 overflow-hidden flex flex-col shadow-2xl relative">
              <div className="flex items-center gap-2 px-6 py-4 bg-slate-900/80 border-b border-slate-800/50 backdrop-blur-md relative z-10">
                <Sparkles className="w-4 h-4 text-blue-400" />
                <span className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-500">Preview Result</span>
              </div>
              <div className="flex-1 flex items-center justify-center p-8 relative">
                {/* Modern Checkerboard Pattern */}
                <div 
                  className="absolute inset-0 opacity-[0.03]" 
                  style={{ 
                    backgroundImage: `linear-gradient(45deg, #fff 25%, transparent 25%), linear-gradient(-45deg, #fff 25%, transparent 25%), linear-gradient(45deg, transparent 75%, #fff 75%), linear-gradient(-45deg, transparent 75%, #fff 75%)`,
                    backgroundSize: '24px 24px',
                    backgroundPosition: '0 0, 0 12px, 12px -12px, -12px 0px'
                  }}
                />
                
                <div className="relative z-10 max-h-full max-w-full flex items-center justify-center">
                    <canvas 
                    ref={displayCanvasRef} 
                    className="max-h-full max-w-full object-contain shadow-2xl"
                    style={{ maxHeight: 'calc(40vh - 100px)' }}
                    />
                </div>

                {isProcessing && (
                  <div className="absolute inset-0 z-20 flex items-center justify-center bg-[#020617]/40 backdrop-blur-sm">
                    <div className="flex flex-col items-center gap-4">
                        <div className="animate-spin rounded-full h-10 w-10 border-2 border-blue-500 border-t-transparent shadow-lg shadow-blue-500/20"></div>
                        <span className="text-[10px] font-bold tracking-widest text-blue-400">PROCESSING...</span>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </main>

      {/* CSS Utility Classes for the Grid and Shadows */}
      <style>{`
        .bg-grid-slate-800 {
          background-image: url("data:image/svg+xml,%3Csvg xmlns='[http://www.w3.org/2000/svg](http://www.w3.org/2000/svg)' viewBox='0 0 32 32' width='32' height='32' fill='none' stroke='rgb(30 41 59 / 0.1)'%3E%3Cpath d='M0 .5H31.5V32'/%3E%3C/svg%3E");
        }
        input[type='range']::-webkit-slider-thumb {
          -webkit-appearance: none;
          appearance: none;
          width: 18px;
          height: 18px;
          background: #3b82f6;
          border: 3px solid #0f172a;
          border-radius: 50%;
          cursor: pointer;
          box-shadow: 0 0 15px rgba(59, 130, 246, 0.4);
          transition: all 0.2s ease;
        }
        input[type='range']::-webkit-slider-thumb:hover {
          transform: scale(1.15);
          background: #60a5fa;
        }
      `}</style>
    </div>
  );
};

export default App;
