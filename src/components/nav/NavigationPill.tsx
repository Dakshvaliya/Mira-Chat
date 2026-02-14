import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useSettingsStore } from '@/stores/settingsStore';
import { useUsageStore } from '@/stores/usageStore';
import { getModelById } from '@/lib/models';
import { formatCost } from '@/lib/cost';
import { springs } from '@/lib/springs';
import { cn } from '@/lib/utils';
import * as Icons from '@phosphor-icons/react';

interface NavigationPillProps {
  onModelClick?: () => void;
}

export function NavigationPill({ onModelClick }: NavigationPillProps) {
  const navigate = useNavigate();
  const { apiKeyValid, selectedModel } = useSettingsStore();
  const { getDailyTotals } = useUsageStore();
  
  const model = getModelById(selectedModel);
  const todayCost = getDailyTotals().totalCost;
  
  // Get the icon component dynamically
  const IconComponent = model
    ? (Icons[model.icon as keyof typeof Icons] as React.ComponentType<{ className?: string; weight?: string }>)
    : null;

  // Determine API key status color
  let statusColor = 'bg-red-500';
  let statusGlow = '';
  
  if (apiKeyValid) {
    if (model?.tier === 'paid') {
      statusColor = 'bg-indigo-500';
      statusGlow = 'shadow-[0_0_10px_rgba(99,102,241,0.5)]';
    } else {
      statusColor = 'bg-emerald-500';
    }
  }

  return (
    <motion.div
      className={cn(
        'fixed top-6 left-1/2 -translate-x-1/2 z-50',
        'flex items-center gap-4 px-5 py-2.5',
        'rounded-full border border-white/[0.08]'
      )}
      style={{
        background: 'rgba(5, 5, 5, 0.88)',
        backdropFilter: 'blur(40px) saturate(180%)',
        WebkitBackdropFilter: 'blur(40px) saturate(180%)',
      }}
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={springs.heavy}
    >
      {/* API Key Status */}
      <div className="flex items-center gap-2">
        <motion.div
          className={cn(
            'w-2.5 h-2.5 rounded-full',
            statusColor,
            statusGlow,
            !apiKeyValid && 'animate-pulse'
          )}
          title={apiKeyValid ? 'API Key Valid' : 'API Key Missing'}
        />
      </div>

      <div className="w-px h-4 bg-white/10" />

      {/* Model Selector Trigger */}
      <motion.button
        onClick={onModelClick}
        className="flex items-center gap-2 hover:opacity-80 transition-opacity"
        whileTap={{ scale: 0.98 }}
      >
        {IconComponent && (
          <IconComponent
            className={cn(
              'w-4 h-4',
              model?.tier === 'paid' ? 'text-indigo-400' : 'text-white/70'
            )}
            weight={model?.tier === 'paid' ? 'duotone' : 'regular'}
          />
        )}
        <span
          className={cn(
            'text-sm font-medium',
            model?.tier === 'paid'
              ? 'bg-gradient-to-b from-white/80 to-white bg-clip-text text-transparent'
              : 'text-white/90'
          )}
        >
          {model?.name || 'Select Model'}
        </span>
        <span className="text-white/35 text-xs">▼</span>
      </motion.button>

      <div className="w-px h-4 bg-white/10" />

      {/* Today's Cost */}
      <motion.button
        onClick={() => navigate('/settings')}
        className="flex items-center gap-1.5 hover:opacity-80 transition-opacity"
        whileTap={{ scale: 0.98 }}
      >
        <span className="text-sm text-white/60">{formatCost(todayCost)}</span>
        <span className="text-xs text-white/35">today</span>
      </motion.button>
    </motion.div>
  );
}
