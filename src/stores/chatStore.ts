import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Conversation, Message } from '@/types';
import { useUsageStore } from './usageStore';

interface ChatState {
  conversations: Conversation[];
  activeConversationId: string | null;
  isStreaming: boolean;

  createConversation: (modelId?: string) => string;
  deleteConversation: (id: string) => void;
  setActiveConversation: (id: string) => void;
  addMessage: (convId: string, message: Message) => void;
  updateMessage: (convId: string, msgId: string, content: string) => void;
  finalizeMessage: (
    convId: string,
    msgId: string,
    tokenCount: { input: number; output: number },
    cost: { input: number; output: number; total: number }
  ) => void;
  deleteMessage: (convId: string, msgId: string) => void;
  setStreaming: (val: boolean) => void;
  updateConversationTitle: (convId: string, title: string) => void;
  getActiveConversation: () => Conversation | null;
  regenerateMessage: (convId: string, msgId: string, newModel?: string) => void;
}

const generateId = () => Math.random().toString(36).substring(2, 15);

const generateTitle = (content: string): string => {
  const firstLine = content.split('\n')[0].trim();
  if (firstLine.length <= 40) return firstLine;
  return firstLine.substring(0, 37) + '...';
};

export const useChatStore = create<ChatState>()(
  persist(
    (set, get) => ({
      conversations: [],
      activeConversationId: null,
      isStreaming: false,

      createConversation: (modelId) => {
        const id = generateId();
        const newConv: Conversation = {
          id,
          title: 'New Conversation',
          messages: [],
          model: modelId || 'deepseek/deepseek-r1-0528:free',
          totalCost: 0,
          totalInputTokens: 0,
          totalOutputTokens: 0,
          createdAt: Date.now(),
          updatedAt: Date.now(),
        };
        set((state) => ({
          conversations: [newConv, ...state.conversations],
          activeConversationId: id,
        }));
        return id;
      },

      deleteConversation: (id) => {
        set((state) => ({
          conversations: state.conversations.filter((c) => c.id !== id),
          activeConversationId:
            state.activeConversationId === id
              ? state.conversations.find((c) => c.id !== id)?.id || null
              : state.activeConversationId,
        }));
      },

      setActiveConversation: (id) => {
        set({ activeConversationId: id });
      },

      addMessage: (convId, message) => {
        set((state) => ({
          conversations: state.conversations.map((conv) => {
            if (conv.id !== convId) return conv;
            const updatedMessages = [...conv.messages, message];
            const newTitle =
              conv.messages.length === 0 && message.role === 'user'
                ? generateTitle(message.content)
                : conv.title;
            return {
              ...conv,
              title: newTitle,
              messages: updatedMessages,
              updatedAt: Date.now(),
            };
          }),
        }));
      },

      updateMessage: (convId, msgId, content) => {
        set((state) => ({
          conversations: state.conversations.map((conv) => {
            if (conv.id !== convId) return conv;
            return {
              ...conv,
              messages: conv.messages.map((msg) =>
                msg.id === msgId ? { ...msg, content } : msg
              ),
              updatedAt: Date.now(),
            };
          }),
        }));
      },

      finalizeMessage: (convId, msgId, tokenCount, cost) => {
        set((state) => {
          const newConversations = state.conversations.map((conv) => {
            if (conv.id !== convId) return conv;
            const updatedMessages = conv.messages.map((msg) =>
              msg.id === msgId
                ? { ...msg, tokenCount, cost, isStreaming: false }
                : msg
            );
            const newTotalCost = updatedMessages.reduce(
              (sum, msg) => sum + (msg.cost?.total || 0),
              0
            );
            const newTotalInputTokens = updatedMessages.reduce(
              (sum, msg) => sum + (msg.tokenCount?.input || 0),
              0
            );
            const newTotalOutputTokens = updatedMessages.reduce(
              (sum, msg) => sum + (msg.tokenCount?.output || 0),
              0
            );
            return {
              ...conv,
              messages: updatedMessages,
              totalCost: newTotalCost,
              totalInputTokens: newTotalInputTokens,
              totalOutputTokens: newTotalOutputTokens,
              updatedAt: Date.now(),
            };
          });

          // Also record in usage store
          const conv = newConversations.find((c) => c.id === convId);
          const msg = conv?.messages.find((m) => m.id === msgId);
          if (conv && msg && msg.model) {
            useUsageStore.getState().recordUsage(
              msg.model,
              tokenCount.input,
              tokenCount.output,
              cost
            );
          }

          return { conversations: newConversations };
        });
      },

      deleteMessage: (convId, msgId) => {
        set((state) => ({
          conversations: state.conversations.map((conv) => {
            if (conv.id !== convId) return conv;
            const updatedMessages = conv.messages.filter((m) => m.id !== msgId);
            const newTotalCost = updatedMessages.reduce(
              (sum, msg) => sum + (msg.cost?.total || 0),
              0
            );
            const newTotalInputTokens = updatedMessages.reduce(
              (sum, msg) => sum + (msg.tokenCount?.input || 0),
              0
            );
            const newTotalOutputTokens = updatedMessages.reduce(
              (sum, msg) => sum + (msg.tokenCount?.output || 0),
              0
            );
            return {
              ...conv,
              messages: updatedMessages,
              totalCost: newTotalCost,
              totalInputTokens: newTotalInputTokens,
              totalOutputTokens: newTotalOutputTokens,
              updatedAt: Date.now(),
            };
          }),
        }));
      },

      setStreaming: (val) => set({ isStreaming: val }),

      updateConversationTitle: (convId, title) => {
        set((state) => ({
          conversations: state.conversations.map((conv) =>
            conv.id === convId ? { ...conv, title } : conv
          ),
        }));
      },

      getActiveConversation: () => {
        const state = get();
        return (
          state.conversations.find((c) => c.id === state.activeConversationId) ||
          null
        );
      },

      regenerateMessage: (convId, msgId) => {
        const state = get();
        const conv = state.conversations.find((c) => c.id === convId);
        if (!conv) return;

        const msgIndex = conv.messages.findIndex((m) => m.id === msgId);
        if (msgIndex === -1) return;

        // Delete the message and all after it
        const messagesBefore = conv.messages.slice(0, msgIndex);
        
        set((state) => ({
          conversations: state.conversations.map((c) => {
            if (c.id !== convId) return c;
            return {
              ...c,
              messages: messagesBefore,
              updatedAt: Date.now(),
            };
          }),
        }));
      },
    }),
    {
      name: 'mira-conversations',
    }
  )
);
