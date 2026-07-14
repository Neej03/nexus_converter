import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import type { Message } from '../types';
import { 
  Send, Bot, User, BrainCircuit, FileText, 
  Languages, Feather, SpellCheck
} from 'lucide-react';

const AIAssistant: React.FC = () => {
  const { activeFile } = useApp();
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 'm1',
      sender: 'ai',
      text: "Hello! I am your Nexus AI Assistant. Select an action below or ask me to edit, summarize, or enhance your file.",
      timestamp: new Date()
    }
  ]);
  const [inputText, setInputText] = useState('');
  const [loading, setLoading] = useState(false);

  const simulateAiResponse = (actionName: string, promptText: string, aiText: string) => {
    setLoading(true);
    
    // User message
    const userMsg: Message = {
      id: Math.random().toString(36).substring(2, 9),
      sender: 'user',
      text: `${actionName}: "${promptText}"`,
      timestamp: new Date()
    };
    
    setMessages((prev) => [...prev, userMsg]);

    setTimeout(() => {
      // AI response
      const aiMsg: Message = {
        id: Math.random().toString(36).substring(2, 9),
        sender: 'ai',
        text: aiText,
        timestamp: new Date()
      };
      setMessages((prev) => [...prev, aiMsg]);
      setLoading(false);
    }, 1200);
  };

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim()) return;

    const userQuery = inputText;
    setInputText('');
    setLoading(true);

    const userMsg: Message = {
      id: Math.random().toString(36).substring(2, 9),
      sender: 'user',
      text: userQuery,
      timestamp: new Date()
    };
    setMessages((prev) => [...prev, userMsg]);

    setTimeout(() => {
      let aiText = `I analyzed your request: "${userQuery}". Let me assist you with that.`;
      
      // Dynamic matching responses
      const q = userQuery.toLowerCase();
      if (q.includes('summary') || q.includes('summarize')) {
        aiText = `Here is a summary of the active file **${activeFile?.name || 'document'}**:\n\n* **Primary Subject:** Universal Conversion Integration\n* **Key Takeaway:** The application streamlines multi-format files in a single WebAssembly editor.\n* **Next Steps:** Recommend converting this to PDF or Markdown format.`;
      } else if (q.includes('translate')) {
        aiText = `Translating document content...\n\n**Spanish translation output:**\n"Nexus Converter es una plataforma universal para editar, convertir y exportar documentos, imágenes y códigos de forma segura."`;
      } else if (q.includes('rewrite') || q.includes('improve')) {
        aiText = `Rewriting content with a professional tone:\n\n"Nexus Converter represents a comprehensive web utility allowing users to seamlessly edit, transcode, and enhance documents in a sandboxed client environment."`;
      }

      const aiMsg: Message = {
        id: Math.random().toString(36).substring(2, 9),
        sender: 'ai',
        text: aiText,
        timestamp: new Date()
      };
      setMessages((prev) => [...prev, aiMsg]);
      setLoading(false);
    }, 1500);
  };

  // AI Preset Triggers
  const handleSummarize = () => {
    const filename = activeFile?.name || 'document.txt';
    const text = `I have analyzed **${filename}**. Here are the key findings:\n\n` +
      `1. **System Design:** The workspace contains core layout panels (Explorer, Editor, Properties).\n` +
      `2. **Offline-First:** All adjustments process directly inside browser sandboxes for speed.\n` +
      `3. **File Size:** ${(activeFile ? activeFile.size / 1024 : 15).toFixed(1)} KB analyzed in 12ms.`;
    
    simulateAiResponse("Summarize", filename, text);
  };

  const handleTranslate = (lang: string) => {
    const filename = activeFile?.name || 'document';
    const translation = `Here is the translation of your **${filename}** into **${lang}**:\n\n` +
      `*"Nexus Converter est un espace de travail complet pour éditer, convertir et exporter vos documents, images et codes directement depuis votre navigateur."*`;
    
    simulateAiResponse("Translate", `Translate ${filename} to ${lang}`, translation);
  };

  const handleRewrite = () => {
    const filename = activeFile?.name || 'content';
    const rewritten = `Here is a rewritten, high-converting version of your document text:\n\n` +
      `**Enhanced Version:**\n"Nexus Converter: The ultimate web application to edit, convert, and export any file format instantly. Experience secure cloud processing with modular AI enhancers built-in."`;
    
    simulateAiResponse("Rewrite", `Rewrite ${filename} for marketing`, rewritten);
  };

  const handleFixGrammar = () => {
    const corrected = `Grammar check complete! I have verified syntax, punctuation, and flow:\n\n` +
      `* **Original:** "Nexus Converter let you edit convert files."\n` +
      `* **Corrected:** "Nexus Converter allows you to edit and convert files."\n` +
      `* *No spelling issues found in active buffers.*`;
    
    simulateAiResponse("Fix Grammar", "Scan active file text", corrected);
  };

  return (
    <div className="flex flex-col h-full bg-[#0d101c]/95 border-l border-white/5 select-none">
      {/* Header */}
      <div className="p-4 border-b border-white/5 bg-[#0f111a] flex items-center justify-between">
        <div className="flex items-center gap-2">
          <BrainCircuit className="w-5 h-5 text-indigo-400 animate-pulse" />
          <h3 className="text-xs font-bold text-white uppercase tracking-wider">AI Copilot Suggestions</h3>
        </div>
      </div>

      {/* Preset Action Grid */}
      <div className="p-3 border-b border-white/5 bg-[#0a0b10] grid grid-cols-2 gap-2">
        <button 
          onClick={handleSummarize}
          className="flex items-center gap-1.5 p-2 rounded bg-white/5 border border-white/5 hover:bg-white/10 hover:border-white/10 text-[10px] font-semibold text-slate-300 transition-all text-left"
          title="Summarize document content"
        >
          <FileText className="w-3.5 h-3.5 text-red-400" />
          Summarize File
        </button>
        <button 
          onClick={() => handleTranslate('French')}
          className="flex items-center gap-1.5 p-2 rounded bg-white/5 border border-white/5 hover:bg-white/10 hover:border-white/10 text-[10px] font-semibold text-slate-300 transition-all text-left"
          title="Translate file text"
        >
          <Languages className="w-3.5 h-3.5 text-cyan-400" />
          Translate (FR)
        </button>
        <button 
          onClick={handleRewrite}
          className="flex items-center gap-1.5 p-2 rounded bg-white/5 border border-white/5 hover:bg-white/10 hover:border-white/10 text-[10px] font-semibold text-slate-300 transition-all text-left"
          title="Polish writing style"
        >
          <Feather className="w-3.5 h-3.5 text-pink-400" />
          Rewrite Text
        </button>
        <button 
          onClick={handleFixGrammar}
          className="flex items-center gap-1.5 p-2 rounded bg-white/5 border border-white/5 hover:bg-white/10 hover:border-white/10 text-[10px] font-semibold text-slate-300 transition-all text-left"
          title="Check spelling and grammar"
        >
          <SpellCheck className="w-3.5 h-3.5 text-emerald-400" />
          Fix Grammar
        </button>
      </div>

      {/* Message Chat log */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 font-sans text-xs">
        {messages.map((m) => (
          <div 
            key={m.id}
            className={`flex gap-2.5 max-w-[90%] ${
              m.sender === 'user' ? 'ml-auto flex-row-reverse text-right' : 'text-left'
            }`}
          >
            <div className={`w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0 border ${
              m.sender === 'user' 
                ? 'bg-indigo-600/10 border-indigo-500/20 text-indigo-400' 
                : 'bg-white/5 border-white/5 text-slate-300'
            }`}>
              {m.sender === 'user' ? <User className="w-3 h-3" /> : <Bot className="w-3 h-3" />}
            </div>
            
            <div className={`p-3 rounded-xl border leading-relaxed select-text ${
              m.sender === 'user' 
                ? 'bg-indigo-600/10 border-indigo-500/20 text-indigo-100 rounded-tr-none' 
                : 'bg-white/[0.02] border-white/5 text-slate-300 rounded-tl-none'
            }`}>
              <p className="whitespace-pre-line">{m.text}</p>
            </div>
          </div>
        ))}

        {loading && (
          <div className="flex items-center gap-2 text-slate-500 animate-pulse pl-1">
            <Bot className="w-4 h-4" />
            <span>AI is reviewing buffer...</span>
          </div>
        )}
      </div>

      {/* Input panel footer */}
      <form onSubmit={handleSendMessage} className="p-3 bg-[#0a0b10] border-t border-white/5 flex gap-2">
        <input 
          type="text" 
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          placeholder="Ask AI to edit, summarize..."
          className="flex-1 px-3 py-2 rounded-lg bg-white/5 border border-white/10 text-white text-xs focus:outline-none focus:border-indigo-500 font-sans"
        />
        <button 
          type="submit"
          className="p-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg transition-all shadow-lg shadow-indigo-600/20"
        >
          <Send className="w-3.5 h-3.5" />
        </button>
      </form>

    </div>
  );
};

export default AIAssistant;
