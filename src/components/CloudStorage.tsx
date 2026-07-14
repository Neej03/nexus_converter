import React from 'react';
import { useApp } from '../context/AppContext';
import { 
  Cloud, CheckCircle2, CloudLightning, HardDrive, 
  Download, Info
} from 'lucide-react';

export const CloudStorage: React.FC = () => {
  const { cloudConnected, toggleCloudConnected, addFile } = useApp();

  const services = [
    { id: 'gdrive', name: 'Google Drive', icon: HardDrive, color: 'text-green-400', desc: 'Sync files, export converted sheets directly.' },
    { id: 'dropbox', name: 'Dropbox', icon: Cloud, color: 'text-blue-400', desc: 'Auto-sync zip archives and asset folders.' },
    { id: 'onedrive', name: 'OneDrive', icon: HardDrive, color: 'text-sky-400', desc: 'Enterprise document backup integrations.' },
    { id: 's3', name: 'AWS S3 Bucket', icon: CloudLightning, color: 'text-orange-400', desc: 'Developer CDN file pipeline uploads.' }
  ];

  // Mock cloud files list
  const cloudFiles = [
    { name: 'Business_Contract_Final.pdf', ext: 'pdf', size: 1240902, content: 'Mock PDF contracts file content' },
    { name: 'Financial_Spreadsheet_Q2.xlsx', ext: 'xlsx', size: 245030, content: 'Mock financial sheets' },
    { name: 'Corporate_Slides.pptx', ext: 'pptx', size: 5204901, content: 'Mock PPT slides' },
    { name: 'Marketing_Banner.png', ext: 'png', size: 1048576, content: 'Mock Image banner' },
    { name: 'index_module.js', ext: 'js', size: 1530, content: 'console.log("hello world");' }
  ];

  const handleImportFile = (fileItem: typeof cloudFiles[0]) => {
    const fileId = Math.random().toString(36).substring(2, 9);
    
    // Simulate File instance
    const blob = new Blob([fileItem.content], { type: 'text/plain' });
    const rawFile = new File([blob], fileItem.name, { type: 'text/plain' });

    addFile({
      id: fileId,
      name: fileItem.name,
      size: fileItem.size,
      type: fileItem.ext === 'pdf' ? 'application/pdf' : 'text/plain',
      extension: fileItem.ext,
      createdAt: new Date(),
      rawFile,
      content: fileItem.content,
      dataUrl: fileItem.ext === 'png' ? 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=800&auto=format&fit=crop' : undefined
    });
  };

  const formatSize = (bytes: number) => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1048576) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / 1048576).toFixed(1)} MB`;
  };

  return (
    <div className="w-full h-full flex flex-col gap-6 p-6 overflow-y-auto select-none text-left font-sans">
      
      {/* HEADER SECTION */}
      <div>
        <h2 className="text-xl font-bold text-white mb-0.5 flex items-center gap-2">
          <Cloud className="w-5 h-5 text-indigo-400" />
          Cloud Storage Connections
        </h2>
        <p className="text-xs text-slate-500">Connect cloud service storage drives to import and export file buffers instantly.</p>
      </div>

      {/* CLOUD CONNECT SYSTEM CARDS */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
        {services.map((srv) => {
          const isConnected = cloudConnected[srv.id];
          return (
            <div 
              key={srv.id}
              className={`glass-panel border p-5 rounded-2xl flex flex-col justify-between h-44 transition-all duration-300 ${
                isConnected 
                  ? 'border-indigo-500/30 bg-indigo-500/[0.02]' 
                  : 'border-white/5 bg-white/[0.01]'
              }`}
            >
              <div className="flex items-start justify-between">
                <div className={`p-2.5 bg-white/5 border border-white/5 rounded-xl ${srv.color}`}>
                  <srv.icon className="w-5 h-5" />
                </div>
                <button 
                  onClick={() => toggleCloudConnected(srv.id)}
                  className={`px-3 py-1 rounded-lg text-[10px] font-bold border transition-all ${
                    isConnected 
                      ? 'bg-red-500/10 border-red-500/20 text-red-400 hover:bg-red-500/20' 
                      : 'bg-indigo-600 border-indigo-500 text-white hover:bg-indigo-500'
                  }`}
                >
                  {isConnected ? 'Disconnect' : 'Connect'}
                </button>
              </div>

              <div>
                <h4 className="text-xs font-bold text-white flex items-center gap-1.5 mt-4">
                  {srv.name}
                  {isConnected && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />}
                </h4>
                <p className="text-[10px] text-slate-500 mt-1 leading-relaxed">{srv.desc}</p>
              </div>
            </div>
          );
        })}
      </div>

      {/* EXPLORER MOCK TABLE */}
      <div className="glass-panel border border-white/5 rounded-2xl p-5 flex flex-col flex-1 min-h-[300px]">
        <div className="flex items-center justify-between border-b border-white/5 pb-3 mb-4">
          <h3 className="text-xs font-bold text-white uppercase tracking-wider">Cloud Drive Explorer</h3>
          <span className="text-[10px] text-slate-500 flex items-center gap-1">
            <Info className="w-3.5 h-3.5 text-indigo-400" />
            Connect storage above to download assets
          </span>
        </div>

        {/* Files grid list */}
        <div className="flex-1 overflow-y-auto space-y-2">
          {Object.values(cloudConnected).every(c => !c) ? (
            <div className="h-44 flex flex-col items-center justify-center text-slate-600 text-xs">
              <Cloud className="w-10 h-10 mb-2 animate-pulse" />
              <span>Link at least one cloud service to browse files.</span>
            </div>
          ) : (
            <div className="space-y-2">
              <div className="grid grid-cols-12 text-[10px] font-bold text-slate-500 uppercase px-3 py-1 font-mono">
                <div className="col-span-6">Filename</div>
                <div className="col-span-2">Format</div>
                <div className="col-span-2">File Size</div>
                <div className="col-span-2 text-right">Actions</div>
              </div>
              
              {cloudFiles.map((file, idx) => (
                <div 
                  key={idx}
                  className="grid grid-cols-12 items-center px-3 py-2 rounded-xl bg-white/[0.01] border border-white/5 text-xs text-slate-300 hover:bg-white/[0.02]"
                >
                  <div className="col-span-6 font-bold truncate pr-3 flex items-center gap-2">
                    <Cloud className="w-3.5 h-3.5 text-indigo-400" />
                    <span className="truncate font-mono">{file.name}</span>
                  </div>
                  <div className="col-span-2 font-mono text-[10px] text-slate-500 uppercase">{file.ext}</div>
                  <div className="col-span-2 font-mono text-[10px] text-slate-500">{formatSize(file.size)}</div>
                  <div className="col-span-2 text-right">
                    <button 
                      onClick={() => handleImportFile(file)}
                      className="px-2.5 py-1 bg-indigo-600/10 hover:bg-indigo-600 text-indigo-400 hover:text-white border border-indigo-500/20 text-[10px] font-bold rounded-lg transition-all flex items-center gap-1 ml-auto"
                    >
                      <Download className="w-3 h-3" />
                      Import
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

    </div>
  );
};

export default CloudStorage;
