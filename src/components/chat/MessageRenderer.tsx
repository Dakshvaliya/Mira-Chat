import { useState } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import rehypeHighlight from 'rehype-highlight';
import rehypeRaw from 'rehype-raw';
import { Copy, Check } from '@phosphor-icons/react';
import { motion } from 'framer-motion';
import { springs } from '@/lib/springs';
import { cn } from '@/lib/utils';

interface MessageRendererProps {
  content: string;
  isStreaming?: boolean;
}

interface CodeBlockProps {
  language: string;
  code: string;
}

function CodeBlock({ language, code }: CodeBlockProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    await navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="relative my-4 rounded-xl overflow-hidden bg-white/[0.03] border border-white/[0.06]">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-2 bg-white/[0.02] border-b border-white/[0.06]">
        <span className="text-xs text-white/50 font-mono uppercase tracking-wider">
          {language || 'text'}
        </span>
        <motion.button
          onClick={handleCopy}
          className="flex items-center gap-1.5 px-2 py-1 rounded-md hover:bg-white/[0.08] transition-colors"
          whileTap={{ scale: 0.95 }}
        >
          {copied ? (
            <>
              <Check weight="bold" className="w-3.5 h-3.5 text-emerald-400" />
              <span className="text-xs text-emerald-400">Copied</span>
            </>
          ) : (
            <>
              <Copy weight="bold" className="w-3.5 h-3.5 text-white/50" />
              <span className="text-xs text-white/50">Copy</span>
            </>
          )}
        </motion.button>
      </div>
      
      {/* Code */}
      <pre className="p-4 overflow-x-auto">
        <code className="text-sm font-mono leading-relaxed text-white/90">
          {code}
        </code>
      </pre>
    </div>
  );
}

interface ThinkingBlockProps {
  content: string;
  isStreaming?: boolean;
}

function ThinkingBlock({ content, isStreaming }: ThinkingBlockProps) {
  const [isExpanded, setIsExpanded] = useState(isStreaming);

  return (
    <div className="my-4 rounded-xl overflow-hidden bg-white/[0.02] border border-white/[0.06]">
      <button
        onClick={() => setIsExpanded(!isExpanded)}
        className="w-full flex items-center justify-between px-4 py-3 hover:bg-white/[0.02] transition-colors"
      >
        <div className="flex items-center gap-2">
          <span className="text-sm text-white/50 italic">Thinking...</span>
          {isStreaming && (
            <motion.span
              className="w-1.5 h-1.5 rounded-full bg-indigo-400"
              animate={{ opacity: [1, 0.3, 1] }}
              transition={{ duration: 1.5, repeat: Infinity }}
            />
          )}
        </div>
        <motion.span
          animate={{ rotate: isExpanded ? 180 : 0 }}
          transition={springs.snappy}
          className="text-white/35"
        >
          ▼
        </motion.span>
      </button>
      
      <motion.div
        initial={false}
        animate={{ height: isExpanded ? 'auto' : 0, opacity: isExpanded ? 1 : 0 }}
        transition={springs.gentle}
        className="overflow-hidden"
      >
        <div className="px-4 pb-4 text-sm text-white/40 italic leading-relaxed">
          {content}
        </div>
      </motion.div>
    </div>
  );
}

export function MessageRenderer({ content, isStreaming }: MessageRendererProps) {
  // Extract thinking blocks
  const thinkingRegex = /<think(?:ing)?>([\s\S]*?)<\/(?:think|thinking)>/g;
  const parts: Array<{ type: 'text' | 'thinking'; content: string }> = [];
  
  let lastIndex = 0;
  let match;
  
  while ((match = thinkingRegex.exec(content)) !== null) {
    if (match.index > lastIndex) {
      parts.push({
        type: 'text',
        content: content.slice(lastIndex, match.index),
      });
    }
    parts.push({
      type: 'thinking',
      content: match[1].trim(),
    });
    lastIndex = match.index + match[0].length;
  }
  
  if (lastIndex < content.length) {
    parts.push({
      type: 'text',
      content: content.slice(lastIndex),
    });
  }

  if (parts.length === 0) {
    parts.push({ type: 'text', content });
  }

  return (
    <div className="space-y-2">
      {parts.map((part, index) => {
        if (part.type === 'thinking') {
          return (
            <ThinkingBlock
              key={index}
              content={part.content}
              isStreaming={isStreaming}
            />
          );
        }

        return (
          <div key={index} className="prose prose-invert max-w-none">
            <ReactMarkdown
              remarkPlugins={[remarkGfm]}
              rehypePlugins={[rehypeHighlight, rehypeRaw]}
              components={{
                code({ inline, className, children, ...props }: { inline?: boolean; className?: string; children?: React.ReactNode }) {
                  const match = /language-(\w+)/.exec(className || '');
                  const language = match ? match[1] : '';
                  const code = String(children).replace(/\n$/, '');

                  if (!inline && code.includes('\n')) {
                    return <CodeBlock language={language} code={code} />;
                  }

                  return (
                    <code
                      className={cn(
                        'px-1.5 py-0.5 rounded bg-white/[0.08] text-white/80',
                        'font-mono text-sm'
                      )}
                      {...props}
                    >
                      {children}
                    </code>
                  );
                },
                p({ children }) {
                  return (
                    <p className="text-white/90 leading-relaxed mb-4 last:mb-0">
                      {children}
                    </p>
                  );
                },
                ul({ children }) {
                  return (
                    <ul className="list-disc list-inside text-white/90 mb-4 space-y-1">
                      {children}
                    </ul>
                  );
                },
                ol({ children }) {
                  return (
                    <ol className="list-decimal list-inside text-white/90 mb-4 space-y-1">
                      {children}
                    </ol>
                  );
                },
                li({ children }) {
                  return <li className="text-white/90">{children}</li>;
                },
                h1({ children }) {
                  return (
                    <h1 className="text-2xl font-bold text-white mb-4 mt-6">
                      {children}
                    </h1>
                  );
                },
                h2({ children }) {
                  return (
                    <h2 className="text-xl font-semibold text-white mb-3 mt-5">
                      {children}
                    </h2>
                  );
                },
                h3({ children }) {
                  return (
                    <h3 className="text-lg font-semibold text-white mb-2 mt-4">
                      {children}
                    </h3>
                  );
                },
                blockquote({ children }) {
                  return (
                    <blockquote className="border-l-2 border-white/20 pl-4 italic text-white/70 my-4">
                      {children}
                    </blockquote>
                  );
                },
                a({ href, children }) {
                  return (
                    <a
                      href={href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-indigo-400 hover:text-indigo-300 underline transition-colors"
                    >
                      {children}
                    </a>
                  );
                },
                table({ children }) {
                  return (
                    <div className="overflow-x-auto my-4">
                      <table className="w-full border-collapse border border-white/10">
                        {children}
                      </table>
                    </div>
                  );
                },
                thead({ children }) {
                  return (
                    <thead className="bg-white/[0.05]">
                      {children}
                    </thead>
                  );
                },
                th({ children }) {
                  return (
                    <th className="border border-white/10 px-4 py-2 text-left text-white font-semibold">
                      {children}
                    </th>
                  );
                },
                td({ children }) {
                  return (
                    <td className="border border-white/10 px-4 py-2 text-white/80">
                      {children}
                    </td>
                  );
                },
              }}
            >
              {part.content}
            </ReactMarkdown>
          </div>
        );
      })}
      
      {isStreaming && (
        <motion.span
          className="inline-block w-2 h-5 bg-indigo-400 ml-1"
          animate={{ opacity: [1, 0, 1] }}
          transition={{ duration: 0.8, repeat: Infinity }}
        />
      )}
    </div>
  );
}
