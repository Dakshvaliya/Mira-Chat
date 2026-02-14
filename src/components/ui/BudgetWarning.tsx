import { motion, AnimatePresence } from 'framer-motion';
import { Warning } from '@phosphor-icons/react';
import { useSettingsStore } from '@/stores/settingsStore';
import { springs } from '@/lib/springs';
import { cn } from '@/lib/utils';
import { formatTokenCount } from '@/lib/cost';

interface BudgetWarningProps {
  isOpen: boolean;
  onClose: () => void;
}

export function BudgetWarning({ isOpen, onClose }: BudgetWarningProps) {
  const { tokenBudget, setBudgetWarningShown } = useSettingsStore();

  const handleUnderstand = () => {
    setBudgetWarningShown();
    onClose();
  };

  const inputRemaining = Math.max(0, tokenBudget.dailyInputLimit - tokenBudget.inputUsedToday);
  const outputRemaining = Math.max(0, tokenBudget.dailyOutputLimit - tokenBudget.outputUsedToday);

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            className="fixed inset-0 bg-black/60 z-50"
            style={{ backdropFilter: 'blur(8px)' }}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          />

          {/* Modal */}
          <motion.div
            className={cn(
              'fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-50',
              'w-full max-w-[480px] p-6 rounded-3xl'
            )}
            style={{
              background: 'rgba(5, 5, 5, 0.95)',
              backdropFilter: 'blur(40px) saturate(180%)',
              border: '1px solid rgba(245, 158, 11, 0.3)',
              boxShadow: '0 0 30px rgba(245, 158, 11, 0.15)',
            }}
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{
              opacity: 1,
              scale: 1,
              y: 0,
              boxShadow: [
                '0 0 30px rgba(245, 158, 11, 0.1)',
                '0 0 30px rgba(245, 158, 11, 0.2)',
                '0 0 30px rgba(245, 158, 11, 0.1)',
              ],
            }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            transition={{
              ...springs.heavy,
              boxShadow: {
                duration: 2,
                repeat: Infinity,
                ease: 'easeInOut',
              },
            }}
          >
            {/* Header */}
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2 rounded-full bg-amber-500/15">
                <Warning weight="fill" className="w-6 h-6 text-amber-400" />
              </div>
              <div>
                <h2 className="text-xs font-medium text-amber-400 uppercase tracking-[0.15em]">
                  Token Budget Warning
                </h2>
              </div>
            </div>

            {/* Content */}
            <p className="text-white/80 mb-6 leading-relaxed">
              You&apos;ve used 90% of your daily token budget. Here&apos;s your current usage:
            </p>

            {/* Stats */}
            <div className="space-y-4 mb-6">
              {/* Input Tokens */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-sm text-white/60">Input Tokens</span>
                  <span className="text-sm text-white/80">
                    {formatTokenCount(tokenBudget.inputUsedToday)} /{' '}
                    {formatTokenCount(tokenBudget.dailyInputLimit)}
                  </span>
                </div>
                <div className="h-2 rounded-full bg-white/[0.06] overflow-hidden">
                  <motion.div
                    className="h-full rounded-full bg-amber-500"
                    initial={{ width: 0 }}
                    animate={{
                      width: `${Math.min(
                        (tokenBudget.inputUsedToday / tokenBudget.dailyInputLimit) * 100,
                        100
                      )}%`,
                    }}
                    transition={{ duration: 0.5, delay: 0.2 }}
                  />
                </div>
                <p className="text-xs text-white/40 mt-1">
                  {formatTokenCount(inputRemaining)} remaining +{' '}
                  {formatTokenCount(tokenBudget.inputBank)} in bank
                </p>
              </div>

              {/* Output Tokens */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-sm text-white/60">Output Tokens</span>
                  <span className="text-sm text-white/80">
                    {formatTokenCount(tokenBudget.outputUsedToday)} /{' '}
                    {formatTokenCount(tokenBudget.dailyOutputLimit)}
                  </span>
                </div>
                <div className="h-2 rounded-full bg-white/[0.06] overflow-hidden">
                  <motion.div
                    className="h-full rounded-full bg-amber-500"
                    initial={{ width: 0 }}
                    animate={{
                      width: `${Math.min(
                        (tokenBudget.outputUsedToday / tokenBudget.dailyOutputLimit) * 100,
                        100
                      )}%`,
                    }}
                    transition={{ duration: 0.5, delay: 0.3 }}
                  />
                </div>
                <p className="text-xs text-white/40 mt-1">
                  {formatTokenCount(outputRemaining)} remaining +{' '}
                  {formatTokenCount(tokenBudget.outputBank)} in bank
                </p>
              </div>
            </div>

            {/* Button */}
            <motion.button
              onClick={handleUnderstand}
              className={cn(
                'w-full py-3 rounded-xl',
                'bg-amber-500/15 hover:bg-amber-500/25',
                'border border-amber-500/30',
                'text-amber-300 font-medium',
                'transition-colors'
              )}
              whileTap={{ scale: 0.98 }}
            >
              Understood
            </motion.button>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
