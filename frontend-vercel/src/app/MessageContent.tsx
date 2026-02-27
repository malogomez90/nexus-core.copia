import React from 'react';
import ReactMarkdown from 'react-markdown';
import SourceBadge from '../components/SourceBadge';
import TechnicalDataCard from '../components/TechnicalDataCard';

interface MessageContentProps {
  content: string;
  sources?: Array<{ title: string; pages: string; content?: string }>;
  technicalData?: Record<string, any>;
}

const MessageContent: React.FC<MessageContentProps> = ({ content, sources, technicalData }) => {
  const SHOW_SOURCES = false;

  return (
    <div className="prose prose-invert max-w-none text-[14px] leading-[1.75] text-[#c9d1d9]" aria-label="AI response content">
      <ReactMarkdown
        components={{
          p: ({...props}) => <p className="mb-3 last:mb-0" {...props} />,
          h1: ({...props}) => (
            <h1 className="text-[17px] font-semibold text-white mt-5 mb-2.5 pb-1.5 border-b border-white/[0.06] first:mt-0" {...props}>
              {props.children || 'Heading'}
            </h1>
          ),
          h2: ({...props}) => (
            <h2 className="text-[16px] font-semibold text-white mt-5 mb-2 pb-1 border-b border-white/[0.06] first:mt-0" {...props}>
              {props.children || 'Heading'}
            </h2>
          ),
          h3: ({...props}) => (
            <h3 className="text-[15px] font-semibold text-[#e6edf3] mt-4 mb-1.5 first:mt-0" {...props}>
              {props.children || 'Heading'}
            </h3>
          ),
          ul: ({...props}) => <ul className="list-none pl-0 mb-3 space-y-1.5" {...props} />,
          ol: ({...props}) => <ol className="list-decimal pl-5 mb-3 space-y-1.5 marker:text-[#484f58]" {...props} />,
          li: ({...props}) => (
            <li className="leading-[1.7] pl-4 relative before:content-[''] before:absolute before:left-0 before:top-[10px] before:w-1.5 before:h-1.5 before:rounded-full before:bg-emerald-400/40" {...props} />
          ),
          strong: ({...props}) => <strong className="font-semibold text-white" {...props} />,
          em: ({...props}) => <em className="italic text-[#8b949e]" {...props} />,
          code: ({...props}) => (
            <code className="bg-[#1f2937] text-emerald-300 px-1.5 py-0.5 rounded-md text-[13px] font-mono border border-white/[0.06]" {...props} />
          ),
          pre: ({...props}) => (
            <pre className="bg-[#0d1117] border border-white/[0.06] p-4 rounded-xl overflow-x-auto my-3 text-[13px]" {...props} />
          ),
          table: ({...props}) => (
            <div className="overflow-x-auto my-3 rounded-xl border border-white/[0.06]">
              <table className="w-full text-[13px]" {...props} aria-label="Data table">
                {props.children}
              </table>
            </div>
          ),
          th: ({...props}) => (
            <th className="px-3 py-2 bg-[#161b22] text-left text-[12px] font-semibold text-[#8b949e] uppercase tracking-wide border-b border-white/[0.06]" {...props} scope="col" />
          ),
          td: ({...props}) => (
            <td className="px-3 py-2 border-b border-white/[0.04] text-[#c9d1d9]" {...props} />
          ),
          blockquote: ({...props}) => (
            <blockquote className="border-l-2 border-emerald-400/30 pl-4 my-3 text-[#8b949e] italic" {...props} />
          ),
          a: ({...props}) => (
            <a className="text-emerald-400 hover:text-emerald-300 underline underline-offset-2 decoration-emerald-400/30 hover:decoration-emerald-300/50 transition-colors" {...props} />
          ),
          hr: () => <hr className="border-white/[0.06] my-4" />,
        }}
      >
        {content}
      </ReactMarkdown>
      
      <TechnicalDataCard technicalData={technicalData} />
      
      {SHOW_SOURCES && sources && sources.length > 0 && (
        <div className="mt-4 pt-3 border-t border-white/[0.06] transition-all duration-300">
          <div className="text-[11px] text-[#484f58] mb-2 uppercase tracking-wide font-medium">Fuentes consultadas</div>
          <div className="flex flex-wrap gap-2">
            {sources.map((source, index) => (
              <SourceBadge key={index} source={source} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default MessageContent;
