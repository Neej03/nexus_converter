import React, { useState } from 'react';
import { AppProvider, useApp } from './context/AppContext';
import Hero from './components/Hero';
import Workspace from './components/Workspace';
import { Sun, Moon } from 'lucide-react';

const AppContent: React.FC = () => {
  const { theme, toggleTheme, activeFileId, setActiveFileId, setDashboardTab } = useApp();
  const [viewMode, setViewMode] = useState<'home' | 'workspace'>('home');

  const handleExploreTools = () => {
    setDashboardTab('dashboard');
    setViewMode('workspace');
  };

  const handleBackToHome = () => {
    setViewMode('home');
    setActiveFileId(null);
  };

  // If a file is active, automatically show the workspace
  React.useEffect(() => {
    if (activeFileId) {
      setViewMode('workspace');
    }
  }, [activeFileId]);

  return (
    <div className="min-h-screen flex flex-col transition-colors duration-200">
      
      {/* Dynamic Header (Only visible on Home screen) */}
      {viewMode === 'home' && (
        <header className="h-16 border-b border-white/5 bg-[#0c101c]/40 backdrop-blur-md px-6 md:px-12 flex items-center justify-between z-20 select-none">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-r from-indigo-500 to-purple-600 flex items-center justify-center font-bold text-white text-sm shadow shadow-indigo-500/35">
              N
            </div>
            <h1 className="text-base font-bold text-white tracking-wider font-sans">
              NexusConvert AI
            </h1>
          </div>

          <nav className="hidden md:flex items-center gap-6 text-xs font-semibold text-slate-400">
            <button 
              onClick={() => {
                const el = document.getElementById('pricing-anchor');
                if (el) el.scrollIntoView({ behavior: 'smooth' });
              }}
              className="hover:text-white transition-colors cursor-pointer"
            >
              Features & Tools
            </button>
            <button 
              onClick={() => {
                const el = document.getElementById('pricing-anchor');
                if (el) el.scrollIntoView({ behavior: 'smooth' });
              }}
              className="hover:text-white transition-colors cursor-pointer"
            >
              SaaS Pricing
            </button>
          </nav>

          <div className="flex items-center gap-3">
            {/* Real-time Collaboration indicators */}
            <div className="flex -space-x-2 mr-2">
              <div className="w-5 h-5 rounded-full bg-indigo-500 flex items-center justify-center text-[8px] font-bold text-white border border-[#090a0f]">JD</div>
              <div className="w-5 h-5 rounded-full bg-emerald-500 flex items-center justify-center text-[8px] font-bold text-white border border-[#090a0f]">SK</div>
              <div className="w-5 h-5 rounded-full bg-pink-500 flex items-center justify-center text-[8px] font-bold text-white border border-[#090a0f]">AI</div>
            </div>

            {/* Theme switcher */}
            <button 
              onClick={toggleTheme}
              className="p-2 rounded-lg hover:bg-white/5 text-slate-400 hover:text-white transition-all border border-white/5 bg-white/[0.01]"
              title="Toggle Theme"
              id="theme-toggler"
            >
              {theme === 'dark' ? <Sun className="w-4 h-4 text-yellow-400" /> : <Moon className="w-4 h-4 text-slate-300" />}
            </button>
            
            <button 
              onClick={handleExploreTools}
              className="px-4 py-2 rounded-lg bg-white/5 border border-white/10 hover:bg-white/10 text-xs font-bold text-slate-200 transition-all cursor-pointer"
              id="btn-nav-workspace"
            >
              Go To Dashboard
            </button>
          </div>
        </header>
      )}

      {/* Main Screen Router */}
      <main className="flex-1 flex flex-col">
        {viewMode === 'home' ? (
          <Hero onExploreClick={handleExploreTools} />
        ) : (
          <Workspace onBackToHome={handleBackToHome} />
        )}
      </main>

    </div>
  );
};

function App() {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  );
}

export default App;

