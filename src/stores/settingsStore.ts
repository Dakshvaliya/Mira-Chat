import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { TokenBudget } from '@/types';

interface SettingsState {
  apiKey: string | null;
  apiKeyValid: boolean | null;
  selectedModel: string;
  tokenBudget: TokenBudget;
  soundEnabled: boolean;
  mouseAuraEnabled: boolean;
  reducedMotion: boolean;
  budgetWarningShown: boolean;
  streamResponses: boolean;
  showThinkingBlocks: boolean;

  setApiKey: (key: string) => void;
  setApiKeyValid: (valid: boolean) => void;
  setSelectedModel: (model: string) => void;
  updateTokenUsage: (input: number, output: number) => void;
  resetDailyTokens: () => void;
  setTokenLimits: (input: number, output: number) => void;
  setSoundEnabled: (val: boolean) => void;
  setMouseAuraEnabled: (val: boolean) => void;
  setReducedMotion: (val: boolean) => void;
  setStreamResponses: (val: boolean) => void;
  setShowThinkingBlocks: (val: boolean) => void;
  setBudgetWarningShown: () => void;
  getAvailableTokens: () => { input: number; output: number };
  checkBudgetWarning: () => boolean;
}

const getTodayString = () => new Date().toISOString().split('T')[0];

const defaultTokenBudget: TokenBudget = {
  dailyInputLimit: 50000,
  dailyOutputLimit: 10000,
  inputUsedToday: 0,
  outputUsedToday: 0,
  inputBank: 0,
  outputBank: 0,
  lastResetDate: getTodayString(),
  budgetWarningShown: false,
};

export const useSettingsStore = create<SettingsState>()(
  persist(
    (set, get) => ({
      apiKey: null,
      apiKeyValid: null,
      selectedModel: 'deepseek/deepseek-r1-0528:free',
      tokenBudget: defaultTokenBudget,
      soundEnabled: false,
      mouseAuraEnabled: true,
      reducedMotion: false,
      budgetWarningShown: false,
      streamResponses: true,
      showThinkingBlocks: true,

      setApiKey: (key) => set({ apiKey: key }),
      setApiKeyValid: (valid) => set({ apiKeyValid: valid }),
      setSelectedModel: (model) => set({ selectedModel: model }),

      updateTokenUsage: (input, output) => {
        const state = get();
        const today = getTodayString();
        let budget = { ...state.tokenBudget };

        // Check if we need to reset for a new day
        if (budget.lastResetDate !== today) {
          const unusedInput = Math.max(0, budget.dailyInputLimit - budget.inputUsedToday);
          const unusedOutput = Math.max(0, budget.dailyOutputLimit - budget.outputUsedToday);
          budget.inputBank += unusedInput;
          budget.outputBank += unusedOutput;
          budget.inputUsedToday = 0;
          budget.outputUsedToday = 0;
          budget.lastResetDate = today;
          budget.budgetWarningShown = false;
        }

        // Deduct from daily first, then bank
        const inputFromDaily = Math.min(input, budget.dailyInputLimit - budget.inputUsedToday);
        const inputFromBank = input - inputFromDaily;
        budget.inputUsedToday += inputFromDaily;
        budget.inputBank = Math.max(0, budget.inputBank - inputFromBank);

        const outputFromDaily = Math.min(output, budget.dailyOutputLimit - budget.outputUsedToday);
        const outputFromBank = output - outputFromDaily;
        budget.outputUsedToday += outputFromDaily;
        budget.outputBank = Math.max(0, budget.outputBank - outputFromBank);

        set({ tokenBudget: budget });
      },

      resetDailyTokens: () => {
        const state = get();
        const today = getTodayString();
        const budget = { ...state.tokenBudget };

        if (budget.lastResetDate !== today) {
          const unusedInput = Math.max(0, budget.dailyInputLimit - budget.inputUsedToday);
          const unusedOutput = Math.max(0, budget.dailyOutputLimit - budget.outputUsedToday);
          budget.inputBank += unusedInput;
          budget.outputBank += unusedOutput;
          budget.inputUsedToday = 0;
          budget.outputUsedToday = 0;
          budget.lastResetDate = today;
          budget.budgetWarningShown = false;
          set({ tokenBudget: budget, budgetWarningShown: false });
        }
      },

      setTokenLimits: (input, output) => {
        set((state) => ({
          tokenBudget: {
            ...state.tokenBudget,
            dailyInputLimit: input,
            dailyOutputLimit: output,
          },
        }));
      },

      setSoundEnabled: (val) => set({ soundEnabled: val }),
      setMouseAuraEnabled: (val) => set({ mouseAuraEnabled: val }),
      setReducedMotion: (val) => set({ reducedMotion: val }),
      setStreamResponses: (val) => set({ streamResponses: val }),
      setShowThinkingBlocks: (val) => set({ showThinkingBlocks: val }),
      setBudgetWarningShown: () => set({ budgetWarningShown: true }),

      getAvailableTokens: () => {
        const state = get();
        const budget = state.tokenBudget;
        const inputAvailable = (budget.dailyInputLimit - budget.inputUsedToday) + budget.inputBank;
        const outputAvailable = (budget.dailyOutputLimit - budget.outputUsedToday) + budget.outputBank;
        return { input: Math.max(0, inputAvailable), output: Math.max(0, outputAvailable) };
      },

      checkBudgetWarning: () => {
        const state = get();
        const budget = state.tokenBudget;
        const inputPercent = budget.inputUsedToday / budget.dailyInputLimit;
        const outputPercent = budget.outputUsedToday / budget.dailyOutputLimit;
        return (inputPercent >= 0.9 || outputPercent >= 0.9) && !state.budgetWarningShown;
      },
    }),
    {
      name: 'mira-settings',
    }
  )
);
