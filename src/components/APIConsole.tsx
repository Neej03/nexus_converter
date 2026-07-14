import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { 
  Key, Plus, Trash2, Copy, Check, Terminal, Play, 
  Layers, RefreshCw, Send
} from 'lucide-react';

export const APIConsole: React.FC = () => {
  const { apiKeys, addApiKey, removeApiKey } = useApp();
  const [newKeyName, setNewKeyName] = useState('');
  const [newKeyScope, setNewKeyScope] = useState<'all' | 'read_only' | 'convert_only'>('all');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // REST Sandbox State
  const [selectedEndpoint, setSelectedEndpoint] = useState<string>('convert');
  const [paramFormat, setParamFormat] = useState<string>('pdf');
  const [selectedKey, setSelectedKey] = useState<string>(apiKeys[0]?.key || 'nx_mock_key');
  const [sandboxLoading, setSandboxLoading] = useState(false);
  const [sandboxResponse, setSandboxResponse] = useState<any>(null);

  // Webhook State
  const [webhookUrl, setWebhookUrl] = useState('https://api.mycompany.com/webhooks/nexus');
  const [webhookEvent, setWebhookEvent] = useState('conversion.completed');
  const [webhookLog, setWebhookLog] = useState<string[]>([]);
  const [webhookLoading, setWebhookLoading] = useState(false);

  const handleGenerateKey = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newKeyName.trim()) return;
    addApiKey(newKeyName, newKeyScope);
    setNewKeyName('');
  };

  const handleCopyKey = (key: string, id: string) => {
    navigator.clipboard.writeText(key);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1500);
  };

  const handleRunSandbox = () => {
    setSandboxLoading(true);
    setSandboxResponse(null);

    setTimeout(() => {
      let res: any = {};
      const randomId = Math.random().toString(36).substring(2, 9);

      if (selectedEndpoint === 'convert') {
        res = {
          status: 'success',
          job_id: `job_${randomId}`,
          input_format: 'docx',
          output_format: paramFormat,
          original_size: 15320,
          converted_size: 9283,
          duration_ms: 450,
          download_url: `https://api.nexusconvert.ai/v1/download/file_${randomId}.${paramFormat}`,
          sha256: '9f86d081884c7d659a2feaa0c55ad015a3bf4f1b2b0b822cd15d6c15b0f00a08'
        };
      } else if (selectedEndpoint === 'ocr') {
        res = {
          status: 'success',
          job_id: `ocr_${randomId}`,
          detected_language: 'eng',
          confidence: 0.985,
          text_extracted: "Nexus API Platform\nUniversal file integration endpoints.\nCopyright 2026.",
          tokens_processed: 12,
          execution_time_seconds: 0.85
        };
      } else {
        res = {
          status: 'success',
          job_id: `comp_${randomId}`,
          original_size: 1048576,
          compressed_size: 320490,
          compression_ratio: '69.4%',
          saved_bytes: 728086,
          active_model: 'poppler-lossless'
        };
      }

      setSandboxResponse(res);
      setSandboxLoading(false);
    }, 1000);
  };

  const handleTestWebhook = () => {
    if (!webhookUrl) return;
    setWebhookLoading(true);
    const time = new Date().toLocaleTimeString();
    
    setTimeout(() => {
      setWebhookLog((prev) => [
        `[${time}] PING POST ${webhookUrl} -> STATUS 200 OK`,
        `Payload sent: { event: "${webhookEvent}", timestamp: "${new Date().toISOString()}", file_id: "fl_802a9b1" }`,
        ...prev
      ]);
      setWebhookLoading(false);
    }, 800);
  };

  return (
    <div className="w-full h-full flex flex-col xl:flex-row gap-6 p-6 overflow-y-auto select-none text-left">
      
      {/* LEFT SECTION: Key Manager & Webhook Test */}
      <div className="flex-1 flex flex-col gap-6">
        
        {/* Key Manager */}
        <div className="glass-panel rounded-2xl p-5 border border-white/5">
          <h3 className="text-sm font-bold text-white mb-1 uppercase tracking-wider flex items-center gap-2">
            <Key className="w-4 h-4 text-indigo-400" />
            API Keys & Authentication
          </h3>
          <p className="text-[11px] text-slate-500 mb-4">Use these credentials in authentication headers: Bearer YOUR_API_KEY</p>

          <form onSubmit={handleGenerateKey} className="flex flex-wrap items-end gap-3 bg-white/[0.01] border border-white/5 p-4 rounded-xl mb-4">
            <div className="flex-1 min-w-[200px]">
              <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Key Description Name</label>
              <input 
                type="text"
                value={newKeyName}
                onChange={(e) => setNewKeyName(e.target.value)}
                placeholder="e.g. Production Application..."
                className="w-full px-3 py-1.5 rounded-lg bg-white/5 border border-white/10 text-white text-xs focus:border-indigo-500 focus:outline-none"
              />
            </div>
            
            <div>
              <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Scope</label>
              <select
                value={newKeyScope}
                onChange={(e: any) => setNewKeyScope(e.target.value)}
                className="px-3 py-1.5 rounded-lg bg-white/5 border border-white/10 text-xs font-semibold text-white focus:outline-none cursor-pointer"
              >
                <option value="all" className="bg-[#0f111a]">all (Read/Write)</option>
                <option value="read_only" className="bg-[#0f111a]">read_only</option>
                <option value="convert_only" className="bg-[#0f111a]">convert_only</option>
              </select>
            </div>

            <button 
              type="submit"
              className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-lg transition-all flex items-center gap-1.5"
            >
              <Plus className="w-3.5 h-3.5" />
              Generate API Key
            </button>
          </form>

          {/* Keys list */}
          <div className="space-y-2">
            {apiKeys.map((k) => (
              <div key={k.id} className="flex items-center justify-between p-3.5 rounded-xl border border-white/5 bg-white/[0.01] text-xs">
                <div>
                  <h4 className="font-bold text-slate-300">{k.name}</h4>
                  <div className="flex items-center gap-2 mt-1">
                    <span className="font-mono text-slate-500 select-text">{k.key}</span>
                    <button 
                      onClick={() => handleCopyKey(k.key, k.id)}
                      className="p-1 hover:bg-white/5 rounded text-slate-400 hover:text-white"
                      title="Copy Key"
                    >
                      {copiedId === k.id ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                    </button>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <div className="text-right text-[10px] text-slate-500 font-mono">
                    <div>Scope: <span className="text-indigo-400">{k.scope}</span></div>
                    {k.lastUsed && <div>Used: {new Date(k.lastUsed).toLocaleTimeString()}</div>}
                  </div>
                  <button 
                    onClick={() => removeApiKey(k.id)}
                    className="p-1.5 hover:bg-red-500/10 hover:text-red-400 rounded text-slate-600"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Webhooks Manager */}
        <div className="glass-panel rounded-2xl p-5 border border-white/5">
          <h3 className="text-sm font-bold text-white mb-1 uppercase tracking-wider flex items-center gap-2">
            <Layers className="w-4 h-4 text-indigo-400" />
            Webhook Integrations
          </h3>
          <p className="text-[11px] text-slate-500 mb-4">Receive real-time notifications to your server when background processes finish.</p>

          <div className="space-y-4">
            <div className="flex flex-wrap gap-3">
              <div className="flex-1 min-w-[200px]">
                <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Target Endpoint URL</label>
                <input 
                  type="text" 
                  value={webhookUrl}
                  onChange={(e) => setWebhookUrl(e.target.value)}
                  className="w-full px-3 py-1.5 rounded-lg bg-white/5 border border-white/10 text-white text-xs font-mono focus:border-indigo-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Trigger Event</label>
                <select 
                  value={webhookEvent}
                  onChange={(e) => setWebhookEvent(e.target.value)}
                  className="px-3 py-1.5 rounded-lg bg-white/5 border border-white/10 text-xs font-semibold text-white focus:outline-none cursor-pointer"
                >
                  <option value="conversion.completed" className="bg-[#0f111a]">conversion.completed</option>
                  <option value="conversion.failed" className="bg-[#0f111a]">conversion.failed</option>
                  <option value="ocr.completed" className="bg-[#0f111a]">ocr.completed</option>
                  <option value="file.deleted" className="bg-[#0f111a]">file.deleted</option>
                </select>
              </div>

              <button 
                onClick={handleTestWebhook}
                disabled={webhookLoading}
                className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-lg flex items-center gap-1.5 h-8.5 self-end"
              >
                <Send className="w-3.5 h-3.5" />
                {webhookLoading ? 'Sending...' : 'Test Webhook'}
              </button>
            </div>

            {/* Webhook logs */}
            <div className="bg-[#06070a] border border-white/5 rounded-xl p-3 h-28 overflow-y-auto font-mono text-[10px] space-y-1.5">
              {webhookLog.length === 0 ? (
                <span className="text-slate-600 italic block">No webhooks triggered yet. Try sending a test ping.</span>
              ) : (
                webhookLog.map((log, idx) => (
                  <div key={idx} className={log.includes('STATUS 200') ? 'text-emerald-400' : 'text-slate-400'}>{log}</div>
                ))
              )}
            </div>
          </div>
        </div>

      </div>

      {/* RIGHT SECTION: Sandbox Endpoint Tester */}
      <div className="w-full xl:w-96 flex flex-col bg-[#0b0c14] border border-white/5 rounded-2xl overflow-hidden min-h-[500px]">
        {/* Title */}
        <div className="p-4 border-b border-white/5 bg-[#0a0c14]/40 flex items-center justify-between">
          <div className="flex items-center gap-1.5 text-white">
            <Terminal className="w-4 h-4 text-indigo-400" />
            <h2 className="text-sm font-bold">API Playground</h2>
          </div>
          <span className="text-[9px] bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 px-2 py-0.5 rounded-full font-mono uppercase font-bold">sandbox</span>
        </div>

        <div className="p-4 flex-1 flex flex-col gap-4 text-xs font-sans">
          
          {/* Endpoint selection */}
          <div>
            <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Target Endpoint</label>
            <div className="grid grid-cols-3 gap-1 bg-white/5 p-0.5 rounded-lg border border-white/5 font-semibold text-slate-400">
              <button 
                onClick={() => setSelectedEndpoint('convert')} 
                className={`py-1.5 rounded-md text-[10px] transition-all ${selectedEndpoint === 'convert' ? 'bg-indigo-600 text-white shadow' : 'hover:text-white'}`}
              >
                /convert
              </button>
              <button 
                onClick={() => setSelectedEndpoint('ocr')} 
                className={`py-1.5 rounded-md text-[10px] transition-all ${selectedEndpoint === 'ocr' ? 'bg-indigo-600 text-white shadow' : 'hover:text-white'}`}
              >
                /ocr
              </button>
              <button 
                onClick={() => setSelectedEndpoint('compress')} 
                className={`py-1.5 rounded-md text-[10px] transition-all ${selectedEndpoint === 'compress' ? 'bg-indigo-600 text-white shadow' : 'hover:text-white'}`}
              >
                /compress
              </button>
            </div>
          </div>

          {/* Selector properties */}
          {selectedEndpoint === 'convert' && (
            <div>
              <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Target Output Format</label>
              <select 
                value={paramFormat}
                onChange={(e) => setParamFormat(e.target.value)}
                className="w-full px-3 py-1.5 rounded-lg bg-white/5 border border-white/10 text-white focus:outline-none cursor-pointer"
              >
                <option value="pdf" className="bg-[#0f111a]">PDF</option>
                <option value="webp" className="bg-[#0f111a]">WebP</option>
                <option value="mp3" className="bg-[#0f111a]">MP3</option>
                <option value="json" className="bg-[#0f111a]">JSON</option>
              </select>
            </div>
          )}

          {/* Authentication dropdown selector */}
          <div>
            <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Authorization Header</label>
            <select 
              value={selectedKey}
              onChange={(e) => setSelectedKey(e.target.value)}
              className="w-full px-3 py-1.5 rounded-lg bg-white/5 border border-white/10 text-white focus:outline-none font-mono cursor-pointer"
            >
              {apiKeys.length === 0 ? (
                <option value="nx_mock_key">Bearer nx_mock_key (no active keys)</option>
              ) : (
                apiKeys.map((k) => (
                  <option key={k.id} value={k.key} className="bg-[#0f111a]">
                    Bearer {k.key}
                  </option>
                ))
              )}
            </select>
          </div>

          <button 
            onClick={handleRunSandbox}
            disabled={sandboxLoading}
            className="w-full py-2.5 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white font-bold rounded-xl shadow-lg transition-all flex items-center justify-center gap-1.5"
          >
            <Play className="w-3.5 h-3.5 fill-white" />
            {sandboxLoading ? 'Executing Request...' : 'Send Request'}
          </button>

          {/* Sandbox Response Output Console */}
          <div className="flex-1 flex flex-col overflow-hidden bg-[#06070a] border border-white/5 rounded-xl p-3 font-mono text-[10px] relative min-h-[160px]">
            <div className="flex justify-between items-center text-slate-600 pb-2 mb-2 border-b border-white/5">
              <span>RESPONSE PAYLOAD</span>
              <span>{sandboxLoading ? '200 PENDING' : sandboxResponse ? '200 OK' : 'EMPTY'}</span>
            </div>
            
            {sandboxLoading ? (
              <div className="flex-1 flex flex-col items-center justify-center text-slate-600 gap-1.5">
                <RefreshCw className="w-5 h-5 text-indigo-400 animate-spin" />
                <span>Waiting for response buffer...</span>
              </div>
            ) : sandboxResponse ? (
              <pre className="flex-1 overflow-auto text-left text-indigo-300 font-semibold select-text leading-relaxed">
                {JSON.stringify(sandboxResponse, null, 2)}
              </pre>
            ) : (
              <span className="text-slate-600 italic block py-4">Trigger a Sandbox REST call to explore responses.</span>
            )}
          </div>
        </div>
      </div>

    </div>
  );
};

export default APIConsole;
