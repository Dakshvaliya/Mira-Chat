import type { ModelConfig } from '@/types';

export const MODELS: ModelConfig[] = [
  // ═══════════════════ FREE TIER ═══════════════════
  {
    id: 'deepseek/deepseek-r1-0528:free',
    name: 'DeepSeek R1',
    provider: 'DeepSeek',
    tier: 'free',
    inputCostPerMillion: 0,
    outputCostPerMillion: 0,
    contextWindow: 128000,
    description: 'Deep reasoning model with chain-of-thought',
    icon: 'Brain',
  },
  {
    id: 'meta-llama/llama-3.3-70b-instruct:free',
    name: 'Llama 3.3 70B',
    provider: 'Meta',
    tier: 'free',
    inputCostPerMillion: 0,
    outputCostPerMillion: 0,
    contextWindow: 131072,
    description: 'Meta\'s flagship open-source model',
    icon: 'Horse',
  },
  {
    id: 'google/gemma-3-27b-it:free',
    name: 'Gemma 3 27B',
    provider: 'Google',
    tier: 'free',
    inputCostPerMillion: 0,
    outputCostPerMillion: 0,
    contextWindow: 96000,
    description: 'Google\'s efficient open model',
    icon: 'Diamond',
  },
  {
    id: 'openai/gpt-oss-120b:free',
    name: 'GPT-OSS 120B',
    provider: 'OpenAI',
    tier: 'free',
    inputCostPerMillion: 0,
    outputCostPerMillion: 0,
    contextWindow: 128000,
    description: 'OpenAI open-source large model',
    icon: 'CirclesFour',
  },
  {
    id: 'nvidia/nemotron-3-nano-30b-a3b:free',
    name: 'Nemotron Nano 30B',
    provider: 'NVIDIA',
    tier: 'free',
    inputCostPerMillion: 0,
    outputCostPerMillion: 0,
    contextWindow: 32000,
    description: 'NVIDIA\'s efficient inference model',
    icon: 'Gpu',
  },
  {
    id: 'stepfun/step-3.5-flash:free',
    name: 'Step 3.5 Flash',
    provider: 'StepFun',
    tier: 'free',
    inputCostPerMillion: 0,
    outputCostPerMillion: 0,
    contextWindow: 64000,
    description: 'Fast, capable general-purpose model',
    icon: 'Lightning',
  },
  {
    id: 'z-ai/glm-4.5-air:free',
    name: 'GLM 4.5 Air',
    provider: 'Zhipu AI',
    tier: 'free',
    inputCostPerMillion: 0,
    outputCostPerMillion: 0,
    contextWindow: 128000,
    description: 'Zhipu\'s lightweight flagship',
    icon: 'Wind',
  },
  {
    id: 'arcee-ai/trinity-large-preview:free',
    name: 'Trinity Large',
    provider: 'Arcee AI',
    tier: 'free',
    inputCostPerMillion: 0,
    outputCostPerMillion: 0,
    contextWindow: 64000,
    description: 'Arcee\'s latest preview model',
    icon: 'Star',
  },

  // ═══════════════════ PAID TIER ═══════════════════
  {
    id: 'openai/gpt-5-nano',
    name: 'GPT-5 Nano',
    provider: 'OpenAI',
    tier: 'paid',
    inputCostPerMillion: 0.05,
    outputCostPerMillion: 0.40,
    contextWindow: 128000,
    description: 'OpenAI\'s most efficient GPT-5 variant',
    icon: 'Sparkle',
  },
  {
    id: 'x-ai/grok-4.1-fast',
    name: 'Grok 4.1 Fast',
    provider: 'xAI',
    tier: 'paid',
    inputCostPerMillion: 0.20,
    outputCostPerMillion: 0.50,
    contextWindow: 131072,
    description: 'xAI\'s fast inference model',
    icon: 'Rocket',
  },
  {
    id: 'minimax/minimax-m2.5',
    name: 'MiniMax M2.5',
    provider: 'MiniMax',
    tier: 'paid',
    inputCostPerMillion: 0.30,
    outputCostPerMillion: 1.20,
    contextWindow: 128000,
    description: 'MiniMax\'s balanced performance model',
    icon: 'Cube',
  },
  {
    id: 'z-ai/glm-4.7',
    name: 'GLM 4.7',
    provider: 'Zhipu AI',
    tier: 'paid',
    inputCostPerMillion: 0.45,
    outputCostPerMillion: 2.00,
    contextWindow: 128000,
    description: 'Zhipu\'s most capable flagship',
    icon: 'Flame',
  },
  {
    id: 'moonshotai/kimi-k2.5',
    name: 'Kimi K2.5',
    provider: 'Moonshot AI',
    tier: 'paid',
    inputCostPerMillion: 0.50,
    outputCostPerMillion: 2.80,
    contextWindow: 128000,
    description: 'Moonshot\'s advanced reasoning model',
    icon: 'Moon',
  },
  {
    id: 'google/gemini-3-flash-preview',
    name: 'Gemini 3 Flash',
    provider: 'Google',
    tier: 'paid',
    inputCostPerMillion: 0.50,
    outputCostPerMillion: 3.00,
    contextWindow: 1000000,
    description: 'Google\'s latest Gemini flash model',
    icon: 'Lightning',
  },
];

export function getModelById(id: string): ModelConfig | undefined {
  return MODELS.find(m => m.id === id);
}

export function getDefaultModel(): ModelConfig {
  return MODELS[0]; // DeepSeek R1 (free)
}

export function getFreeModels(): ModelConfig[] {
  return MODELS.filter(m => m.tier === 'free');
}

export function getPaidModels(): ModelConfig[] {
  return MODELS.filter(m => m.tier === 'paid');
}
