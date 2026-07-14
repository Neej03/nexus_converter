import React, { useState } from 'react';
import { 
  FileText, FileVideo, Image as ImageIcon, Music, 
  Database, Play, Sparkles, Check, ChevronDown, Star, 
  Zap, Shield, HelpCircle, RefreshCw
} from 'lucide-react';
import UploadZone from './UploadZone';

interface HeroProps {
  onExploreClick: () => void;
}

const Hero: React.FC<HeroProps> = ({ onExploreClick }) => {
  const [billingPeriod, setBillingPeriod] = useState<'monthly' | 'yearly'>('monthly');
  const [openFaq, setOpenFaq] = useState<number | null>(null);

  // Floating icons array with animations and positions
  const floatingIcons = [
    { Icon: FileText, color: 'text-red-500 shadow-red-500/20', text: 'PDF', top: '12%', left: '8%', anim: 'animate-float-slow' },
    { Icon: FileText, color: 'text-blue-500 shadow-blue-500/20', text: 'DOCX', top: '22%', right: '10%', anim: 'animate-float-medium' },
    { Icon: ImageIcon, color: 'text-emerald-500 shadow-emerald-500/20', text: 'PNG', top: '65%', left: '6%', anim: 'animate-float-medium' },
    { Icon: ImageIcon, color: 'text-teal-400 shadow-teal-400/20', text: 'JPG', top: '15%', left: '42%', anim: 'animate-float-fast' },
    { Icon: FileVideo, color: 'text-pink-500 shadow-pink-500/20', text: 'MP4', top: '75%', right: '12%', anim: 'animate-float-slow' },
    { Icon: Music, color: 'text-violet-400 shadow-violet-400/20', text: 'MP3', top: '48%', right: '6%', anim: 'animate-float-fast' },
    { Icon: Database, color: 'text-green-500 shadow-green-500/20', text: 'XLSX', top: '38%', left: '12%', anim: 'animate-float-slow' }
  ];

  const trustedCompanies = ['Vercel', 'Linear', 'Stripe', 'Apple', 'AWS', 'Slack'];

  const features = [
    { icon: RefreshCw, title: 'Wasm Transcoding', desc: 'Process 100+ formats locally inside browser sandboxes. Files never hit a database.' },
    { icon: Sparkles, title: 'AI Copilot Assistant', desc: 'Summarize text, fix grammar, shift tones, write invoices, and translate documents instantly.' },
    { icon: Zap, title: 'Automation Builder', desc: 'Construct multi-step pipelines: upload -> convert -> compress -> sync Google Drive -> Slack notify.' },
    { icon: Shield, title: 'Military Encryption', desc: 'E2EE lock structures, custom passwords, SOC 2 compliance buffers, and GDPR-ready sanitizers.' }
  ];

  const pricingTiers = [
    {
      name: 'Free Starter',
      price: { monthly: 0, yearly: 0 },
      desc: 'Essential conversion tools for students and individuals.',
      features: ['5 conversions / day limit', 'Basic format support', 'Standard resolution limits', 'Community chat support']
    },
    {
      name: 'Professional Pro',
      price: { monthly: 15, yearly: 12 },
      desc: 'Advanced tools, OCR scans, and AI assistant integrations.',
      features: ['Unlimited conversions', 'Faster queue priority', '10k AI credits / month', 'Full PDF annotator suite', 'OCR scans (100 languages)'],
      popular: true
    },
    {
      name: 'Business Workspace',
      price: { monthly: 39, yearly: 29 },
      desc: 'Ideal for team collaborations, shared drives, and audits.',
      features: ['5 team workspaces licenses', 'Shared folders and locking', 'API console access', 'API webhooks notifications', 'MFA and SSO integration', 'Priority support line']
    }
  ];

  const faqs = [
    { q: 'Is NexusConvert AI safe to use with private data?', a: 'Yes! NexusConvert processes conversion records locally via sandboxed client buffers. For cloud-supported operations, we utilize end-to-end encryption. We never parse, sell, or retain your raw data.' },
    { q: 'What is the limit on file sizes I can transcode?', a: 'Free starter profiles can process file buffers up to 100MB. Pro and Business users can process files up to 2GB simultaneously in parallel queues.' },
    { q: 'How does the AI Assistant credits billing structure function?', a: 'Every AI task (like summarizing text or removal of background pixels) draws credits. A standard summary uses 1 credit. Pro tier accounts receive 10,000 monthly credits. Extra credits can be loaded.' }
  ];

  return (
    <div className="w-full flex flex-col bg-[#090a0f] text-slate-200 overflow-x-hidden select-none font-sans">
      
      {/* 1. HERO SECTION */}
      <section className="relative min-h-[90vh] flex flex-col items-center justify-center pt-24 pb-16 px-4 md:px-8 overflow-hidden">
        
        {/* Aurora Radial Lighting Background */}
        <div className="absolute inset-0 pointer-events-none z-0">
          <div className="absolute top-10 left-10 w-96 h-96 bg-indigo-500/5 rounded-full blur-3xl" />
          <div className="absolute bottom-20 right-10 w-96 h-96 bg-pink-500/5 rounded-full blur-3xl" />
          <div className="absolute top-44 left-1/2 -translate-x-1/2 w-80 h-80 bg-purple-600/10 rounded-full blur-3xl animate-pulse" />
        </div>

        {/* Floating Icons Background */}
        <div className="absolute inset-0 pointer-events-none z-0">
          {floatingIcons.map((item, idx) => (
            <div 
              key={idx}
              className={`absolute flex items-center gap-2 px-3 py-2 rounded-xl bg-[#0d101c]/80 border border-white/5 backdrop-blur-md shadow-lg ${item.anim}`}
              style={{ top: item.top, left: item.left, right: item.right }}
            >
              <item.Icon className={`w-4 h-4 ${item.color.split(' ')[0]}`} />
              <span className="text-[10px] font-bold text-slate-400">{item.text}</span>
            </div>
          ))}
        </div>

        {/* Content */}
        <div className="relative z-10 w-full max-w-4xl text-center flex flex-col items-center">
          
          {/* AI Banner Badge */}
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-xs font-semibold text-indigo-300 mb-6 backdrop-blur-sm">
            <Sparkles className="w-3.5 h-3.5 text-yellow-400 animate-pulse" />
            AI-First Secure File Workspace
          </div>

          <h1 className="text-5xl md:text-7xl font-extrabold tracking-tight text-white mb-6 leading-none">
            NexusConvert <span className="bg-gradient-to-r from-indigo-400 via-purple-400 to-pink-500 bg-clip-text text-transparent glow-text-indigo">AI</span>
          </h1>

          <p className="text-base md:text-lg text-slate-400 max-w-2xl mb-10 leading-relaxed font-light">
            Convert, Edit, Compress, Organize, and Automate Every File format directly inside your browser. Powered by client-side WebAssembly and AI engines.
          </p>

          {/* Interactive Drag & Drop Box */}
          <div className="w-full max-w-2xl bg-[#0f1224]/50 border border-white/10 rounded-2xl p-6 md:p-8 backdrop-blur-xl shadow-2xl glow-indigo mb-8">
            <UploadZone />
          </div>

          {/* CTA Buttons */}
          <div className="flex flex-col sm:flex-row items-center gap-4 z-20">
            <button 
              onClick={onExploreClick}
              className="flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 text-white text-sm font-bold shadow-lg shadow-indigo-600/20 hover:shadow-indigo-600/35 hover:-translate-y-0.5 transition-all duration-200"
              id="btn-explore-tools"
            >
              <Play className="w-4 h-4 fill-white" />
              Go To Cloud Dashboard
            </button>
            <button
              onClick={() => {
                const el = document.getElementById('pricing-anchor');
                if (el) el.scrollIntoView({ behavior: 'smooth' });
              }}
              className="flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-white/5 border border-white/10 text-slate-300 text-sm font-bold hover:bg-white/10 transition-all duration-200"
            >
              View SaaS Pricing
            </button>
          </div>

          {/* Core Counters */}
          <div className="grid grid-cols-3 gap-6 mt-16 max-w-lg w-full text-center border-t border-white/5 pt-8 font-mono text-xs">
            <div>
              <h4 className="text-white text-base font-bold">142M+</h4>
              <p className="text-[10px] text-slate-500 mt-0.5">Files Processed</p>
            </div>
            <div>
              <h4 className="text-white text-base font-bold">100+</h4>
              <p className="text-[10px] text-slate-500 mt-0.5">Formats Supported</p>
            </div>
            <div>
              <h4 className="text-white text-base font-bold">&lt; 0.8s</h4>
              <p className="text-[10px] text-slate-500 mt-0.5">Average Speed</p>
            </div>
          </div>

        </div>
      </section>

      {/* 2. TRUSTED BY SECTION */}
      <section className="py-8 bg-[#07080d]/60 border-y border-white/5 text-center">
        <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest block mb-4">Trusted by modern engineering teams</span>
        <div className="flex flex-wrap items-center justify-center gap-8 md:gap-16 opacity-30 select-none">
          {trustedCompanies.map((name, idx) => (
            <span key={idx} className="font-extrabold text-base md:text-lg text-slate-300 tracking-wider font-mono">{name}</span>
          ))}
        </div>
      </section>

      {/* 3. PRODUCT FEATURES GRID */}
      <section className="py-20 px-6 max-w-6xl mx-auto">
        <div className="text-center mb-16">
          <h2 className="text-2xl md:text-3xl font-extrabold text-white mb-2">Startup-Grade Core Platform Features</h2>
          <p className="text-xs text-slate-500 max-w-md mx-auto">A modern cloud engine stacked with local processors and developer pipelines.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {features.map((feat, idx) => (
            <div key={idx} className="glass-panel border border-white/5 p-6 rounded-2xl flex gap-4 hover:border-indigo-500/20 transition-all">
              <div className="p-3 bg-indigo-600/10 border border-indigo-500/20 text-indigo-400 rounded-xl h-fit">
                <feat.icon className="w-5 h-5" />
              </div>
              <div className="text-left">
                <h4 className="text-sm font-bold text-white mb-1.5">{feat.title}</h4>
                <p className="text-xs text-slate-400 leading-relaxed">{feat.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 4. SAAS PRICING SECTION */}
      <section id="pricing-anchor" className="py-20 px-6 bg-[#07080d]/40 border-t border-white/5">
        <div className="max-w-6xl mx-auto text-center">
          
          <div className="text-center mb-10">
            <h2 className="text-2xl md:text-3xl font-extrabold text-white mb-2">Transparent Subscription Tiers</h2>
            <p className="text-xs text-slate-500">Pick a workspace level that suits your monthly scale needs.</p>

            {/* Toggle monthly/yearly */}
            <div className="inline-flex items-center gap-1.5 p-1 rounded-lg bg-white/5 border border-white/5 mt-6 text-xs font-semibold">
              <button 
                onClick={() => setBillingPeriod('monthly')}
                className={`px-3 py-1 rounded-md transition-all ${billingPeriod === 'monthly' ? 'bg-indigo-600 text-white' : 'text-slate-400'}`}
              >
                Monthly
              </button>
              <button 
                onClick={() => setBillingPeriod('yearly')}
                className={`px-3 py-1 rounded-md transition-all ${billingPeriod === 'yearly' ? 'bg-indigo-600 text-white' : 'text-slate-400'}`}
              >
                Yearly (20% Off)
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-12">
            {pricingTiers.map((tier, idx) => {
              const activePrice = billingPeriod === 'monthly' ? tier.price.monthly : tier.price.yearly;
              return (
                <div 
                  key={idx}
                  className={`glass-panel border p-6 rounded-2xl flex flex-col justify-between text-left relative transition-all duration-300 ${
                    tier.popular 
                      ? 'border-indigo-500 scale-105 shadow-xl glow-indigo z-10' 
                      : 'border-white/5 bg-[#0f111a]/40'
                  }`}
                >
                  {tier.popular && (
                    <span className="absolute -top-3 left-6 px-3 py-0.5 bg-indigo-600 text-white text-[9px] font-bold rounded-full uppercase tracking-wider">
                      Most Popular
                    </span>
                  )}

                  <div>
                    <h3 className="text-sm font-bold text-white">{tier.name}</h3>
                    <p className="text-[11px] text-slate-500 mt-1 leading-normal">{tier.desc}</p>
                    
                    <div className="my-6">
                      <span className="text-3xl font-extrabold text-white">${activePrice}</span>
                      <span className="text-slate-500 text-xs"> / month</span>
                    </div>

                    <span className="w-full h-px bg-white/5 block my-6" />

                    <ul className="space-y-3 text-xs text-slate-400">
                      {tier.features.map((feat, fidx) => (
                        <li key={fidx} className="flex items-center gap-2">
                          <Check className="w-4 h-4 text-indigo-400 flex-shrink-0" />
                          <span>{feat}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <button 
                    onClick={onExploreClick}
                    className={`w-full py-2.5 rounded-xl text-xs font-bold transition-all mt-8 ${
                      tier.popular 
                        ? 'bg-indigo-600 hover:bg-indigo-500 text-white shadow-lg shadow-indigo-600/25' 
                        : 'bg-white/5 hover:bg-white/10 border border-white/10 text-slate-300'
                    }`}
                  >
                    Subscribe Workspace
                  </button>
                </div>
              );
            })}
          </div>

        </div>
      </section>

      {/* 5. TESTIMONIAL SLIDER */}
      <section className="py-20 px-6 max-w-6xl mx-auto border-t border-white/5">
        <div className="text-center mb-16">
          <span className="text-indigo-400 text-xs font-bold uppercase tracking-wider">Client Reviews</span>
          <h2 className="text-2xl md:text-3xl font-extrabold text-white mt-1">Loved by Creators & Developers</h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[
            { name: 'Sarah Jenkins', role: 'Digital Publisher', comment: 'NexusConvert AI literally saved my team hours of formatting work. The PDF annotation and digital sign modules work flawlessly directly in-browser!', stars: 5 },
            { name: 'Dave K.', role: 'Solutions Lead', comment: 'I integrated their REST API into our automation pipeline and generated webhooks. The conversions execute in milliseconds under a clean payload format.', stars: 5 },
            { name: 'Alex Thompson', role: 'Product Designer', comment: 'The UI is stunningly premium. Moving from Canva or Adobe, the dark glassmorphic editor canvas gives you complete control over document properties.', stars: 5 }
          ].map((t, idx) => (
            <div key={idx} className="glass-panel border border-white/5 p-5 rounded-2xl flex flex-col justify-between h-48 text-left">
              <p className="text-xs text-slate-400 italic leading-relaxed">"{t.comment}"</p>
              
              <div className="mt-4 flex items-center justify-between border-t border-white/5 pt-3">
                <div>
                  <h4 className="text-xs font-bold text-white">{t.name}</h4>
                  <span className="text-[10px] text-slate-500">{t.role}</span>
                </div>
                <div className="flex text-yellow-400">
                  {Array.from({ length: t.stars }).map((_, sidx) => (
                    <Star key={sidx} className="w-3.5 h-3.5 fill-current" />
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 6. FAQ ACCORDION SECTION */}
      <section className="py-20 px-6 bg-[#07080d]/40 border-t border-white/5">
        <div className="max-w-4xl mx-auto text-center">
          
          <h2 className="text-2xl md:text-3xl font-extrabold text-white mb-10 flex items-center justify-center gap-2">
            <HelpCircle className="w-6 h-6 text-indigo-400" />
            Frequently Asked Questions
          </h2>

          <div className="space-y-3.5 text-left">
            {faqs.map((faq, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div 
                  key={idx}
                  className="glass-panel border border-white/5 rounded-2xl overflow-hidden"
                >
                  <button 
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    className="w-full px-5 py-4 flex items-center justify-between font-bold text-xs text-white hover:bg-white/[0.02] transition-all"
                  >
                    <span>{faq.q}</span>
                    <ChevronDown className={`w-4 h-4 text-slate-500 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
                  </button>
                  {isOpen && (
                    <div className="px-5 pb-4 text-xs text-slate-400 leading-relaxed border-t border-white/5 pt-3 bg-white/[0.01]">
                      {faq.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

        </div>
      </section>

      {/* 7. FOOTER */}
      <footer className="border-t border-white/5 py-12 px-6 bg-[#06070a]/90 select-none">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6 text-xs text-slate-600">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-r from-indigo-500 to-purple-600 flex items-center justify-center font-bold text-white text-sm">
              N
            </div>
            <h1 className="text-sm font-bold text-white tracking-wider font-mono">
              NexusConvert AI
            </h1>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-6 font-semibold text-[11px] text-slate-400">
            <a href="#dropzone-container" className="hover:text-white transition-colors">Converter</a>
            <a href="#pricing-anchor" className="hover:text-white transition-colors">Pricing Plans</a>
            <a href="#pricing-anchor" className="hover:text-white transition-colors">Developer REST</a>
            <a href="#pricing-anchor" className="hover:text-white transition-colors">Compliance SLA</a>
          </div>

          <div>
            &copy; 2026 NexusConvert AI. All rights reserved.
          </div>
        </div>
      </footer>

    </div>
  );
};

export default Hero;
