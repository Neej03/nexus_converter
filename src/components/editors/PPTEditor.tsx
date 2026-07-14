import React, { useState } from 'react';
import type { NexusFile } from '../../types';
import { 
  Plus, Trash2, Copy, Layers, Palette, 
  Square, MessageSquare
} from 'lucide-react';

interface PPTEditorProps {
  file: NexusFile;
  onChange: (updates: Partial<NexusFile>) => void;
}

interface Slide {
  id: string;
  title: string;
  content: string;
  notes: string;
  theme: 'dark' | 'light' | 'indigo' | 'sunset';
  layout: 'title' | 'content' | 'two-columns' | 'stat';
  elements: Array<{ type: 'shape' | 'icon'; shape: 'circle' | 'square'; x: number; y: number; color: string }>;
}

const PPTEditor: React.FC<PPTEditorProps> = ({ file, onChange }) => {
  const [slides, setSlides] = useState<Slide[]>([
    {
      id: 's1',
      title: 'Nexus Converter: Product Launch',
      content: 'A comprehensive universal workspace for files, images, code, and documents.',
      notes: 'Introduce the core concept. Keep it under 2 minutes.',
      theme: 'indigo',
      layout: 'title',
      elements: []
    },
    {
      id: 's2',
      title: 'Market Opportunity',
      content: 'Traditional platforms require 5 different subscriptions (Adobe, Office 365, Canva, TinyWow, CloudConvert). We unify them all.',
      notes: 'Highlight cost savings and seamless workflows.',
      theme: 'dark',
      layout: 'content',
      elements: [
        { type: 'shape', shape: 'circle', x: 80, y: 30, color: '#ec4899' }
      ]
    },
    {
      id: 's3',
      title: 'Core Architecture',
      content: 'Built using secure WASM sandboxed runtimes (FFmpeg, PDF-lib) combined with intelligent local models.',
      notes: 'Brief explanation of offline-first capabilities.',
      theme: 'sunset',
      layout: 'stat',
      elements: []
    }
  ]);
  const [activeSlideId, setActiveSlideId] = useState<string>('s1');



  const activeSlide = slides.find(s => s.id === activeSlideId) || slides[0];

  const updateActiveSlide = (updates: Partial<Slide>) => {
    setSlides(prev => 
      prev.map(s => s.id === activeSlideId ? { ...s, ...updates } : s)
    );
  };

  const addSlide = () => {
    const newId = Math.random().toString(36).substring(2, 9);
    const newSlide: Slide = {
      id: newId,
      title: 'New Slide',
      content: 'Double-click to write content here.',
      notes: '',
      theme: 'light',
      layout: 'content',
      elements: []
    };
    const updated = [...slides, newSlide];
    setSlides(updated);
    onChange({ pagesCount: updated.length });
    setActiveSlideId(newId);
  };

  const duplicateSlide = (slide: Slide) => {
    const newId = Math.random().toString(36).substring(2, 9);
    const duplicated: Slide = {
      ...slide,
      id: newId,
      title: `${slide.title} (Copy)`
    };
    const idx = slides.findIndex(s => s.id === slide.id);
    const copy = [...slides];
    copy.splice(idx + 1, 0, duplicated);
    setSlides(copy);
    onChange({ pagesCount: copy.length });
    setActiveSlideId(newId);
  };

  const deleteSlide = (id: string) => {
    if (slides.length <= 1) {
      alert("A presentation must have at least 1 slide.");
      return;
    }
    const updated = slides.filter(s => s.id !== id);
    setSlides(updated);
    onChange({ pagesCount: updated.length });
    if (activeSlideId === id) {
      setActiveSlideId(slides[0].id === id ? slides[1].id : slides[0].id);
    }
  };

  const addShape = (shape: 'circle' | 'square') => {
    const newElement = {
      type: 'shape' as const,
      shape,
      x: 30 + Math.random() * 40,
      y: 30 + Math.random() * 40,
      color: activeSlide.theme === 'light' ? '#6366f1' : '#f472b6'
    };
    updateActiveSlide({
      elements: [...activeSlide.elements, newElement]
    });
  };

  const getThemeClasses = (theme: string) => {
    switch (theme) {
      case 'dark':
        return 'bg-[#0f172a] text-slate-100 border-indigo-500/20';
      case 'indigo':
        return 'bg-gradient-to-br from-indigo-900 to-slate-900 text-indigo-100 border-indigo-400/20';
      case 'sunset':
        return 'bg-gradient-to-br from-pink-900 via-purple-900 to-indigo-900 text-pink-100 border-pink-400/20';
      case 'light':
      default:
        return 'bg-white text-slate-800 border-slate-200';
    }
  };

  return (
    <div className="flex flex-col h-full bg-[#0c0d14] overflow-hidden rounded-xl border border-white/5">
      {/* Presentation Toolbar */}
      <div className="flex flex-wrap items-center justify-between p-3 bg-[#0f111a] border-b border-white/5 gap-3">
        <div className="flex items-center gap-1.5 bg-white/[0.02] border border-white/5 p-1 rounded-lg">
          <button 
            onClick={() => addShape('circle')}
            className="px-2.5 py-1.5 rounded hover:bg-white/5 text-xs text-slate-400 hover:text-white flex items-center gap-1 font-semibold"
          >
            <Square className="w-3.5 h-3.5 rounded-full" />
            + Circle
          </button>
          <button 
            onClick={() => addShape('square')}
            className="px-2.5 py-1.5 rounded hover:bg-white/5 text-xs text-slate-400 hover:text-white flex items-center gap-1 font-semibold"
          >
            <Square className="w-3.5 h-3.5" />
            + Square
          </button>
        </div>

        <div className="flex items-center gap-2">
          {/* Theme Selector */}
          <div className="flex items-center gap-1 bg-white/[0.02] border border-white/5 px-2 py-1 rounded-lg">
            <Palette className="w-3.5 h-3.5 text-slate-500" />
            {['light', 'dark', 'indigo', 'sunset'].map((t) => (
              <button 
                key={t}
                onClick={() => updateActiveSlide({ theme: t as any })}
                className={`text-[9px] uppercase px-1.5 py-0.5 rounded font-bold transition-all ${
                  activeSlide.theme === t 
                    ? 'bg-indigo-600 text-white' 
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                {t}
              </button>
            ))}
          </div>

          {/* Layout Selector */}
          <div className="flex items-center gap-1 bg-white/[0.02] border border-white/5 px-2 py-1 rounded-lg">
            <Layers className="w-3.5 h-3.5 text-slate-500" />
            {['title', 'content', 'stat'].map((l) => (
              <button 
                key={l}
                onClick={() => updateActiveSlide({ layout: l as any })}
                className={`text-[9px] uppercase px-1.5 py-0.5 rounded font-bold transition-all ${
                  activeSlide.layout === l 
                    ? 'bg-indigo-600 text-white' 
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                {l}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Slide Deck Workspace */}
      <div className="flex-1 flex overflow-hidden">
        {/* Left Thumbnails Sidebar */}
        <div className="w-48 bg-[#0b0c12] border-r border-white/5 p-4 flex flex-col gap-4 overflow-y-auto">
          <h4 className="text-[10px] font-bold tracking-wider text-slate-500 uppercase">Slides ({slides.length})</h4>
          <div className="space-y-4">
            {slides.map((s, idx) => (
              <div 
                key={s.id}
                onClick={() => setActiveSlideId(s.id)}
                className={`group relative cursor-pointer border rounded-lg p-1.5 transition-all ${
                  activeSlideId === s.id 
                    ? 'border-indigo-500 bg-indigo-500/5' 
                    : 'border-white/5 bg-white/[0.01] hover:border-white/10'
                }`}
              >
                {/* Thumbnail Slide Preview */}
                <div className={`aspect-[16/9] rounded-md border flex flex-col justify-between p-2 select-none overflow-hidden text-left ${getThemeClasses(s.theme)}`}>
                  <div className="text-[7px] font-bold truncate">{s.title || 'Untitled'}</div>
                  <div className="text-[5px] opacity-60 leading-normal line-clamp-2">{s.content}</div>
                  <div className="text-[4px] font-mono text-right opacity-30 mt-1">Slide {idx + 1}</div>
                </div>

                <div className="flex items-center justify-between text-[10px] text-slate-400 mt-1.5">
                  <span>Slide {idx + 1}</span>
                  <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button 
                      onClick={(e) => { e.stopPropagation(); duplicateSlide(s); }}
                      className="p-0.5 hover:bg-white/10 rounded text-slate-400 hover:text-white"
                      title="Duplicate Slide"
                    >
                      <Copy className="w-3 h-3" />
                    </button>
                    <button 
                      onClick={(e) => { e.stopPropagation(); deleteSlide(s.id); }}
                      className="p-0.5 hover:bg-white/10 hover:text-red-400 rounded text-slate-400"
                      title="Delete Slide"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
          <button 
            onClick={addSlide}
            className="w-full py-2 border border-dashed border-white/10 hover:border-white/20 rounded-lg flex items-center justify-center gap-1 text-[11px] font-semibold text-slate-400 hover:text-white hover:bg-white/[0.02] transition-all mt-2"
          >
            <Plus className="w-3.5 h-3.5" />
            Add Slide
          </button>
        </div>

        {/* Center Main Presentation Slide Board */}
        <div className="flex-1 overflow-auto p-8 bg-[#08090e] flex flex-col items-center justify-start gap-4">
          <div 
            className={`w-[640px] aspect-[16/9] shadow-2xl rounded-lg border p-10 flex flex-col justify-between relative transition-all text-left overflow-hidden ${getThemeClasses(activeSlide.theme)}`}
            id="active-presentation-slide"
          >
            {/* Background elements */}
            {activeSlide.elements.map((el, i) => (
              <div 
                key={i} 
                className="absolute shadow-lg pointer-events-none"
                style={{ 
                  left: `${el.x}%`, 
                  top: `${el.y}%`, 
                  width: el.shape === 'circle' ? '48px' : '48px', 
                  height: '48px',
                  borderRadius: el.shape === 'circle' ? '50%' : '8px',
                  backgroundColor: el.color,
                  opacity: 0.6
                }}
              />
            ))}

            {/* Slide Content Layout Switcher */}
            {activeSlide.layout === 'title' && (
              <div className="my-auto text-center flex flex-col items-center justify-center">
                <input 
                  type="text" 
                  value={activeSlide.title}
                  onChange={(e) => updateActiveSlide({ title: e.target.value })}
                  className="w-full text-3xl font-extrabold bg-transparent border-b border-transparent hover:border-indigo-500/20 focus:border-indigo-500 text-center outline-none transition-all py-1"
                />
                <textarea 
                  value={activeSlide.content}
                  onChange={(e) => updateActiveSlide({ content: e.target.value })}
                  rows={2}
                  className="w-full text-sm opacity-80 mt-4 bg-transparent border border-transparent hover:border-indigo-500/20 focus:border-indigo-500 text-center outline-none resize-none transition-all py-1"
                />
              </div>
            )}

            {activeSlide.layout === 'content' && (
              <div className="flex flex-col h-full justify-between">
                <div>
                  <input 
                    type="text" 
                    value={activeSlide.title}
                    onChange={(e) => updateActiveSlide({ title: e.target.value })}
                    className="w-full text-2xl font-bold bg-transparent border-b border-transparent hover:border-indigo-500/20 focus:border-indigo-500 outline-none transition-all py-1 mb-4"
                  />
                  <textarea 
                    value={activeSlide.content}
                    onChange={(e) => updateActiveSlide({ content: e.target.value })}
                    rows={6}
                    className="w-full text-xs leading-relaxed opacity-85 bg-transparent border border-transparent hover:border-indigo-500/20 focus:border-indigo-500 outline-none resize-none transition-all p-1"
                  />
                </div>
              </div>
            )}

            {activeSlide.layout === 'stat' && (
              <div className="my-auto grid grid-cols-5 items-center gap-6">
                <div className="col-span-3">
                  <input 
                    type="text" 
                    value={activeSlide.title}
                    onChange={(e) => updateActiveSlide({ title: e.target.value })}
                    className="w-full text-xl font-bold bg-transparent border-b border-transparent hover:border-indigo-500/20 focus:border-indigo-500 outline-none transition-all py-1 mb-2"
                  />
                  <textarea 
                    value={activeSlide.content}
                    onChange={(e) => updateActiveSlide({ content: e.target.value })}
                    rows={4}
                    className="w-full text-[11px] leading-relaxed opacity-75 bg-transparent border border-transparent hover:border-indigo-500/20 focus:border-indigo-500 outline-none resize-none transition-all p-1"
                  />
                </div>
                <div className="col-span-2 text-center p-6 border-l border-white/10 flex flex-col justify-center">
                  <span className="text-4xl md:text-5xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-pink-400 to-indigo-400 glow-text-indigo">
                    99.8%
                  </span>
                  <span className="text-[10px] uppercase font-bold tracking-wider opacity-60 mt-1">Accuracy Rating</span>
                </div>
              </div>
            )}

            {/* Slide Footer */}
            <div className="flex items-center justify-between text-[9px] opacity-40 border-t border-white/5 pt-3">
              <span>{file.name}</span>
              <span>Slide {slides.findIndex(s => s.id === activeSlideId) + 1} of {slides.length}</span>
            </div>
          </div>

          {/* Speaker Notes */}
          <div className="w-[640px] bg-[#0d0e15] border border-white/5 rounded-lg p-4 flex flex-col gap-2">
            <h4 className="text-[10px] font-bold text-slate-500 uppercase flex items-center gap-1.5">
              <MessageSquare className="w-3.5 h-3.5" />
              Speaker Notes
            </h4>
            <textarea 
              value={activeSlide.notes}
              onChange={(e) => updateActiveSlide({ notes: e.target.value })}
              placeholder="Add speaker notes for this slide..."
              rows={2}
              className="w-full bg-white/[0.02] border border-white/5 rounded-lg p-2.5 text-xs text-slate-300 outline-none focus:border-indigo-500 transition-all resize-none font-sans"
            />
          </div>
        </div>
      </div>

    </div>
  );
};

export default PPTEditor;
