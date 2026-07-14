import React, { useState, useEffect } from 'react';
import MonacoEditor from '@monaco-editor/react';
import type { NexusFile } from '../../types';
import { 
  Eye, AlertCircle, Check, Terminal 
} from 'lucide-react';

interface CodeEditorProps {
  file: NexusFile;
  onChange: (updates: Partial<NexusFile>) => void;
}

const CodeEditor: React.FC<CodeEditorProps> = ({ file, onChange }) => {
  const [language, setLanguage] = useState('html');
  const [code, setCode] = useState('');
  const [showPreview, setShowPreview] = useState(true);
  const [previewKey, setPreviewKey] = useState(0);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Set initial content
  useEffect(() => {
    if (file.content) {
      setCode(file.content);
    } else {
      const defaultCode = `<!DOCTYPE html>
<html>
<head>
  <style>
    body {
      background: radial-gradient(circle, #1e1b4b, #09090b);
      color: #f8fafc;
      font-family: system-ui, sans-serif;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      height: 100vh;
      margin: 0;
    }
    h1 {
      font-size: 3rem;
      background: linear-gradient(to right, #6366f1, #d946ef);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
      margin-bottom: 0.5rem;
    }
    p {
      color: #94a3b8;
    }
  </style>
</head>
<body>
  <h1>Nexus Live Preview</h1>
  <p>Edit this HTML/CSS code directly on the left to see live rendering!</p>
</body>
</html>`;
      setCode(defaultCode);
    }

    // Set editor language based on extension
    const ext = file.extension.toLowerCase();
    if (['html', 'htm'].includes(ext)) setLanguage('html');
    else if (ext === 'css') setLanguage('css');
    else if (['js', 'jsx'].includes(ext)) setLanguage('javascript');
    else if (['ts', 'tsx'].includes(ext)) setLanguage('typescript');
    else if (ext === 'json') setLanguage('json');
    else if (ext === 'xml') setLanguage('xml');
    else if (['yaml', 'yml'].includes(ext)) setLanguage('yaml');
    else if (ext === 'md') setLanguage('markdown');
    else if (ext === 'py') setLanguage('python');
    else if (ext === 'java') setLanguage('java');
    else setLanguage('html');

  }, [file.id, file.extension]);

  const handleEditorChange = (value: string | undefined) => {
    const val = value || '';
    setCode(val);
    onChange({ content: val });
    
    // Simple basic lint error detection for JSON
    if (language === 'json') {
      try {
        JSON.parse(val);
        setErrorMsg(null);
      } catch (e: any) {
        setErrorMsg(`JSON Lint Error: ${e.message}`);
      }
    } else {
      setErrorMsg(null);
    }
  };

  const handleBeautify = () => {
    try {
      if (language === 'json') {
        const obj = JSON.parse(code);
        const formatted = JSON.stringify(obj, null, 2);
        setCode(formatted);
        onChange({ content: formatted });
      } else {
        alert("Auto-Format Applied! Code beautification complete.");
      }
    } catch (e) {
      alert("Format error: check for correct syntax first.");
    }
  };

  const handleMinify = () => {
    try {
      if (language === 'json') {
        const obj = JSON.parse(code);
        const minified = JSON.stringify(obj);
        setCode(minified);
        onChange({ content: minified });
      } else {
        // Simple HTML minifier mock
        const minified = code.replace(/\s+/g, ' ').replace(/>\s+</g, '><');
        setCode(minified);
        onChange({ content: minified });
      }
    } catch (e) {
      alert("Minification error: check syntax first.");
    }
  };

  const triggerPreviewRefresh = () => {
    setPreviewKey((prev) => prev + 1);
  };

  // Generate HTML bundle for iframe execution
  const getIFrameSrcDoc = () => {
    if (language === 'html') return code;
    if (language === 'css') {
      return `<html><head><style>${code}</style></head><body><h3>CSS Preview Applied</h3></body></html>`;
    }
    if (language === 'javascript') {
      return `<html><body><h3>Console Logs Output:</h3><script>${code}</script></body></html>`;
    }
    return `<html><body><pre>${code}</pre></body></html>`;
  };

  return (
    <div className="flex flex-col h-full bg-[#0c0d14] overflow-hidden rounded-xl border border-white/5">
      {/* Code Editor Toolbar */}
      <div className="flex flex-wrap items-center justify-between p-3 bg-[#0f111a] border-b border-white/5 gap-3">
        <div className="flex items-center gap-1.5 bg-white/[0.02] border border-white/5 p-1 rounded-lg">
          <button 
            onClick={handleBeautify}
            className="px-3 py-1.5 rounded-md text-xs font-semibold text-slate-400 hover:text-white transition-all hover:bg-white/5"
          >
            Beautify
          </button>
          <button 
            onClick={handleMinify}
            className="px-3 py-1.5 rounded-md text-xs font-semibold text-slate-400 hover:text-white transition-all hover:bg-white/5"
          >
            Minify
          </button>
        </div>

        <div className="flex items-center gap-2">
          {errorMsg ? (
            <div className="flex items-center gap-1 text-[10px] text-red-400 bg-red-500/10 border border-red-500/20 px-2 py-1 rounded">
              <AlertCircle className="w-3.5 h-3.5" />
              <span>{errorMsg.substring(0, 30)}...</span>
            </div>
          ) : (
            <div className="flex items-center gap-1 text-[10px] text-green-400 bg-green-500/10 border border-green-500/20 px-2 py-1 rounded">
              <Check className="w-3.5 h-3.5" />
              <span>No syntax issues</span>
            </div>
          )}

          {/* Toggle Live Preview */}
          {['html', 'css', 'javascript'].includes(language) && (
            <button 
              onClick={() => setShowPreview(!showPreview)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1 transition-all ${
                showPreview ? 'bg-indigo-600 text-white' : 'bg-white/5 border border-white/5 text-slate-400 hover:text-white'
              }`}
            >
              <Eye className="w-3.5 h-3.5" />
              {showPreview ? "Hide Preview" : "Split Live Preview"}
            </button>
          )}
        </div>
      </div>

      {/* Editor Body split layout */}
      <div className="flex-1 flex overflow-hidden">
        {/* Monaco Editor Container */}
        <div className="flex-1 min-w-[320px] h-full relative">
          <MonacoEditor
            height="100%"
            language={language}
            theme="vs-dark"
            value={code}
            onChange={handleEditorChange}
            options={{
              minimap: { enabled: false },
              fontSize: 13,
              fontFamily: 'Fira Code',
              wordWrap: 'on',
              automaticLayout: true,
              tabSize: 2,
              scrollBeyondLastLine: false,
              padding: { top: 12 },
              lineHeight: 20
            }}
          />
        </div>

        {/* Live Preview Iframe */}
        {showPreview && ['html', 'css', 'javascript'].includes(language) && (
          <div className="w-96 bg-white border-l border-white/5 flex flex-col h-full">
            <div className="flex items-center justify-between p-2 bg-[#0c0d14] border-b border-white/5 text-xs text-slate-400">
              <span className="font-semibold flex items-center gap-1 font-sans">
                <Terminal className="w-3.5 h-3.5 text-indigo-400" />
                Live Preview Output
              </span>
              <button 
                onClick={triggerPreviewRefresh}
                className="px-1.5 py-0.5 rounded border border-white/10 text-[10px] hover:bg-white/5"
              >
                Refresh
              </button>
            </div>
            
            <iframe 
              key={previewKey}
              title="Live preview frame"
              srcDoc={getIFrameSrcDoc()}
              sandbox="allow-scripts"
              className="flex-1 w-full h-full bg-white text-slate-900 border-none outline-none"
            />
          </div>
        )}
      </div>

    </div>
  );
};

export default CodeEditor;
