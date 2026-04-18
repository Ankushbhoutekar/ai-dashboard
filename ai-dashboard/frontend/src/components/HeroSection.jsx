import React from 'react';
import { Brain, BarChart2, MessageSquare, Zap, ArrowRight } from 'lucide-react';
import FileUpload from './FileUpload';

const FEATURES = [
  { icon: Brain, title: 'AI-Powered Analysis', desc: 'Claude AI interprets your questions and extracts insights automatically' },
  { icon: BarChart2, title: 'Smart Visualizations', desc: 'Bar, line, pie and area charts auto-selected for your data type' },
  { icon: MessageSquare, title: 'Natural Language', desc: 'Just ask in plain English — no SQL or coding required' },
];

export default function HeroSection({ onUploadSuccess }) {
  return (
    <div className="min-h-[calc(100vh-56px)] flex flex-col items-center justify-center px-4 py-16 relative">
      {/* Background glow blobs */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-brand-500/5 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-1/3 right-1/4 w-72 h-72 bg-accent-500/5 rounded-full blur-3xl pointer-events-none" />

      <div className="relative z-10 w-full max-w-3xl mx-auto text-center">
        {/* Badge */}
        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-brand-500/10 border border-brand-500/20 mb-8">
          <Zap className="w-3 h-3 text-brand-400" />
          <span className="text-[11px] font-mono text-brand-300/80 uppercase tracking-widest">AI-Powered · No Code Required</span>
        </div>

        {/* Headline */}
        <h1 className="font-display font-extrabold text-5xl sm:text-6xl text-white leading-[1.1] tracking-tight mb-5">
          Turn your CSV into
          <br />
          <span className="gradient-text">instant intelligence</span>
        </h1>
        <p className="text-lg text-white/40 font-body font-light max-w-xl mx-auto mb-12 leading-relaxed">
          Upload any spreadsheet, ask questions in plain English, and get charts + insights powered by AI — in seconds.
        </p>

        {/* Upload zone */}
        <FileUpload onUploadSuccess={onUploadSuccess} />

        {/* Features */}
        <div className="mt-16 grid sm:grid-cols-3 gap-4 text-left">
          {FEATURES.map(({ icon: Icon, title, desc }) => (
            <div key={title} className="glass-card rounded-2xl p-5 border border-white/[0.06] group hover:border-brand-500/20 transition-all duration-300">
              <div className="w-9 h-9 rounded-xl bg-brand-500/10 flex items-center justify-center mb-3 group-hover:bg-brand-500/20 transition-colors">
                <Icon className="w-4.5 h-4.5 text-brand-400" style={{ width: '18px', height: '18px' }} />
              </div>
              <h3 className="font-display font-semibold text-sm text-white/80 mb-1">{title}</h3>
              <p className="text-xs text-white/35 font-body leading-relaxed">{desc}</p>
            </div>
          ))}
        </div>

        {/* Example queries */}
        <div className="mt-8 flex flex-wrap gap-2 justify-center">
          {['Show monthly sales trend', 'Top 5 products by revenue', 'Which region leads?', 'Average order value'].map(q => (
            <div key={q} className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/[0.03] border border-white/[0.06] text-xs text-white/30 font-body">
              <ArrowRight className="w-2.5 h-2.5 text-brand-500/50" />
              {q}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
