import React, { useState } from 'react';

interface Source {
  title: string;
  pages: string;
  content?: string;
}

interface SourceBadgeProps {
  source: Source;
}

const SourceBadge: React.FC<SourceBadgeProps> = ({ source }) => {
  const [showTooltip, setShowTooltip] = useState(false);

  return (
    <div className="relative inline-block">
      <span
        className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-mono bg-white/5 backdrop-blur-md border border-white/10 cursor-pointer transition-all duration-200 hover:bg-white/8 hover:border-white/[0.15]"
        onMouseEnter={() => setShowTooltip(true)}
        onMouseLeave={() => setShowTooltip(false)}
        onClick={() => setShowTooltip(!showTooltip)}
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          className="h-3 w-3 text-[#79f2ec] flex-shrink-0"
          viewBox="0 0 20 20"
          fill="currentColor"
          aria-hidden="true"
        >
          <path d="M9 4.804A7.968 7.968 0 005.5 4c-1.255 0-2.443.29-3.5.804v10A7.969 7.969 0 015.5 14c1.669 0 3.218.51 4.5 1.385A7.962 7.962 0 0114.5 14c1.282-.875 2.831-1.385 4.5-1.385a7.968 7.968 0 00-3.5.804V4.804z" />
        </svg>
        <span className="text-zinc-400">Fuente:</span>
        <span className="text-[#79f2ec] font-semibold">{source.title}</span>
        <span className="text-zinc-600">, pág. {source.pages}</span>
      </span>

      {showTooltip && source.content && (
        <div className="absolute z-10 bottom-full left-0 mb-2 w-72 p-4 bg-zinc-900/95 backdrop-blur-md border border-white/10 rounded-xl shadow-2xl">
          <div className="text-[10px] font-mono font-bold uppercase tracking-widest text-[#79f2ec] mb-2">Fragmento original:</div>
          <div className="text-xs text-zinc-400 leading-relaxed" title={source.content}>
            &ldquo;{source.content.substring(0, 140)}{source.content.length > 140 ? '…' : ''}&rdquo;
          </div>
          <div className="absolute -bottom-1.5 left-5 w-3 h-3 bg-zinc-900/95 border-l border-b border-white/10 rotate-45" />
        </div>
      )}
    </div>
  );
};

export default SourceBadge;
