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
  return (
    <div className="prose prose-invert max-w-none leading-relaxed" aria-label="AI response content">
      <ReactMarkdown
        components={{
          p: ({...props}) => <p className="mb-3" {...props} />,
          h1: ({...props}) => <h1 className="text-xl font-bold mt-4 mb-2 text-emerald-400" {...props}>{props.children || 'Heading'}</h1>,
          h2: ({...props}) => <h2 className="text-lg font-bold mt-3 mb-2 text-emerald-400" {...props}>{props.children || 'Heading'}</h2>,
          h3: ({...props}) => <h3 className="text-base font-bold mt-2 mb-1 text-emerald-400" {...props}>{props.children || 'Heading'}</h3>,
          ul: ({...props}) => <ul className="list-disc pl-5 mb-3 space-y-1" {...props} />,
          ol: ({...props}) => <ol className="list-decimal pl-5 mb-3 space-y-1" {...props} />,
          li: ({...props}) => <li className="leading-relaxed" {...props} />,
          strong: ({...props}) => <strong className="font-bold text-emerald-300" {...props} />,
          em: ({...props}) => <em className="italic text-slate-300" {...props} />,
          code: ({...props}) => <code className="bg-slate-800/50 px-1.5 py-0.5 rounded text-sm font-mono border border-slate-700" {...props} />,
          pre: ({...props}) => <pre className="bg-slate-800/50 p-3 rounded overflow-x-auto my-3 border border-slate-700" {...props} />,
          table: ({...props}) => <table className="border-collapse border border-slate-600 w-full my-3" {...props} aria-label="Data table">
            {props.children}
          </table>,
          th: ({...props}) => <th className="border border-slate-600 px-2 py-1 bg-slate-800" {...props} scope="col" />,
          td: ({...props}) => <td className="border border-slate-600 px-2 py-1" {...props} />,
        }}
      >
        {content}
      </ReactMarkdown>
      
      <TechnicalDataCard technicalData={technicalData} />
      
      {sources && sources.length > 0 && (
        <div className="mt-4 pt-3 border-t border-slate-700/50 transition-all duration-300">
          <div className="text-xs text-slate-400 mb-2">Fuentes consultadas:</div>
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