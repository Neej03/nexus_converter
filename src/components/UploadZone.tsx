import React, { useState, useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { useApp } from '../context/AppContext';
import type { NexusFile } from '../types';
import { Upload, Link2, HardDrive, AlertCircle } from 'lucide-react';

const UploadZone: React.FC = () => {
  const { addFile } = useApp();
  const [uploadProgress, setUploadProgress] = useState<{ [key: string]: number }>({});
  const [isUrlModalOpen, setIsUrlModalOpen] = useState(false);
  const [urlInput, setUrlInput] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const simulateProgress = (fileId: string, callback: () => void) => {
    let progress = 0;
    const interval = setInterval(() => {
      progress += Math.floor(Math.random() * 20) + 10;
      if (progress >= 100) {
        progress = 100;
        clearInterval(interval);
        setUploadProgress((prev) => ({ ...prev, [fileId]: 100 }));
        setTimeout(() => {
          // Clear progress bar state and run completion callback
          setUploadProgress((prev) => {
            const copy = { ...prev };
            delete copy[fileId];
            return copy;
          });
          callback();
        }, 600);
      } else {
        setUploadProgress((prev) => ({ ...prev, [fileId]: progress }));
      }
    }, 150);
  };

  const processFile = useCallback((file: File) => {
    const fileId = Math.random().toString(36).substring(2, 9);
    const extension = file.name.split('.').pop() || '';
    
    // Setup immediate placeholder in progress
    setUploadProgress((prev) => ({ ...prev, [fileId]: 0 }));

    const reader = new FileReader();

    const completeProcessing = (fileData: Partial<NexusFile>) => {
      simulateProgress(fileId, () => {
        const nexusFile: NexusFile = {
          id: fileId,
          name: file.name,
          size: file.size,
          type: file.type,
          extension,
          createdAt: new Date(),
          rawFile: file,
          ...fileData,
        };
        addFile(nexusFile);
      });
    };

    const extLower = extension.toLowerCase();
    
    if (['txt', 'html', 'css', 'js', 'json', 'xml', 'yaml', 'yml', 'md', 'sql', 'py', 'java'].includes(extLower)) {
      reader.onload = (e) => {
        const textContent = e.target?.result as string;
        completeProcessing({ 
          content: textContent,
          dataUrl: 'data:text/plain;charset=utf-8,' + encodeURIComponent(textContent)
        });
      };
      reader.readAsText(file);
    } else {
      // Use standard object URL for PDFs, images, videos, audios
      const objUrl = URL.createObjectURL(file);
      completeProcessing({ dataUrl: objUrl });
    }
  }, [addFile]);

  const onDrop = useCallback((acceptedFiles: File[]) => {
    setErrorMsg(null);
    acceptedFiles.forEach((file) => {
      processFile(file);
    });
  }, [processFile]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    noClick: false,
    noKeyboard: false
  });

  // Clipboard Paste handler
  const handlePaste = useCallback((e: React.ClipboardEvent) => {
    const items = e.clipboardData?.items;
    if (!items) return;

    for (let i = 0; i < items.length; i++) {
      const item = items[i];
      if (item.kind === 'file') {
        const file = item.getAsFile();
        if (file) {
          setErrorMsg(null);
          processFile(file);
        }
      } else if (item.type === 'text/plain') {
        item.getAsString((text) => {
          // Check if it's text or potential code
          if (text.startsWith('http://') || text.startsWith('https://')) {
            setUrlInput(text);
            setIsUrlModalOpen(true);
          }
        });
      }
    }
  }, [processFile]);

  // Import URL Handler
  const handleUrlImport = () => {
    if (!urlInput.trim()) return;
    try {
      const parsedUrl = new URL(urlInput);
      const filename = parsedUrl.pathname.split('/').pop() || 'imported_file.txt';
      
      // Simulate file creation from URL
      const mockFile = new File(["Mocked URL Content"], filename, { type: "text/plain" });
      processFile(mockFile);
      
      setIsUrlModalOpen(false);
      setUrlInput('');
    } catch (e) {
      setErrorMsg("Please enter a valid HTTP or HTTPS URL.");
    }
  };

  // Mock Cloud Imports
  const handleCloudImport = (service: string) => {
    setErrorMsg(null);
    const mockFiles: { [key: string]: { name: string; type: string; size: number; content: string } } = {
      gdrive: { name: 'Report_Q2.docx', type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', size: 1048576, content: 'Mock Google Drive DOCX Content' },
      dropbox: { name: 'Assets_Marketing.zip', type: 'application/zip', size: 5242880, content: 'Mock Dropbox ZIP Content' },
      onedrive: { name: 'Spreadsheet_Accounts.xlsx', type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', size: 2048000, content: 'Mock OneDrive Excel Content' }
    };

    const selected = mockFiles[service];
    if (selected) {
      const file = new File([selected.content], selected.name, { type: selected.type });
      processFile(file);
    }
  };

  return (
    <div onPaste={handlePaste} className="w-full flex flex-col items-center">
      
      {/* Main Drag Drop Zone */}
      <div 
        {...getRootProps()} 
        className={`w-full h-48 border-2 border-dashed rounded-xl flex flex-col items-center justify-center p-6 cursor-pointer transition-all duration-200 ${
          isDragActive 
            ? 'border-indigo-500 bg-indigo-500/10' 
            : 'border-white/10 hover:border-white/20 bg-white/[0.02]'
        }`}
        id="dropzone-container"
      >
        <input {...getInputProps()} id="file-upload-input" />
        
        <div className="p-3 rounded-full bg-white/5 border border-white/10 mb-3 text-slate-300">
          <Upload className="w-6 h-6 animate-bounce" />
        </div>
        
        <p className="text-sm font-medium text-slate-200 text-center">
          {isDragActive ? "Drop the files here..." : "Drag & drop files here, or click to browse"}
        </p>
        <p className="text-xs text-slate-500 mt-1 text-center">
          Supports PDF, Word, Excel, PPT, Images, Video, Audio, Code, Zip (Max 100MB)
        </p>
        <p className="text-[10px] text-slate-600 mt-2 bg-white/5 px-2 py-0.5 rounded-full border border-white/5">
          Paste clipboard images or URLs directly to upload
        </p>
      </div>

      {/* Cloud & URL import buttons */}
      <div className="grid grid-cols-4 gap-3 w-full mt-4">
        <button 
          onClick={() => setIsUrlModalOpen(true)}
          className="flex flex-col items-center justify-center p-2 rounded-lg bg-white/5 border border-white/5 hover:bg-white/10 text-slate-300 hover:text-white transition-all text-xs"
          id="btn-import-url"
        >
          <Link2 className="w-4 h-4 mb-1 text-cyan-400" />
          Import URL
        </button>
        <button 
          onClick={() => handleCloudImport('gdrive')}
          className="flex flex-col items-center justify-center p-2 rounded-lg bg-white/5 border border-white/5 hover:bg-white/10 text-slate-300 hover:text-white transition-all text-xs"
          id="btn-import-gdrive"
        >
          <HardDrive className="w-4 h-4 mb-1 text-green-400" />
          Google Drive
        </button>
        <button 
          onClick={() => handleCloudImport('dropbox')}
          className="flex flex-col items-center justify-center p-2 rounded-lg bg-white/5 border border-white/5 hover:bg-white/10 text-slate-300 hover:text-white transition-all text-xs"
          id="btn-import-dropbox"
        >
          <HardDrive className="w-4 h-4 mb-1 text-blue-400" />
          Dropbox
        </button>
        <button 
          onClick={() => handleCloudImport('onedrive')}
          className="flex flex-col items-center justify-center p-2 rounded-lg bg-white/5 border border-white/5 hover:bg-white/10 text-slate-300 hover:text-white transition-all text-xs"
          id="btn-import-onedrive"
        >
          <HardDrive className="w-4 h-4 mb-1 text-sky-400" />
          OneDrive
        </button>
      </div>

      {/* Progress & Queue display */}
      {Object.keys(uploadProgress).length > 0 && (
        <div className="w-full mt-6 bg-slate-900/60 border border-white/5 rounded-xl p-4 text-left">
          <h4 className="text-xs font-semibold text-slate-400 mb-3 flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-indigo-500 animate-ping"></span>
            Uploading Files...
          </h4>
          <div className="space-y-3">
            {Object.entries(uploadProgress).map(([id, percent]) => (
              <div key={id} className="flex flex-col gap-1">
                <div className="flex items-center justify-between text-xs text-slate-300">
                  <span className="truncate max-w-[80%] font-mono">Uploading file...</span>
                  <span className="font-semibold text-indigo-400">{percent}%</span>
                </div>
                <div className="w-full bg-white/5 rounded-full h-1.5 overflow-hidden border border-white/5">
                  <div 
                    className="bg-gradient-to-r from-indigo-500 to-purple-500 h-1.5 rounded-full transition-all duration-150"
                    style={{ width: `${percent}%` }}
                  ></div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Error Message */}
      {errorMsg && (
        <div className="w-full mt-4 flex items-center gap-2 p-3 rounded-lg bg-red-500/10 border border-red-500/20 text-xs text-red-400">
          <AlertCircle className="w-4 h-4 flex-shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* URL Modal Dialog */}
      {isUrlModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="bg-[#0f1224] border border-white/10 rounded-2xl p-6 w-full max-w-md shadow-2xl">
            <h3 className="text-lg font-bold text-white mb-2 flex items-center gap-2">
              <Link2 className="w-5 h-5 text-indigo-400" />
              Import File from URL
            </h3>
            <p className="text-xs text-slate-400 mb-4">
              Enter the direct HTTP or HTTPS address of the file to import.
            </p>
            <input 
              type="text" 
              value={urlInput}
              onChange={(e) => setUrlInput(e.target.value)}
              placeholder="https://example.com/document.pdf"
              className="w-full px-3 py-2 rounded-lg bg-white/5 border border-white/10 text-white text-sm focus:border-indigo-500 focus:outline-none mb-4"
              id="url-import-input"
            />
            <div className="flex items-center justify-end gap-2 text-xs">
              <button 
                onClick={() => {
                  setIsUrlModalOpen(false);
                  setUrlInput('');
                  setErrorMsg(null);
                }}
                className="px-4 py-2 rounded-lg hover:bg-white/5 text-slate-400"
              >
                Cancel
              </button>
              <button 
                onClick={handleUrlImport}
                className="px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white font-medium shadow-lg"
              >
                Import File
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};

export default UploadZone;
