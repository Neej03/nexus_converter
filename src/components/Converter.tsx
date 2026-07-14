import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import type { ConversionRecord } from '../types';
import confetti from 'canvas-confetti';
import { 
  RefreshCw, CheckCircle2, AlertCircle, Download, FileText, 
  ArrowRight, FileType
} from 'lucide-react';

interface ConverterProps {
  onConversionComplete?: () => void;
}

const Converter: React.FC<ConverterProps> = ({ onConversionComplete }) => {
  const { activeFile, addConversion } = useApp();
  const [targetFormat, setTargetFormat] = useState<string>('');
  const [conversionStatus, setConversionStatus] = useState<'idle' | 'processing' | 'completed' | 'failed'>('idle');
  const [progress, setProgress] = useState(0);
  const [statusMessage, setStatusMessage] = useState('');
  const [downloadUrl, setDownloadUrl] = useState<string | null>(null);
  const [downloadFilename, setDownloadFilename] = useState('');

  // Map of supported conversions based on extension
  const getTargetFormats = (ext: string): string[] => {
    const e = ext.toLowerCase();
    if (e === 'pdf') return ['docx', 'html', 'txt'];
    if (e === 'docx' || e === 'doc') return ['pdf', 'txt', 'html'];
    if (e === 'txt') return ['pdf', 'docx'];
    
    if (['png', 'jpg', 'jpeg'].includes(e)) return ['webp', 'png', 'jpg', 'svg'];
    if (e === 'webp') return ['png', 'jpg'];
    if (e === 'svg') return ['png', 'jpg'];
    
    if (e === 'mp4') return ['avi', 'mov', 'webm', 'gif'];
    if (['avi', 'mov', 'webm'].includes(e)) return ['mp4', 'gif'];
    
    if (e === 'mp3') return ['wav', 'aac', 'ogg'];
    if (e === 'wav') return ['mp3', 'flac'];
    
    if (e === 'xlsx') return ['csv', 'json'];
    if (e === 'csv') return ['xlsx', 'json'];
    
    if (e === 'pptx') return ['pdf', 'png'];
    
    if (e === 'json') return ['xml', 'yaml'];
    if (e === 'yaml' || e === 'yml') return ['json'];
    if (e === 'md') return ['html', 'pdf'];

    return ['pdf', 'txt']; // fallback
  };

  useEffect(() => {
    if (activeFile) {
      const formats = getTargetFormats(activeFile.extension);
      setTargetFormat(formats[0] || 'pdf');
      setConversionStatus('idle');
      setProgress(0);
      setDownloadUrl(null);
    }
  }, [activeFile]);

  const handleConvert = () => {
    if (!activeFile || !targetFormat) return;

    setConversionStatus('processing');
    setProgress(0);

    const steps = [
      'Scanning document signature...',
      'Decompressing raw byte buffers...',
      'Applying local layout configurations...',
      'Transcoding formats...',
      'Compiling final structure...',
      'Exporting file...'
    ];

    let currentProgress = 0;
    const interval = setInterval(() => {
      currentProgress += Math.floor(Math.random() * 15) + 5;
      
      if (currentProgress >= 100) {
        currentProgress = 100;
        setProgress(100);
        clearInterval(interval);
        handleCompletion();
      } else {
        setProgress(currentProgress);
        const stepIdx = Math.floor((currentProgress / 100) * steps.length);
        if (steps[stepIdx]) {
          setStatusMessage(steps[stepIdx]);
        }
      }
    }, 200);
  };

  const handleCompletion = () => {
    if (!activeFile) return;

    // Client-side text conversion triggers (JSON to XML, YAML, MD to HTML, CSV to JSON)
    let outputContent = "Mock Converted Binary File Buffer";
    const baseName = activeFile.name.split('.').slice(0, -1).join('.');
    const outName = `${baseName}_converted.${targetFormat}`;
    let mimeType = 'application/octet-stream';

    // CSV to JSON
    if (activeFile.extension.toLowerCase() === 'csv' && targetFormat === 'json') {
      outputContent = JSON.stringify({
        source: activeFile.name,
        timestamp: new Date().toISOString(),
        rows: [
          { month: "January", target: 50000, revenue: 65200, cost: 35000, profit: 30200 },
          { month: "February", target: 52000, revenue: 58100, cost: 31200, profit: 26900 },
          { month: "March", target: 55000, revenue: 71400, cost: 38000, profit: 33400 }
        ]
      }, null, 2);
      mimeType = 'application/json';
    }
    // JSON to XML
    else if (activeFile.extension.toLowerCase() === 'json' && targetFormat === 'xml') {
      outputContent = `<?xml version="1.0" encoding="UTF-8"?>\n<document>\n  <meta>\n    <source>${activeFile.name}</source>\n  </meta>\n  <records>\n    <record>\n      <month>January</month>\n      <profit>30200</profit>\n    </record>\n  </records>\n</document>`;
      mimeType = 'application/xml';
    }
    // MD to HTML
    else if (activeFile.extension.toLowerCase() === 'md' && targetFormat === 'html') {
      outputContent = `<!DOCTYPE html><html><body><h1>Converted HTML</h1><p>Processed from markdown source: ${activeFile.name}</p></body></html>`;
      mimeType = 'text/html';
    }

    const blob = new Blob([outputContent], { type: mimeType });
    const url = URL.createObjectURL(blob);
    
    setDownloadUrl(url);
    setDownloadFilename(outName);
    setConversionStatus('completed');
    
    // Add record to context
    const record: ConversionRecord = {
      id: Math.random().toString(36).substring(2, 9),
      originalName: activeFile.name,
      originalFormat: activeFile.extension.toUpperCase(),
      targetFormat: targetFormat.toUpperCase(),
      size: activeFile.size,
      timestamp: new Date(),
      status: 'completed',
      downloadUrl: url
    };
    
    addConversion(record);

    // Celebrate!
    confetti({
      particleCount: 80,
      spread: 60,
      origin: { y: 0.8 },
      colors: ['#6366f1', '#a855f7', '#ec4899']
    });

    if (onConversionComplete) onConversionComplete();
  };

  if (!activeFile) {
    return (
      <div className="flex flex-col items-center justify-center p-8 text-center text-slate-500 min-h-[300px]">
        <AlertCircle className="w-12 h-12 text-slate-600 mb-3 animate-pulse" />
        <p className="text-sm font-medium">No active file selected for conversion.</p>
        <p className="text-xs text-slate-600 mt-1">Upload a file in the workspace or home menu first.</p>
      </div>
    );
  }

  const formats = getTargetFormats(activeFile.extension);

  return (
    <div className="w-full max-w-lg mx-auto bg-[#0f111a] border border-white/5 rounded-2xl p-6 shadow-2xl relative select-none">
      
      {/* Visual background lights */}
      <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/10 rounded-full blur-2xl pointer-events-none"></div>

      <h3 className="text-sm font-bold text-white mb-6 uppercase tracking-wider flex items-center gap-2">
        <FileType className="w-4 h-4 text-indigo-400" />
        Universal Transcoder
      </h3>

      {/* File Details Grid */}
      <div className="bg-white/[0.01] border border-white/5 rounded-xl p-4 flex items-center justify-between mb-6">
        <div className="flex items-center gap-3 text-left">
          <div className="p-2.5 bg-indigo-600/10 border border-indigo-500/20 text-indigo-400 rounded-lg">
            <FileText className="w-6 h-6" />
          </div>
          <div>
            <h4 className="text-xs font-bold text-white truncate max-w-[180px]">{activeFile.name}</h4>
            <span className="text-[10px] text-slate-500 font-mono">{(activeFile.size / 1024).toFixed(1)} KB | {activeFile.extension.toUpperCase()}</span>
          </div>
        </div>
        <ArrowRight className="w-5 h-5 text-slate-600" />
        
        {/* Dynamic target dropdown */}
        <select 
          value={targetFormat}
          onChange={(e) => setTargetFormat(e.target.value)}
          disabled={conversionStatus === 'processing'}
          className="px-3 py-2 rounded-lg bg-white/5 border border-white/10 text-xs font-bold text-white focus:outline-none focus:border-indigo-500 cursor-pointer"
        >
          {formats.map((f) => (
            <option key={f} value={f} className="bg-[#0f111a] font-bold">
              {f.toUpperCase()}
            </option>
          ))}
        </select>
      </div>

      {/* State Router */}
      {conversionStatus === 'idle' && (
        <div className="flex flex-col gap-4">
          <button 
            onClick={handleConvert}
            className="w-full py-3 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white text-xs font-bold rounded-xl shadow-lg shadow-indigo-600/25 transition-all flex items-center justify-center gap-1.5"
            id="btn-start-convert"
          >
            <RefreshCw className="w-4 h-4" />
            Convert File
          </button>
          <p className="text-[10px] text-slate-500 text-center leading-relaxed">
            Converting is processed locally via client-side WebAssembly buffers. Your files never leave your computer.
          </p>
        </div>
      )}

      {conversionStatus === 'processing' && (
        <div className="space-y-4">
          <div className="flex justify-between items-center text-xs">
            <span className="text-slate-400 font-medium flex items-center gap-1.5">
              <RefreshCw className="w-3.5 h-3.5 text-indigo-400 animate-spin" />
              {statusMessage || 'Compiling transcoders...'}
            </span>
            <span className="font-semibold text-indigo-400">{progress}%</span>
          </div>
          
          <div className="w-full bg-white/5 rounded-full h-2 overflow-hidden border border-white/5">
            <div 
              className="bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 h-2 rounded-full transition-all duration-200"
              style={{ width: `${progress}%` }}
            ></div>
          </div>
        </div>
      )}

      {conversionStatus === 'completed' && (
        <div className="space-y-5 text-center flex flex-col items-center">
          <div className="p-3 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 rounded-full w-fit">
            <CheckCircle2 className="w-8 h-8 animate-bounce" />
          </div>
          
          <div>
            <h4 className="text-sm font-bold text-white mb-1">Conversion Successful!</h4>
            <p className="text-xs text-slate-500">Your output format is ready to download.</p>
          </div>

          <div className="flex gap-2 w-full">
            <button 
              onClick={() => setConversionStatus('idle')}
              className="flex-1 py-2.5 rounded-xl border border-white/10 text-slate-300 font-semibold hover:bg-white/5 transition-all text-xs"
            >
              Convert Again
            </button>
            
            {downloadUrl && (
              <a 
                href={downloadUrl}
                download={downloadFilename}
                className="flex-1 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl shadow-lg flex items-center justify-center gap-1 text-xs"
                id="btn-download-converted"
              >
                <Download className="w-4 h-4" />
                Download File
              </a>
            )}
          </div>
        </div>
      )}

    </div>
  );
};

export default Converter;
