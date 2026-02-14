import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { DailyUsageRecord } from '@/types';

interface UsageState {
  dailyRecords: DailyUsageRecord[];
  currentMonthStart: string;

  recordUsage: (
    modelId: string,
    inputTokens: number,
    outputTokens: number,
    cost: { input: number; output: number; total: number }
  ) => void;
  getTodayRecord: () => DailyUsageRecord;
  getCurrentMonthRecords: () => DailyUsageRecord[];
  getMonthlyTotals: () => {
    inputTokens: number;
    outputTokens: number;
    totalCost: number;
    messageCount: number;
  };
  getDailyTotals: () => {
    inputTokens: number;
    outputTokens: number;
    totalCost: number;
    messageCount: number;
  };
  pruneOldRecords: () => void;
  clearUsageHistory: () => void;
}

const getTodayString = () => new Date().toISOString().split('T')[0];

const getMonthStart = () => {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-01`;
};

const createEmptyRecord = (date: string): DailyUsageRecord => ({
  date,
  inputTokens: 0,
  outputTokens: 0,
  inputCost: 0,
  outputCost: 0,
  totalCost: 0,
  messageCount: 0,
  modelBreakdown: {},
});

export const useUsageStore = create<UsageState>()(
  persist(
    (set, get) => ({
      dailyRecords: [],
      currentMonthStart: getMonthStart(),

      recordUsage: (modelId, inputTokens, outputTokens, cost) => {
        set((state) => {
          const today = getTodayString();
          const records = [...state.dailyRecords];
          
          // Check if month changed
          const currentMonthStart = getMonthStart();
          
          // Find or create today's record
          let todayRecord = records.find((r) => r.date === today);
          if (!todayRecord) {
            todayRecord = createEmptyRecord(today);
            records.push(todayRecord);
          }

          // Update today's record
          todayRecord.inputTokens += inputTokens;
          todayRecord.outputTokens += outputTokens;
          todayRecord.inputCost += cost.input;
          todayRecord.outputCost += cost.output;
          todayRecord.totalCost += cost.total;
          todayRecord.messageCount += 1;

          // Update model breakdown
          if (!todayRecord.modelBreakdown[modelId]) {
            todayRecord.modelBreakdown[modelId] = {
              inputTokens: 0,
              outputTokens: 0,
              cost: 0,
              messageCount: 0,
            };
          }
          todayRecord.modelBreakdown[modelId].inputTokens += inputTokens;
          todayRecord.modelBreakdown[modelId].outputTokens += outputTokens;
          todayRecord.modelBreakdown[modelId].cost += cost.total;
          todayRecord.modelBreakdown[modelId].messageCount += 1;

          // Prune old records (keep 90 days)
          const ninetyDaysAgo = new Date();
          ninetyDaysAgo.setDate(ninetyDaysAgo.getDate() - 90);
          const filteredRecords = records.filter(
            (r) => new Date(r.date) >= ninetyDaysAgo
          );

          return {
            dailyRecords: filteredRecords,
            currentMonthStart,
          };
        });
      },

      getTodayRecord: () => {
        const state = get();
        const today = getTodayString();
        return (
          state.dailyRecords.find((r) => r.date === today) ||
          createEmptyRecord(today)
        );
      },

      getCurrentMonthRecords: () => {
        const state = get();
        const monthStart = state.currentMonthStart;
        return state.dailyRecords.filter((r) => r.date >= monthStart);
      },

      getMonthlyTotals: () => {
        const state = get();
        const monthRecords = state.getCurrentMonthRecords();
        return monthRecords.reduce(
          (acc, record) => ({
            inputTokens: acc.inputTokens + record.inputTokens,
            outputTokens: acc.outputTokens + record.outputTokens,
            totalCost: acc.totalCost + record.totalCost,
            messageCount: acc.messageCount + record.messageCount,
          }),
          { inputTokens: 0, outputTokens: 0, totalCost: 0, messageCount: 0 }
        );
      },

      getDailyTotals: () => {
        const state = get();
        const todayRecord = state.getTodayRecord();
        return {
          inputTokens: todayRecord.inputTokens,
          outputTokens: todayRecord.outputTokens,
          totalCost: todayRecord.totalCost,
          messageCount: todayRecord.messageCount,
        };
      },

      pruneOldRecords: () => {
        set((state) => {
          const ninetyDaysAgo = new Date();
          ninetyDaysAgo.setDate(ninetyDaysAgo.getDate() - 90);
          return {
            dailyRecords: state.dailyRecords.filter(
              (r) => new Date(r.date) >= ninetyDaysAgo
            ),
          };
        });
      },

      clearUsageHistory: () => {
        set({ dailyRecords: [], currentMonthStart: getMonthStart() });
      },
    }),
    {
      name: 'mira-usage',
    }
  )
);
