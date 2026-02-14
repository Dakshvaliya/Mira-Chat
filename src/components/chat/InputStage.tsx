import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { PaperPlaneRight, Stop } from '@phosphor-icons/react';
import { springs } from '@/lib/springs';
import { cn } from '@/lib/utils';

interface InputStageProps {
  onSend: (message: string) => void;
  onStop: () => void;
  isStreaming: boolean;
  disabled?: boolean;
  placeholder?: string;
}

export function InputStage({
  onSend,
  onStop,
  isStreaming,
  disabled = false,
  placeholder = 'Message Mira...',
}: InputStageProps) {
  const [input, setInput] = useState('');
  const [isMultiline, setIsMultiline] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Auto-resize textarea
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      const newHeight = Math.min(textareaRef.current.scrollHeight, 200);
      textareaRef.current.style.height = `${newHeight}px`;
      setIsMultiline(newHeight > 50);
    }
  }, [input]);

  const handleSubmit = () => {
    if (!input.trim() || disabled) return;
    onSend(input.trim());
    setInput('');
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  return (
    <div className="fixed bottom-10 left-1/2 -translate-x-1/2 z-50 w-full max-w-[800px] px-6">
      <motion.div
        className={cn(
          'relative flex items-end gap-3 p-4',
          'border border-white/[0.08]',
          'transition-all duration-300',
          isMultiline ? 'rounded-3xl' : 'rounded-full'
        )}
        style={{
          background: 'rgba(5, 5, 5, 0.82)',
          backdropFilter: 'blur(40px) saturate(180%)',
          WebkitBackdropFilter: 'blur(40px) saturate(180%)',
          boxShadow: isStreaming
            ? '0 0 0 1px rgba(99, 102, 241, 0.4), 0 0 30px rgba(99, 102, 241, 0.15)'
            : '0 0 0 1px rgba(255, 255, 255, 0.08)',
        }}
        animate={{
          boxShadow: isStreaming
            ? [
                '0 0 0 1px rgba(99, 102, 241, 0.1)',
                '0 0 0 1px rgba(99, 102, 241, 0.4)',
                '0 0 0 1px rgba(99, 102, 241, 0.1)',
              ]
            : '0 0 0 1px rgba(255, 255, 255, 0.08)',
        }}
        transition={{
          boxShadow: {
            duration: 2,
            repeat: isStreaming ? Infinity : 0,
            ease: 'easeInOut',
          },
        }}
      >
        <textarea
          ref={textareaRef}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          disabled={disabled || isStreaming}
          rows={1}
          className={cn(
            'flex-1 bg-transparent text-white/95 placeholder:text-white/35',
            'resize-none outline-none border-none',
            'text-base leading-relaxed',
            'min-h-[24px] max-h-[200px]',
            disabled && 'opacity-50 cursor-not-allowed'
          )}
          style={{
            fontFamily: 'var(--font-inter), system-ui, sans-serif',
          }}
        />

        <motion.button
          onClick={isStreaming ? onStop : handleSubmit}
          disabled={!isStreaming && !input.trim()}
          className={cn(
            'flex items-center justify-center w-10 h-10 rounded-full',
            'bg-white/10 hover:bg-white/15',
            'transition-colors duration-200',
            !isStreaming && !input.trim() && 'opacity-50 cursor-not-allowed'
          )}
          whileTap={{ scale: 0.9 }}
          transition={springs.snappy}
        >
          <AnimatePresence mode="wait">
            {isStreaming ? (
              <motion.div
                key="stop"
                initial={{ scale: 0, rotate: -90 }}
                animate={{ scale: 1, rotate: 0 }}
                exit={{ scale: 0, rotate: 90 }}
                transition={springs.snappy}
              >
                <Stop weight="bold" className="w-5 h-5 text-white" />
              </motion.div>
            ) : (
              <motion.div
                key="send"
                initial={{ scale: 0, rotate: 90 }}
                animate={{ scale: 1, rotate: 0 }}
                exit={{ scale: 0, rotate: -90 }}
                transition={springs.snappy}
              >
                <PaperPlaneRight weight="bold" className="w-5 h-5 text-white" />
              </motion.div>
            )}
          </AnimatePresence>
        </motion.button>
      </motion.div>

      <div className="mt-3 text-center">
        <span className="text-xs text-white/35 tracking-wide">
          Shift + Enter for new line
        </span>
      </div>
    </div>
  );
}
