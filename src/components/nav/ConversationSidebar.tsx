import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Trash, Chat } from '@phosphor-icons/react';
import { useChatStore } from '@/stores/chatStore';
import { useSettingsStore } from '@/stores/settingsStore';
import { getModelById } from '@/lib/models';
import { formatCost } from '@/lib/cost';
import { springs } from '@/lib/springs';
import { cn } from '@/lib/utils';
import * as Icons from '@phosphor-icons/react';
import { formatDistanceToNow } from 'date-fns';

interface ConversationSidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

export function ConversationSidebar({ isOpen, onClose }: ConversationSidebarProps) {
  const {
    conversations,
    activeConversationId,
    createConversation,
    setActiveConversation,
    deleteConversation,
  } = useChatStore();
  const { selectedModel } = useSettingsStore();

  const handleNewChat = () => {
    createConversation(selectedModel);
    onClose();
  };

  const handleSelectConversation = (id: string) => {
    setActiveConversation(id);
    onClose();
  };

  const handleDeleteConversation = (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    deleteConversation(id);
  };

  // Sort conversations by updatedAt (most recent first)
  const sortedConversations = [...conversations].sort(
    (a, b) => b.updatedAt - a.updatedAt
  );

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            className="fixed inset-0 bg-black/40 z-40"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
          />

          {/* Sidebar */}
          <motion.div
            className={cn(
              'fixed left-0 top-0 bottom-0 z-50 w-[320px]',
              'border-r border-white/[0.08]'
            )}
            style={{
              background: 'rgba(5, 5, 5, 0.95)',
              backdropFilter: 'blur(40px) saturate(180%)',
              WebkitBackdropFilter: 'blur(40px) saturate(180%)',
            }}
            initial={{ x: '-100%' }}
            animate={{ x: 0 }}
            exit={{ x: '-100%' }}
            transition={springs.heavy}
          >
            {/* Header */}
            <div className="flex items-center justify-between p-4 border-b border-white/[0.08]">
              <h2 className="text-sm font-medium text-white/70 uppercase tracking-wider">
                Conversations
              </h2>
              <motion.button
                onClick={handleNewChat}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/[0.08] hover:bg-white/[0.12] transition-colors"
                whileTap={{ scale: 0.95 }}
              >
                <Plus weight="bold" className="w-4 h-4 text-white/70" />
                <span className="text-sm text-white/70">New</span>
              </motion.button>
            </div>

            {/* Conversation List */}
            <div className="overflow-y-auto p-3 space-y-2" style={{ maxHeight: 'calc(100vh - 80px)' }}>
              {sortedConversations.length === 0 ? (
                <div className="text-center py-8">
                  <Chat className="w-8 h-8 text-white/20 mx-auto mb-3" />
                  <p className="text-sm text-white/40">No conversations yet</p>
                </div>
              ) : (
                sortedConversations.map((conversation) => {
                  const isActive = conversation.id === activeConversationId;
                  const model = getModelById(conversation.model);
                  const IconComponent = model
                    ? (Icons[model.icon as keyof typeof Icons] as React.ComponentType<{
                        className?: string;
                        weight?: string;
                      }>)
                    : null;

                  return (
                    <motion.button
                      key={conversation.id}
                      onClick={() => handleSelectConversation(conversation.id)}
                      className={cn(
                        'w-full text-left p-3 rounded-xl transition-all',
                        'border border-transparent',
                        isActive
                          ? 'bg-white/[0.06] border-indigo-500/30'
                          : 'hover:bg-white/[0.04]'
                      )}
                      whileTap={{ scale: 0.98 }}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex-1 min-w-0">
                          <p className="text-sm text-white/90 truncate font-medium">
                            {conversation.title}
                          </p>
                          
                          <div className="flex items-center gap-2 mt-1.5">
                            {IconComponent && (
                              <IconComponent
                                className={cn(
                                  'w-3.5 h-3.5',
                                  model?.tier === 'paid'
                                    ? 'text-indigo-400'
                                    : 'text-emerald-400'
                                )}
                                weight="regular"
                              />
                            )}
                            <span
                              className={cn(
                                'text-xs px-1.5 py-0.5 rounded-full',
                                model?.tier === 'paid'
                                  ? 'bg-indigo-500/15 text-indigo-300'
                                  : 'bg-emerald-500/15 text-emerald-300'
                              )}
                            >
                              {model?.tier === 'paid' ? 'Paid' : 'Free'}
                            </span>
                            <span className="text-xs text-white/40">
                              {formatCost(conversation.totalCost)}
                            </span>
                          </div>
                          
                          <p className="text-xs text-white/30 mt-1.5">
                            {formatDistanceToNow(conversation.updatedAt, {
                              addSuffix: true,
                            })}
                          </p>
                        </div>

                        <motion.button
                          onClick={(e) =>
                            handleDeleteConversation(e, conversation.id)
                          }
                          className="p-1.5 rounded-md hover:bg-red-500/10 opacity-0 group-hover:opacity-100 transition-opacity"
                          whileTap={{ scale: 0.9 }}
                        >
                          <Trash weight="bold" className="w-3.5 h-3.5 text-red-400/70" />
                        </motion.button>
                      </div>
                    </motion.button>
                  );
                })
              )}
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
