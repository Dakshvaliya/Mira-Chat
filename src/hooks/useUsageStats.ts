import { useMemo } from 'react';
import { useUsageStore } from '@/stores/usageStore';
import { useSettingsStore } from '@/stores/settingsStore';
import { formatCost } from '@/lib/cost';

export interface UsageStats {
  // Today's stats
  todayMessages: number;
  todayInputTokens: number;
  todayOutputTokens: number;
  todayTotalTokens: number;
  todayCost: number;
  todayCostFormatted: string;

  // Budget stats
  dailyInputLimit: number;
  dailyOutputLimit: number;
  inputUsedToday: number;
  outputUsedToday: number;
  inputBank: number;
  outputBank: number;
  inputPercent: number;
  outputPercent: number;

  // Monthly stats
  monthlyInputTokens: number;
  monthlyOutputTokens: number;
  monthlyTotalCost: number;
  monthlyMessageCount: number;
  monthlyCostFormatted: string;

  // 30-day chart data
  dailyChartData: Array<{
    date: string;
    cost: number;
    tokens: number;
    messages: number;
  }>;
}

export function useUsageStats(): UsageStats {
  const { dailyRecords, getTodayRecord, getMonthlyTotals } = useUsageStore();
  const { tokenBudget } = useSettingsStore();

  const todayRecord = getTodayRecord();
  const monthlyTotals = getMonthlyTotals();

  const dailyChartData = useMemo(() => {
    const last30Days: typeof dailyRecords = [];
    const today = new Date();
    
    for (let i = 29; i >= 0; i--) {
      const date = new Date(today);
      date.setDate(date.getDate() - i);
      const dateStr = date.toISOString().split('T')[0];
      
      const record = dailyRecords.find((r) => r.date === dateStr);
      last30Days.push(
        record || {
          date: dateStr,
          inputTokens: 0,
          outputTokens: 0,
          inputCost: 0,
          outputCost: 0,
          totalCost: 0,
          messageCount: 0,
          modelBreakdown: {},
        }
      );
    }

    return last30Days.map((r) => ({
      date: new Date(r.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
      cost: r.totalCost,
      tokens: r.inputTokens + r.outputTokens,
      messages: r.messageCount,
    }));
  }, [dailyRecords]);

  return useMemo(() => {
    const todayTotalTokens = todayRecord.inputTokens + todayRecord.outputTokens;
    const inputPercent = (tokenBudget.inputUsedToday / tokenBudget.dailyInputLimit) * 100;
    const outputPercent = (tokenBudget.outputUsedToday / tokenBudget.dailyOutputLimit) * 100;

    return {
      todayMessages: todayRecord.messageCount,
      todayInputTokens: todayRecord.inputTokens,
      todayOutputTokens: todayRecord.outputTokens,
      todayTotalTokens,
      todayCost: todayRecord.totalCost,
      todayCostFormatted: formatCost(todayRecord.totalCost),

      dailyInputLimit: tokenBudget.dailyInputLimit,
      dailyOutputLimit: tokenBudget.dailyOutputLimit,
      inputUsedToday: tokenBudget.inputUsedToday,
      outputUsedToday: tokenBudget.outputUsedToday,
      inputBank: tokenBudget.inputBank,
      outputBank: tokenBudget.outputBank,
      inputPercent,
      outputPercent,

      monthlyInputTokens: monthlyTotals.inputTokens,
      monthlyOutputTokens: monthlyTotals.outputTokens,
      monthlyTotalCost: monthlyTotals.totalCost,
      monthlyMessageCount: monthlyTotals.messageCount,
      monthlyCostFormatted: formatCost(monthlyTotals.totalCost),

      dailyChartData,
    };
  }, [todayRecord, tokenBudget, monthlyTotals, dailyChartData]);
}

export function useModelBreakdown() {
  const { getCurrentMonthRecords } = useUsageStore();
  const monthRecords = getCurrentMonthRecords();

  return useMemo(() => {
    const modelMap = new Map<
      string,
      {
        modelId: string;
        inputTokens: number;
        outputTokens: number;
        cost: number;
        messageCount: number;
      }
    >();

    monthRecords.forEach((record) => {
      Object.entries(record.modelBreakdown).forEach(([modelId, data]) => {
        const existing = modelMap.get(modelId);
        if (existing) {
          existing.inputTokens += data.inputTokens;
          existing.outputTokens += data.outputTokens;
          existing.cost += data.cost;
          existing.messageCount += data.messageCount;
        } else {
          modelMap.set(modelId, {
            modelId,
            inputTokens: data.inputTokens,
            outputTokens: data.outputTokens,
            cost: data.cost,
            messageCount: data.messageCount,
          });
        }
      });
    });

    return Array.from(modelMap.values()).sort((a, b) => b.cost - a.cost);
  }, [monthRecords]);
}
