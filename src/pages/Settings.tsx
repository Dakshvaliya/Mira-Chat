import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, Check, Eye, EyeSlash } from '@phosphor-icons/react';
import { useSettingsStore } from '@/stores/settingsStore';
import { useUsageStore } from '@/stores/usageStore';
import { useUsageStats, useModelBreakdown } from '@/hooks/useUsageStats';
import { useChat } from '@/hooks/useChat';
import { getModelById, getDefaultModel, MODELS } from '@/lib/models';
import { formatCost, formatTokenCount, calculateDailyCostEstimate } from '@/lib/cost';
import { springs } from '@/lib/springs';
import { cn } from '@/lib/utils';
import { MouseAura } from '@/components/atmosphere/MouseAura';
import { GrainOverlay } from '@/components/atmosphere/GrainOverlay';
import * as Icons from '@phosphor-icons/react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';

type Tab = 'usage' | 'config';

export function Settings() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<Tab>('usage');
  const [saveToast, setSaveToast] = useState(false);

  const showSaveToast = () => {
    setSaveToast(true);
    setTimeout(() => setSaveToast(false), 1500);
  };

  return (
    <div className="min-h-screen bg-[#050505] text-white">
      {/* Atmosphere - slower on settings */}
      <MouseAura settingsSlower />
      <GrainOverlay />

      {/* Header */}
      <motion.header
        className="fixed top-0 left-0 right-0 z-40 px-6 py-4"
        style={{
          background: 'rgba(5, 5, 5, 0.8)',
          backdropFilter: 'blur(20px)',
        }}
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={springs.heavy}
      >
        <div className="max-w-[720px] mx-auto flex items-center justify-between">
          <motion.button
            onClick={() => navigate('/chat')}
            className="flex items-center gap-2 text-white/60 hover:text-white transition-colors"
            whileTap={{ scale: 0.95 }}
          >
            <ArrowLeft weight="bold" className="w-5 h-5" />
            <span className="text-sm">Back to Chat</span>
          </motion.button>

          <h1
            className="text-2xl font-bold tracking-tight"
            style={{ fontFamily: 'var(--font-inter-tight)' }}
          >
            Calibration
          </h1>

          <div className="w-20" /> {/* Spacer for centering */}
        </div>
      </motion.header>

      {/* Main Content */}
      <main className="pt-24 pb-12 px-6">
        <div className="max-w-[720px] mx-auto">
          {/* Tabs */}
          <motion.div
            className="flex justify-center mb-8"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ ...springs.heavy, delay: 0.1 }}
          >
            <div
              className="inline-flex p-1 rounded-full"
              style={{
                background: 'rgba(5, 5, 5, 0.82)',
                backdropFilter: 'blur(40px)',
                border: '1px solid rgba(255, 255, 255, 0.08)',
              }}
            >
              <button
                onClick={() => setActiveTab('usage')}
                className={cn(
                  'px-6 py-2 rounded-full text-sm font-medium transition-all',
                  activeTab === 'usage'
                    ? 'bg-indigo-500/20 text-indigo-300'
                    : 'text-white/50 hover:text-white/70'
                )}
              >
                Usage
              </button>
              <button
                onClick={() => setActiveTab('config')}
                className={cn(
                  'px-6 py-2 rounded-full text-sm font-medium transition-all',
                  activeTab === 'config'
                    ? 'bg-indigo-500/20 text-indigo-300'
                    : 'text-white/50 hover:text-white/70'
                )}
              >
                Configuration
              </button>
            </div>
          </motion.div>

          {/* Tab Content */}
          <AnimatePresence mode="wait">
            {activeTab === 'usage' ? (
              <UsageDashboard key="usage" />
            ) : (
              <ConfigurationTab key="config" onSave={showSaveToast} />
            )}
          </AnimatePresence>
        </div>
      </main>

      {/* Save Toast */}
      <AnimatePresence>
        {saveToast && (
          <motion.div
            className={cn(
              'fixed bottom-6 left-1/2 -translate-x-1/2',
              'flex items-center gap-2 px-4 py-2 rounded-full',
              'bg-emerald-500/15 border border-emerald-500/30'
            )}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            transition={springs.snappy}
          >
            <Check weight="bold" className="w-4 h-4 text-emerald-400" />
            <span className="text-sm text-emerald-300">Saved</span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// Usage Dashboard Component
function UsageDashboard() {
  const stats = useUsageStats();
  const modelBreakdown = useModelBreakdown();
  const { tokenBudget } = useSettingsStore();

  // Count-up animation values
  const [animatedValues, setAnimatedValues] = useState({
    messages: 0,
    tokens: 0,
    cost: 0,
  });

  useEffect(() => {
    const duration = 800;
    const startTime = Date.now();

    const animate = () => {
      const elapsed = Date.now() - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);

      setAnimatedValues({
        messages: Math.round(stats.todayMessages * eased),
        tokens: Math.round(stats.todayTotalTokens * eased),
        cost: stats.todayCost * eased,
      });

      if (progress < 1) {
        requestAnimationFrame(animate);
      }
    };

    requestAnimationFrame(animate);
  }, [stats]);

  const getProgressColor = (percent: number) => {
    if (percent >= 95) return 'bg-red-500';
    if (percent >= 80) return 'bg-amber-500';
    return 'bg-indigo-500';
  };

  return (
    <motion.div
      className="space-y-6"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      transition={springs.heavy}
    >
      {/* Today's Summary */}
      <SettingsCard>
        <h3 className="text-xs font-medium text-white/40 uppercase tracking-[0.15em] mb-4">
          Today
        </h3>
        <div className="grid grid-cols-3 gap-6">
          <div>
            <p className="text-3xl font-bold text-white">
              {animatedValues.messages}
            </p>
            <p className="text-sm text-white/50 mt-1">messages</p>
          </div>
          <div>
            <p className="text-lg font-semibold text-white">
              {formatTokenCount(stats.todayInputTokens)} input
            </p>
            <p className="text-lg font-semibold text-white/70">
              {formatTokenCount(stats.todayOutputTokens)} output
            </p>
            <p className="text-sm text-white/50 mt-1">tokens</p>
          </div>
          <div>
            <p className="text-3xl font-bold text-white">
              {formatCost(animatedValues.cost)}
            </p>
            <p className="text-sm text-white/50 mt-1">total cost</p>
            {stats.todayCost === 0 && (
              <span className="inline-block mt-2 text-xs px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-300">
                FREE
              </span>
            )}
          </div>
        </div>
      </SettingsCard>

      {/* Token Budget Status */}
      <SettingsCard>
        <h3 className="text-xs font-medium text-white/40 uppercase tracking-[0.15em] mb-4">
          Token Budget
        </h3>
        <div className="space-y-5">
          {/* Input Tokens */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-white/60">Input Tokens</span>
              <span className="text-sm text-white/80">
                {formatTokenCount(tokenBudget.inputUsedToday)} /{' '}
                {formatTokenCount(tokenBudget.dailyInputLimit)}
              </span>
            </div>
            <div className="h-2.5 rounded-full bg-white/[0.06] overflow-hidden">
              <motion.div
                className={cn(
                  'h-full rounded-full',
                  getProgressColor(stats.inputPercent)
                )}
                initial={{ width: 0 }}
                animate={{ width: `${Math.min(stats.inputPercent, 100)}%` }}
                transition={{ duration: 0.5 }}
              />
            </div>
            <p className="text-xs text-white/40 mt-1.5">
              + {formatTokenCount(tokenBudget.inputBank)} in bank
            </p>
          </div>

          {/* Output Tokens */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-white/60">Output Tokens</span>
              <span className="text-sm text-white/80">
                {formatTokenCount(tokenBudget.outputUsedToday)} /{' '}
                {formatTokenCount(tokenBudget.dailyOutputLimit)}
              </span>
            </div>
            <div className="h-2.5 rounded-full bg-white/[0.06] overflow-hidden">
              <motion.div
                className={cn(
                  'h-full rounded-full',
                  getProgressColor(stats.outputPercent)
                )}
                initial={{ width: 0 }}
                animate={{ width: `${Math.min(stats.outputPercent, 100)}%` }}
                transition={{ duration: 0.5 }}
              />
            </div>
            <p className="text-xs text-white/40 mt-1.5">
              + {formatTokenCount(tokenBudget.outputBank)} in bank
            </p>
          </div>
        </div>
        <p className="text-xs text-white/30 mt-4">
          Resets at midnight · Last reset:{' '}
          {new Date(tokenBudget.lastResetDate).toLocaleDateString()}
        </p>
      </SettingsCard>

      {/* Daily Cost Chart */}
      <SettingsCard>
        <h3 className="text-xs font-medium text-white/40 uppercase tracking-[0.15em] mb-4">
          Daily Spending (Last 30 Days)
        </h3>
        <div className="h-[200px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={stats.dailyChartData}>
              <defs>
                <linearGradient id="costGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#6366F1" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#6366F1" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid
                strokeDasharray="3 3"
                stroke="rgba(255, 255, 255, 0.05)"
                vertical={false}
              />
              <XAxis
                dataKey="date"
                stroke="rgba(255, 255, 255, 0.2)"
                tick={{ fill: 'rgba(255, 255, 255, 0.4)', fontSize: 10 }}
                tickLine={false}
                axisLine={false}
                interval={6}
              />
              <YAxis
                stroke="rgba(255, 255, 255, 0.2)"
                tick={{ fill: 'rgba(255, 255, 255, 0.4)', fontSize: 10 }}
                tickLine={false}
                axisLine={false}
                tickFormatter={(value) => `$${value.toFixed(2)}`}
              />
              <Tooltip
                contentStyle={{
                  background: 'rgba(5, 5, 5, 0.95)',
                  border: '1px solid rgba(255, 255, 255, 0.1)',
                  borderRadius: '8px',
                }}
                labelStyle={{ color: 'rgba(255, 255, 255, 0.6)' }}
                itemStyle={{ color: '#6366F1' }}
                formatter={(value: number) => [`$${value.toFixed(4)}`, 'Cost']}
              />
              <Area
                type="monotone"
                dataKey="cost"
                stroke="#6366F1"
                strokeWidth={2}
                fill="url(#costGradient)"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
        <p className="text-xs text-white/40 mt-4">
          30-day total: {formatCost(stats.dailyChartData.reduce((sum, d) => sum + d.cost, 0))} ·{' '}
          {stats.dailyChartData.reduce((sum, d) => sum + d.messages, 0)} messages ·{' '}
          {formatTokenCount(stats.dailyChartData.reduce((sum, d) => sum + d.tokens, 0))} tokens
        </p>
      </SettingsCard>

      {/* Monthly Overview */}
      <SettingsCard>
        <h3 className="text-xs font-medium text-white/40 uppercase tracking-[0.15em] mb-4">
          This Month
        </h3>
        <div className="grid grid-cols-2 gap-6">
          <div>
            <p className="text-2xl font-bold text-white">
              {formatCost(stats.monthlyTotalCost)}
            </p>
            <p className="text-sm text-white/50 mt-1">Total Cost</p>
          </div>
          <div>
            <p className="text-2xl font-bold text-white">
              {stats.monthlyMessageCount.toLocaleString()}
            </p>
            <p className="text-sm text-white/50 mt-1">Messages</p>
          </div>
          <div>
            <p className="text-xl font-semibold text-white">
              {formatTokenCount(stats.monthlyInputTokens)}
            </p>
            <p className="text-sm text-white/50 mt-1">Input Tokens</p>
          </div>
          <div>
            <p className="text-xl font-semibold text-white">
              {formatTokenCount(stats.monthlyOutputTokens)}
            </p>
            <p className="text-sm text-white/50 mt-1">Output Tokens</p>
          </div>
        </div>
        <p className="text-xs text-white/30 mt-4">
          Resets on the 1st of each month
        </p>
      </SettingsCard>

      {/* Model Breakdown */}
      {modelBreakdown.length > 0 && (
        <SettingsCard>
          <h3 className="text-xs font-medium text-white/40 uppercase tracking-[0.15em] mb-4">
            Model Usage
          </h3>
          <div className="space-y-3">
            {modelBreakdown.map((model) => {
              const modelConfig = getModelById(model.modelId);
              const maxMessages = Math.max(...modelBreakdown.map((m) => m.messageCount));
              const barWidth = (model.messageCount / maxMessages) * 100;
              const IconComponent = modelConfig
                ? (Icons[modelConfig.icon as keyof typeof Icons] as React.ComponentType<{
                    className?: string;
                    weight?: string;
                  }>)
                : null;

              return (
                <div
                  key={model.modelId}
                  className="flex items-center gap-3 p-2 rounded-lg hover:bg-white/[0.03] transition-colors"
                >
                  <div className="w-8 h-8 rounded-lg bg-white/[0.06] flex items-center justify-center flex-shrink-0">
                    {IconComponent && (
                      <IconComponent
                        className={cn(
                          'w-4 h-4',
                          modelConfig?.tier === 'paid'
                            ? 'text-indigo-400'
                            : 'text-emerald-400'
                        )}
                        weight="regular"
                      />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-sm text-white/80 truncate">
                        {modelConfig?.name || model.modelId}
                      </span>
                      <span className="text-sm text-white/60">
                        {model.messageCount} msgs
                      </span>
                    </div>
                    <div className="h-1.5 rounded-full bg-white/[0.06] overflow-hidden">
                      <div
                        className={cn(
                          'h-full rounded-full',
                          modelConfig?.tier === 'paid' ? 'bg-indigo-500' : 'bg-zinc-500'
                        )}
                        style={{ width: `${barWidth}%` }}
                      />
                    </div>
                  </div>
                  <span className="text-sm text-white/60 w-16 text-right">
                    {formatCost(model.cost)}
                  </span>
                </div>
              );
            })}
          </div>
        </SettingsCard>
      )}
    </motion.div>
  );
}

// Configuration Tab Component
function ConfigurationTab({ onSave }: { onSave: () => void }) {
  const {
    apiKey,
    setApiKey,
    selectedModel,
    tokenBudget,
    setTokenLimits,
    soundEnabled,
    setSoundEnabled,
    mouseAuraEnabled,
    setMouseAuraEnabled,
    reducedMotion,
    setReducedMotion,
    streamResponses,
    setStreamResponses,
    showThinkingBlocks,
    setShowThinkingBlocks,
  } = useSettingsStore();

  const { validateKey } = useChat();
  const [showApiKey, setShowApiKey] = useState(false);
  const [apiKeyInput, setApiKeyInput] = useState(apiKey || '');
  const [isValidating, setIsValidating] = useState(false);
  const [validationState, setValidationState] = useState<'idle' | 'valid' | 'invalid'>('idle');

  const model = getModelById(selectedModel);

  const handleApiKeyChange = async (value: string) => {
    setApiKeyInput(value);
    if (value.length > 20) {
      setIsValidating(true);
      setValidationState('idle');
      const isValid = await validateKey(value);
      setValidationState(isValid ? 'valid' : 'invalid');
      setIsValidating(false);
      if (isValid) {
        setApiKey(value);
        onSave();
      }
    }
  };

  const handleBudgetChange = (input: number, output: number) => {
    setTokenLimits(input, output);
    onSave();
  };

  return (
    <motion.div
      className="space-y-6"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      transition={springs.heavy}
    >
      {/* API Key Vault */}
      <SettingsCard className="relative overflow-hidden">
        <div
          className={cn(
            'absolute inset-0 opacity-5 pointer-events-none',
            validationState === 'invalid' && 'bg-red-500'
          )}
        />
        <h3 className="text-xs font-medium text-white/40 uppercase tracking-[0.15em] mb-4">
          API Key
        </h3>
        <div className="relative">
          <input
            type={showApiKey ? 'text' : 'password'}
            value={apiKeyInput}
            onChange={(e) => handleApiKeyChange(e.target.value)}
            placeholder="Enter your OpenRouter API key"
            className={cn(
              'w-full px-4 py-3 pr-12 rounded-xl',
              'bg-white/[0.05] border',
              validationState === 'invalid'
                ? 'border-red-500/50'
                : validationState === 'valid'
                ? 'border-emerald-500/50'
                : 'border-white/[0.08]',
              'text-white placeholder:text-white/30',
              'focus:outline-none focus:border-indigo-500/50',
              'transition-colors font-mono text-sm tracking-wider'
            )}
          />
          <button
            onClick={() => setShowApiKey(!showApiKey)}
            className="absolute right-4 top-1/2 -translate-y-1/2 text-white/40 hover:text-white/60 transition-colors"
          >
            {showApiKey ? (
              <EyeSlash weight="bold" className="w-5 h-5" />
            ) : (
              <Eye weight="bold" className="w-5 h-5" />
            )}
          </button>
        </div>
        <div className="flex items-center gap-2 mt-3">
          {isValidating && (
            <motion.div
              className="w-4 h-4 border-2 border-white/20 border-t-indigo-500 rounded-full"
              animate={{ rotate: 360 }}
              transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
            />
          )}
          {validationState === 'valid' && (
            <Check weight="bold" className="w-4 h-4 text-emerald-400" />
          )}
          <span
            className={cn(
              'text-xs',
              validationState === 'invalid'
                ? 'text-red-400'
                : validationState === 'valid'
                ? 'text-emerald-400'
                : 'text-white/40'
            )}
          >
            {isValidating
              ? 'Validating...'
              : validationState === 'valid'
              ? 'API key is valid'
              : validationState === 'invalid'
              ? 'Invalid API key'
              : 'Your key is stored locally and never sent to our servers'}
          </span>
        </div>
      </SettingsCard>

      {/* Model & Behavior */}
      <SettingsCard>
        <h3 className="text-xs font-medium text-white/40 uppercase tracking-[0.15em] mb-4">
          Intelligence
        </h3>
        
        <div className="space-y-4">
          <div>
            <label className="text-sm text-white/60 mb-2 block">Default Model</label>
            <div className="grid grid-cols-2 gap-2">
              {MODELS.slice(0, 4).map((m) => {
                const IconComp = Icons[m.icon as keyof typeof Icons] as React.ComponentType<{
                  className?: string;
                  weight?: string;
                }>;
                return (
                  <button
                    key={m.id}
                    onClick={() => {
                      // Would need to add setSelectedModel to store
                      onSave();
                    }}
                    className={cn(
                      'flex items-center gap-2 px-3 py-2 rounded-lg text-left',
                      'border transition-colors',
                      selectedModel === m.id
                        ? 'border-indigo-500/50 bg-indigo-500/10'
                        : 'border-white/[0.08] hover:border-white/[0.15]'
                    )}
                  >
                    {IconComp && <IconComp className="w-4 h-4 text-white/60" weight="regular" />}
                    <span className="text-sm text-white/80">{m.name}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <ObsidianToggle
            label="Stream responses"
            description="Show responses as they are generated"
            checked={streamResponses}
            onChange={(v) => {
              setStreamResponses(v);
              onSave();
            }}
          />

          <ObsidianToggle
            label="Show thinking blocks"
            description="Display model reasoning when available"
            checked={showThinkingBlocks}
            onChange={(v) => {
              setShowThinkingBlocks(v);
              onSave();
            }}
          />
        </div>
      </SettingsCard>

      {/* Token Budget */}
      <SettingsCard>
        <h3 className="text-xs font-medium text-white/40 uppercase tracking-[0.15em] mb-4">
          Token Economy
        </h3>
        
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="text-sm text-white/60 mb-2 block">Daily Input Limit</label>
            <input
              type="number"
              value={tokenBudget.dailyInputLimit}
              onChange={(e) =>
                handleBudgetChange(parseInt(e.target.value) || 0, tokenBudget.dailyOutputLimit)
              }
              className={cn(
                'w-full px-4 py-3 rounded-xl',
                'bg-white/[0.05] border border-white/[0.08]',
                'text-white placeholder:text-white/30',
                'focus:outline-none focus:border-indigo-500/50',
                'transition-colors'
              )}
            />
            <p className="text-xs text-white/40 mt-1.5">
              ≈ {calculateDailyCostEstimate(
                model || getDefaultModel(),
                tokenBudget.dailyInputLimit,
                0
              )}{' '}
              /day with {model?.name || 'default model'}
            </p>
          </div>

          <div>
            <label className="text-sm text-white/60 mb-2 block">Daily Output Limit</label>
            <input
              type="number"
              value={tokenBudget.dailyOutputLimit}
              onChange={(e) =>
                handleBudgetChange(tokenBudget.dailyInputLimit, parseInt(e.target.value) || 0)
              }
              className={cn(
                'w-full px-4 py-3 rounded-xl',
                'bg-white/[0.05] border border-white/[0.08]',
                'text-white placeholder:text-white/30',
                'focus:outline-none focus:border-indigo-500/50',
                'transition-colors'
              )}
            />
            <p className="text-xs text-white/40 mt-1.5">
              ≈ {calculateDailyCostEstimate(
                model || getDefaultModel(),
                0,
                tokenBudget.dailyOutputLimit
              )}{' '}
              /day with {model?.name || 'default model'}
            </p>
          </div>
        </div>
      </SettingsCard>

      {/* Atmosphere */}
      <SettingsCard>
        <h3 className="text-xs font-medium text-white/40 uppercase tracking-[0.15em] mb-4">
          Atmosphere
        </h3>
        
        <div className="space-y-3">
          <ObsidianToggle
            label="Sound Effects"
            description="Play sounds for interactions"
            checked={soundEnabled}
            onChange={(v) => {
              setSoundEnabled(v);
              onSave();
            }}
          />

          <ObsidianToggle
            label="Mouse Aura"
            description="Show ambient glow following cursor"
            checked={mouseAuraEnabled}
            onChange={(v) => {
              setMouseAuraEnabled(v);
              onSave();
            }}
          />

          <ObsidianToggle
            label="Reduced Motion"
            description="Disable animations for accessibility"
            checked={reducedMotion}
            onChange={(v) => {
              setReducedMotion(v);
              onSave();
            }}
          />
        </div>
      </SettingsCard>

      {/* Danger Zone */}
      <SettingsCard className="border-red-500/20">
        <h3 className="text-xs font-medium text-red-400 uppercase tracking-[0.15em] mb-4">
          Danger Zone
        </h3>
        
        <div className="space-y-3">
          <DangerButton
            label="Clear All Conversations"
            onClick={() => {
              // Would need confirmation dialog
              onSave();
            }}
          />
          <DangerButton
            label="Clear Usage History"
            onClick={() => {
              useUsageStore.getState().clearUsageHistory();
              onSave();
            }}
          />
          <DangerButton
            label="Reset All Settings"
            onClick={() => {
              // Would reset to defaults
              onSave();
            }}
          />
          {apiKey && (
            <DangerButton
              label="Delete API Key"
              onClick={() => {
                setApiKey('');
                setApiKeyInput('');
                setValidationState('idle');
                onSave();
              }}
            />
          )}
        </div>
      </SettingsCard>
    </motion.div>
  );
}

// Helper Components
function SettingsCard({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        'p-6 rounded-3xl',
        'border border-white/[0.08]',
        className
      )}
      style={{
        background: 'rgba(5, 5, 5, 0.82)',
        backdropFilter: 'blur(40px) saturate(180%)',
      }}
    >
      {children}
    </div>
  );
}

function ObsidianToggle({
  label,
  description,
  checked,
  onChange,
}: {
  label: string;
  description?: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
}) {
  return (
    <div className="flex items-center justify-between">
      <div>
        <p className="text-sm text-white/80">{label}</p>
        {description && <p className="text-xs text-white/40 mt-0.5">{description}</p>}
      </div>
      <motion.button
        onClick={() => onChange(!checked)}
        className={cn(
          'relative w-12 h-7 rounded-full transition-colors',
          checked ? 'bg-indigo-500/30' : 'bg-white/[0.06]'
        )}
        whileTap={{ scale: 0.95 }}
      >
        <motion.div
          className={cn(
            'absolute top-1 w-5 h-5 rounded-full',
            checked ? 'bg-indigo-400' : 'bg-zinc-600'
          )}
          animate={{ left: checked ? 'calc(100% - 24px)' : '4px' }}
          transition={springs.snappy}
        />
      </motion.button>
    </div>
  );
}

function DangerButton({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <motion.button
      onClick={onClick}
      className={cn(
        'w-full px-4 py-3 rounded-xl text-left',
        'border border-red-500/30',
        'text-red-400 hover:bg-red-500/5',
        'transition-colors text-sm'
      )}
      whileTap={{ scale: 0.98 }}
    >
      {label}
    </motion.button>
  );
}
