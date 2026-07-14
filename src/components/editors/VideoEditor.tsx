import React, { useState, useEffect } from 'react';
import type { NexusFile } from '../../types';
import { 
  Play, Pause, Volume2, VolumeX, Sparkles, Video 
} from 'lucide-react';

interface VideoEditorProps {
  file: NexusFile;
  onChange: (updates: Partial<NexusFile>) => void;
}

const VideoEditor: React.FC<VideoEditorProps> = ({ file, onChange }) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration] = useState(124); // 2:04 mock duration
  const [trimStart, setTrimStart] = useState(15);


  const [trimEnd, setTrimEnd] = useState(105);
  const [speed, setSpeed] = useState('1.0');
  const [audioMute, setAudioMute] = useState(false);
  const [resolution, setResolution] = useState('1080p');
  
  // AI Captions
  const [showCaptions, setShowCaptions] = useState(false);
  const [aiGenerating, setAiGenerating] = useState(false);

  // Auto increment timeline when playing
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

  const generateAutoCaptions = () => {
    setAiGenerating(true);
    setTimeout(() => {
      setAiGenerating(false);
      setShowCaptions(true);
    }, 2200);
  };

  const formatTime = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  const getActiveCaption = () => {
    if (currentTime >= 15 && currentTime < 30) {
      return "Hello and welcome to the project demonstration of the Nexus Converter framework!";
    }
    if (currentTime >= 30 && currentTime < 55) {
      return "In this section, we showcase how we transcode files directly inside the browser using secure local compilers.";
    }
    if (currentTime >= 55 && currentTime < 85) {
      return "You can notice that the rendering pipelines are responsive, optimized, and built for complex operations.";
    }
    if (currentTime >= 85) {
      return "Don't forget to export your final product with AI-enhanced upscaling options.";
    }
    return "";
  };

  return (
    <div className="flex flex-col h-full bg-[#0c0d14] overflow-hidden rounded-xl border border-white/5">
      {/* Video Toolbar */}
      <div className="flex flex-wrap items-center justify-between p-3 bg-[#0f111a] border-b border-white/5 gap-3">
        <div className="flex items-center gap-1.5 bg-white/[0.02] border border-white/5 p-1 rounded-lg">
          <button 
            onClick={() => setIsPlaying(!isPlaying)}
            className="p-1.5 hover:bg-white/5 rounded text-slate-400 hover:text-white transition-all"
            title={isPlaying ? "Pause" : "Play"}
          >
            {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 fill-slate-400" />}
          </button>
          
          <button 
            onClick={() => setAudioMute(!audioMute)}
            className="p-1.5 hover:bg-white/5 rounded text-slate-400 hover:text-white transition-all"
            title={audioMute ? "Unmute" : "Mute"}
          >
            {audioMute ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
          </button>

          <span className="w-px h-5 bg-white/5 mx-1" />

          {/* Speed Selector */}
          <select 
            value={speed}
            onChange={(e) => setSpeed(e.target.value)}
            className="px-2 py-1 rounded bg-transparent border-0 text-xs text-slate-300 font-semibold focus:outline-none hover:bg-white/5 cursor-pointer"
            title="Playback Speed"
          >
            <option value="0.5" className="bg-[#0f111a]">0.5x</option>
            <option value="1.0" className="bg-[#0f111a]">1.0x</option>
            <option value="1.5" className="bg-[#0f111a]">1.5x</option>
            <option value="2.0" className="bg-[#0f111a]">2.0x</option>
          </select>
        </div>

        {/* AI Captioning */}
        <div className="flex items-center gap-2">
          <button 
            onClick={generateAutoCaptions}
            disabled={aiGenerating}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-600/10 border border-indigo-500/20 text-xs font-semibold text-indigo-300 hover:text-white transition-all disabled:opacity-50"
          >
            <Sparkles className="w-3.5 h-3.5 text-yellow-400 animate-pulse" />
            {aiGenerating ? "Transcribing Speech..." : "AI Auto Captions"}
          </button>

          <select 
            value={resolution}
            onChange={(e) => { setResolution(e.target.value); onChange({}); }}
            className="px-2.5 py-1.5 rounded bg-white/5 border border-white/5 text-xs text-slate-300 font-semibold focus:outline-none hover:bg-white/10 cursor-pointer"
          >
            <option value="1080p" className="bg-[#0f111a]">1080p FHD</option>
            <option value="720p" className="bg-[#0f111a]">720p HD</option>
            <option value="480p" className="bg-[#0f111a]">480p SD</option>
          </select>
        </div>
      </div>

      <div className="flex-1 flex overflow-hidden">
        
        {/* Left Side Options */}
        <div className="w-60 bg-[#0b0c12] border-r border-white/5 p-4 flex flex-col gap-4 overflow-y-auto">
          <h4 className="text-[10px] font-bold tracking-wider text-slate-500 uppercase">Trim Boundaries</h4>
          
          <div className="space-y-4 text-xs">
            <div>
              <div className="flex justify-between mb-1.5 text-slate-400">
                <span>Start Point</span>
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
              <div className="flex justify-between mb-1.5 text-slate-400">
                <span>End Point</span>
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

            <span className="w-full h-px bg-white/5 block" />
            
            <div>
              <h5 className="text-[10px] font-bold text-slate-500 uppercase mb-2">Video Info</h5>
              <div className="space-y-1.5 text-[10px] text-slate-400 font-mono">
                <div className="flex justify-between"><span>Format:</span><span className="text-slate-200">MP4 / H264</span></div>
                <div className="flex justify-between"><span>Original Size:</span><span className="text-slate-200">{(file.size / 1024 / 1024).toFixed(1)} MB</span></div>
                <div className="flex justify-between"><span>Duration:</span><span className="text-slate-200">{formatTime(duration)}</span></div>
                <div className="flex justify-between"><span>Trimmed:</span><span className="text-indigo-400 font-semibold">{formatTime(trimEnd - trimStart)}</span></div>
              </div>
            </div>
          </div>
        </div>

        {/* Center Video Workspace */}
        <div className="flex-1 overflow-auto bg-[#08090e] p-8 flex flex-col items-center justify-center gap-6 relative">
          
          {/* Main Video Canvas Screen */}
          <div className="w-[500px] aspect-[16/9] bg-slate-950 border border-white/10 rounded-lg relative overflow-hidden flex items-center justify-center shadow-2xl">
            {/* Visualizer Background */}
            <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-indigo-950/40 via-slate-950 to-pink-950/20">
              <Video className="w-16 h-16 text-white/10" />
            </div>

            {/* Simulated Frame/Animation */}
            {isPlaying && (
              <div className="absolute inset-0 flex items-center justify-center pointer-events-none select-none">
                <div className="w-48 h-48 bg-indigo-500/10 rounded-full blur-2xl animate-pulse"></div>
              </div>
            )}

            {/* Captions Overlay */}
            {showCaptions && getActiveCaption() && (
              <div className="absolute bottom-6 left-6 right-6 text-center z-10 pointer-events-none">
                <span className="bg-black/85 text-slate-100 text-xs px-3 py-1.5 rounded-lg border border-white/5 shadow-lg select-text">
                  {getActiveCaption()}
                </span>
              </div>
            )}

            {/* Frame metadata indicators */}
            <div className="absolute top-4 left-4 bg-black/60 px-2 py-0.5 rounded text-[9px] font-mono text-indigo-400 border border-white/5">
              LIVE PREVIEW - RESOLUTION: {resolution}
            </div>
            <div className="absolute top-4 right-4 bg-black/60 px-2 py-0.5 rounded text-[9px] font-mono text-slate-400 border border-white/5 flex items-center gap-1">
              <span className={`w-1.5 h-1.5 rounded-full ${isPlaying ? 'bg-red-500 animate-ping' : 'bg-slate-500'}`}></span>
              {formatTime(currentTime)} / {formatTime(duration)}
            </div>
          </div>

          {/* Timeline track */}
          <div className="w-[500px] flex flex-col gap-1.5">
            <div 
              onClick={handleTimelineClick}
              className="w-full h-8 bg-slate-900 border border-white/5 rounded-lg relative cursor-pointer overflow-hidden flex items-center"
            >
              {/* Waveform graphic mock */}
              <div className="absolute inset-0 flex items-center gap-0.5 opacity-25 px-2">
                {Array.from({ length: 48 }).map((_, i) => (
                  <div 
                    key={i} 
                    className="flex-1 bg-indigo-500 rounded-sm"
                    style={{ height: `${20 + Math.sin(i / 1.5) * 40}%` }}
                  />
                ))}
              </div>

              {/* Trim Range Highlighter */}
              <div 
                className="absolute h-full bg-indigo-500/10 border-l border-r border-indigo-400/40"
                style={{ 
                  left: `${(trimStart / duration) * 100}%`,
                  width: `${((trimEnd - trimStart) / duration) * 100}%`
                }}
              />

              {/* Play head pointer */}
              <div 
                className="absolute w-0.5 h-full bg-pink-500 shadow z-10 pointer-events-none"
                style={{ left: `${(currentTime / duration) * 100}%` }}
              >
                <div className="w-1.5 h-1.5 rounded-full bg-pink-500 -ml-0.5" />
              </div>
            </div>
            
            <div className="flex justify-between text-[9px] text-slate-500 font-mono">
              <span>{formatTime(0)}</span>
              <span>Trim Start: {formatTime(trimStart)}</span>
              <span>Trim End: {formatTime(trimEnd)}</span>
              <span>{formatTime(duration)}</span>
            </div>
          </div>
        </div>
      </div>

    </div>
  );
};

export default VideoEditor;
