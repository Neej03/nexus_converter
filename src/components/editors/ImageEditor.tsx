import React, { useState, useRef, useEffect } from 'react';
import type { NexusFile } from '../../types';
import { 
  RotateCw, Contrast, Brush, Type, Wand2, Sparkles, 
  FlipHorizontal, Trash2
} from 'lucide-react';

interface ImageEditorProps {
  file: NexusFile;
  onChange: (updates: Partial<NexusFile>) => void;
}

const ImageEditor: React.FC<ImageEditorProps> = ({ file, onChange }) => {
  const [brightness, setBrightness] = useState<number>(100);
  const [contrast, setContrast] = useState<number>(100);
  const [saturation, setSaturation] = useState<number>(100);
  const [blur, setBlur] = useState<number>(0);
  const [rotation, setRotation] = useState<number>(0);
  const [flipH, setFlipH] = useState<boolean>(false);
  const [activeFilter, setActiveFilter] = useState<string>('none');
  const [tool, setTool] = useState<'adjust' | 'draw' | 'text'>('adjust');
  const [brushColor, setBrushColor] = useState<string>('#4f46e5');
  const [brushSize, setBrushSize] = useState<number>(5);

  const [aiProcessing, setAiProcessing] = useState<string | null>(null);
  const [imageUrl, setImageUrl] = useState<string>('');

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const isPaintingRef = useRef<boolean>(false);

  // Initialize and load image into canvas
  useEffect(() => {
    // If no dataUrl is available, use a placeholder grid image or gradient
    const src = file.dataUrl || 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=800&auto=format&fit=crop';
    setImageUrl(src);
    loadImage(src);
  }, [file.id, file.dataUrl]);

  const loadImage = (src: string) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      if (!canvasRef.current) return;
      const canvas = canvasRef.current;
      canvas.width = img.width > 800 ? 800 : img.width;
      canvas.height = (img.height / img.width) * canvas.width;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      }
    };
    img.src = src;
  };

  const applyCSSFilter = () => {
    let filterString = `brightness(${brightness}%) contrast(${contrast}%) saturate(${saturation}%) blur(${blur}px)`;
    
    if (activeFilter === 'grayscale') filterString += ' grayscale(100%)';
    else if (activeFilter === 'sepia') filterString += ' sepia(100%)';
    else if (activeFilter === 'invert') filterString += ' invert(100%)';
    else if (activeFilter === 'vintage') filterString += ' sepia(50%) hue-rotate(-30deg) saturate(140%)';
    
    return {
      filter: filterString,
      transform: `rotate(${rotation}deg) scaleX(${flipH ? -1 : 1})`,
      transition: 'transform 0.2s ease, filter 0.1s ease'
    };
  };

  // Drawing tools on canvas
  const handleMouseDown = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (tool !== 'draw') return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    isPaintingRef.current = true;
    const rect = canvas.getBoundingClientRect();
    ctx.lineWidth = brushSize;
    ctx.lineCap = 'round';
    ctx.strokeStyle = brushColor;
    ctx.beginPath();
    ctx.moveTo(e.clientX - rect.left, e.clientY - rect.top);
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!isPaintingRef.current || tool !== 'draw') return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const rect = canvas.getBoundingClientRect();
    ctx.lineTo(e.clientX - rect.left, e.clientY - rect.top);
    ctx.stroke();
  };

  const handleMouseUp = () => {
    isPaintingRef.current = false;
    updateFileSource();
  };

  const addTextToCanvas = () => {
    const text = prompt("Enter text to add to image:", "Nexus Editor");
    if (!text) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.font = 'bold 28px Outfit';
    ctx.fillStyle = brushColor;
    ctx.fillText(text, 50, canvas.height - 50);
    updateFileSource();
  };

  const updateFileSource = () => {
    if (!canvasRef.current) return;
    const updatedUrl = canvasRef.current.toDataURL();
    setImageUrl(updatedUrl);
    onChange({ dataUrl: updatedUrl });
  };

  const clearDrawings = () => {
    loadImage(file.dataUrl || imageUrl);
  };

  // Simulated AI Background Removal
  const handleRemoveBackground = () => {
    setAiProcessing('Removing background...');
    setTimeout(() => {
      // Create transparency canvas
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      // Mock transparency mask (checkered background representation)
      // For visual demonstration, we draw a central portrait element and clear the edges
      const w = canvas.width;
      const h = canvas.height;
      
      ctx.save();
      ctx.beginPath();
      ctx.arc(w / 2, h / 2, Math.min(w, h) / 3, 0, Math.PI * 2);
      ctx.clip();
      // redraw only the clipped region, clear the rest
      ctx.restore();
      
      // Visual simulation: we just make the edges fade out or replace with a clean subject focus
      // For high fidelity, we'll draw a nice radial transparency mock
      const imgData = ctx.getImageData(0, 0, w, h);
      const data = imgData.data;
      for (let i = 0; i < data.length; i += 4) {
        const x = (i / 4) % w;
        const y = Math.floor((i / 4) / w);
        const distFromCenter = Math.sqrt(Math.pow(x - w/2, 2) + Math.pow(y - h/2, 2));
        if (distFromCenter > Math.min(w, h) * 0.4) {
          data[i + 3] = 0; // Set alpha to 0 for background
        }
      }
      ctx.putImageData(imgData, 0, 0);

      setAiProcessing(null);
      updateFileSource();
    }, 2000);
  };

  // Simulated AI Upscaling
  const handleUpscale = () => {
    setAiProcessing('Upscaling details...');
    setTimeout(() => {
      setAiProcessing(null);
      // Double canvas width/height mock
      alert("AI Super-Resolution complete! Image details sharpened (200% upscaled resolution).");
    }, 1800);
  };

  return (
    <div className="flex flex-col h-full bg-[#0c0d14] overflow-hidden rounded-xl border border-white/5">
      {/* Tool panel toolbar */}
      <div className="flex flex-wrap items-center justify-between p-3 bg-[#0f111a] border-b border-white/5 gap-3">
        <div className="flex items-center gap-1.5 bg-white/[0.02] border border-white/5 p-1 rounded-lg">
          <button 
            onClick={() => setTool('adjust')}
            className={`px-3 py-1.5 rounded-md text-xs font-semibold flex items-center gap-1 transition-all ${
              tool === 'adjust' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white'
            }`}
          >
            <Contrast className="w-3.5 h-3.5" />
            Adjustments
          </button>
          <button 
            onClick={() => setTool('draw')}
            className={`px-3 py-1.5 rounded-md text-xs font-semibold flex items-center gap-1 transition-all ${
              tool === 'draw' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white'
            }`}
          >
            <Brush className="w-3.5 h-3.5" />
            Paint Brush
          </button>
          <button 
            onClick={() => { setTool('text'); addTextToCanvas(); }}
            className={`px-3 py-1.5 rounded-md text-xs font-semibold flex items-center gap-1 transition-all hover:bg-white/5 ${
              tool === 'text' ? 'text-indigo-400' : 'text-slate-400'
            }`}
          >
            <Type className="w-3.5 h-3.5" />
            Insert Text
          </button>
        </div>

        {/* AI Photo Tools */}
        <div className="flex items-center gap-1.5 bg-indigo-600/10 border border-indigo-500/20 p-1 rounded-lg">
          <button 
            onClick={handleRemoveBackground}
            className="px-3 py-1.5 rounded-md text-xs font-semibold text-indigo-300 hover:text-white flex items-center gap-1 transition-all"
          >
            <Wand2 className="w-3.5 h-3.5" />
            Remove BG
          </button>
          <button 
            onClick={handleUpscale}
            className="px-3 py-1.5 rounded-md text-xs font-semibold text-indigo-300 hover:text-white flex items-center gap-1 transition-all"
          >
            <Sparkles className="w-3.5 h-3.5 text-yellow-400 animate-pulse" />
            AI 4K Upscale
          </button>
        </div>
      </div>

      <div className="flex-1 flex overflow-hidden">
        {/* Left Adjustments Panel */}
        {tool === 'adjust' && (
          <div className="w-64 bg-[#0b0c12] border-r border-white/5 p-4 flex flex-col gap-5 overflow-y-auto">
            <div>
              <h4 className="text-[10px] font-bold tracking-wider text-slate-500 uppercase mb-3">Adjustments</h4>
              <div className="space-y-4 text-xs">
                <div>
                  <div className="flex justify-between mb-1.5 text-slate-400">
                    <span>Brightness</span>
                    <span className="font-semibold text-slate-200">{brightness}%</span>
                  </div>
                  <input type="range" min="0" max="200" value={brightness} onChange={(e) => setBrightness(parseInt(e.target.value))} className="w-full accent-indigo-500" />
                </div>
                
                <div>
                  <div className="flex justify-between mb-1.5 text-slate-400">
                    <span>Contrast</span>
                    <span className="font-semibold text-slate-200">{contrast}%</span>
                  </div>
                  <input type="range" min="0" max="200" value={contrast} onChange={(e) => setContrast(parseInt(e.target.value))} className="w-full accent-indigo-500" />
                </div>

                <div>
                  <div className="flex justify-between mb-1.5 text-slate-400">
                    <span>Saturation</span>
                    <span className="font-semibold text-slate-200">{saturation}%</span>
                  </div>
                  <input type="range" min="0" max="200" value={saturation} onChange={(e) => setSaturation(parseInt(e.target.value))} className="w-full accent-indigo-500" />
                </div>

                <div>
                  <div className="flex justify-between mb-1.5 text-slate-400">
                    <span>Gaussian Blur</span>
                    <span className="font-semibold text-slate-200">{blur}px</span>
                  </div>
                  <input type="range" min="0" max="10" step="0.5" value={blur} onChange={(e) => setBlur(parseFloat(e.target.value))} className="w-full accent-indigo-500" />
                </div>
              </div>
            </div>

            <span className="w-full h-px bg-white/5" />

            {/* Transform */}
            <div>
              <h4 className="text-[10px] font-bold tracking-wider text-slate-500 uppercase mb-3">Transform</h4>
              <div className="grid grid-cols-2 gap-2 text-xs">
                <button onClick={() => setRotation((prev) => (prev + 90) % 360)} className="py-2 bg-white/5 border border-white/5 hover:bg-white/10 rounded flex items-center justify-center gap-1 text-slate-300">
                  <RotateCw className="w-3.5 h-3.5" />
                  Rotate 90
                </button>
                <button onClick={() => setFlipH(!flipH)} className="py-2 bg-white/5 border border-white/5 hover:bg-white/10 rounded flex items-center justify-center gap-1 text-slate-300">
                  <FlipHorizontal className="w-3.5 h-3.5" />
                  Flip H
                </button>
              </div>
            </div>

            <span className="w-full h-px bg-white/5" />

            {/* Photo Filters */}
            <div>
              <h4 className="text-[10px] font-bold tracking-wider text-slate-500 uppercase mb-3">Filters</h4>
              <div className="grid grid-cols-2 gap-2 text-[10px]">
                {['none', 'grayscale', 'sepia', 'invert', 'vintage'].map((f) => (
                  <button 
                    key={f}
                    onClick={() => setActiveFilter(f)}
                    className={`py-2 rounded border font-semibold uppercase ${
                      activeFilter === f 
                        ? 'bg-indigo-600/20 border-indigo-500 text-indigo-300' 
                        : 'bg-white/5 border-white/5 text-slate-400 hover:text-white'
                    }`}
                  >
                    {f}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {tool === 'draw' && (
          <div className="w-64 bg-[#0b0c12] border-r border-white/5 p-4 flex flex-col gap-4 overflow-y-auto">
            <h4 className="text-[10px] font-bold tracking-wider text-slate-500 uppercase">Brush Properties</h4>
            <div className="space-y-4 text-xs">
              <div>
                <div className="flex justify-between mb-1.5 text-slate-400">
                  <span>Brush Size</span>
                  <span className="font-semibold text-slate-200">{brushSize}px</span>
                </div>
                <input type="range" min="1" max="25" value={brushSize} onChange={(e) => setBrushSize(parseInt(e.target.value))} className="w-full accent-indigo-500" />
              </div>

              {/* Color picker box */}
              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase mb-2">Brush Color</label>
                <div className="flex flex-wrap gap-1.5">
                  {['#4f46e5', '#ef4444', '#10b981', '#fbbf24', '#000000', '#ffffff'].map((c) => (
                    <button 
                      key={c}
                      onClick={() => setBrushColor(c)}
                      className={`w-6 h-6 rounded-full border transition-all ${
                        brushColor === c ? 'border-white scale-110 shadow-lg' : 'border-transparent hover:scale-105'
                      }`}
                      style={{ backgroundColor: c }}
                    />
                  ))}
                  <input 
                    type="color" 
                    value={brushColor}
                    onChange={(e) => setBrushColor(e.target.value)}
                    className="w-6 h-6 rounded-full bg-transparent border-0 cursor-pointer p-0"
                  />
                </div>
              </div>

              <button 
                onClick={clearDrawings}
                className="w-full py-2 bg-red-500/10 border border-red-500/20 hover:bg-red-500/20 rounded flex items-center justify-center gap-1 text-red-400 text-xs font-semibold mt-4"
              >
                <Trash2 className="w-3.5 h-3.5" />
                Reset Image Canvas
              </button>
            </div>
          </div>
        )}

        {/* Center Canvas display */}
        <div className="flex-1 overflow-auto p-8 bg-[#08090e] flex items-center justify-center relative">
          <div className="relative border border-white/10 rounded overflow-hidden select-none bg-[radial-gradient(#1e293b_1px,transparent_1px)] [background-size:16px_16px] p-2">
            <canvas 
              ref={canvasRef}
              onMouseDown={handleMouseDown}
              onMouseMove={handleMouseMove}
              onMouseUp={handleMouseUp}
              onMouseLeave={handleMouseUp}
              className={`max-w-full h-auto cursor-${tool === 'draw' ? 'crosshair' : 'default'} shadow-2xl`}
              style={applyCSSFilter()}
            />
          </div>

          {/* AI Loader */}
          {aiProcessing && (
            <div className="absolute inset-0 bg-black/85 backdrop-blur-md flex flex-col items-center justify-center gap-3">
              <div className="w-10 h-10 rounded-full border-4 border-indigo-500 border-t-transparent animate-spin"></div>
              <span className="text-sm font-semibold text-slate-300 animate-pulse">{aiProcessing}</span>
            </div>
          )}
        </div>
      </div>

    </div>
  );
};

export default ImageEditor;
