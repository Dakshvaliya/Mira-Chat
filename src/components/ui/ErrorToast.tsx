import { useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Warning } from '@phosphor-icons/react';
import type { ChatError } from '@/types';
import { springs } from '@/lib/springs';
import { cn } from '@/lib/utils';

interface ErrorToastProps {
  error: ChatError | null;
  onClose: () => void;
}

export function ErrorToast({ error, onClose }: ErrorToastProps) {
  // Auto-dismiss after 5 seconds
  useEffect(() => {
    if (error) {
      const timer = setTimeout(() => {
        onClose();
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [error, onClose]);

  return (
    <AnimatePresence>
      {error && (
        <motion.div
          className={cn(
            'fixed bottom-6 right-6 z-50',
            'flex items-start gap-3 p-4 rounded-xl',
            'border border-red-500/30',
            'max-w-[400px]'
          )}
          style={{
            background: 'rgba(5, 5, 5, 0.95)',
            backdropFilter: 'blur(40px) saturate(180%)',
            boxShadow: '0 0 20px rgba(239, 68, 68, 0.1)',
          }}
          initial={{ opacity: 0, x: 100, scale: 0.95 }}
          animate={{ opacity: 1, x: 0, scale: 1 }}
          exit={{ opacity: 0, x: 100, scale: 0.95 }}
          transition={springs.heavy}
        >
          <Warning weight="fill" className="w-5 h-5 text-red-400 flex-shrink-0 mt-0.5" />
          
          <div className="flex-1">
            <p className="text-sm text-white/90">{error.message}</p>
          </div>

          <motion.button
            onClick={onClose}
            className="p-1 rounded-md hover:bg-white/[0.08] transition-colors flex-shrink-0"
            whileTap={{ scale: 0.9 }}
          >
            <X weight="bold" className="w-4 h-4 text-white/50" />
          </motion.button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
