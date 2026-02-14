import { useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useChatStore } from '@/stores/chatStore';
import { UserMessage } from './UserMessage';
import { AIMessage } from './AIMessage';
import { MODELS } from '@/lib/models';

interface ChatStreamProps {
  onRegenerateMessage: (messageId: string, newModel?: string) => void;
}

export function ChatStream({ onRegenerateMessage }: ChatStreamProps) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const { conversations, activeConversationId, deleteMessage } = useChatStore();
  
  const conversation = conversations.find((c) => c.id === activeConversationId);
  const messages = conversation?.messages || [];

  // Auto-scroll to bottom on new messages
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleDeleteMessage = (msgId: string) => {
    if (activeConversationId) {
      deleteMessage(activeConversationId, msgId);
    }
  };

  const availableModels = MODELS.map((m) => ({ id: m.id, name: m.name }));

  return (
    <div
      ref={scrollRef}
      className="flex-1 overflow-y-auto px-4 py-8 pb-48"
      style={{
        scrollbarWidth: 'thin',
        scrollbarColor: 'rgba(255, 255, 255, 0.1) transparent',
      }}
    >
      <div className="max-w-[800px] mx-auto">
        <AnimatePresence mode="popLayout">
          {messages.length === 0 ? (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex flex-col items-center justify-center min-h-[300px] text-center"
            >
              <p className="text-white/40 text-lg mb-2">
                Start a conversation
              </p>
              <p className="text-white/25 text-sm">
                Send a message to begin chatting with Mira
              </p>
            </motion.div>
          ) : (
            messages.map((message, index) => {
              const isLast = index === messages.length - 1;
              
              if (message.role === 'user') {
                return (
                  <motion.div
                    key={message.id}
                    layout
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    transition={{ duration: 0.3, delay: isLast ? 0 : 0 }}
                  >
                    <UserMessage
                      message={message}
                      onDelete={() => handleDeleteMessage(message.id)}
                    />
                  </motion.div>
                );
              }

              return (
                <motion.div
                  key={message.id}
                  layout
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ duration: 0.3, delay: isLast ? 0 : 0 }}
                >
                  <AIMessage
                    message={message}
                    onRegenerate={(newModel) =>
                      onRegenerateMessage(message.id, newModel)
                    }
                    onDelete={() => handleDeleteMessage(message.id)}
                    availableModels={availableModels}
                  />
                </motion.div>
              );
            })
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
