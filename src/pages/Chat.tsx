import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { List } from '@phosphor-icons/react';
import { useChatStore } from '@/stores/chatStore';
import { useSettingsStore } from '@/stores/settingsStore';
import { useChat } from '@/hooks/useChat';
import { getModelById } from '@/lib/models';
import { springs } from '@/lib/springs';
import { cn } from '@/lib/utils';
import { NavigationPill } from '@/components/nav/NavigationPill';
import { ConversationSidebar } from '@/components/nav/ConversationSidebar';
import { ChatStream } from '@/components/chat/ChatStream';
import { InputStage } from '@/components/chat/InputStage';
import { ModelSelector } from '@/components/models/ModelSelector';
import { ErrorToast } from '@/components/ui/ErrorToast';
import { BudgetWarning } from '@/components/ui/BudgetWarning';
import { MouseAura } from '@/components/atmosphere/MouseAura';
import { GrainOverlay } from '@/components/atmosphere/GrainOverlay';

export function Chat() {
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [modelSelectorOpen, setModelSelectorOpen] = useState(false);
  const [budgetWarningOpen, setBudgetWarningOpen] = useState(false);
  
  const { 
    conversations, 
    createConversation,
  } = useChatStore();
  
  const { 
    selectedModel, 
    setSelectedModel, 
    apiKey,
    checkBudgetWarning,
    resetDailyTokens,
  } = useSettingsStore();
  
  const { 
    sendMessage, 
    stopGeneration, 
    regenerateMessage, 
    isStreaming, 
    error, 
    clearError 
  } = useChat();

  const model = getModelById(selectedModel);

  // Check for daily token reset on mount
  useEffect(() => {
    resetDailyTokens();
  }, [resetDailyTokens]);

  // Check budget warning after sending messages
  useEffect(() => {
    if (checkBudgetWarning()) {
      setBudgetWarningOpen(true);
    }
  }, [checkBudgetWarning]);

  // Create initial conversation if none exists
  useEffect(() => {
    if (conversations.length === 0) {
      createConversation(selectedModel);
    }
  }, [conversations.length, createConversation, selectedModel]);

  const handleSendMessage = async (content: string) => {
    if (!apiKey) {
      navigate('/settings');
      return;
    }
    await sendMessage(content);
  };

  const handleRegenerate = async (messageId: string, newModel?: string) => {
    await regenerateMessage(messageId, newModel);
  };

  const handleModelSelect = (modelId: string) => {
    setSelectedModel(modelId);
  };

  return (
    <div className="min-h-screen bg-[#050505] text-white overflow-hidden">
      {/* Atmosphere */}
      <MouseAura />
      <GrainOverlay />

      {/* Navigation */}
      <NavigationPill onModelClick={() => setModelSelectorOpen(true)} />

      {/* Sidebar Toggle */}
      <motion.button
        onClick={() => setSidebarOpen(true)}
        className={cn(
          'fixed top-6 left-6 z-40 p-2.5 rounded-full',
          'bg-white/[0.06] hover:bg-white/[0.1]',
          'border border-white/[0.08]',
          'transition-colors'
        )}
        whileTap={{ scale: 0.95 }}
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={springs.heavy}
      >
        <List weight="bold" className="w-5 h-5 text-white/70" />
      </motion.button>

      {/* Sidebar */}
      <ConversationSidebar
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />

      {/* Main Content */}
      <div className="flex flex-col h-screen pt-24 pb-8">
        {/* Header - Hero State */}
        <motion.div
          className="text-center mb-8 px-4"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={springs.heavy}
        >
          <h1
            className={cn(
              'text-6xl font-black tracking-tighter mb-3',
              'bg-gradient-to-b from-white to-white/80 bg-clip-text text-transparent'
            )}
            style={{ fontFamily: 'var(--font-inter-tight)' }}
          >
            Mira
          </h1>
          <div className="flex items-center justify-center gap-2">
            <span
              className={cn(
                'text-xl font-semibold',
                model?.tier === 'paid'
                  ? 'text-indigo-400'
                  : 'text-emerald-400'
              )}
            >
              {model?.name}
            </span>
            <span
              className={cn(
                'text-xs px-2 py-0.5 rounded-full',
                model?.tier === 'paid'
                  ? 'bg-indigo-500/15 text-indigo-300'
                  : 'bg-emerald-500/15 text-emerald-300'
              )}
            >
              {model?.tier === 'paid' ? 'PAID' : 'FREE'}
            </span>
          </div>
          <p className="text-white/50 text-sm mt-2">{model?.description}</p>
        </motion.div>

        {/* Chat Stream */}
        <ChatStream onRegenerateMessage={handleRegenerate} />

        {/* Input Stage */}
        <InputStage
          onSend={handleSendMessage}
          onStop={stopGeneration}
          isStreaming={isStreaming}
          disabled={!apiKey}
          placeholder={apiKey ? 'Message Mira...' : 'Set API key in Settings to chat'}
        />
      </div>

      {/* Modals */}
      <ModelSelector
        isOpen={modelSelectorOpen}
        onClose={() => setModelSelectorOpen(false)}
        onSelect={handleModelSelect}
      />

      <BudgetWarning
        isOpen={budgetWarningOpen}
        onClose={() => setBudgetWarningOpen(false)}
      />

      {/* Error Toast */}
      <ErrorToast error={error} onClose={clearError} />
    </div>
  );
}
