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
        className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-slate-900/50 border border-slate-700/50 cursor-pointer transition-all duration-300 hover:bg-slate-800/70 backdrop-blur-md"
        onMouseEnter={() => setShowTooltip(true)}
        onMouseLeave={() => setShowTooltip(false)}
        onClick={() => setShowTooltip(!showTooltip)}
      >
        <svg 
          xmlns="http://www.w3.org/2000/svg" 
          className="h-3 w-3 mr-1 text-cyan-400" 
          viewBox="0 0 20 20" 
          fill="currentColor"
          aria-hidden="true"
        >
          <path d="M9 4.804A7.968 7.968 0 005.5 4c-1.255 0-2.443.29-3.5.804v10A7.969 7.969 0 015.5 14c1.669 0 3.218.51 4.5 1.385A7.962 7.962 0 0114.5 14c1.282-.875 2.831-1.385 4.5-1.385a7.968 7.968 0 00-3.5.804V4.804z" />
        </svg>
        <span className="text-slate-200">Fuente:</span>
        <span className="text-emerald-400 ml-1">{source.title}</span>
        <span className="text-slate-400 ml-1">, pág. {source.pages}</span>
      </span>
      
      {showTooltip && source.content && (
        <div className="absolute z-10 bottom-full left-0 mb-2 w-64 p-3 text-xs text-slate-300 bg-slate-800/90 border border-slate-700 rounded-lg shadow-xl backdrop-blur-sm">
          <div className="font-medium text-emerald-400 mb-1">Fragmento original:</div>
          <div className="truncate" title={source.content}>
            "{source.content.substring(0, 120)}{source.content.length > 120 ? '...' : ''}"
          </div>
          <div className="absolute -bottom-1 left-4 w-3 h-3 bg-slate-800/90 border-l border-b border-slate-700 rotate-45"></div>
        </div>
      )}
    </div>
  );
};

export default SourceBadge;