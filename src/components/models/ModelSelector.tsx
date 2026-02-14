import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, MagnifyingGlass } from '@phosphor-icons/react';
import { MODELS } from '@/lib/models';
import { useSettingsStore } from '@/stores/settingsStore';
import { springs } from '@/lib/springs';
import { cn } from '@/lib/utils';
import * as Icons from '@phosphor-icons/react';

interface ModelSelectorProps {
  isOpen: boolean;
  onClose: () => void;
  onSelect: (modelId: string) => void;
}

export function ModelSelector({ isOpen, onClose, onSelect }: ModelSelectorProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [hoveredModel, setHoveredModel] = useState<string | null>(null);
  const { selectedModel } = useSettingsStore();

  // Filter models based on search
  const filteredModels = MODELS.filter((model) => {
    const query = searchQuery.toLowerCase();
    return (
      model.name.toLowerCase().includes(query) ||
      model.provider.toLowerCase().includes(query) ||
      model.description.toLowerCase().includes(query)
    );
  });

  const freeModels = filteredModels.filter((m) => m.tier === 'free');
  const paidModels = filteredModels.filter((m) => m.tier === 'paid');

  const handleSelect = (modelId: string) => {
    onSelect(modelId);
    onClose();
  };

  // Close on Escape key
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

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
            onClick={onClose}
          />

          {/* Modal */}
          <motion.div
            className={cn(
              'fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-50',
              'w-full max-w-[900px] max-h-[80vh]',
              'rounded-3xl overflow-hidden'
            )}
            style={{
              background: 'rgba(5, 5, 5, 0.95)',
              backdropFilter: 'blur(40px) saturate(180%)',
              border: '1px solid rgba(255, 255, 255, 0.08)',
            }}
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, filter: 'blur(20px)' }}
            transition={springs.heavy}
          >
            {/* Header */}
            <div className="flex items-center justify-between p-6 border-b border-white/[0.08]">
              <h2 className="text-xl font-semibold text-white">Select Model</h2>
              <motion.button
                onClick={onClose}
                className="p-2 rounded-full hover:bg-white/[0.08] transition-colors"
                whileTap={{ scale: 0.9 }}
              >
                <X weight="bold" className="w-5 h-5 text-white/60" />
              </motion.button>
            </div>

            {/* Search */}
            <div className="p-6 pb-4">
              <div className="relative">
                <MagnifyingGlass className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-white/40" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search models..."
                  className={cn(
                    'w-full pl-12 pr-4 py-3 rounded-full',
                    'bg-white/[0.05] border border-white/[0.08]',
                    'text-white placeholder:text-white/40',
                    'focus:outline-none focus:border-indigo-500/50',
                    'transition-colors'
                  )}
                />
              </div>
            </div>

            {/* Model Grid */}
            <div className="px-6 pb-6 overflow-y-auto" style={{ maxHeight: 'calc(80vh - 200px)' }}>
              {/* Free Models */}
              {freeModels.length > 0 && (
                <div className="mb-6">
                  <h3 className="text-xs font-medium text-white/40 uppercase tracking-wider mb-3">
                    Free Models
                  </h3>
                  <div className="grid grid-cols-2 gap-3">
                    {freeModels.map((model) => (
                      <ModelCard
                        key={model.id}
                        model={model}
                        isSelected={selectedModel === model.id}
                        onSelect={() => handleSelect(model.id)}
                        isHovered={hoveredModel === model.id}
                        onHover={() => setHoveredModel(model.id)}
                        onLeave={() => setHoveredModel(null)}
                      />
                    ))}
                  </div>
                </div>
              )}

              {/* Paid Models */}
              {paidModels.length > 0 && (
                <div>
                  <h3 className="text-xs font-medium text-white/40 uppercase tracking-wider mb-3">
                    Paid Models
                  </h3>
                  <div className="grid grid-cols-2 gap-3">
                    {paidModels.map((model) => (
                      <ModelCard
                        key={model.id}
                        model={model}
                        isSelected={selectedModel === model.id}
                        onSelect={() => handleSelect(model.id)}
                        isHovered={hoveredModel === model.id}
                        onHover={() => setHoveredModel(model.id)}
                        onLeave={() => setHoveredModel(null)}
                      />
                    ))}
                  </div>
                </div>
              )}

              {filteredModels.length === 0 && (
                <div className="text-center py-12">
                  <p className="text-white/40">No models found</p>
                </div>
              )}
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}

interface ModelCardProps {
  model: (typeof MODELS)[0];
  isSelected: boolean;
  onSelect: () => void;
  isHovered: boolean;
  onHover: () => void;
  onLeave: () => void;
}

function ModelCard({
  model,
  isSelected,
  onSelect,
  isHovered,
  onHover,
  onLeave,
}: ModelCardProps) {
  const IconComponent = Icons[model.icon as keyof typeof Icons] as React.ComponentType<{
    className?: string;
    weight?: string;
  }>;

  const isPaid = model.tier === 'paid';

  return (
    <motion.button
      onClick={onSelect}
      onMouseEnter={onHover}
      onMouseLeave={onLeave}
      className={cn(
        'relative p-4 rounded-xl text-left transition-all',
        'border',
        isSelected
          ? 'border-indigo-500/50 bg-indigo-500/10'
          : 'border-white/[0.08] hover:border-white/[0.15]',
        isPaid && isHovered && 'border-amber-500/30'
      )}
      style={
        isPaid
          ? {
              background: isHovered
                ? 'linear-gradient(135deg, rgba(99, 102, 241, 0.15), rgba(245, 158, 11, 0.08))'
                : 'rgba(5, 5, 5, 0.6)',
              backgroundSize: '200% 200%',
            }
          : undefined
      }
      whileTap={{ scale: 0.98 }}
      layout
    >
      <div className="flex items-start gap-3">
        <div
          className={cn(
            'p-2 rounded-lg',
            isPaid ? 'bg-indigo-500/15' : 'bg-white/[0.06]'
          )}
        >
          {IconComponent && (
            <IconComponent
              className={cn(
                'w-5 h-5',
                isPaid ? 'text-indigo-400' : 'text-white/70'
              )}
              weight={isPaid ? 'duotone' : 'regular'}
            />
          )}
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <p
              className={cn(
                'font-medium truncate',
                isPaid
                  ? 'bg-gradient-to-b from-white/90 to-white bg-clip-text text-transparent'
                  : 'text-white/90'
              )}
            >
              {model.name}
            </p>
            {isSelected && (
              <span className="text-xs text-indigo-400 font-medium">Active</span>
            )}
          </div>

          <p className="text-xs text-white/40 mt-0.5">{model.provider}</p>

          <p className="text-xs text-white/50 mt-2 line-clamp-1">
            {model.description}
          </p>

          <div className="flex items-center gap-2 mt-3">
            <span
              className={cn(
                'text-xs px-2 py-0.5 rounded-full',
                isPaid
                  ? 'bg-indigo-500/20 text-indigo-300'
                  : 'bg-emerald-500/20 text-emerald-300'
              )}
            >
              {isPaid
                ? `$${model.inputCostPerMillion} in / $${model.outputCostPerMillion} out`
                : 'FREE'}
            </span>
            <span className="text-xs text-white/30">
              {model.contextWindow >= 1000000
                ? `${(model.contextWindow / 1000000).toFixed(1)}M`
                : `${(model.contextWindow / 1000).toFixed(0)}k`}{' '}
              ctx
            </span>
          </div>
        </div>
      </div>
    </motion.button>
  );
}
