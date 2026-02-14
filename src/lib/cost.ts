import type { ModelConfig } from '@/types';

export function calculateMessageCost(
  model: ModelConfig,
  inputTokens: number,
  outputTokens: number
): { inputCost: number; outputCost: number; totalCost: number } {
  const inputCost = (inputTokens / 1_000_000) * model.inputCostPerMillion;
  const outputCost = (outputTokens / 1_000_000) * model.outputCostPerMillion;
  return {
    inputCost,
    outputCost,
    totalCost: inputCost + outputCost,
  };
}

export function formatCost(usd: number): string {
  if (usd === 0) return '$0.00';
  if (usd < 0.001) return `$${usd.toFixed(6)}`;
  if (usd < 0.01) return `$${usd.toFixed(4)}`;
  if (usd < 1) return `$${usd.toFixed(3)}`;
  return `$${usd.toFixed(2)}`;
}

export function formatTokenCount(count: number): string {
  if (count < 1000) return `${count}`;
  if (count < 1_000_000) return `${(count / 1000).toFixed(1)}k`;
  return `${(count / 1_000_000).toFixed(2)}M`;
}

export function estimateTokensFromChars(charCount: number): number {
  return Math.ceil(charCount / 4);
}

export function calculateDailyCostEstimate(
  model: ModelConfig,
  dailyInputTokens: number,
  dailyOutputTokens: number
): string {
  const cost = calculateMessageCost(model, dailyInputTokens, dailyOutputTokens);
  return formatCost(cost.totalCost);
}
