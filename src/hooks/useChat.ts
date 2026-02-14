import { useState, useRef, useCallback } from 'react';
import type { Message, ChatError } from '@/types';
import { useChatStore } from '@/stores/chatStore';
import { useSettingsStore } from '@/stores/settingsStore';
import { streamChatCompletion, validateApiKey } from '@/lib/api';
import { getModelById } from '@/lib/models';
import { calculateMessageCost, estimateTokensFromChars } from '@/lib/cost';

interface UseChatReturn {
  sendMessage: (content: string) => Promise<void>;
  stopGeneration: () => void;
  regenerateMessage: (messageId: string, newModel?: string) => Promise<void>;
  isStreaming: boolean;
  error: ChatError | null;
  clearError: () => void;
  validateKey: (key: string) => Promise<boolean>;
}

const generateId = () => Math.random().toString(36).substring(2, 15);

export function useChat(): UseChatReturn {
  const [isStreaming, setIsStreaming] = useState(false);
  const [error, setError] = useState<ChatError | null>(null);
  const abortControllerRef = useRef<AbortController | null>(null);

  const {
    activeConversationId,
    addMessage,
    updateMessage,
    finalizeMessage,
    getActiveConversation,
  } = useChatStore();

  const {
    apiKey,
    selectedModel,
    updateTokenUsage,
    getAvailableTokens,
    setApiKeyValid,
  } = useSettingsStore();

  const clearError = useCallback(() => {
    setError(null);
  }, []);

  const validateKey = useCallback(async (key: string): Promise<boolean> => {
    const result = await validateApiKey(key);
    setApiKeyValid(result.valid);
    return result.valid;
  }, [setApiKeyValid]);

  const sendMessage = useCallback(
    async (content: string) => {
      if (!apiKey) {
        setError({ type: 'invalid_key', message: 'Please set your API key in Settings' });
        return;
      }

      if (!activeConversationId) {
        return;
      }

      const conversation = getActiveConversation();
      if (!conversation) return;

      // Check token budget
      const availableTokens = getAvailableTokens();
      const estimatedInputTokens = estimateTokensFromChars(content.length);
      
      if (estimatedInputTokens > availableTokens.input) {
        setError({
          type: 'budget_exceeded',
          message: `Daily token budget exceeded. ${availableTokens.input} tokens available in bank.`,
        });
        return;
      }

      setError(null);
      setIsStreaming(true);

      // Add user message
      const userMessage: Message = {
        id: generateId(),
        role: 'user',
        content,
        timestamp: Date.now(),
        tokenCount: { input: estimatedInputTokens, output: 0 },
      };
      addMessage(activeConversationId, userMessage);

      // Create placeholder assistant message
      const assistantMessageId = generateId();
      const assistantMessage: Message = {
        id: assistantMessageId,
        role: 'assistant',
        content: '',
        model: selectedModel,
        timestamp: Date.now(),
        isStreaming: true,
      };
      addMessage(activeConversationId, assistantMessage);

      // Prepare messages for API
      const messagesForApi: Message[] = [
        ...conversation.messages.filter(m => m.role !== 'system'),
        userMessage,
      ];

      // Start streaming
      abortControllerRef.current = new AbortController();
      const model = getModelById(selectedModel);
      
      if (!model) {
        setError({ type: 'model_error', message: 'Invalid model selected' });
        setIsStreaming(false);
        return;
      }

      let fullContent = '';
      let finalInputTokens = estimatedInputTokens;
      let finalOutputTokens = 0;

      try {
        for await (const chunk of streamChatCompletion(
          messagesForApi,
          selectedModel,
          apiKey,
          abortControllerRef.current.signal
        )) {
          if (chunk.type === 'content') {
            fullContent += chunk.data;
            updateMessage(activeConversationId, assistantMessageId, fullContent);
          } else if (chunk.type === 'usage') {
            finalInputTokens = chunk.data.input || finalInputTokens;
            finalOutputTokens = chunk.data.output;
          } else if (chunk.type === 'error') {
            setError(chunk.error);
            break;
          }
        }

        // If no usage data from API, estimate from output
        if (finalOutputTokens === 0) {
          finalOutputTokens = estimateTokensFromChars(fullContent.length);
        }

        // Calculate cost
        const costCalc = calculateMessageCost(model, finalInputTokens, finalOutputTokens);
        const cost = { input: costCalc.inputCost, output: costCalc.outputCost, total: costCalc.totalCost };

        // Finalize message
        finalizeMessage(
          activeConversationId,
          assistantMessageId,
          { input: finalInputTokens, output: finalOutputTokens },
          cost
        );

        // Update token usage
        updateTokenUsage(finalInputTokens, finalOutputTokens);
      } catch (err) {
        if (err instanceof Error && err.name !== 'AbortError') {
          setError({ type: 'network', message: err.message });
        }
      } finally {
        setIsStreaming(false);
        abortControllerRef.current = null;
      }
    },
    [
      apiKey,
      activeConversationId,
      selectedModel,
      getActiveConversation,
      getAvailableTokens,
      addMessage,
      updateMessage,
      finalizeMessage,
      updateTokenUsage,
    ]
  );

  const stopGeneration = useCallback(() => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      setIsStreaming(false);
    }
  }, []);

  const regenerateMessageHandler = useCallback(
    async (messageId: string, newModel?: string) => {
      if (!activeConversationId || !apiKey) return;

      const conversation = getActiveConversation();
      if (!conversation) return;

      // Find the message to regenerate
      const msgIndex = conversation.messages.findIndex((m) => m.id === messageId);
      if (msgIndex === -1) return;

      // Find the last user message before this assistant message
      let lastUserMessage: Message | null = null;
      for (let i = msgIndex - 1; i >= 0; i--) {
        if (conversation.messages[i].role === 'user') {
          lastUserMessage = conversation.messages[i];
          break;
        }
      }

      if (!lastUserMessage) return;

      // Now send a new message with the same content
      const modelToUse = newModel || selectedModel;
      
      setError(null);
      setIsStreaming(true);

      // Create placeholder assistant message
      const assistantMessageId = generateId();
      const assistantMessage: Message = {
        id: assistantMessageId,
        role: 'assistant',
        content: '',
        model: modelToUse,
        timestamp: Date.now(),
        isStreaming: true,
      };

      // Add the new assistant message
      addMessage(activeConversationId, assistantMessage);

      // Get messages for API (all messages up to and including the user message)
      const messagesForApi: Message[] = [...conversation.messages.filter((m: Message) => m.role !== 'system'), lastUserMessage];

      // Start streaming
      abortControllerRef.current = new AbortController();
      const model = getModelById(modelToUse);
      
      if (!model) {
        setError({ type: 'model_error', message: 'Invalid model selected' });
        setIsStreaming(false);
        return;
      }

      let fullContent = '';
      let finalInputTokens = estimateTokensFromChars(lastUserMessage.content.length);
      let finalOutputTokens = 0;

      try {
        for await (const chunk of streamChatCompletion(
          messagesForApi,
          modelToUse,
          apiKey,
          abortControllerRef.current.signal
        )) {
          if (chunk.type === 'content') {
            fullContent += chunk.data;
            updateMessage(activeConversationId, assistantMessageId, fullContent);
          } else if (chunk.type === 'usage') {
            finalInputTokens = chunk.data.input || finalInputTokens;
            finalOutputTokens = chunk.data.output;
          } else if (chunk.type === 'error') {
            setError(chunk.error);
            break;
          }
        }

        // If no usage data from API, estimate from output
        if (finalOutputTokens === 0) {
          finalOutputTokens = estimateTokensFromChars(fullContent.length);
        }

        // Calculate cost
        const costCalc = calculateMessageCost(model, finalInputTokens, finalOutputTokens);
        const cost = { input: costCalc.inputCost, output: costCalc.outputCost, total: costCalc.totalCost };

        // Finalize message
        finalizeMessage(
          activeConversationId,
          assistantMessageId,
          { input: finalInputTokens, output: finalOutputTokens },
          cost
        );

        // Update token usage
        updateTokenUsage(finalInputTokens, finalOutputTokens);
      } catch (err) {
        if (err instanceof Error && err.name !== 'AbortError') {
          setError({ type: 'network', message: err.message });
        }
      } finally {
        setIsStreaming(false);
        abortControllerRef.current = null;
      }
    },
    [
      apiKey,
      activeConversationId,
      selectedModel,
      getActiveConversation,
      addMessage,
      updateMessage,
      finalizeMessage,
      updateTokenUsage,
    ]
  );

  return {
    sendMessage,
    stopGeneration,
    regenerateMessage: regenerateMessageHandler,
    isStreaming,
    error,
    clearError,
    validateKey,
  };
}
