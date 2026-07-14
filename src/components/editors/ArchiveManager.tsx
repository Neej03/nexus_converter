import React, { useState } from 'react';
import type { NexusFile } from '../../types';
import { 
  Download, Plus, Trash2, Edit2, File, Archive, Info
} from 'lucide-react';

interface ArchiveManagerProps {
  file: NexusFile;
  onChange: (updates: Partial<NexusFile>) => void;
}

interface ZipEntry {
  id: string;
  name: string;
  size: number;
  type: string;
}

const ArchiveManager: React.FC<ArchiveManagerProps> = ({ file, onChange }) => {
  const [entries, setEntries] = useState<ZipEntry[]>([
    { id: 'z1', name: 'index.html', size: 2048, type: 'text/html' },
    { id: 'z2', name: 'styles.css', size: 1024, type: 'text/css' },
    { id: 'z3', name: 'app.js', size: 4096, type: 'text/javascript' },
    { id: 'z4', name: 'logo.png', size: 20480, type: 'image/png' },
    { id: 'z5', name: 'config.json', size: 512, type: 'application/json' },
    { id: 'z6', name: 'README.md', size: 1200, type: 'text/markdown' }
  ]);
  const [selectedEntryId, setSelectedEntryId] = useState<string | null>(null);



  const addEntry = () => {
    const name = prompt("Enter file name for new archive entry:", "new_file.txt");
    if (!name) return;
    
    const newEntry: ZipEntry = {
      id: Math.random().toString(36).substring(2, 9),
      name,
      size: Math.floor(Math.random() * 5000) + 100,
      type: 'text/plain'
    };
    
    const updated = [...entries, newEntry];
    setEntries(updated);
    onChange({ pagesCount: updated.length });
  };

  const deleteEntry = (id: string) => {
    const updated = entries.filter((e) => e.id !== id);
    setEntries(updated);
    onChange({ pagesCount: updated.length });
    if (selectedEntryId === id) setSelectedEntryId(null);
  };

  const renameEntry = (id: string) => {
    const entry = entries.find((e) => e.id === id);
    if (!entry) return;
    const newName = prompt(`Rename "${entry.name}" to:`, entry.name);
    if (newName) {
      setEntries((prev) => 
        prev.map((e) => (e.id === id ? { ...e, name: newName } : e))
      );
    }
  };

  const extractEntry = (entry: ZipEntry) => {
    alert(`Extracting "${entry.name}" (${(entry.size / 1024).toFixed(1)} KB)... Download initialized.`);
  };

  const formatSize = (bytes: number) => {
    if (bytes < 1024) return `${bytes} B`;
    return `${(bytes / 1024).toFixed(1)} KB`;
  };

  const totalSize = entries.reduce((acc, curr) => acc + curr.size, 0);

  return (
    <div className="flex flex-col h-full bg-[#0c0d14] overflow-hidden rounded-xl border border-white/5">
      {/* Archive Manager Toolbar */}
      <div className="flex flex-wrap items-center justify-between p-3 bg-[#0f111a] border-b border-white/5 gap-3">
        <div className="flex items-center gap-1.5 bg-white/[0.02] border border-white/5 p-1 rounded-lg">
          <button 
            onClick={addEntry}
            className="px-3 py-1.5 rounded-md text-xs font-semibold text-slate-400 hover:text-white flex items-center gap-1 transition-all hover:bg-white/5"
          >
            <Plus className="w-3.5 h-3.5" />
            Add File
          </button>
        </div>

        <div className="flex items-center gap-2 text-xs text-slate-500 font-mono">
          <span>Items: <strong className="text-slate-300 font-medium">{entries.length}</strong></span>
          <span>|</span>
          <span>Unpacked Size: <strong className="text-indigo-400 font-medium">{formatSize(totalSize)}</strong></span>
        </div>
      </div>

      {/* Main Archive Workspace */}
      <div className="flex-1 flex overflow-hidden">
        {/* Left Side Tree View */}
        <div className="flex-1 bg-[#08090e] p-6 overflow-y-auto">
          <div className="max-w-2xl mx-auto">
            
            {/* Visual ZIP folder header */}
            <div className="flex items-center gap-2 mb-6 bg-white/[0.01] border border-white/5 p-4 rounded-xl">
              <Archive className="w-8 h-8 text-yellow-500" />
              <div className="text-left">
                <h3 className="text-sm font-bold text-white truncate">{file.name}</h3>
                <span className="text-[10px] text-slate-500 font-mono">ARCHIVE SYSTEM | ZIP format</span>
              </div>
            </div>

            {/* Entries Grid List */}
            <div className="bg-[#0f111a] border border-white/5 rounded-xl overflow-hidden shadow-2xl">
              <div className="grid grid-cols-12 px-4 py-2 bg-white/[0.02] border-b border-white/5 text-[10px] font-bold tracking-wider text-slate-500 uppercase font-mono">
                <div className="col-span-6 text-left">Name</div>
                <div className="col-span-3 text-left">Size</div>
                <div className="col-span-3 text-right">Actions</div>
              </div>

              <div className="divide-y divide-white/5">
                {entries.map((entry) => (
                  <div 
                    key={entry.id}
                    onClick={() => setSelectedEntryId(entry.id)}
                    className={`grid grid-cols-12 px-4 py-3 items-center hover:bg-white/[0.02] cursor-pointer transition-all ${
                      selectedEntryId === entry.id ? 'bg-indigo-600/5 border-l-2 border-indigo-500' : ''
                    }`}
                  >
                    {/* Name column */}
                    <div className="col-span-6 flex items-center gap-2.5 text-xs text-slate-200 font-semibold truncate text-left">
                      <File className="w-4 h-4 text-indigo-400 flex-shrink-0" />
                      <span className="truncate">{entry.name}</span>
                    </div>

                    {/* Size column */}
                    <div className="col-span-3 text-xs text-slate-400 font-mono text-left">
                      {formatSize(entry.size)}
                    </div>

                    {/* Actions column */}
                    <div className="col-span-3 flex items-center justify-end gap-1.5">
                      <button 
                        onClick={(e) => { e.stopPropagation(); extractEntry(entry); }}
                        className="p-1 hover:bg-white/5 text-slate-400 hover:text-white rounded"
                        title="Extract File"
                      >
                        <Download className="w-3.5 h-3.5" />
                      </button>
                      <button 
                        onClick={(e) => { e.stopPropagation(); renameEntry(entry.id); }}
                        className="p-1 hover:bg-white/5 text-slate-400 hover:text-white rounded"
                        title="Rename"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                      <button 
                        onClick={(e) => { e.stopPropagation(); deleteEntry(entry.id); }}
                        className="p-1 hover:bg-white/5 text-slate-400 hover:text-red-400 rounded"
                        title="Delete"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
            
            {/* Quick tips */}
            <div className="mt-6 flex items-start gap-2 text-[10px] text-slate-500 leading-relaxed max-w-lg mx-auto bg-white/[0.01] p-3 rounded-lg border border-white/5">
              <Info className="w-4 h-4 text-slate-400 flex-shrink-0 mt-0.5" />
              <span>
                To extract files, click the download icon next to the file entry. You can delete items or add new ones to package up folders before saving.
              </span>
            </div>

          </div>
        </div>
      </div>

    </div>
  );
};

export default ArchiveManager;
