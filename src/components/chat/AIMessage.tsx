import { useState } from 'react';
import { motion } from 'framer-motion';
import { Copy, ArrowCounterClockwise, Trash, Check } from '@phosphor-icons/react';
import type { Message } from '@/types';
import { springs } from '@/lib/springs';
import { useCountUp } from '@/hooks/useCountUp';
import { MessageRenderer } from './MessageRenderer';
import { cn } from '@/lib/utils';

interface AIMessageProps {
  message: Message;
  onRegenerate?: (newModel?: string) => void;
  onDelete?: () => void;
  availableModels?: Array<{ id: string; name: string }>;
}

export function AIMessage({
  message,
  onRegenerate,
  onDelete,
  availableModels = [],
}: AIMessageProps) {
  const [isHovered, setIsHovered] = useState(false);
  const [showRegenerateMenu, setShowRegenerateMenu] = useState(false);
  const [copiedMarkdown, setCopiedMarkdown] = useState(false);
  const [copiedPlain, setCopiedPlain] = useState(false);

  // Count-up animation for cost display
  const tokenCount = message.tokenCount?.output || 0;
  const costValue = message.cost?.total || 0;
  
  const animatedTokens = useCountUp(tokenCount, isHovered, { duration: 600 });
  const animatedCost = useCountUp(Math.round(costValue * 1000000) / 1000000, isHovered, { duration: 600 });

  const handleCopyMarkdown = async () => {
    await navigator.clipboard.writeText(message.content);
    setCopiedMarkdown(true);
    setTimeout(() => setCopiedMarkdown(false), 2000);
  };

  const handleCopyPlain = async () => {
    // Strip markdown for plain text
    const plainText = message.content
      .replace(/#{1,6}\s/g, '')
      .replace(/\*\*/g, '')
      .replace(/\*/g, '')
      .replace(/`{3}[\s\S]*?`{3}/g, '[code block]')
      .replace(/`([^`]+)`/g, '$1')
      .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
      .replace(/>\s/g, '');
    await navigator.clipboard.writeText(plainText);
    setCopiedPlain(true);
    setTimeout(() => setCopiedPlain(false), 2000);
  };

  const handleRegenerate = (modelId?: string) => {
    setShowRegenerateMenu(false);
    onRegenerate?.(modelId);
  };

  const formatAnimatedCost = (value: number): string => {
    if (value === 0) return '$0.00';
    if (value < 0.001) return `$${value.toFixed(6)}`;
    if (value < 0.01) return `$${value.toFixed(4)}`;
    if (value < 1) return `$${value.toFixed(3)}`;
    return `$${value.toFixed(2)}`;
  };

  return (
    <motion.div
      className="flex justify-start mb-8"
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={springs.heavy}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => {
        setIsHovered(false);
        setShowRegenerateMenu(false);
      }}
    >
      <div className="w-full max-w-[800px]">
        {/* Actions bar */}
        <motion.div
          className={cn(
            'flex items-center gap-3 mb-3 px-1',
            'transition-opacity duration-200'
          )}
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: isHovered ? 1 : 0, scale: isHovered ? 1 : 0.9 }}
          transition={springs.snappy}
        >
          {/* Token count & cost with count-up animation */}
          {message.tokenCount && (
            <span className="text-sm text-white/50 font-mono">
              {Math.round(animatedTokens).toLocaleString()} tok · {formatAnimatedCost(animatedCost)}
            </span>
          )}
          
          {/* Copy Markdown */}
          <motion.button
            onClick={handleCopyMarkdown}
            className="flex items-center gap-1.5 px-2 py-1 rounded-md hover:bg-white/[0.08] transition-colors"
            whileTap={{ scale: 0.9 }}
            title="Copy as Markdown"
          >
            {copiedMarkdown ? (
              <Check weight="bold" className="w-3.5 h-3.5 text-emerald-400" />
            ) : (
              <Copy weight="bold" className="w-3.5 h-3.5 text-white/50" />
            )}
            <span className="text-xs text-white/50">
              {copiedMarkdown ? 'Copied!' : 'Markdown'}
            </span>
          </motion.button>
          
          {/* Copy Plain Text */}
          <motion.button
            onClick={handleCopyPlain}
            className="flex items-center gap-1.5 px-2 py-1 rounded-md hover:bg-white/[0.08] transition-colors"
            whileTap={{ scale: 0.9 }}
            title="Copy as Plain Text"
          >
            {copiedPlain ? (
              <Check weight="bold" className="w-3.5 h-3.5 text-emerald-400" />
            ) : (
              <Copy weight="bold" className="w-3.5 h-3.5 text-white/50" />
            )}
            <span className="text-xs text-white/50">
              {copiedPlain ? 'Copied!' : 'Plain'}
            </span>
          </motion.button>
          
          {/* Regenerate with dropdown */}
          {onRegenerate && (
            <div className="relative">
              <motion.button
                onClick={() => setShowRegenerateMenu(!showRegenerateMenu)}
                className="flex items-center gap-1.5 px-2 py-1 rounded-md hover:bg-white/[0.08] transition-colors"
                whileTap={{ scale: 0.9 }}
                title="Regenerate response"
              >
                <ArrowCounterClockwise weight="bold" className="w-3.5 h-3.5 text-white/50" />
                <span className="text-xs text-white/50">Regenerate</span>
                <span className="text-xs text-white/35">▼</span>
              </motion.button>
              
              {/* Regenerate menu */}
              {showRegenerateMenu && availableModels.length > 0 && (
                <motion.div
                  className={cn(
                    'absolute top-full left-0 mt-2 py-2 rounded-xl z-50',
                    'min-w-[200px] max-h-[300px] overflow-y-auto'
                  )}
                  style={{
                    background: 'rgba(5, 5, 5, 0.95)',
                    backdropFilter: 'blur(40px) saturate(180%)',
                    border: '1px solid rgba(255, 255, 255, 0.08)',
                  }}
                  initial={{ opacity: 0, scale: 0.95, y: -10 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  transition={springs.snappy}
                >
                  <div className="px-3 py-1.5 text-xs text-white/35 uppercase tracking-wider">
                    Regenerate with...
                  </div>
                  {availableModels.map((model) => (
                    <button
                      key={model.id}
                      onClick={() => handleRegenerate(model.id)}
                      className="w-full px-3 py-2 text-left text-sm text-white/80 hover:bg-white/[0.08] transition-colors"
                    >
                      {model.name}
                    </button>
                  ))}
                </motion.div>
              )}
            </div>
          )}
          
          {/* Delete */}
          {onDelete && (
            <motion.button
              onClick={onDelete}
              className="p-1.5 rounded-md hover:bg-red-500/10 transition-colors"
              whileTap={{ scale: 0.9 }}
              title="Delete message"
            >
              <Trash weight="bold" className="w-3.5 h-3.5 text-red-400/70" />
            </motion.button>
          )}
        </motion.div>

        {/* Message content - no container, text on void */}
        <div className="text-white/90">
          <MessageRenderer
            content={message.content}
            isStreaming={message.isStreaming}
          />
        </div>
      </div>
    </motion.div>
  );
}
