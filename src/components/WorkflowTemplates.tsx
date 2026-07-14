import React from 'react';
import { useApp } from '../context/AppContext';
import { 
  FileText, LayoutTemplate, ArrowRight, Sparkles, 
  HelpCircle
} from 'lucide-react';

export const WorkflowTemplates: React.FC = () => {
  const { addFile } = useApp();

  const templatesList = [
    {
      id: 't1',
      name: 'Non-Disclosure Agreement (NDA)',
      type: 'word',
      ext: 'docx',
      desc: 'Standard mutual business confidentiality agreement.',
      color: 'border-blue-500/20 text-blue-400 bg-blue-500/[0.01]',
      content: `
        <h1 style="font-size: 24px; font-weight: bold; text-align: center; margin-bottom: 16px; color: #1e1b4b;">MUTUAL NDA AGREEMENT</h1>
        <p style="margin-bottom: 12px; font-size: 14px;">This Mutual Non-Disclosure Agreement ("Agreement") is made effective as of July 2026, by and between the signing parties.</p>
        <h2 style="font-size: 16px; font-weight: bold; margin-top: 16px; margin-bottom: 8px; color: #4338ca;">1. Purpose</h2>
        <p style="margin-bottom: 12px; font-size: 14px;">The parties wish to explore a business relationship of mutual interest and wish to protect confidential information shared between them.</p>
        <h2 style="font-size: 16px; font-weight: bold; margin-top: 16px; margin-bottom: 8px; color: #4338ca;">2. Confidential Information</h2>
        <p style="margin-bottom: 12px; font-size: 14px;">Confidential Information includes all trade secrets, source codes, business strategies, and raw user analytics logs shared during deliberations.</p>
        <br/>
        <p style="text-align: center; font-style: italic; font-size: 12px; color: #64748b;">[Draw your signature using the toolbar elements to sign]</p>
      `
    },
    {
      id: 't2',
      name: 'Professional Business Proposal',
      type: 'word',
      ext: 'docx',
      desc: 'High-converting business layout with goals & projections.',
      color: 'border-indigo-500/20 text-indigo-400 bg-indigo-500/[0.01]',
      content: `
        <h1 style="font-size: 26px; font-weight: bold; margin-bottom: 8px; color: #0c0a09;">Project Nexus Implementation</h1>
        <h3 style="font-size: 16px; color: #4b5563; margin-bottom: 24px;">Prepared for Enterprise Scale Integrations</h3>
        <hr style="border: 0; border-top: 1px solid #e5e7eb; margin-bottom: 16px;"/>
        <h2 style="font-size: 18px; font-weight: bold; color: #4f46e5; margin-bottom: 8px;">Executive Summary</h2>
        <p style="margin-bottom: 12px; font-size: 14px;">This proposal details the architectural steps to integrate cloud transcoder capabilities within sandboxed application environments, yielding 98% lower server queues.</p>
      `
    },
    {
      id: 't3',
      name: 'Financial Invoice Template',
      type: 'excel',
      ext: 'xlsx',
      desc: 'Spreadsheet ledger for invoicing clients and service hours.',
      color: 'border-emerald-500/20 text-emerald-400 bg-emerald-500/[0.01]',
      sheets: [
        {
          name: 'Invoice Ledger',
          data: [
            ['Invoice Number', 'INV-2026-001', '', 'Date', '2026-07-14'],
            ['Client Name', 'Acme Corporation', '', 'Payment Due', 'Net 30'],
            [],
            ['Item Description', 'Unit Price', 'Quantity', 'Tax Rate', 'Line Total'],
            ['Cloud Architecture Consulting', 150.00, 24, 0.08, 3888.00],
            ['AI OCR Processing Token Volume', 0.05, 10000, 0.0, 500.00],
            ['Custom Dashboard Development', 2500.00, 1, 0.08, 2700.00],
            [],
            ['', '', '', 'Subtotal', 6600.00],
            ['', '', '', 'Total Due', 7088.00]
          ]
        }
      ]
    },
    {
      id: 't4',
      name: 'Pitch Presentation Slides',
      type: 'ppt',
      ext: 'pptx',
      desc: 'Pitch presentation templates with slide designs.',
      color: 'border-orange-500/20 text-orange-400 bg-orange-500/[0.01]',
      slides: [
        { id: 'sld_1', background: '#0a0d16', elements: [{ type: 'text', text: 'NexusConvert AI Startup Pitch', x: 10, y: 35, font: '28px Outfit', color: '#fff' }] },
        { id: 'sld_2', background: '#0f111a', elements: [{ type: 'text', text: 'The Core Market Problem', x: 10, y: 15, font: '22px Outfit', color: '#fff' }] }
      ]
    }
  ];

  const handleLoadTemplate = (tpl: typeof templatesList[0]) => {
    const fileId = Math.random().toString(36).substring(2, 9);
    
    // Construct NexusFile payload
    const mockFile = {
      id: fileId,
      name: `${tpl.name.split(' (')[0].replace(/\s+/g, '_')}.${tpl.ext}`,
      size: 4096,
      type: tpl.type === 'excel' ? 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' : 'text/plain',
      extension: tpl.ext,
      createdAt: new Date(),
      content: tpl.content,
      sheets: tpl.sheets,
      slides: tpl.slides
    };

    addFile(mockFile);
  };

  return (
    <div className="w-full h-full flex flex-col gap-6 p-6 overflow-y-auto select-none text-left font-sans">
      
      {/* HEADER SECTION */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-white mb-0.5 flex items-center gap-2">
            <LayoutTemplate className="w-5 h-5 text-indigo-400" />
            SaaS Template Gallery
          </h2>
          <p className="text-xs text-slate-500">Kickstart document drafts using pre-formatted, legal, and financial sheets.</p>
        </div>
      </div>

      {/* TEMPLATE CARDS GRID */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {templatesList.map((tpl) => (
          <div 
            key={tpl.id}
            onClick={() => handleLoadTemplate(tpl)}
            className={`glass-panel border p-5 rounded-2xl flex flex-col justify-between hover:border-indigo-500/35 hover:-translate-y-0.5 transition-all duration-300 cursor-pointer ${tpl.color}`}
          >
            <div className="flex items-start justify-between">
              <div className="p-2 bg-white/5 border border-white/5 rounded-xl">
                <FileText className="w-5 h-5" />
              </div>
              <span className="text-[9px] bg-white/5 px-2 py-0.5 rounded-full font-mono uppercase font-bold text-slate-400">{tpl.ext}</span>
            </div>

            <div className="mt-6">
              <h4 className="text-sm font-bold text-white mb-1.5 flex items-center gap-1">
                {tpl.name}
              </h4>
              <p className="text-xs text-slate-500 leading-relaxed mb-4">{tpl.desc}</p>
              
              <div className="text-[10px] font-bold text-indigo-400 flex items-center gap-1 hover:text-indigo-300 transition-colors">
                Load Template
                <ArrowRight className="w-3.5 h-3.5" />
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* QUICK WORKFLOW ADVICE */}
      <div className="bg-gradient-to-br from-[#0c0d16] to-[#08090e] border border-white/5 p-5 rounded-2xl flex items-start gap-4">
        <div className="p-3 bg-indigo-600/10 border border-indigo-500/20 text-indigo-400 rounded-2xl">
          <HelpCircle className="w-6 h-6 animate-bounce" />
        </div>
        <div>
          <h4 className="text-xs font-bold text-slate-300 flex items-center gap-1 mb-1">
            <Sparkles className="w-3.5 h-3.5 text-yellow-400" />
            Automatic Formatting Configured
          </h4>
          <p className="text-[10px] text-slate-500 leading-relaxed max-w-2xl">
            Templates integrate with existing editors. Opening the "Invoice Template" enables sheet formula calculations (Excel), while the "NDA agreement" launches legal margins and typography pre-sets.
          </p>
        </div>
      </div>

    </div>
  );
};

export default WorkflowTemplates;
