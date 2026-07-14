import React, { useState, useEffect } from 'react';
import type { NexusFile } from '../../types';
import { 
  Play, Pause, Volume2, Music, Sparkles, Radio 
} from 'lucide-react';

interface AudioEditorProps {
  file: NexusFile;
  onChange: (updates: Partial<NexusFile>) => void;
}

const AudioEditor: React.FC<AudioEditorProps> = ({ file, onChange }) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration] = useState(195); // 3:15 minutes mock
  const [trimStart, setTrimStart] = useState(20);
  const [trimEnd, setTrimEnd] = useState(165);
  
  const [volume, setVolume] = useState(100);
  const [fadeIn, setFadeIn] = useState(2);
  const [fadeOut, setFadeOut] = useState(3);



  // Equalizers
  const [eqBass, setEqBass] = useState(0);
  const [eqMid, setEqMid] = useState(0);
  const [eqTreble, setEqTreble] = useState(0);

  // AI states
  const [aiProcessing, setAiProcessing] = useState<string | null>(null);

  useEffect(() => {
    let interval: any = null;
    if (isPlaying) {
      interval = setInterval(() => {
        setCurrentTime((prev) => {
          if (prev >= trimEnd) return trimStart;
          return prev + 1;
        });
      }, 1000);
    } else {
      clearInterval(interval);
    }
    return () => clearInterval(interval);
  }, [isPlaying, trimEnd, trimStart]);

  const handleTimelineClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const clickX = e.clientX - rect.left;
    const clickedSec = Math.floor((clickX / rect.width) * duration);
    setCurrentTime(Math.max(trimStart, Math.min(trimEnd, clickedSec)));
  };

  const handleAiAction = (action: string) => {
    setAiProcessing(action);
    setTimeout(() => {
      setAiProcessing(null);
      alert(`AI Audio filter applied: "${action}" successfully enhanced waveform!`);
    }, 1800);
  };

  const formatTime = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  return (
    <div className="flex flex-col h-full bg-[#0c0d14] overflow-hidden rounded-xl border border-white/5">
      {/* Audio Toolbar */}
      <div className="flex flex-wrap items-center justify-between p-3 bg-[#0f111a] border-b border-white/5 gap-3">
        <div className="flex items-center gap-1.5 bg-white/[0.02] border border-white/5 p-1 rounded-lg">
          <button 
            onClick={() => setIsPlaying(!isPlaying)}
            className="p-1.5 hover:bg-white/5 rounded text-slate-400 hover:text-white transition-all"
            title={isPlaying ? "Pause" : "Play"}
          >
            {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 fill-slate-400" />}
          </button>
          
          <div className="flex items-center gap-1.5 px-2">
            <Volume2 className="w-4 h-4 text-slate-500" />
            <input 
              type="range" 
              min="0" 
              max="200" 
              value={volume} 
              onChange={(e) => { setVolume(parseInt(e.target.value)); onChange({}); }} 
              className="w-20 accent-indigo-500 h-1" 
              title="Volume Boost"
            />
            <span className="text-[10px] font-mono text-slate-400 w-8">{volume}%</span>
          </div>
        </div>

        {/* AI Enhancers */}
        <div className="flex items-center gap-2">
          <button 
            onClick={() => handleAiAction('De-Noise Waveform')}
            className="flex items-center gap-1 px-3 py-1.5 rounded bg-indigo-600/10 border border-indigo-500/20 text-xs font-semibold text-indigo-300 hover:text-white transition-all"
          >
            <Sparkles className="w-3.5 h-3.5 text-yellow-400 animate-pulse" />
            Noise Removal
          </button>
          
          <button 
            onClick={() => handleAiAction('Clarify Voice Vocals')}
            className="flex items-center gap-1 px-3 py-1.5 rounded bg-indigo-600/10 border border-indigo-500/20 text-xs font-semibold text-indigo-300 hover:text-white transition-all"
          >
            <Radio className="w-3.5 h-3.5 text-indigo-400" />
            Voice Boost
          </button>
        </div>
      </div>

      <div className="flex-1 flex overflow-hidden">
        
        {/* Left Parameter Panel */}
        <div className="w-64 bg-[#0b0c12] border-r border-white/5 p-4 flex flex-col gap-4 overflow-y-auto">
          {/* Trim Boundaries */}
          <div>
            <h4 className="text-[10px] font-bold tracking-wider text-slate-500 uppercase mb-3">Trim boundaries</h4>
            <div className="space-y-3.5 text-xs">
              <div>
                <div className="flex justify-between mb-1 text-slate-400">
                  <span>Trim Start</span>
                  <span className="font-mono text-slate-200">{formatTime(trimStart)}</span>
                </div>
                <input 
                  type="range" 
                  min="0" 
                  max={trimEnd - 10} 
                  value={trimStart} 
                  onChange={(e) => {
                    const val = parseInt(e.target.value);
                    setTrimStart(val);
                    if (currentTime < val) setCurrentTime(val);
                  }} 
                  className="w-full accent-indigo-500" 
                />
              </div>

              <div>
                <div className="flex justify-between mb-1 text-slate-400">
                  <span>Trim End</span>
                  <span className="font-mono text-slate-200">{formatTime(trimEnd)}</span>
                </div>
                <input 
                  type="range" 
                  min={trimStart + 10} 
                  max={duration} 
                  value={trimEnd} 
                  onChange={(e) => {
                    const val = parseInt(e.target.value);
                    setTrimEnd(val);
                    if (currentTime > val) setCurrentTime(val);
                  }} 
                  className="w-full accent-indigo-500" 
                />
              </div>
            </div>
          </div>

          <span className="w-full h-px bg-white/5" />

          {/* Fade sliders */}
          <div>
            <h4 className="text-[10px] font-bold tracking-wider text-slate-500 uppercase mb-3">Fade Effects</h4>
            <div className="space-y-3.5 text-xs">
              <div>
                <div className="flex justify-between mb-1 text-slate-400">
                  <span>Fade In</span>
                  <span className="font-semibold text-slate-300">{fadeIn}s</span>
                </div>
                <input type="range" min="0" max="10" value={fadeIn} onChange={(e) => setFadeIn(parseInt(e.target.value))} className="w-full accent-indigo-500" />
              </div>
              
              <div>
                <div className="flex justify-between mb-1 text-slate-400">
                  <span>Fade Out</span>
                  <span className="font-semibold text-slate-300">{fadeOut}s</span>
                </div>
                <input type="range" min="0" max="10" value={fadeOut} onChange={(e) => setFadeOut(parseInt(e.target.value))} className="w-full accent-indigo-500" />
              </div>
            </div>
          </div>

          <span className="w-full h-px bg-white/5" />

          {/* Audio Equalizer */}
          <div>
            <h4 className="text-[10px] font-bold tracking-wider text-slate-500 uppercase mb-3">Equalizer</h4>
            <div className="space-y-3.5 text-xs">
              <div>
                <div className="flex justify-between mb-1 text-slate-400">
                  <span>Bass</span>
                  <span className="font-semibold text-slate-300">{eqBass > 0 ? `+${eqBass}` : eqBass} dB</span>
                </div>
                <input type="range" min="-12" max="12" value={eqBass} onChange={(e) => setEqBass(parseInt(e.target.value))} className="w-full accent-indigo-500" />
              </div>

              <div>
                <div className="flex justify-between mb-1 text-slate-400">
                  <span>Mid-tone</span>
                  <span className="font-semibold text-slate-300">{eqMid > 0 ? `+${eqMid}` : eqMid} dB</span>
                </div>
                <input type="range" min="-12" max="12" value={eqMid} onChange={(e) => setEqMid(parseInt(e.target.value))} className="w-full accent-indigo-500" />
              </div>

              <div>
                <div className="flex justify-between mb-1 text-slate-400">
                  <span>Treble</span>
                  <span className="font-semibold text-slate-300">{eqTreble > 0 ? `+${eqTreble}` : eqTreble} dB</span>
                </div>
                <input type="range" min="-12" max="12" value={eqTreble} onChange={(e) => setEqTreble(parseInt(e.target.value))} className="w-full accent-indigo-500" />
              </div>
            </div>
          </div>
        </div>

        {/* Center Audio Waveform display */}
        <div className="flex-1 overflow-auto bg-[#08090e] p-8 flex flex-col items-center justify-center gap-6 relative">
          
          <div className="w-[500px] bg-slate-950/80 border border-white/10 rounded-xl p-8 flex flex-col gap-4 shadow-2xl relative">
            <div className="flex items-center gap-3">
              <div className="p-3 bg-indigo-600/10 border border-indigo-500/20 text-indigo-400 rounded-lg">
                <Music className="w-6 h-6 animate-pulse" />
              </div>
              <div className="text-left">
                <h3 className="text-sm font-bold text-white truncate max-w-[320px]">{file.name}</h3>
                <span className="text-[9px] font-mono text-slate-500 uppercase">Audio Track | {(file.size / 1024 / 1024).toFixed(2)} MB</span>
              </div>
            </div>

            {/* Audio Waveform simulation SVG */}
            <div 
              onClick={handleTimelineClick}
              className="h-32 bg-[#090b13] border border-white/5 rounded-lg flex items-end gap-[3px] px-4 cursor-pointer relative overflow-hidden"
            >
              {Array.from({ length: 70 }).map((_, i) => {
                const heightVal = 10 + Math.abs(Math.sin(i / 3) * Math.cos(i / 1.5) * 80);
                const isSelected = i >= Math.floor((trimStart / duration) * 70) && i <= Math.floor((trimEnd / duration) * 70);
                
                return (
                  <div 
                    key={i} 
                    className={`flex-1 rounded-t-sm transition-all ${
                      isSelected 
                        ? 'bg-gradient-to-t from-indigo-600 to-indigo-400 opacity-80' 
                        : 'bg-white/10'
                    }`}
                    style={{ height: `${heightVal}%` }}
                  />
                );
              })}

              {/* Play pointer overlay */}
              <div 
                className="absolute w-0.5 h-full bg-pink-500 shadow z-10 pointer-events-none"
                style={{ left: `${(currentTime / duration) * 100}%` }}
              />
            </div>

            <div className="flex justify-between items-center text-xs text-slate-400 font-mono">
              <span>{formatTime(currentTime)}</span>
              <span>{formatTime(trimEnd - trimStart)} (Selected)</span>
              <span>{formatTime(duration)}</span>
            </div>
          </div>

          {/* AI Loader Overlay */}
          {aiProcessing && (
            <div className="absolute inset-0 bg-black/80 backdrop-blur-md flex flex-col items-center justify-center gap-3">
              <div className="w-10 h-10 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin"></div>
              <span className="text-xs text-slate-300 font-medium animate-pulse">AI Filter: Processing {aiProcessing}...</span>
            </div>
          )}

        </div>
      </div>

    </div>
  );
};

export default AudioEditor;
