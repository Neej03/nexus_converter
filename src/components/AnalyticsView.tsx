import React from 'react';
import { 
  BarChart4, ArrowUpRight, TrendingUp, Sparkles, Clock, 
  Activity, CheckCircle2, ChevronRight
} from 'lucide-react';

export const AnalyticsView: React.FC = () => {
  // Mock data metrics
  const cards = [
    { title: 'Conversions Run', value: '14,204', percent: '+12.4%', color: 'text-indigo-400', label: 'Completed conversions' },
    { title: 'AI Credits Used', value: '4,812 / 10k', percent: '48.1%', color: 'text-yellow-400', label: 'GPT/Gemini API calls' },
    { title: 'Avg Speed', value: '0.62 sec', percent: '-8.5%', color: 'text-cyan-400', label: 'Processing latency' },
    { title: 'Success Rate', value: '99.85%', percent: '0.0%', color: 'text-emerald-400', label: 'Clean exports' }
  ];

  const recentEvents = [
    { user: 'John Doe', action: 'Merge PDFs', target: 'NDA_Signed.pdf', time: '2 mins ago', status: 'success' },
    { user: 'Sara K.', action: 'AI Translate', target: 'Proposal_FR.md', time: '14 mins ago', status: 'success' },
    { user: 'System Worker', action: 'Video WebM Compress', target: 'Promo_Video.webm', time: '40 mins ago', status: 'success' },
    { user: 'API Token k1', action: 'OCR Scan', target: 'invoice_982b.png', time: '1 hr ago', status: 'success' }
  ];

  return (
    <div className="w-full h-full flex flex-col gap-6 p-6 overflow-y-auto select-none text-left font-sans">
      
      {/* HEADER SECTION */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-white mb-0.5 flex items-center gap-2">
            <BarChart4 className="w-5 h-5 text-indigo-400" />
            Performance Analytics
          </h2>
          <p className="text-xs text-slate-500">Real-time statistics covering files processed, speeds, and credits.</p>
        </div>

        <div className="flex gap-2 text-xs">
          <select className="px-3 py-1.5 rounded-lg bg-white/5 border border-white/10 text-slate-300 font-semibold cursor-pointer focus:outline-none">
            <option className="bg-[#0f111a]">Last 7 Days</option>
            <option className="bg-[#0f111a]">Last 30 Days</option>
            <option className="bg-[#0f111a]">Last 6 Months</option>
          </select>
        </div>
      </div>

      {/* STATS CARDS GRID */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {cards.map((c, idx) => (
          <div key={idx} className="glass-panel border border-white/5 p-4 rounded-2xl flex flex-col justify-between h-28 relative overflow-hidden">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">{c.title}</span>
              <span className={`text-[10px] font-bold px-2 py-0.5 rounded bg-white/5 ${c.color}`}>{c.percent}</span>
            </div>
            <div className="mt-2">
              <h3 className="text-2xl font-bold text-white tracking-tight">{c.value}</h3>
              <p className="text-[9px] text-slate-600 font-mono mt-0.5">{c.label}</p>
            </div>
            <div className="absolute top-0 right-0 w-16 h-16 bg-white/[0.01] rounded-full blur-xl pointer-events-none" />
          </div>
        ))}
      </div>

      {/* CHARTS CONTAINER GRID */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* CHART 1: Uploads & Conversions Trend (SVG Line) */}
        <div className="lg:col-span-2 glass-panel border border-white/5 p-5 rounded-2xl flex flex-col">
          <div className="flex items-center justify-between mb-4">
            <h4 className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-1.5">
              <TrendingUp className="w-4 h-4 text-indigo-400" />
              Conversion Activity Trends
            </h4>
            <span className="text-[10px] text-indigo-400 font-bold flex items-center gap-0.5">
              +12.4% avg <ArrowUpRight className="w-3 h-3" />
            </span>
          </div>

          <div className="flex-1 min-h-[220px] relative mt-2">
            {/* SVG Line Graph */}
            <svg viewBox="0 0 500 200" className="w-full h-full">
              <defs>
                <linearGradient id="chartGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#4f46e5" stopOpacity="0.25"/>
                  <stop offset="100%" stopColor="#4f46e5" stopOpacity="0.0"/>
                </linearGradient>
              </defs>
              {/* Grids */}
              <line x1="0" y1="40" x2="500" y2="40" stroke="rgba(255,255,255,0.03)" strokeWidth="1" />
              <line x1="0" y1="90" x2="500" y2="90" stroke="rgba(255,255,255,0.03)" strokeWidth="1" />
              <line x1="0" y1="140" x2="500" y2="140" stroke="rgba(255,255,255,0.03)" strokeWidth="1" />
              <line x1="0" y1="190" x2="500" y2="190" stroke="rgba(255,255,255,0.06)" strokeWidth="1" />

              {/* Area path */}
              <path 
                d="M0 160 Q 80 120, 150 140 T 300 70 T 420 90 T 500 40 L 500 190 L 0 190 Z" 
                fill="url(#chartGradient)"
              />

              {/* Line path */}
              <path 
                d="M0 160 Q 80 120, 150 140 T 300 70 T 420 90 T 500 40" 
                fill="none" 
                stroke="#4f46e5" 
                strokeWidth="2.5" 
                strokeLinecap="round"
              />

              {/* Interactive Dots */}
              <circle cx="150" cy="140" r="4" fill="#4f46e5" stroke="#000" strokeWidth="1.5" />
              <circle cx="300" cy="70" r="4" fill="#a855f7" stroke="#000" strokeWidth="1.5" />
              <circle cx="500" cy="40" r="4" fill="#4f46e5" stroke="#000" strokeWidth="1.5" />
            </svg>

            {/* Labels */}
            <div className="flex justify-between text-[9px] text-slate-600 font-mono mt-3 px-1">
              <span>Mon</span>
              <span>Tue</span>
              <span>Wed</span>
              <span>Thu</span>
              <span>Fri</span>
              <span>Sat</span>
              <span>Sun</span>
            </div>
          </div>
        </div>

        {/* CHART 2: Storage Slices radial breakdown */}
        <div className="glass-panel border border-white/5 p-5 rounded-2xl flex flex-col justify-between">
          <h4 className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-1.5 mb-4">
            <Clock className="w-4 h-4 text-cyan-400" />
            Storage Allocated
          </h4>

          <div className="relative flex items-center justify-center py-4">
            {/* SVG Radial progress */}
            <svg width="150" height="150" viewBox="0 0 100 100" className="-rotate-90">
              <circle cx="50" cy="50" r="40" fill="none" stroke="rgba(255,255,255,0.03)" strokeWidth="8" />
              <circle 
                cx="50" 
                cy="50" 
                r="40" 
                fill="none" 
                stroke="#4f46e5" 
                strokeWidth="8" 
                strokeDasharray="251.2"
                strokeDashoffset="110" // ~56% used
                strokeLinecap="round"
              />
              <circle 
                cx="50" 
                cy="50" 
                r="40" 
                fill="none" 
                stroke="#ec4899" 
                strokeWidth="8" 
                strokeDasharray="251.2"
                strokeDashoffset="210" // ~16% overlay image
                strokeLinecap="round"
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center mt-1">
              <span className="text-xl font-bold text-white tracking-tight">56%</span>
              <span className="text-[8px] text-slate-500 font-mono uppercase">5.6 GB / 10 GB</span>
            </div>
          </div>

          <div className="space-y-1.5 text-[10px] font-semibold text-slate-400 mt-4">
            <div className="flex items-center justify-between"><div className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded bg-indigo-500"></span>PDFs & Docs</div><span className="text-white">3.1 GB</span></div>
            <div className="flex items-center justify-between"><div className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded bg-pink-500"></span>Images / Media</div><span className="text-white">1.8 GB</span></div>
            <div className="flex items-center justify-between"><div className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded bg-cyan-400"></span>Archives / Zip</div><span className="text-white">0.7 GB</span></div>
          </div>
        </div>

      </div>

      {/* BOTTOM SECTION: Team logs & AI Credits Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Recent conversion items logs */}
        <div className="lg:col-span-2 glass-panel border border-white/5 p-5 rounded-2xl">
          <h4 className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-1.5 mb-4">
            <Activity className="w-4 h-4 text-emerald-400 animate-pulse" />
            Live Conversion Pipeline
          </h4>

          <div className="space-y-3.5">
            {recentEvents.map((ev, idx) => (
              <div key={idx} className="flex items-center justify-between text-xs py-1 border-b border-white/5 last:border-b-0">
                <div className="flex items-center gap-3">
                  <div className="p-1.5 bg-white/5 rounded border border-white/5 text-slate-400">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                  </div>
                  <div>
                    <h5 className="font-bold text-slate-300 flex items-center gap-1">
                      {ev.user} 
                      <ChevronRight className="w-3 h-3 text-slate-600" /> 
                      <span className="text-indigo-400 font-normal">{ev.action}</span>
                    </h5>
                    <p className="text-[9px] text-slate-500 font-mono mt-0.5">{ev.target}</p>
                  </div>
                </div>
                
                <span className="text-[10px] text-slate-600 font-mono">{ev.time}</span>
              </div>
            ))}
          </div>
        </div>

        {/* AI Credit Usage Slices */}
        <div className="glass-panel border border-white/5 p-5 rounded-2xl flex flex-col justify-between">
          <div>
            <h4 className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-1.5 mb-4">
              <Sparkles className="w-4 h-4 text-yellow-400" />
              AI Credits Allocation
            </h4>
            <p className="text-[10px] text-slate-500 leading-relaxed mb-4">
              Credits allocated to document summaries, tone checks, OCR extraction, and background image cleaners.
            </p>
          </div>

          <div className="space-y-4">
            {/* ProgressBar 1 */}
            <div>
              <div className="flex justify-between text-[10px] font-bold mb-1 text-slate-400">
                <span>OCR Extract scans</span>
                <span className="text-white">68%</span>
              </div>
              <div className="w-full bg-white/5 rounded-full h-1.5 border border-white/5">
                <div className="bg-indigo-500 h-1.5 rounded-full" style={{ width: '68%' }}></div>
              </div>
            </div>

            {/* ProgressBar 2 */}
            <div>
              <div className="flex justify-between text-[10px] font-bold mb-1 text-slate-400">
                <span>AI Chat summaries</span>
                <span className="text-white">42%</span>
              </div>
              <div className="w-full bg-white/5 rounded-full h-1.5 border border-white/5">
                <div className="bg-purple-500 h-1.5 rounded-full" style={{ width: '42%' }}></div>
              </div>
            </div>

            {/* ProgressBar 3 */}
            <div>
              <div className="flex justify-between text-[10px] font-bold mb-1 text-slate-400">
                <span>Image Enhancer / removal</span>
                <span className="text-white">15%</span>
              </div>
              <div className="w-full bg-white/5 rounded-full h-1.5 border border-white/5">
                <div className="bg-pink-500 h-1.5 rounded-full" style={{ width: '15%' }}></div>
              </div>
            </div>
          </div>
        </div>

      </div>

    </div>
  );
};

export default AnalyticsView;
