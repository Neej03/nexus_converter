import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import type { NexusFile, DashboardTab } from '../types';
import { 
  FileText, Image as ImageIcon, FileCode, Play, Database, 
  Layers, Music, Archive, Sparkles, RefreshCw, Download, 
  Trash2, ArrowLeft, Settings, Sun, Moon, LogOut, Info, 
  Lock, AlertCircle, LayoutDashboard, Search, Key, Cloud, 
  ShieldCheck, Zap, BarChart4, Bell, Check, Sliders,
  ChevronRight, Sparkle, Command
} from 'lucide-react';

// Subcomponents
import PDFEditor from './editors/PDFEditor';
import WordEditor from './editors/WordEditor';
import ExcelEditor from './editors/ExcelEditor';
import PPTEditor from './editors/PPTEditor';
import ImageEditor from './editors/ImageEditor';
import VideoEditor from './editors/VideoEditor';
import AudioEditor from './editors/AudioEditor';
import CodeEditor from './editors/CodeEditor';
import ArchiveManager from './editors/ArchiveManager';

import Converter from './Converter';
import AIAssistant from './AIAssistant';
import AutomationBuilder from './AutomationBuilder';
import APIConsole from './APIConsole';
import AnalyticsView from './AnalyticsView';
import CloudStorage from './CloudStorage';
import WorkflowTemplates from './WorkflowTemplates';
import AdminPanel from './AdminPanel';

interface WorkspaceProps {
  onBackToHome: () => void;
}

const Workspace: React.FC<WorkspaceProps> = ({ onBackToHome }) => {
  const { 
    theme, toggleTheme, files, activeFileId, activeFile, 
    setActiveFileId, addFile, removeFile, updateFile, conversions, getEditorType,
    dashboardTab, setDashboardTab, notifications, markNotificationAsRead, 
    clearNotifications, addNotification
  } = useApp();

  const [searchQuery, setSearchQuery] = useState('');
  const [showCommandPalette, setShowCommandPalette] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [isPasswordProtected, setIsPasswordProtected] = useState(false);

  // Settings page states
  const [mfaActive, setMfaActive] = useState(false);
  const [ssoActive, setSsoActive] = useState(false);
  const [e2eActive, setE2eActive] = useState(true);

  // OCR state
  const [ocrLanguage, setOcrLanguage] = useState('eng');
  const [ocrRunning, setOcrRunning] = useState(false);
  const [ocrText, setOcrText] = useState('');

  // Compress state
  const [compressLevel, setCompressLevel] = useState<'high' | 'balanced' | 'low'>('balanced');
  const [compressRunning, setCompressRunning] = useState(false);
  const [compressSuccess, setCompressSuccess] = useState(false);

  // PDF Merge/Split state
  const [mergeFiles, setMergeFiles] = useState<string[]>([]);
  const [splitPagesRange, setSplitPagesRange] = useState('1-2');

  // Command palette search keyboard trigger
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault();
        setShowCommandPalette((prev) => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const formatSize = (bytes: number) => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1048576) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / 1048576).toFixed(1)} MB`;
  };

  const getFileIcon = (file: NexusFile) => {
    const ext = file.extension.toLowerCase();
    if (ext === 'pdf') return <FileText className="w-4 h-4 text-red-400" />;
    if (['docx', 'doc', 'txt'].includes(ext)) return <FileText className="w-4 h-4 text-blue-400" />;
    if (['xlsx', 'xls', 'csv'].includes(ext)) return <Database className="w-4 h-4 text-emerald-400" />;
    if (['pptx', 'ppt'].includes(ext)) return <Layers className="w-4 h-4 text-orange-400" />;
    if (['png', 'jpg', 'jpeg', 'svg', 'webp', 'gif'].includes(ext)) return <ImageIcon className="w-4 h-4 text-pink-400" />;
    if (['mp4', 'mov', 'webm'].includes(ext)) return <Play className="w-4 h-4 text-violet-400" />;
    if (['mp3', 'wav'].includes(ext)) return <Music className="w-4 h-4 text-sky-400" />;
    if (['zip', 'rar'].includes(ext)) return <Archive className="w-4 h-4 text-yellow-400" />;
    return <FileCode className="w-4 h-4 text-indigo-400" />;
  };

  // OCR Simulator
  const handleOcrProcess = () => {
    setOcrRunning(true);
    setOcrText('');
    setTimeout(() => {
      setOcrText(`NEXUS CONVERT AI\n\nDate: 2026-07-14\nLanguage scan: ${ocrLanguage.toUpperCase()}\nConfidence: 99.4%\n\nLorem ipsum dolor sit amet, consectetur adipiscing elit. Aliquam elementum, leo a elementum eleifend, tellus felis porta nulla, eget facilisis diam ante vitae urna.\n\nExtracted invoice sum: $7,088.00`);
      setOcrRunning(false);
      addNotification('success', 'OCR Extract Complete', 'Successfully recognized text from source file.');
    }, 1500);
  };

  // Compress Simulator
  const handleCompressProcess = () => {
    setCompressRunning(true);
    setCompressSuccess(false);
    setTimeout(() => {
      setCompressRunning(false);
      setCompressSuccess(true);
      addNotification('success', 'Compression Successful', 'Optimized document size reduced by 64.5%.');
    }, 1200);
  };

  // Merge Simulator
  const handleMergePDFs = () => {
    if (mergeFiles.length < 2) {
      alert("Please select at least 2 files to merge.");
      return;
    }
    const mergedId = Math.random().toString(36).substring(2, 9);
    addNotification('success', 'PDFs Merged', 'Created new combined file: Merged_Document.pdf');
    addFile({
      id: mergedId,
      name: 'Merged_Document.pdf',
      size: 450982,
      type: 'application/pdf',
      extension: 'pdf',
      createdAt: new Date()
    });
    setMergeFiles([]);
    setDashboardTab('editor');
  };

  const handleFileNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (activeFileId) {
      updateFile(activeFileId, { name: e.target.value });
    }
  };

  const downloadOriginal = () => {
    if (!activeFile) return;
    const link = document.createElement('a');
    link.href = activeFile.dataUrl || 'data:text/plain;charset=utf-8,' + encodeURIComponent(activeFile.content || '');
    link.download = activeFile.name;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const renderActiveEditor = () => {
    if (!activeFile) {
      return (
        <div className="flex flex-col items-center justify-center p-8 text-center text-slate-500 min-h-[400px]">
          <Info className="w-12 h-12 text-slate-600 mb-3 animate-pulse" />
          <p className="text-sm font-semibold">Select a file from the explorer list to begin editing.</p>
          <p className="text-xs text-slate-600 mt-1">Or import a file from the Cloud Storage / Template views.</p>
        </div>
      );
    }

    const editorType = getEditorType(activeFile);
    const editorProps = {
      file: activeFile,
      onChange: (updates: Partial<NexusFile>) => updateFile(activeFile.id, updates)
    };

    switch (editorType) {
      case 'pdf': return <PDFEditor {...editorProps} />;
      case 'word': return <WordEditor {...editorProps} />;
      case 'excel': return <ExcelEditor {...editorProps} />;
      case 'ppt': return <PPTEditor {...editorProps} />;
      case 'image': return <ImageEditor {...editorProps} />;
      case 'video': return <VideoEditor {...editorProps} />;
      case 'audio': return <AudioEditor {...editorProps} />;
      case 'code': return <CodeEditor {...editorProps} />;
      case 'archive': return <ArchiveManager {...editorProps} />;
      default:
        return (
          <div className="p-8 text-center bg-slate-900/40 rounded-xl border border-white/5 max-w-md mx-auto">
            <AlertCircle className="w-10 h-10 text-yellow-500 mx-auto mb-3" />
            <h3 className="text-sm font-bold text-white mb-2">Editor Preview Not Loaded</h3>
            <p className="text-xs text-slate-400 mb-4">
              Direct canvas rendering is not supported for **.{activeFile.extension}**. You can still convert it using the transcoder panel.
            </p>
            <button 
              onClick={() => setDashboardTab('convert')}
              className="px-4 py-2 bg-indigo-600 text-white rounded-lg text-xs font-semibold"
            >
              Go to Transcoder
            </button>
          </div>
        );
    }
  };

  // Modern Sidebar Items list
  const sidebarItems: Array<{ id: DashboardTab; label: string; icon: any; category: string }> = [
    { id: 'dashboard', label: 'Dashboard Overview', icon: LayoutDashboard, category: 'GENERAL' },
    { id: 'convert', label: 'Convert Files', icon: RefreshCw, category: 'CORE UTILS' },
    { id: 'editor', label: 'Editor Canvas', icon: FileText, category: 'CORE UTILS' },
    { id: 'compress', label: 'Compress Files', icon: Sliders, category: 'CORE UTILS' },
    { id: 'merge_split', label: 'Merge & Split PDFs', icon: Layers, category: 'PDF TOOLS' },
    { id: 'ocr', label: 'OCR Engine', icon: Search, category: 'PDF TOOLS' },
    { id: 'ai_chat', label: 'AI Chat About Files', icon: Sparkles, category: 'AI FIRST' },
    { id: 'batch', label: 'Batch Processing', icon: Database, category: 'GENERAL' },
    { id: 'automation', label: 'Automation Builder', icon: Zap, category: 'AI FIRST' },
    { id: 'templates', label: 'Template Gallery', icon: Layers, category: 'GENERAL' },
    { id: 'cloud', label: 'Cloud Storage', icon: Cloud, category: 'GENERAL' },
    { id: 'analytics', label: 'Usage Analytics', icon: BarChart4, category: 'GENERAL' },
    { id: 'api', label: 'API & Webhooks', icon: Key, category: 'GENERAL' },
    { id: 'settings', label: 'Security & Billing', icon: Settings, category: 'GENERAL' },
    { id: 'admin', label: 'Admin Console', icon: ShieldCheck, category: 'GENERAL' }
  ];

  return (
    <div className="flex-1 flex flex-col h-screen overflow-hidden bg-[#090a0f] text-slate-200 font-sans">
      
      {/* 1. TOP GLOBAL WORKSPACE HEADER */}
      <header className="h-14 border-b border-white/5 bg-[#0c101c]/80 backdrop-blur-md px-4 flex items-center justify-between z-20 flex-shrink-0 select-none">
        
        {/* Logo and Explorer breadcrumbs */}
        <div className="flex items-center gap-3">
          <button 
            onClick={onBackToHome}
            className="p-1.5 rounded-lg hover:bg-white/5 text-slate-400 hover:text-white transition-all"
            title="Return to Landing Page"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <span className="w-px h-5 bg-white/10" />
          <h2 className="text-xs font-bold tracking-wider text-white uppercase flex items-center gap-1.5 font-mono">
            Nexus Dashboard
          </h2>
          
          {/* Spotlight cmd+k button */}
          <button 
            onClick={() => setShowCommandPalette(true)}
            className="hidden md:flex items-center gap-2 px-3 py-1 bg-white/5 hover:bg-white/10 border border-white/10 rounded-lg text-[10px] text-slate-500 font-mono"
            title="Open Command Palette"
          >
            <Command className="w-3.5 h-3.5" />
            <span>Search Views</span>
            <span className="px-1 py-0.2 bg-white/5 border border-white/5 rounded">Ctrl + K</span>
          </button>
        </div>

        {/* Global Notifications Drawer and profile links */}
        <div className="flex items-center gap-3">
          
          {/* Notifications Drawer Toggle */}
          <div className="relative">
            <button 
              onClick={() => setShowNotifications(!showNotifications)}
              className="p-2 rounded-lg hover:bg-white/5 text-slate-400 hover:text-white relative transition-all"
            >
              <Bell className="w-4 h-4" />
              {notifications.some(n => !n.read) && (
                <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 bg-indigo-500 rounded-full animate-ping"></span>
              )}
            </button>

            {/* Notifications absolute panel */}
            {showNotifications && (
              <div className="absolute right-0 mt-2 w-80 bg-[#0f1224] border border-white/10 rounded-2xl p-4 shadow-2xl z-30 text-left flex flex-col gap-3.5 max-h-96 overflow-y-auto">
                <div className="flex items-center justify-between border-b border-white/5 pb-2">
                  <span className="text-xs font-bold text-white uppercase tracking-wider">Alerts Logs</span>
                  <button onClick={clearNotifications} className="text-[10px] text-red-400 hover:text-red-300 font-semibold">Clear All</button>
                </div>
                
                <div className="space-y-2.5">
                  {notifications.length === 0 ? (
                    <span className="text-[10px] text-slate-500 italic block py-4 text-center">No active notifications</span>
                  ) : (
                    notifications.map((n) => (
                      <div 
                        key={n.id} 
                        onClick={() => markNotificationAsRead(n.id)}
                        className={`p-2.5 rounded-xl border text-[11px] leading-relaxed cursor-pointer transition-all ${
                          n.read 
                            ? 'bg-white/[0.01] border-white/5 text-slate-500' 
                            : 'bg-indigo-600/5 border-indigo-500/20 text-slate-300'
                        }`}
                      >
                        <div className="flex justify-between font-bold">
                          <span>{n.title}</span>
                          <span className="text-[9px] text-slate-600 font-normal">{new Date(n.timestamp).toLocaleTimeString()}</span>
                        </div>
                        <p className="text-[10px] mt-0.5">{n.message}</p>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>

          <button 
            onClick={toggleTheme}
            className="p-2 rounded-lg hover:bg-white/5 text-slate-400 hover:text-white transition-all"
          >
            {theme === 'dark' ? <Sun className="w-4 h-4 text-yellow-400" /> : <Moon className="w-4 h-4 text-slate-300" />}
          </button>

          <button 
            onClick={onBackToHome}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-red-600/10 border border-red-500/20 text-xs font-semibold text-red-400 hover:bg-red-500/20 hover:text-red-300 transition-all font-mono"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Close</span>
          </button>
        </div>
      </header>

      {/* 2. DYNAMIC WORKSPACE PANEL LAYOUT */}
      <div className="flex-1 flex overflow-hidden">
        
        {/* LEFT SIDEBAR: 16 View Router */}
        <aside className="w-64 bg-[#0a0d16]/95 border-r border-white/5 flex flex-col z-10 flex-shrink-0 select-none text-left">
          <div className="p-4 border-b border-white/5">
            <h3 className="text-[10px] font-bold tracking-wider text-slate-500 uppercase">General Navigation</h3>
          </div>

          <nav className="flex-1 overflow-y-auto p-3 space-y-1.5">
            {/* Categorized list items */}
            {['GENERAL', 'CORE UTILS', 'PDF TOOLS', 'AI FIRST'].map((cat) => (
              <div key={cat} className="space-y-1">
                <span className="block text-[8px] font-extrabold text-slate-600 tracking-widest pl-2 mb-1.5 mt-3 first:mt-0 uppercase">{cat}</span>
                {sidebarItems
                  .filter((item) => item.category === cat)
                  .map((item) => {
                    const isActive = dashboardTab === item.id;
                    const Icon = item.icon;
                    return (
                      <button
                        key={item.id}
                        onClick={() => setDashboardTab(item.id)}
                        className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-xs transition-all border ${
                          isActive 
                            ? 'bg-indigo-600/10 border-indigo-500/35 text-white font-bold' 
                            : 'bg-transparent border-transparent hover:bg-white/[0.02] text-slate-400 hover:text-slate-200'
                        }`}
                      >
                        <Icon className={`w-4 h-4 ${isActive ? 'text-indigo-400' : 'text-slate-500'}`} />
                        <span>{item.label}</span>
                      </button>
                    );
                  })}
              </div>
            ))}
          </nav>

          {/* Active File status drawer */}
          {activeFile && (
            <div className="border-t border-white/5 p-3.5 bg-slate-950/40 flex items-center justify-between text-xs">
              <div className="flex items-center gap-2 truncate max-w-[70%]">
                {getFileIcon(activeFile)}
                <span className="truncate font-mono font-bold text-slate-300">{activeFile.name}</span>
              </div>
              <button 
                onClick={() => setDashboardTab('editor')} 
                className="px-2 py-0.5 bg-indigo-600/10 hover:bg-indigo-600 text-indigo-400 hover:text-white border border-indigo-500/20 text-[9px] font-bold rounded"
              >
                Edit
              </button>
            </div>
          )}
        </aside>

        {/* CENTER VIEWPORT PANEL: Switch-based tab routing */}
        <main className="flex-1 flex flex-col min-w-0 bg-[#08090e] overflow-hidden">
          <div className="flex-1 overflow-hidden relative">
            
            {/* VIEW A: Dashboard Home / overview summary page */}
            {dashboardTab === 'dashboard' && (
              <div className="w-full h-full flex flex-col gap-6 p-6 overflow-y-auto text-left">
                {/* Header Welcome banner */}
                <div className="bg-gradient-to-r from-indigo-950/20 to-purple-950/20 border border-indigo-500/10 p-6 rounded-2xl relative overflow-hidden flex items-start gap-4">
                  <div className="absolute top-0 right-0 w-44 h-44 bg-indigo-500/5 rounded-full blur-xl pointer-events-none"></div>
                  <div className="p-3.5 bg-indigo-600/10 border border-indigo-500/20 text-indigo-400 rounded-2xl h-fit">
                    <Sparkles className="w-6 h-6 animate-pulse" />
                  </div>
                  <div>
                    <h2 className="text-lg font-bold text-white mb-1 flex items-center gap-1.5">
                      Welcome to Nexus Platform Workspace!
                    </h2>
                    <p className="text-xs text-slate-500 leading-relaxed max-w-2xl">
                      NexusConvert AI streamlines file operations. Convert formats instantly, annotate PDFs, removal of background pixels via neural networks, and execute automations.
                    </p>
                  </div>
                </div>

                {/* Dashboard Stats */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="bg-[#0f111a] border border-white/5 rounded-2xl p-4 flex flex-col justify-between h-24">
                    <span className="text-[10px] font-bold text-slate-500 uppercase font-mono">Storage Limit Allocation</span>
                    <div className="flex items-end justify-between mt-1">
                      <span className="text-xl font-bold text-white font-mono">5.6 GB / 10 GB</span>
                      <span className="text-xs text-indigo-400 font-bold">56% Used</span>
                    </div>
                  </div>
                  <div className="bg-[#0f111a] border border-white/5 rounded-2xl p-4 flex flex-col justify-between h-24">
                    <span className="text-[10px] font-bold text-slate-500 uppercase font-mono">Active Conversions</span>
                    <div className="flex items-end justify-between mt-1">
                      <span className="text-xl font-bold text-white font-mono">{conversions.length}</span>
                      <span className="text-xs text-emerald-400 font-bold">100% Success</span>
                    </div>
                  </div>
                  <div className="bg-[#0f111a] border border-white/5 rounded-2xl p-4 flex flex-col justify-between h-24">
                    <span className="text-[10px] font-bold text-slate-500 uppercase font-mono">AI Credits Remaining</span>
                    <div className="flex items-end justify-between mt-1">
                      <span className="text-xl font-bold text-white font-mono">5,188 / 10k</span>
                      <span className="text-xs text-yellow-400 font-bold">48.1% Used</span>
                    </div>
                  </div>
                </div>

                {/* Explorer File list grid */}
                <div className="glass-panel border border-white/5 rounded-2xl p-5 flex-1 min-h-[300px]">
                  <div className="flex items-center justify-between border-b border-white/5 pb-3 mb-4">
                    <h3 className="text-xs font-bold text-white uppercase tracking-wider">Active Workspace Documents ({files.length})</h3>
                    <button 
                      onClick={() => setDashboardTab('templates')}
                      className="px-2.5 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white text-[10px] font-bold rounded-lg transition-all"
                    >
                      + Add File
                    </button>
                  </div>

                  {files.length === 0 ? (
                    <div className="h-44 flex flex-col items-center justify-center text-slate-600 text-xs">
                      <FileText className="w-10 h-10 mb-2 animate-pulse" />
                      <span>Workspace queue is empty. Load files from Cloud Storage or Templates!</span>
                    </div>
                  ) : (
                    <div className="space-y-2">
                      {files.map((file) => (
                        <div 
                          key={file.id}
                          className="flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-white/[0.01] border border-white/5 hover:bg-white/[0.02] cursor-pointer"
                          onClick={() => { setActiveFileId(file.id); setDashboardTab('editor'); }}
                        >
                          <div className="flex items-center gap-3 max-w-[70%]">
                            {getFileIcon(file)}
                            <div>
                              <h4 className="text-xs font-bold text-slate-300 font-mono truncate">{file.name}</h4>
                              <p className="text-[9px] text-slate-500 font-mono mt-0.5">Size: {formatSize(file.size)} | Added: {new Date(file.createdAt).toLocaleTimeString()}</p>
                            </div>
                          </div>

                          <div className="flex items-center gap-2">
                            <button 
                              onClick={(e) => { e.stopPropagation(); removeFile(file.id); }}
                              className="p-1.5 hover:bg-red-500/10 hover:text-red-400 rounded text-slate-600"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* VIEW B: File Converter */}
            {dashboardTab === 'convert' && (
              <div className="h-full flex items-center justify-center p-8 overflow-y-auto">
                <Converter />
              </div>
            )}

            {/* VIEW C: Editor Canvas */}
            {dashboardTab === 'editor' && (
              <div className="h-full flex overflow-hidden">
                {/* Sidebar document files navigation */}
                <div className="w-48 bg-[#0b0c12]/90 border-r border-white/5 p-4 flex flex-col gap-4 overflow-y-auto">
                  <h4 className="text-[10px] font-bold tracking-wider text-slate-500 uppercase">Workspace files</h4>
                  <div className="space-y-2 text-xs">
                    {files.length === 0 ? (
                      <span className="text-slate-600 italic block py-4 text-center">No loaded documents</span>
                    ) : (
                      files.map((file) => {
                        const isActive = file.id === activeFileId;
                        return (
                          <div
                            key={file.id}
                            onClick={() => setActiveFileId(file.id)}
                            className={`flex items-center gap-2 px-3 py-2 rounded-lg cursor-pointer transition-all border ${
                              isActive 
                                ? 'bg-indigo-600/10 border-indigo-500/40 text-white font-bold' 
                                : 'bg-transparent border-transparent hover:bg-white/5 text-slate-400'
                            }`}
                          >
                            {getFileIcon(file)}
                            <span className="truncate font-mono">{file.name}</span>
                          </div>
                        );
                      })
                    )}
                  </div>
                </div>

                <div className="flex-1 flex flex-col min-w-0 bg-[#08090e] overflow-hidden relative">
                  {activeFile && (
                    <div className="h-10 border-b border-white/5 bg-[#0a0d16]/30 flex items-center justify-between px-4 select-none">
                      <input 
                        type="text" 
                        value={activeFile.name}
                        onChange={handleFileNameChange}
                        className="bg-transparent border border-transparent hover:border-white/10 focus:border-indigo-500 rounded px-2 py-0.5 text-xs font-semibold text-slate-300 outline-none w-44 md:w-60 truncate transition-all font-mono"
                        placeholder="Filename..."
                      />
                      <span className="text-[10px] text-slate-500 font-mono">Format: {activeFile.extension.toUpperCase()}</span>
                    </div>
                  )}
                  {renderActiveEditor()}
                </div>

                {/* Right panel metadata properties */}
                {activeFile && (
                  <aside className="w-64 bg-[#0a0d16]/90 border-l border-white/5 flex flex-col z-10 flex-shrink-0 p-4 select-none text-left overflow-y-auto">
                    <div className="space-y-6">
                      {/* Document details */}
                      <div>
                        <h3 className="text-[10px] font-bold tracking-wider text-slate-500 uppercase mb-3">Document Properties</h3>
                        <div className="bg-[#0f111a] border border-white/5 p-3 rounded-lg space-y-2 text-[10px] font-mono">
                          <div className="flex justify-between"><span className="text-slate-500">Format:</span><span className="text-slate-200 font-semibold">{activeFile.extension.toUpperCase()}</span></div>
                          <div className="flex justify-between"><span className="text-slate-500">Size:</span><span className="text-slate-200 font-semibold">{formatSize(activeFile.size)}</span></div>
                          <div className="flex justify-between"><span className="text-slate-500">Uploaded:</span><span className="text-slate-200 font-semibold">{activeFile.createdAt.toLocaleTimeString()}</span></div>
                        </div>
                      </div>

                      <span className="w-full h-px bg-white/5 block" />

                      {/* PDF lock */}
                      <div>
                        <h3 className="text-[10px] font-bold tracking-wider text-slate-500 uppercase mb-2 flex items-center gap-1.5">
                          <Lock className="w-3.5 h-3.5 text-indigo-400" />
                          Security Settings
                        </h3>
                        <div className="flex items-center justify-between p-2.5 bg-white/[0.01] border border-white/5 rounded-lg">
                          <span className="text-xs text-slate-400">PDF Password Lock</span>
                          <input 
                            type="checkbox" 
                            checked={isPasswordProtected}
                            onChange={() => {
                              setIsPasswordProtected(!isPasswordProtected);
                              if (!isPasswordProtected) alert("Password encryption applied! Output exports will require credentials.");
                            }}
                            className="accent-indigo-600 cursor-pointer"
                          />
                        </div>
                      </div>

                      <span className="w-full h-px bg-white/5 block" />

                      {/* Download */}
                      <div className="space-y-2.5">
                        <button 
                          onClick={downloadOriginal}
                          className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold rounded-lg shadow flex items-center justify-center gap-1 transition-all"
                        >
                          <Download className="w-3.5 h-3.5" />
                          Download Buffer
                        </button>
                      </div>
                    </div>
                  </aside>
                )}
              </div>
            )}

            {/* VIEW D: Compress Files */}
            {dashboardTab === 'compress' && (
              <div className="w-full h-full flex flex-col items-center justify-center p-8 text-left max-w-lg mx-auto font-sans">
                <div className="glass-panel border border-white/5 rounded-2xl p-6 w-full shadow-2xl relative">
                  <div className="absolute top-0 right-0 w-24 h-24 bg-indigo-500/10 rounded-full blur-xl pointer-events-none"></div>
                  
                  <h3 className="text-sm font-bold text-white mb-6 uppercase tracking-wider flex items-center gap-2">
                    <Sliders className="w-4 h-4 text-indigo-400" />
                    Format File Compressor
                  </h3>

                  <div className="bg-white/[0.01] border border-white/5 rounded-xl p-4 flex items-center justify-between mb-6">
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-indigo-600/10 border border-indigo-500/20 text-indigo-400 rounded-lg">
                        <FileText className="w-5 h-5" />
                      </div>
                      <div>
                        <h4 className="text-xs font-bold text-white">{activeFile?.name || 'No Active File'}</h4>
                        <span className="text-[10px] text-slate-500 font-mono">Format: {activeFile?.extension.toUpperCase() || 'N/A'}</span>
                      </div>
                    </div>
                  </div>

                  <label className="block text-[10px] font-bold text-slate-500 uppercase mb-3">Compression Level</label>
                  <div className="grid grid-cols-3 gap-2 mb-6">
                    {['high', 'balanced', 'low'].map((level) => (
                      <button
                        key={level}
                        onClick={() => setCompressLevel(level as any)}
                        className={`py-2 rounded-xl border text-xs font-bold capitalize transition-all ${
                          compressLevel === level
                            ? 'bg-indigo-600 border-indigo-500 text-white'
                            : 'bg-white/5 border-white/5 text-slate-400 hover:text-white'
                        }`}
                      >
                        {level}
                      </button>
                    ))}
                  </div>

                  {compressSuccess ? (
                    <div className="bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs p-3 rounded-xl mb-6">
                      <strong>Compression success!</strong> Reduced from 12.4 MB to 4.4 MB (64.5% space saved).
                    </div>
                  ) : null}

                  <button
                    onClick={handleCompressProcess}
                    disabled={compressRunning || !activeFile}
                    className="w-full py-2.5 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white text-xs font-bold rounded-xl shadow-lg transition-all flex items-center justify-center gap-1.5"
                  >
                    <RefreshCw className={`w-4 h-4 ${compressRunning ? 'animate-spin' : ''}`} />
                    {compressRunning ? 'Optimizing Buffers...' : 'Compress File'}
                  </button>
                </div>
              </div>
            )}

            {/* VIEW E: Merge & Split PDFs */}
            {dashboardTab === 'merge_split' && (
              <div className="w-full h-full flex flex-col md:flex-row gap-6 p-6 overflow-y-auto text-left font-sans">
                
                {/* PDF Merge */}
                <div className="flex-1 glass-panel border border-white/5 p-5 rounded-2xl flex flex-col justify-between min-h-[350px]">
                  <div>
                    <h3 className="text-sm font-bold text-white mb-2 uppercase tracking-wider flex items-center gap-2">
                      <Layers className="w-4 h-4 text-indigo-400" />
                      Merge PDF Toolkit
                    </h3>
                    <p className="text-[11px] text-slate-500 mb-4">Combine multiple files into a single document.</p>
                    
                    {/* select files to merge */}
                    <div className="space-y-2 mt-4">
                      {files.filter(f => f.extension.toLowerCase() === 'pdf').map((file) => {
                        const inMerge = mergeFiles.includes(file.id);
                        return (
                          <div 
                            key={file.id} 
                            onClick={() => {
                              if (inMerge) setMergeFiles(prev => prev.filter(id => id !== file.id));
                              else setMergeFiles(prev => [...prev, file.id]);
                            }}
                            className={`flex items-center justify-between p-3 rounded-xl border cursor-pointer transition-all ${
                              inMerge 
                                ? 'bg-indigo-600/10 border-indigo-500/40 text-white font-bold' 
                                : 'bg-white/[0.01] border-white/5 text-slate-400'
                            }`}
                          >
                            <span className="font-mono text-xs truncate max-w-[200px]">{file.name}</span>
                            <span className="text-[9px] font-mono text-slate-500">{(file.size / 1024).toFixed(1)} KB</span>
                          </div>
                        );
                      })}
                      {files.filter(f => f.extension.toLowerCase() === 'pdf').length === 0 && (
                        <div className="text-slate-600 text-xs py-8 text-center italic">No workspace PDFs found. Import or add some first.</div>
                      )}
                    </div>
                  </div>

                  <button 
                    onClick={handleMergePDFs}
                    disabled={mergeFiles.length < 2}
                    className="w-full py-2.5 mt-8 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl transition-all shadow-lg"
                  >
                    Merge PDFs ({mergeFiles.length} Selected)
                  </button>
                </div>

                {/* PDF Split */}
                <div className="flex-1 glass-panel border border-white/5 p-5 rounded-2xl flex flex-col justify-between min-h-[350px]">
                  <div>
                    <h3 className="text-sm font-bold text-white mb-2 uppercase tracking-wider flex items-center gap-2">
                      <Layers className="w-4 h-4 text-cyan-400" />
                      Split PDF Pages
                    </h3>
                    <p className="text-[11px] text-slate-500 mb-4">Extract specific pages or page ranges from a PDF.</p>

                    <div className="space-y-4 mt-6">
                      <div>
                        <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Target PDF file</label>
                        <select className="w-full px-3 py-1.5 rounded-lg bg-white/5 border border-white/10 text-white text-xs focus:outline-none cursor-pointer">
                          {files.filter(f => f.extension.toLowerCase() === 'pdf').map((f) => (
                            <option key={f.id} value={f.id} className="bg-[#0f111a]">{f.name}</option>
                          ))}
                          {files.filter(f => f.extension.toLowerCase() === 'pdf').length === 0 && (
                            <option className="bg-[#0f111a]">No PDF files loaded</option>
                          )}
                        </select>
                      </div>

                      <div>
                        <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Extract Pages Range</label>
                        <input 
                          type="text" 
                          value={splitPagesRange} 
                          onChange={(e) => setSplitPagesRange(e.target.value)}
                          placeholder="e.g. 1-2, 5" 
                          className="w-full px-3 py-1.5 rounded-lg bg-white/5 border border-white/10 text-white text-xs font-mono focus:border-indigo-500 focus:outline-none"
                        />
                      </div>
                    </div>
                  </div>

                  <button 
                    onClick={() => { alert("PDF page extraction success! Saved extracted pages to workspace."); }}
                    className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl transition-all shadow-lg"
                  >
                    Extract & Split PDF
                  </button>
                </div>

              </div>
            )}

            {/* VIEW F: OCR Engine */}
            {dashboardTab === 'ocr' && (
              <div className="w-full h-full flex flex-col md:flex-row gap-6 p-6 overflow-y-auto text-left font-sans">
                
                {/* OCR controls panel */}
                <div className="w-full md:w-80 glass-panel border border-white/5 p-5 rounded-2xl flex flex-col justify-between min-h-[350px]">
                  <div className="space-y-4">
                    <h3 className="text-sm font-bold text-white mb-2 uppercase tracking-wider flex items-center gap-2">
                      <Search className="w-4 h-4 text-indigo-400" />
                      OCR Text Recognition
                    </h3>
                    <p className="text-[11px] text-slate-500 mb-4">Extract copyable text from images and scanned PDF logs.</p>

                    <div>
                      <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Target image / PDF</label>
                      <select className="w-full px-3 py-1.5 rounded-lg bg-white/5 border border-white/10 text-white text-xs focus:outline-none cursor-pointer">
                        {files.filter(f => ['png', 'jpg', 'jpeg', 'pdf'].includes(f.extension.toLowerCase())).map((f) => (
                          <option key={f.id} value={f.id} className="bg-[#0f111a]">{f.name}</option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Recognition Language</label>
                      <select 
                        value={ocrLanguage}
                        onChange={(e) => setOcrLanguage(e.target.value)}
                        className="w-full px-3 py-1.5 rounded-lg bg-white/5 border border-white/10 text-white text-xs focus:outline-none cursor-pointer"
                      >
                        <option value="eng" className="bg-[#0f111a]">English (99.4%)</option>
                        <option value="spa" className="bg-[#0f111a]">Spanish (Español)</option>
                        <option value="fra" className="bg-[#0f111a]">French (Français)</option>
                        <option value="deu" className="bg-[#0f111a]">German (Deutsch)</option>
                      </select>
                    </div>
                  </div>

                  <button
                    onClick={handleOcrProcess}
                    disabled={ocrRunning}
                    className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl transition-all shadow-lg flex items-center justify-center gap-1"
                  >
                    <RefreshCw className={`w-3.5 h-3.5 ${ocrRunning ? 'animate-spin' : ''}`} />
                    {ocrRunning ? 'Running OCR Engine...' : 'Extract Scanned Text'}
                  </button>
                </div>

                {/* OCR text display box */}
                <div className="flex-1 glass-panel border border-white/5 p-5 rounded-2xl flex flex-col justify-between min-h-[350px]">
                  <div className="flex-1 flex flex-col overflow-hidden">
                    <h4 className="text-[10px] font-bold text-slate-500 uppercase mb-2">Recognized Output Text</h4>
                    <div className="flex-1 bg-[#05060a] border border-white/5 rounded-xl p-4 font-mono text-xs text-slate-300 overflow-y-auto select-text leading-relaxed whitespace-pre-wrap min-h-[200px]">
                      {ocrRunning ? (
                        <div className="h-full flex flex-col items-center justify-center text-slate-500 gap-1">
                          <RefreshCw className="w-5 h-5 text-indigo-400 animate-spin" />
                          <span>Extracting characters (Tesseract model)...</span>
                        </div>
                      ) : ocrText ? (
                        ocrText
                      ) : (
                        <span className="text-slate-600 italic">Extracted text block will render here.</span>
                      )}
                    </div>
                  </div>

                  {ocrText && (
                    <button 
                      onClick={() => { navigator.clipboard.writeText(ocrText); alert("OCR text copied to clipboard!"); }}
                      className="px-4 py-2 mt-4 bg-indigo-600/10 hover:bg-indigo-600 text-indigo-400 hover:text-white border border-indigo-500/20 text-xs font-bold rounded-xl transition-all flex items-center justify-center gap-1.5 self-end"
                    >
                      <Check className="w-3.5 h-3.5" />
                      Copy Output Text
                    </button>
                  )}
                </div>

              </div>
            )}

            {/* VIEW G: AI Chat */}
            {dashboardTab === 'ai_chat' && (
              <div className="h-full max-w-xl mx-auto py-8">
                <AIAssistant />
              </div>
            )}

            {/* VIEW H: Batch Processing */}
            {dashboardTab === 'batch' && (
              <div className="w-full h-full flex flex-col gap-6 p-6 overflow-y-auto text-left font-sans">
                <div className="glass-panel border border-white/5 p-5 rounded-2xl">
                  <h3 className="text-sm font-bold text-white mb-1 uppercase tracking-wider flex items-center gap-2">
                    <Database className="w-4 h-4 text-indigo-400" />
                    Batch Operations Queue
                  </h3>
                  <p className="text-[11px] text-slate-500 mb-4">Select multiple files and apply a single transcode, compress, or watermarking action.</p>

                  <div className="space-y-3 mt-4">
                    {files.map((file) => (
                      <div key={file.id} className="flex items-center justify-between p-3.5 rounded-xl border border-white/5 bg-[#0a0b12] text-xs">
                        <div className="flex items-center gap-2">
                          <input type="checkbox" defaultChecked className="accent-indigo-600 cursor-pointer" />
                          <span className="font-mono text-slate-300 font-bold">{file.name}</span>
                        </div>
                        <span className="text-[10px] font-mono text-slate-500">{formatSize(file.size)} | {file.extension.toUpperCase()}</span>
                      </div>
                    ))}
                    {files.length === 0 && (
                      <div className="text-center py-8 text-xs text-slate-600 italic">No files loaded in queue. Add files first.</div>
                    )}
                  </div>

                  <div className="flex flex-wrap gap-3 mt-6 border-t border-white/5 pt-4 text-xs font-semibold">
                    <button 
                      onClick={() => { alert("Batch Transcode complete! Converted all selected queue files."); }}
                      disabled={files.length === 0}
                      className="px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl shadow-lg transition-all"
                    >
                      Convert Batch
                    </button>
                    <button 
                      onClick={() => { alert("Batch Compression success! Reduced sizes for all selected files."); }}
                      disabled={files.length === 0}
                      className="px-4 py-2.5 bg-white/5 border border-white/10 hover:bg-white/10 text-slate-300 rounded-xl transition-all"
                    >
                      Compress Batch
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* VIEW I: Automation */}
            {dashboardTab === 'automation' && <AutomationBuilder />}

            {/* VIEW J: Templates */}
            {dashboardTab === 'templates' && <WorkflowTemplates />}

            {/* VIEW K: Cloud Storage */}
            {dashboardTab === 'cloud' && <CloudStorage />}

            {/* VIEW L: Analytics */}
            {dashboardTab === 'analytics' && <AnalyticsView />}

            {/* VIEW M: API Console */}
            {dashboardTab === 'api' && <APIConsole />}

            {/* VIEW N: Settings */}
            {dashboardTab === 'settings' && (
              <div className="w-full h-full p-6 overflow-y-auto text-left font-sans">
                <div className="max-w-2xl mx-auto space-y-6">
                  
                  {/* Title */}
                  <div>
                    <h2 className="text-xl font-bold text-white mb-0.5">SaaS Platform Settings</h2>
                    <p className="text-xs text-slate-500">Configure team subscriptions, two-factor auth, GDPR, and billing profiles.</p>
                  </div>

                  {/* Security Panel toggles */}
                  <div className="glass-panel border border-white/5 rounded-2xl p-5 space-y-4">
                    <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-1.5">
                      <Lock className="w-4 h-4 text-indigo-400" />
                      Enterprise Security Console
                    </h3>

                    <div className="space-y-3.5 text-xs">
                      {/* MFA */}
                      <div className="flex items-center justify-between p-3 rounded-xl bg-[#0a0b12] border border-white/5">
                        <div>
                          <h4 className="font-bold text-slate-300">Multi-Factor Authentication (MFA)</h4>
                          <p className="text-[10px] text-slate-500 mt-0.5">Protect account login credentials with auth tokens.</p>
                        </div>
                        <button 
                          onClick={() => { setMfaActive(!mfaActive); addNotification('info', 'MFA Status updated', `MFA is now ${!mfaActive ? 'enabled' : 'disabled'}.`); }}
                          className={`px-3 py-1 rounded-lg font-bold border transition-all ${
                            mfaActive ? 'bg-red-500/10 border-red-500/20 text-red-400' : 'bg-indigo-600 border-indigo-500 text-white'
                          }`}
                        >
                          {mfaActive ? 'Disable' : 'Enable'}
                        </button>
                      </div>

                      {/* SSO */}
                      <div className="flex items-center justify-between p-3 rounded-xl bg-[#0a0b12] border border-white/5">
                        <div>
                          <h4 className="font-bold text-slate-300">Single Sign-On (SSO / SAML)</h4>
                          <p className="text-[10px] text-slate-500 mt-0.5">Authenticate via Google Workspace or Okta directory accounts.</p>
                        </div>
                        <button 
                          onClick={() => { setSsoActive(!ssoActive); addNotification('info', 'SSO Settings modified', `SSO authentication is now ${!ssoActive ? 'applied' : 'deactivated'}.`); }}
                          className={`px-3 py-1 rounded-lg font-bold border transition-all ${
                            ssoActive ? 'bg-red-500/10 border-red-500/20 text-red-400' : 'bg-indigo-600 border-indigo-500 text-white'
                          }`}
                        >
                          {ssoActive ? 'Disable' : 'Enable'}
                        </button>
                      </div>

                      {/* E2EE */}
                      <div className="flex items-center justify-between p-3 rounded-xl bg-[#0a0b12] border border-white/5">
                        <div>
                          <h4 className="font-bold text-slate-300">End-to-End Encryption (E2EE)</h4>
                          <p className="text-[10px] text-slate-500 mt-0.5">Cryptographically lock conversions files on export buffers.</p>
                        </div>
                        <button 
                          onClick={() => setE2eActive(!e2eActive)}
                          className={`px-3 py-1 rounded-lg font-bold border transition-all ${
                            e2eActive ? 'bg-indigo-600 border-indigo-500 text-white' : 'bg-slate-800 border-slate-700 text-slate-400'
                          }`}
                        >
                          {e2eActive ? 'Active' : 'Inactive'}
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* SaaS Subscription Info */}
                  <div className="glass-panel border border-white/5 rounded-2xl p-5 flex flex-col md:flex-row items-center justify-between gap-4">
                    <div className="flex gap-4">
                      <div className="p-3 bg-yellow-500/10 border border-yellow-500/20 text-yellow-400 rounded-2xl h-fit">
                        <Sparkle className="w-6 h-6 animate-pulse" />
                      </div>
                      <div>
                        <h4 className="text-sm font-bold text-white mb-0.5">Your Active Plan: <span className="text-yellow-400">Professional Pro</span></h4>
                        <p className="text-xs text-slate-500 leading-relaxed">
                          Renewing on August 14, 2026 for $15/mo. Includes unlimited transcoder runs, OCR scans, and AI assistant capabilities.
                        </p>
                      </div>
                    </div>

                    <button 
                      onClick={() => alert("Billing portal redirected! Stripe checkout modal mock opened.")}
                      className="px-4 py-2 bg-white/5 border border-white/10 hover:bg-white/10 text-slate-300 text-xs font-bold rounded-xl transition-all"
                    >
                      Update Subscription
                    </button>
                  </div>

                </div>
              </div>
            )}

            {/* VIEW O: Admin Console */}
            {dashboardTab === 'admin' && <AdminPanel />}

          </div>
        </main>
      </div>

      {/* 3. SPOTLIGHT COMMAND PALETTE DIALOG */}
      {showCommandPalette && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-md">
          <div className="bg-[#0f1224] border border-white/10 rounded-2xl w-full max-w-lg shadow-2xl overflow-hidden flex flex-col">
            
            {/* Search Input */}
            <div className="flex items-center gap-3 px-4 py-3 border-b border-white/10">
              <Search className="w-5 h-5 text-indigo-400" />
              <input 
                type="text" 
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Type a dashboard sub-view to navigate..."
                className="flex-1 bg-transparent border-0 text-white text-sm focus:outline-none placeholder-slate-500"
                autoFocus
              />
              <button onClick={() => setShowCommandPalette(false)} className="text-xs text-slate-500 font-semibold uppercase hover:text-white">esc</button>
            </div>

            {/* Matches list */}
            <div className="p-3 max-h-64 overflow-y-auto space-y-1 text-xs text-left">
              {sidebarItems
                .filter((item) => item.label.toLowerCase().includes(searchQuery.toLowerCase()))
                .map((item) => (
                  <button 
                    key={item.id}
                    onClick={() => { setDashboardTab(item.id); setShowCommandPalette(false); setSearchQuery(''); }}
                    className="w-full flex items-center justify-between p-2.5 rounded-xl hover:bg-white/5 text-slate-300 hover:text-white transition-all font-semibold"
                  >
                    <div className="flex items-center gap-2.5">
                      {React.createElement(item.icon, { className: "w-4 h-4 text-indigo-400" })}
                      <span>{item.label}</span>
                    </div>
                    <ChevronRight className="w-4 h-4 text-slate-600" />
                  </button>
                ))}
              {sidebarItems.filter((item) => item.label.toLowerCase().includes(searchQuery.toLowerCase())).length === 0 && (
                <div className="text-slate-600 italic py-6 text-center">No matching views found. Try searching "API" or "OCR".</div>
              )}
            </div>

          </div>
        </div>
      )}

    </div>
  );
};

export default Workspace;
