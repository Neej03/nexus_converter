import React, { useState, useEffect } from 'react';
import { 
  ShieldCheck, RefreshCw, Cpu, AlertTriangle, 
  Trash2, Sliders, Settings
} from 'lucide-react';

export const AdminPanel: React.FC = () => {
  const [jobs, setJobs] = useState([
    { id: 'jb_102a', task: 'Transcode MP4 to WebM', status: 'processing', user: 'j.doe@company.com', duration: '4s' },
    { id: 'jb_102b', task: 'OCR Scan (fra)', status: 'pending', user: 'token_k2', duration: '0s' },
    { id: 'jb_102c', task: 'Compress PDF (Max Quality)', status: 'completed', user: 's.key@company.com', duration: '1.2s' },
    { id: 'jb_102d', task: 'Image Background Remove', status: 'failed', user: 'guest_90a', duration: '0.8s' }
  ]);

  const [aiTemperature, setAiTemperature] = useState(0.7);
  const [activeModel, setActiveModel] = useState('gpt-4o');
  const [systemLogs, setSystemLogs] = useState<string[]>([
    '[SYSTEM] Spawning headless poppler thread nodes...',
    '[OCR] Initializing PaddleOCR language weights (eng, fra, spa)...',
    '[JOBS] Queue active. Server load: 14.5% across 4 threads.',
    '[API] Webhook triggered for event: conversion.completed.'
  ]);

  // Append logs periodically
  useEffect(() => {
    const logsList = [
      '[JOBS] Completed job jb_102c (Compress PDF) in 1.2s.',
      '[SYSTEM] Garbage collector executed. Freed 42.4 MB buffers.',
      '[API] API key nx_live_51Pz8 authenticated successfully.',
      '[OCR] Text extraction confidence: 99.4% for scan jb_102b.'
    ];

    const interval = setInterval(() => {
      const randomLog = logsList[Math.floor(Math.random() * logsList.length)];
      const time = new Date().toLocaleTimeString();
      setSystemLogs((prev) => [`[${time}] ${randomLog}`, ...prev.slice(0, 15)]);
    }, 4000);

    return () => clearInterval(interval);
  }, []);

  const handlePurgeQueue = () => {
    setJobs([]);
  };

  const handleRestartService = () => {
    alert("System microservices restarted successfully! Queue worker threads re-spawned.");
  };

  return (
    <div className="w-full h-full flex flex-col xl:flex-row gap-6 p-6 overflow-y-auto select-none text-left font-sans">
      
      {/* LEFT PANEL: Queue Manager & System Logs */}
      <div className="flex-1 flex flex-col gap-6">
        
        {/* Job Queue Manager */}
        <div className="glass-panel border border-white/5 rounded-2xl p-5">
          <div className="flex items-center justify-between border-b border-white/5 pb-3 mb-4">
            <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
              <Cpu className="w-4 h-4 text-indigo-400" />
              Active Job Queue
            </h3>
            <div className="flex gap-2">
              <button 
                onClick={handleRestartService}
                className="px-2.5 py-1 bg-white/5 border border-white/10 hover:bg-white/10 text-[10px] font-bold text-slate-300 rounded-lg flex items-center gap-1 transition-all"
              >
                <RefreshCw className="w-3 h-3" />
                Restart Microservices
              </button>
              <button 
                onClick={handlePurgeQueue}
                className="px-2.5 py-1 bg-red-600/10 hover:bg-red-600 border border-red-500/20 text-[10px] font-bold text-red-400 hover:text-white rounded-lg flex items-center gap-1 transition-all"
              >
                <Trash2 className="w-3 h-3" />
                Purge Queue
              </button>
            </div>
          </div>

          {/* Jobs table list */}
          <div className="space-y-2">
            {jobs.length === 0 ? (
              <div className="text-center py-8 text-xs text-slate-600 italic">No pending jobs in server queue.</div>
            ) : (
              jobs.map((job) => (
                <div key={job.id} className="flex items-center justify-between p-3.5 rounded-xl border border-white/5 bg-[#0a0b12] text-xs">
                  <div>
                    <h4 className="font-bold text-slate-300 font-mono">{job.task}</h4>
                    <span className="text-[10px] text-slate-500 font-mono">Job ID: {job.id} | User: {job.user}</span>
                  </div>

                  <div className="flex items-center gap-4">
                    <span className="text-[10px] text-slate-400 font-mono">{job.duration}</span>
                    <span className={`px-2.5 py-0.5 rounded text-[9px] font-bold font-mono uppercase ${
                      job.status === 'processing'
                        ? 'bg-indigo-600/10 text-indigo-400 border border-indigo-500/20 animate-pulse'
                        : job.status === 'pending'
                          ? 'bg-yellow-500/10 text-yellow-400 border border-yellow-500/20'
                          : job.status === 'completed'
                            ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                            : 'bg-red-500/10 text-red-400 border border-red-500/20'
                    }`}>
                      {job.status}
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Audit Scrolling Logs */}
        <div className="glass-panel border border-white/5 rounded-2xl p-5">
          <h3 className="text-sm font-bold text-white uppercase tracking-wider mb-3 flex items-center gap-2">
            <Sliders className="w-4 h-4 text-cyan-400" />
            Audit & System Logs
          </h3>

          <div className="bg-[#05060a] border border-white/5 rounded-xl p-4 font-mono text-[10px] text-indigo-300 h-40 overflow-y-auto space-y-1.5 leading-relaxed">
            {systemLogs.map((log, idx) => (
              <div key={idx} className={log.includes('[SYSTEM]') ? 'text-slate-500' : log.includes('[JOBS]') ? 'text-cyan-400' : 'text-indigo-300'}>
                {log}
              </div>
            ))}
          </div>
        </div>

      </div>

      {/* RIGHT PANEL: System Settings Moderations */}
      <div className="w-full xl:w-96 flex flex-col gap-6">
        
        {/* Active AI Models parameters slider config */}
        <div className="glass-panel border border-white/5 rounded-2xl p-5">
          <h3 className="text-sm font-bold text-white uppercase tracking-wider mb-4 flex items-center gap-2">
            <Settings className="w-4 h-4 text-indigo-400" />
            AI Model Configurations
          </h3>

          <div className="space-y-4 text-xs">
            <div>
              <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1.5">Default Engine Node</label>
              <select 
                value={activeModel}
                onChange={(e) => setActiveModel(e.target.value)}
                className="w-full px-3 py-1.5 rounded-lg bg-white/5 border border-white/10 text-white focus:outline-none cursor-pointer"
              >
                <option value="gpt-4o" className="bg-[#0f111a]">GPT-4o (OpenAI)</option>
                <option value="gemini-1.5" className="bg-[#0f111a]">Gemini 1.5 Pro (Google)</option>
                <option value="claude-3.5" className="bg-[#0f111a]">Claude 3.5 Sonnet (Anthropic)</option>
              </select>
            </div>

            <div>
              <div className="flex justify-between text-[10px] font-bold mb-1.5 text-slate-400">
                <span>Temperature (Sampling)</span>
                <span className="font-mono text-slate-200">{aiTemperature}</span>
              </div>
              <input 
                type="range" 
                min="0" 
                max="1.5" 
                step="0.1" 
                value={aiTemperature} 
                onChange={(e) => setAiTemperature(parseFloat(e.target.value))} 
                className="w-full accent-indigo-500" 
              />
              <p className="text-[9px] text-slate-600 mt-1 leading-normal">
                Lower temperature results in deterministic, exact summaries. Higher values yield creative summaries.
              </p>
            </div>
          </div>
        </div>

        {/* Content Moderation Alerts */}
        <div className="glass-panel border border-white/5 rounded-2xl p-5">
          <h3 className="text-sm font-bold text-white uppercase tracking-wider mb-3 flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
            Security & Content Moderation
          </h3>
          
          <div className="space-y-3">
            <div className="flex items-start gap-2.5 p-3 rounded-xl bg-yellow-500/5 border border-yellow-500/10 text-xs text-yellow-200/90 leading-relaxed">
              <AlertTriangle className="w-4 h-4 flex-shrink-0 text-yellow-500 mt-0.5" />
              <div>
                <h5 className="font-bold mb-0.5">Sensitive File Flagged</h5>
                <p className="text-[10px] text-slate-500">File "passwords.txt" contains patterns matching standard credential buffers. Recommended auditing.</p>
              </div>
            </div>

            <div className="flex items-start gap-2.5 p-3 rounded-xl bg-[#0a0b12] border border-white/5 text-xs text-slate-400 leading-relaxed">
              <ShieldCheck className="w-4 h-4 flex-shrink-0 text-emerald-500 mt-0.5" />
              <div>
                <h5 className="font-bold mb-0.5 text-slate-300">Virus Engine Clean</h5>
                <p className="text-[10px] text-slate-500">ClamAV microservices report 0 alerts active across last 2,500 file buffers uploaded.</p>
              </div>
            </div>
          </div>
        </div>

      </div>

    </div>
  );
};

export default AdminPanel;
