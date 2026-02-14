// Mira - Type Definitions

export interface ModelConfig {
  id: string;
  name: string;
  provider: string;
  tier: 'free' | 'paid';
  inputCostPerMillion: number;
  outputCostPerMillion: number;
  contextWindow: number;
  description: string;
  icon: string;
}

export interface Message {
  id: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  model?: string;
  timestamp: number;
  isStreaming?: boolean;
  tokenCount?: {
    input: number;
    output: number;
  };
  cost?: {
    input: number;
    output: number;
    total: number;
  };
}

export interface Conversation {
  id: string;
  title: string;
  messages: Message[];
  model: string;
  totalCost: number;
  totalInputTokens: number;
  totalOutputTokens: number;
  createdAt: number;
  updatedAt: number;
}

export interface TokenBudget {
  dailyInputLimit: number;
  dailyOutputLimit: number;
  inputUsedToday: number;
  outputUsedToday: number;
  inputBank: number;
  outputBank: number;
  lastResetDate: string;
  budgetWarningShown?: boolean;
}

export interface DailyUsageRecord {
  date: string;
  inputTokens: number;
  outputTokens: number;
  inputCost: number;
  outputCost: number;
  totalCost: number;
  messageCount: number;
  modelBreakdown: Record<string, {
    inputTokens: number;
    outputTokens: number;
    cost: number;
    messageCount: number;
  }>;
}

export interface ChatError {
  type: 'invalid_key' | 'no_credits' | 'rate_limited' | 'model_error' | 'network' | 'budget_exceeded';
  message: string;
}

export type Theme = 'dark';
