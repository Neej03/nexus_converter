import React, { useState, useRef, useEffect } from 'react';
import type { NexusFile } from '../../types';
import { 
  Bold, Italic, Underline, AlignLeft, AlignCenter, AlignRight, 
  List, ListOrdered, Link2, Search, ArrowLeftRight, Info
} from 'lucide-react';

interface WordEditorProps {
  file: NexusFile;
  onChange: (updates: Partial<NexusFile>) => void;
}

const WordEditor: React.FC<WordEditorProps> = ({ file, onChange }) => {
  const editorRef = useRef<HTMLDivElement | null>(null);
  const [stats, setStats] = useState({ words: 0, chars: 0 });
  const [fontFamily, setFontFamily] = useState('system-ui');
  const [textColor, setTextColor] = useState('#0f172a');
  
  // Find & Replace state
  const [findText, setFindText] = useState('');
  const [replaceText, setReplaceText] = useState('');
  const [showFindModal, setShowFindModal] = useState(false);

  // Initialize content
  useEffect(() => {
    if (editorRef.current && file.content) {
      editorRef.current.innerHTML = file.content;
      updateStats();
    } else if (editorRef.current) {
      editorRef.current.innerHTML = `
        <h1 style="font-size: 24px; font-weight: bold; margin-bottom: 12px; color: #1e1b4b;">Project Document Proposal</h1>
        <p style="margin-bottom: 8px;">Welcome to the editable Word Document workspace inside <strong>Nexus Converter</strong>.</p>
        <p style="margin-bottom: 8px;">Here you can highlight text, write summaries, and organize paragraphs. Feel free to use the toolbar above to apply text styling like bolding, alignments, and lists.</p>
        <br/>
        <h2 style="font-size: 18px; font-weight: bold; margin-bottom: 8px; color: #4338ca;">Objectives</h2>
        <ul>
          <li>Integrate state of the art conversion engines.</li>
          <li>Apply real-time WYSIWYG capabilities for quick adjustments.</li>
          <li>Incorporate AI Assistant suggestions directly on selections.</li>
        </ul>
      `;
      updateStats();
    }
  }, [file.id]);

  const updateStats = () => {
    if (!editorRef.current) return;
    const text = editorRef.current.innerText || '';
    const words = text.trim() === '' ? 0 : text.trim().split(/\s+/).length;
    setStats({
      words,
      chars: text.length
    });
  };

  const handleCommand = (command: string, value: string = '') => {
    document.execCommand(command, false, value);
    if (editorRef.current) {
      onChange({ content: editorRef.current.innerHTML });
    }
    updateStats();
  };

  const handleFontChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const font = e.target.value;
    setFontFamily(font);
    handleCommand('fontName', font);
  };



  const handleColorChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const color = e.target.value;
    setTextColor(color);
    handleCommand('foreColor', color);
  };

  const handleFindReplace = () => {
    if (!editorRef.current || !findText) return;
    const innerHTML = editorRef.current.innerHTML;
    // Replace all instances
    const regex = new RegExp(findText, 'gi');
    const updatedHTML = innerHTML.replace(regex, replaceText);
    editorRef.current.innerHTML = updatedHTML;
    onChange({ content: updatedHTML });
    updateStats();
    setShowFindModal(false);
  };

  const insertLink = () => {
    const url = prompt("Enter link URL:", "https://");
    if (url) handleCommand('createLink', url);
  };

  const insertTable = () => {
    const rows = prompt("Enter number of rows:", "3");
    const cols = prompt("Enter number of columns:", "3");
    if (!rows || !cols) return;

    let tableHtml = '<table style="width: 100%; border-collapse: collapse; margin: 16px 0; border: 1px solid #cbd5e1;">';
    for (let r = 0; r < parseInt(rows); r++) {
      tableHtml += '<tr>';
      for (let c = 0; c < parseInt(cols); c++) {
        tableHtml += '<td style="border: 1px solid #cbd5e1; padding: 8px; text-align: left; font-size: 14px;">Cell</td>';
      }
      tableHtml += '</tr>';
    }
    tableHtml += '</table><p><br/></p>';
    
    // Inject at selection
    if (editorRef.current) {
      editorRef.current.focus();
      document.execCommand('insertHTML', false, tableHtml);
      onChange({ content: editorRef.current.innerHTML });
    }
  };

  return (
    <div className="flex flex-col h-full bg-[#0c0d14] overflow-hidden rounded-xl border border-white/5">
      {/* Format Toolbar */}
      <div className="flex flex-wrap items-center justify-between p-3 bg-[#0f111a] border-b border-white/5 gap-3">
        <div className="flex flex-wrap items-center gap-1">
          {/* Font Family selector */}
          <select 
            value={fontFamily}
            onChange={handleFontChange}
            className="px-2.5 py-1.5 rounded bg-white/5 border border-white/5 text-xs text-slate-300 font-semibold focus:outline-none hover:bg-white/10 cursor-pointer"
          >
            <option value="system-ui" className="bg-[#0f111a]">Sans-serif</option>
            <option value="Georgia, serif" className="bg-[#0f111a]">Serif (Georgia)</option>
            <option value="'Courier New', monospace" className="bg-[#0f111a]">Monospace</option>
            <option value="'Outfit', sans-serif" className="bg-[#0f111a]">Outfit</option>
          </select>

          <span className="w-px h-5 bg-white/5 mx-1" />

          {/* Formatting buttons */}
          <button 
            onClick={() => handleCommand('bold')}
            className="p-1.5 rounded hover:bg-white/5 text-slate-400 hover:text-white transition-all"
            title="Bold"
          >
            <Bold className="w-4 h-4" />
          </button>
          <button 
            onClick={() => handleCommand('italic')}
            className="p-1.5 rounded hover:bg-white/5 text-slate-400 hover:text-white transition-all"
            title="Italic"
          >
            <Italic className="w-4 h-4" />
          </button>
          <button 
            onClick={() => handleCommand('underline')}
            className="p-1.5 rounded hover:bg-white/5 text-slate-400 hover:text-white transition-all"
            title="Underline"
          >
            <Underline className="w-4 h-4" />
          </button>

          <span className="w-px h-5 bg-white/5 mx-1" />

          {/* Alignment */}
          <button 
            onClick={() => handleCommand('justifyLeft')}
            className="p-1.5 rounded hover:bg-white/5 text-slate-400 hover:text-white transition-all"
            title="Align Left"
          >
            <AlignLeft className="w-4 h-4" />
          </button>
          <button 
            onClick={() => handleCommand('justifyCenter')}
            className="p-1.5 rounded hover:bg-white/5 text-slate-400 hover:text-white transition-all"
            title="Align Center"
          >
            <AlignCenter className="w-4 h-4" />
          </button>
          <button 
            onClick={() => handleCommand('justifyRight')}
            className="p-1.5 rounded hover:bg-white/5 text-slate-400 hover:text-white transition-all"
            title="Align Right"
          >
            <AlignRight className="w-4 h-4" />
          </button>

          <span className="w-px h-5 bg-white/5 mx-1" />

          {/* Lists */}
          <button 
            onClick={() => handleCommand('insertUnorderedList')}
            className="p-1.5 rounded hover:bg-white/5 text-slate-400 hover:text-white transition-all"
            title="Bullet List"
          >
            <List className="w-4 h-4" />
          </button>
          <button 
            onClick={() => handleCommand('insertOrderedList')}
            className="p-1.5 rounded hover:bg-white/5 text-slate-400 hover:text-white transition-all"
            title="Numbered List"
          >
            <ListOrdered className="w-4 h-4" />
          </button>

          <span className="w-px h-5 bg-white/5 mx-1" />

          {/* Injectables */}
          <button 
            onClick={insertLink}
            className="p-1.5 rounded hover:bg-white/5 text-slate-400 hover:text-white transition-all"
            title="Add Link"
          >
            <Link2 className="w-4 h-4" />
          </button>
          <button 
            onClick={insertTable}
            className="px-2.5 py-1.5 rounded hover:bg-white/5 text-xs text-slate-400 hover:text-white transition-all font-semibold"
            title="Insert Table"
          >
            + Table
          </button>
        </div>

        <div className="flex items-center gap-2">
          {/* Font Color Picker */}
          <div className="flex items-center gap-1.5 bg-white/[0.02] border border-white/5 px-2.5 py-1 rounded">
            <span className="text-[10px] text-slate-500 font-semibold uppercase">Color</span>
            <input 
              type="color" 
              value={textColor}
              onChange={handleColorChange}
              className="w-4 h-4 rounded bg-transparent border-0 cursor-pointer p-0"
              title="Font Color"
            />
          </div>

          <button 
            onClick={() => setShowFindModal(true)}
            className="flex items-center gap-1 px-2.5 py-1.5 rounded bg-white/5 border border-white/5 text-xs text-slate-400 hover:text-white transition-all font-semibold"
          >
            <Search className="w-3.5 h-3.5" />
            Find & Replace
          </button>
        </div>
      </div>

      {/* Editor Body */}
      <div className="flex-1 overflow-y-auto p-8 bg-[#08090e] flex justify-center items-start">
        <div 
          ref={editorRef}
          contentEditable
          onInput={updateStats}
          className="w-full max-w-[700px] min-h-[850px] p-16 shadow-2xl bg-white text-slate-800 border border-slate-200 outline-none rounded-sm font-sans text-[15px] leading-relaxed select-text"
          style={{ fontFamily }}
        />
      </div>

      {/* Status Footer */}
      <div className="px-4 py-2 bg-[#0f111a] border-t border-white/5 flex items-center justify-between text-xs text-slate-500">
        <div className="flex items-center gap-4">
          <span>Words: <strong className="text-slate-300 font-medium">{stats.words}</strong></span>
          <span>Characters: <strong className="text-slate-300 font-medium">{stats.chars}</strong></span>
        </div>
        <div className="flex items-center gap-1">
          <Info className="w-3.5 h-3.5 text-slate-500" />
          <span>Auto-saving to cloud</span>
        </div>
      </div>

      {/* Find & Replace Modal */}
      {showFindModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="bg-[#0f1224] border border-white/10 rounded-2xl p-6 w-full max-w-sm shadow-2xl">
            <h3 className="text-sm font-bold text-white mb-4 flex items-center gap-2">
              <ArrowLeftRight className="w-4 h-4 text-indigo-400" />
              Find and Replace text
            </h3>
            <div className="space-y-3 mb-6">
              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Find Text</label>
                <input 
                  type="text" 
                  value={findText}
                  onChange={(e) => setFindText(e.target.value)}
                  placeholder="Word or phrase..."
                  className="w-full px-3 py-2 rounded-lg bg-white/5 border border-white/10 text-white text-xs focus:border-indigo-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Replace With</label>
                <input 
                  type="text" 
                  value={replaceText}
                  onChange={(e) => setReplaceText(e.target.value)}
                  placeholder="Replacement phrase..."
                  className="w-full px-3 py-2 rounded-lg bg-white/5 border border-white/10 text-white text-xs focus:border-indigo-500 focus:outline-none"
                />
              </div>
            </div>
            <div className="flex items-center justify-end gap-2 text-xs">
              <button 
                onClick={() => setShowFindModal(false)}
                className="px-4 py-2 rounded-lg hover:bg-white/5 text-slate-400"
              >
                Cancel
              </button>
              <button 
                onClick={handleFindReplace}
                className="px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white font-semibold shadow-lg"
              >
                Replace All
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};

export default WordEditor;
