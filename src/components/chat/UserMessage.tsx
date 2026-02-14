import { useState } from 'react';
import { motion } from 'framer-motion';
import { Copy, Trash, Check } from '@phosphor-icons/react';
import type { Message } from '@/types';
import { springs } from '@/lib/springs';
import { formatTokenCount } from '@/lib/cost';
import { cn } from '@/lib/utils';

interface UserMessageProps {
  message: Message;
  onDelete?: () => void;
}

export function UserMessage({ message, onDelete }: UserMessageProps) {
  const [isHovered, setIsHovered] = useState(false);
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    await navigator.clipboard.writeText(message.content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <motion.div
      className="flex justify-end mb-6"
      initial={{ opacity: 0, scale: 0.95, y: 10 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      transition={springs.heavy}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <div className="max-w-[70%]">
        {/* Actions bar */}
        <motion.div
          className={cn(
            'flex items-center justify-end gap-2 mb-2',
            'transition-opacity duration-200'
          )}
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: isHovered ? 1 : 0, scale: isHovered ? 1 : 0.9 }}
          transition={springs.snappy}
        >
          {message.tokenCount && (
            <span className="text-xs text-white/40">
              {formatTokenCount(message.tokenCount.input)} tok
            </span>
          )}
          
          <motion.button
            onClick={handleCopy}
            className="p-1.5 rounded-md hover:bg-white/[0.08] transition-colors"
            whileTap={{ scale: 0.9 }}
            title="Copy message"
          >
            {copied ? (
              <Check weight="bold" className="w-3.5 h-3.5 text-emerald-400" />
            ) : (
              <Copy weight="bold" className="w-3.5 h-3.5 text-white/50" />
            )}
          </motion.button>
          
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

        {/* Message bubble */}
        <div
          className={cn(
            'relative px-5 py-3.5',
            'rounded-[20px] rounded-br-[4px]',
            'border border-white/[0.08]'
          )}
          style={{
            background: 'rgba(5, 5, 5, 0.82)',
            backdropFilter: 'blur(40px) saturate(180%)',
            WebkitBackdropFilter: 'blur(40px) saturate(180%)',
          }}
        >
          <p className="text-white/95 leading-relaxed whitespace-pre-wrap">
            {message.content}
          </p>
        </div>
      </div>
    </motion.div>
  );
}
