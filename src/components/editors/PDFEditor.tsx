import React, { useState, useRef } from 'react';
import type { NexusFile } from '../../types';
import { 
  Type, Highlighter, Paintbrush, FileSignature, Trash2, 
  RotateCw, ZoomIn, ZoomOut, Plus, Sparkles, Check
} from 'lucide-react';

interface PDFEditorProps {
  file: NexusFile;
  onChange: (updates: Partial<NexusFile>) => void;
}

interface Annotation {
  id: string;
  type: 'text' | 'highlight' | 'draw' | 'signature';
  page: number;
  x: number;
  y: number;
  content?: string;
  color?: string;
  width?: number;
  height?: number;
  points?: Array<{ x: number; y: number }>;
}

const PDFEditor: React.FC<PDFEditorProps> = ({ file, onChange }) => {
  const [pages, setPages] = useState<Array<{ id: number; rotate: number }>>([
    { id: 1, rotate: 0 },
    { id: 2, rotate: 0 },
    { id: 3, rotate: 0 }
  ]);
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [zoom, setZoom] = useState<number>(100);
  const [tool, setTool] = useState<'select' | 'text' | 'highlight' | 'draw' | 'signature'>('select');
  const [viewMode, setViewMode] = useState<'native' | 'annotate'>(file.dataUrl ? 'native' : 'annotate');
  const [annotations, setAnnotations] = useState<Annotation[]>([]);
  const [color, setColor] = useState<string>('#4f46e5');
  const [isSigning, setIsSigning] = useState(false);
  const sigCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);

  // Drawing state
  const [isDrawing, setIsDrawing] = useState(false);
  const [currentPoints, setCurrentPoints] = useState<Array<{ x: number; y: number }>>([]);


  const addTextAnnotation = (e: React.MouseEvent<HTMLDivElement>) => {
    if (tool !== 'text') return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;

    const text = prompt("Enter text to add to PDF:", "Sample Text");
    if (!text) return;

    const newAnnotation: Annotation = {
      id: Math.random().toString(36).substring(2, 9),
      type: 'text',
      page: currentPage,
      x,
      y,
      content: text,
      color
    };

    setAnnotations((prev) => [...prev, newAnnotation]);
    setTool('select');
  };

  const handleHighlight = (e: React.MouseEvent<HTMLDivElement>) => {
    if (tool !== 'highlight') return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;

    const newAnnotation: Annotation = {
      id: Math.random().toString(36).substring(2, 9),
      type: 'highlight',
      page: currentPage,
      x: x - 5,
      y: y - 2,
      width: 15,
      height: 4,
      color: '#fbbf24' // Yellow highlighter
    };

    setAnnotations((prev) => [...prev, newAnnotation]);
    setTool('select');
  };

  // Signature handling
  const handleSignatureSave = () => {
    if (!sigCanvasRef.current) return;
    const sigData = sigCanvasRef.current.toDataURL();
    
    const newAnnotation: Annotation = {
      id: Math.random().toString(36).substring(2, 9),
      type: 'signature',
      page: currentPage,
      x: 35,
      y: 75,
      content: sigData
    };

    setAnnotations((prev) => [...prev, newAnnotation]);
    setIsSigning(false);
    setTool('select');
  };

  const clearSignature = () => {
    if (!sigCanvasRef.current) return;
    const ctx = sigCanvasRef.current.getContext('2d');
    if (ctx) ctx.clearRect(0, 0, sigCanvasRef.current.width, sigCanvasRef.current.height);
  };

  const rotatePage = (pageId: number) => {
    setPages((prev) => 
      prev.map((p) => p.id === pageId ? { ...p, rotate: (p.rotate + 90) % 360 } : p)
    );
  };

  const deletePage = (pageId: number) => {
    if (pages.length <= 1) {
      alert("A PDF must contain at least 1 page.");
      return;
    }
    const updated = pages.filter((p) => p.id !== pageId);
    setPages(updated);
    onChange({ pagesCount: updated.length });
    if (currentPage === pageId) {
      setCurrentPage(pages[0].id === pageId ? pages[1].id : pages[0].id);
    }
  };

  const addPage = () => {
    const nextId = Math.max(...pages.map((p) => p.id)) + 1;
    const updated = [...pages, { id: nextId, rotate: 0 }];
    setPages(updated);
    onChange({ pagesCount: updated.length });
  };

  // Drawing logic inside PDF
  const handleDrawStart = (e: React.MouseEvent<HTMLDivElement>) => {
    if (tool !== 'draw') return;
    setIsDrawing(true);
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    setCurrentPoints([{ x, y }]);
  };

  const handleDrawMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!isDrawing || tool !== 'draw') return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    setCurrentPoints((prev) => [...prev, { x, y }]);
  };

  const handleDrawEnd = () => {
    if (!isDrawing) return;
    setIsDrawing(false);
    if (currentPoints.length > 1) {
      const newAnnotation: Annotation = {
        id: Math.random().toString(36).substring(2, 9),
        type: 'draw',
        page: currentPage,
        x: 0,
        y: 0,
        points: currentPoints,
        color
      };
      setAnnotations((prev) => [...prev, newAnnotation]);
    }
    setCurrentPoints([]);
  };

  return (
    <div className="flex flex-col h-full bg-[#0c0d14] overflow-hidden rounded-xl border border-white/5">
      {/* Editor Toolbar */}
      <div className="flex flex-wrap items-center justify-between p-3 bg-[#0f111a] border-b border-white/5 gap-3">
        <div className="flex items-center gap-3">
          {file.dataUrl && (
            <div className="flex items-center gap-1 bg-white/[0.02] border border-white/5 p-1 rounded-lg">
              <button 
                onClick={() => setViewMode('native')}
                className={`px-3 py-1.5 rounded-md text-xs font-semibold flex items-center gap-1 transition-all ${
                  viewMode === 'native' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white'
                }`}
              >
                Original PDF
              </button>
              <button 
                onClick={() => setViewMode('annotate')}
                className={`px-3 py-1.5 rounded-md text-xs font-semibold flex items-center gap-1 transition-all ${
                  viewMode === 'annotate' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white'
                }`}
              >
                Annotator Canvas
              </button>
            </div>
          )}

          {viewMode === 'annotate' && (
            <div className="flex items-center gap-1.5 bg-white/[0.02] border border-white/5 p-1 rounded-lg">
              <button 
                onClick={() => setTool('select')}
                className={`px-3 py-1.5 rounded-md text-xs font-semibold flex items-center gap-1 transition-all ${
                  tool === 'select' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white'
                }`}
              >
                Select
              </button>
              <button 
                onClick={() => setTool('text')}
                className={`px-3 py-1.5 rounded-md text-xs font-semibold flex items-center gap-1 transition-all ${
                  tool === 'text' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white'
                }`}
              >
                <Type className="w-3.5 h-3.5" />
                Add Text
              </button>
              <button 
                onClick={() => setTool('highlight')}
                className={`px-3 py-1.5 rounded-md text-xs font-semibold flex items-center gap-1 transition-all ${
                  tool === 'highlight' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white'
                }`}
              >
                <Highlighter className="w-3.5 h-3.5" />
                Highlight
              </button>
              <button 
                onClick={() => setTool('draw')}
                className={`px-3 py-1.5 rounded-md text-xs font-semibold flex items-center gap-1 transition-all ${
                  tool === 'draw' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white'
                }`}
              >
                <Paintbrush className="w-3.5 h-3.5" />
                Draw
              </button>
              <button 
                onClick={() => setIsSigning(true)}
                className={`px-3 py-1.5 rounded-md text-xs font-semibold flex items-center gap-1 transition-all ${
                  tool === 'signature' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white'
                }`}
              >
                <FileSignature className="w-3.5 h-3.5" />
                Sign
              </button>
            </div>
          )}
        </div>

        <div className="flex items-center gap-2">
          {/* Color Picker */}
          <div className="flex items-center gap-1 bg-white/[0.02] border border-white/5 px-2 py-1 rounded-lg">
            {['#4f46e5', '#ef4444', '#10b981', '#fbbf24', '#ffffff'].map((c) => (
              <button 
                key={c}
                onClick={() => setColor(c)}
                className={`w-4 h-4 rounded-full border transition-all ${
                  color === c ? 'border-white scale-125' : 'border-transparent hover:scale-110'
                }`}
                style={{ backgroundColor: c }}
              />
            ))}
          </div>

          {/* Zoom controls */}
          <div className="flex items-center gap-1 bg-white/[0.02] border border-white/5 p-1 rounded-lg">
            <button onClick={() => setZoom(Math.max(50, zoom - 10))} className="p-1 hover:bg-white/5 rounded text-slate-400 hover:text-white">
              <ZoomOut className="w-3.5 h-3.5" />
            </button>
            <span className="text-[10px] font-mono text-slate-400 px-1">{zoom}%</span>
            <button onClick={() => setZoom(Math.min(200, zoom + 10))} className="p-1 hover:bg-white/5 rounded text-slate-400 hover:text-white">
              <ZoomIn className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Pages Container & Sidebar layout */}
      <div className="flex-1 flex overflow-hidden">
        {/* Left Thumbnails Sidebar */}
        <div className="w-48 bg-[#0b0c12] border-r border-white/5 p-4 flex flex-col gap-4 overflow-y-auto">
          <h4 className="text-[10px] font-bold tracking-wider text-slate-500 uppercase">Pages ({pages.length})</h4>
          <div className="space-y-4">
            {pages.map((p, idx) => (
              <div 
                key={p.id}
                onClick={() => setCurrentPage(p.id)}
                className={`group relative cursor-pointer border rounded-lg p-2 transition-all ${
                  currentPage === p.id 
                    ? 'border-indigo-500 bg-indigo-500/5' 
                    : 'border-white/5 bg-white/[0.01] hover:border-white/10'
                }`}
              >
                {/* Thumbnail Preview Area */}
                <div 
                  className="aspect-[3/4] bg-[#161925] rounded border border-white/5 mb-1.5 flex items-center justify-center text-slate-600 text-xs font-mono select-none overflow-hidden"
                  style={{ transform: `rotate(${p.rotate}deg)` }}
                >
                  Page {p.id}
                </div>
                <div className="flex items-center justify-between text-[10px] text-slate-400">
                  <span>Page {idx + 1}</span>
                  <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button 
                      onClick={(e) => { e.stopPropagation(); rotatePage(p.id); }}
                      className="p-0.5 hover:bg-white/10 rounded text-slate-400 hover:text-white"
                      title="Rotate Page"
                    >
                      <RotateCw className="w-3 h-3" />
                    </button>
                    <button 
                      onClick={(e) => { e.stopPropagation(); deletePage(p.id); }}
                      className="p-0.5 hover:bg-white/10 hover:text-red-400 rounded text-slate-400"
                      title="Delete Page"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
          <button 
            onClick={addPage}
            className="w-full py-2 border border-dashed border-white/10 hover:border-white/20 rounded-lg flex items-center justify-center gap-1 text-[11px] font-semibold text-slate-400 hover:text-white hover:bg-white/[0.02] transition-all mt-2"
          >
            <Plus className="w-3.5 h-3.5" />
            Add Blank Page
          </button>
        </div>

        {/* Center Main Editor View */}
        <div ref={containerRef} className="flex-1 overflow-auto p-8 flex justify-center items-start bg-[#08090e]">
          {viewMode === 'native' && file.dataUrl ? (
            <div className="w-full h-[780px] max-w-4xl bg-white shadow-2xl rounded-lg border border-white/10 overflow-hidden">
              <iframe 
                src={file.dataUrl} 
                className="w-full h-full border-none" 
                title="Native PDF Viewer"
              />
            </div>
          ) : (
            <div 
              className="relative shadow-2xl bg-white text-slate-900 border border-slate-200 transition-all rounded-sm flex-shrink-0"
              style={{ 
                width: `${612 * (zoom / 100)}px`, 
                height: `${792 * (zoom / 100)}px`,
                transform: `rotate(${pages.find(p => p.id === currentPage)?.rotate || 0}deg)`
              }}
              onClick={addTextAnnotation}
              onMouseDown={handleDrawStart}
              onMouseMove={(e) => { handleDrawMove(e); handleHighlight(e); }}
              onMouseUp={handleDrawEnd}
              onMouseLeave={handleDrawEnd}
            >
            {/* Watermark/Mock Content */}
            <div className="absolute inset-0 p-12 flex flex-col justify-between pointer-events-none select-none">
              <div>
                <div className="flex items-center justify-between border-b border-slate-200 pb-4 mb-6">
                  <span className="text-[10px] font-bold tracking-widest text-indigo-600 uppercase">Nexus Doc Engine</span>
                  <span className="text-[9px] text-slate-400 font-mono">ID: {file.id}</span>
                </div>
                <h2 className="text-xl font-bold text-slate-800 leading-tight mb-2">{file.name}</h2>
                <p className="text-[10px] text-slate-500 mb-6">Generated on {file.createdAt.toLocaleDateString()} | Pages: {pages.length}</p>
                
                <div className="space-y-4">
                  <div className="w-full h-2 bg-slate-100 rounded"></div>
                  <div className="w-5/6 h-2 bg-slate-100 rounded"></div>
                  <div className="w-11/12 h-2 bg-slate-100 rounded"></div>
                  <div className="w-4/5 h-2 bg-slate-100 rounded"></div>
                </div>

                <div className="mt-8 border border-indigo-100 bg-indigo-50/50 p-4 rounded-lg">
                  <h4 className="text-xs font-bold text-indigo-900 flex items-center gap-1 mb-1">
                    <Sparkles className="w-3.5 h-3.5" />
                    AI Overview Suggestion
                  </h4>
                  <p className="text-[10px] text-indigo-700 leading-relaxed">
                    This file represents an active project file uploaded to Nexus Converter. You can use the top toolbar elements to draw, highlight paragraphs, add custom notes, or sign directly.
                  </p>
                </div>
              </div>
              <div className="border-t border-slate-200 pt-4 flex items-center justify-between text-[9px] text-slate-400">
                <span>CONFIDENTIAL - FOR REVIEW ONLY</span>
                <span>Page {pages.findIndex(p => p.id === currentPage) + 1} of {pages.length}</span>
              </div>
            </div>

            {/* Rendering Annotations Layer */}
            {annotations
              .filter((a) => a.page === currentPage)
              .map((a) => {
                if (a.type === 'text') {
                  return (
                    <div 
                      key={a.id} 
                      className="absolute px-1 text-sm font-semibold select-text" 
                      style={{ left: `${a.x}%`, top: `${a.y}%`, color: a.color }}
                    >
                      {a.content}
                    </div>
                  );
                }
                if (a.type === 'highlight') {
                  return (
                    <div 
                      key={a.id} 
                      className="absolute rounded opacity-40 mix-blend-multiply" 
                      style={{ 
                        left: `${a.x}%`, 
                        top: `${a.y}%`, 
                        width: `${a.width}%`, 
                        height: `${a.height}%`, 
                        backgroundColor: a.color 
                      }}
                    />
                  );
                }
                if (a.type === 'signature') {
                  return (
                    <img 
                      key={a.id}
                      src={a.content}
                      alt="Signature"
                      className="absolute w-24 h-12 object-contain pointer-events-none"
                      style={{ left: `${a.x}%`, top: `${a.y}%` }}
                    />
                  );
                }
                if (a.type === 'draw' && a.points) {
                  return (
                    <svg key={a.id} className="absolute inset-0 w-full h-full pointer-events-none">
                      <polyline
                        points={a.points.map(p => `${p.x * 6.12 * (zoom/100)},${p.y * 7.92 * (zoom/100)}`).join(' ')}
                        fill="none"
                        stroke={a.color}
                        strokeWidth="2.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  );
                }
                return null;
              })}

            {/* Current draw feedback svg */}
            {isDrawing && currentPoints.length > 1 && (
              <svg className="absolute inset-0 w-full h-full pointer-events-none">
                <polyline
                  points={currentPoints.map(p => `${p.x * 6.12 * (zoom/100)},${p.y * 7.92 * (zoom/100)}`).join(' ')}
                  fill="none"
                  stroke={color}
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            )}
            </div>
          )}
        </div>
      </div>

      {/* Signature Capture Modal */}
      {isSigning && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
          <div className="bg-[#0f1224] border border-white/10 rounded-2xl p-6 w-full max-w-sm shadow-2xl flex flex-col">
            <h3 className="text-sm font-bold text-white mb-1 flex items-center gap-1.5">
              <FileSignature className="w-4 h-4 text-indigo-400" />
              Draw Your Signature
            </h3>
            <p className="text-[10px] text-slate-500 mb-4">Draw below. We will output this as a transparent signature object.</p>
            
            <div className="bg-white rounded-lg overflow-hidden border border-white/10 h-32 relative mb-4">
              <canvas 
                ref={sigCanvasRef}
                width={336}
                height={128}
                className="w-full h-full cursor-crosshair bg-white"
                onMouseDown={(e) => {
                  if (!sigCanvasRef.current) return;
                  const ctx = sigCanvasRef.current.getContext('2d');
                  if (!ctx) return;
                  ctx.lineWidth = 2.5;
                  ctx.lineCap = 'round';
                  ctx.strokeStyle = '#000000';
                  ctx.beginPath();
                  const rect = sigCanvasRef.current.getBoundingClientRect();
                  ctx.moveTo(e.clientX - rect.left, e.clientY - rect.top);
                  
                  const handleMove = (mv: MouseEvent) => {
                    ctx.lineTo(mv.clientX - rect.left, mv.clientY - rect.top);
                    ctx.stroke();
                  };
                  const handleUp = () => {
                    window.removeEventListener('mousemove', handleMove);
                    window.removeEventListener('mouseup', handleUp);
                  };
                  window.addEventListener('mousemove', handleMove);
                  window.addEventListener('mouseup', handleUp);
                }}
              />
            </div>

            <div className="flex items-center justify-between text-xs">
              <button 
                onClick={clearSignature}
                className="px-3 py-1.5 rounded bg-white/5 border border-white/5 text-slate-400 hover:text-white"
              >
                Clear
              </button>
              <div className="flex items-center gap-2">
                <button 
                  onClick={() => setIsSigning(false)}
                  className="px-3 py-1.5 rounded hover:bg-white/5 text-slate-400"
                >
                  Cancel
                </button>
                <button 
                  onClick={handleSignatureSave}
                  className="px-3 py-1.5 rounded bg-indigo-600 hover:bg-indigo-700 text-white font-semibold flex items-center gap-1 shadow-lg"
                >
                  <Check className="w-3.5 h-3.5" />
                  Apply
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};

export default PDFEditor;
