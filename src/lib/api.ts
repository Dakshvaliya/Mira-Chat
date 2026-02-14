import type { Message, ChatError } from '@/types';

const OPENROUTER_API_URL = 'https://openrouter.ai/api/v1';

export async function* streamChatCompletion(
  messages: Message[],
  model: string,
  apiKey: string,
  signal?: AbortSignal
): AsyncGenerator<{ type: 'content'; data: string } | { type: 'usage'; data: { input: number; output: number } } | { type: 'error'; error: ChatError }, void, unknown> {
  try {
    const response = await fetch(`${OPENROUTER_API_URL}/chat/completions`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
        'HTTP-Referer': typeof window !== 'undefined' ? window.location.origin : '',
        'X-Title': 'Mira',
      },
      body: JSON.stringify({
        model,
        messages: messages.map((m) => ({
          role: m.role,
          content: m.content,
        })),
        stream: true,
      }),
      signal,
    });

    if (!response.ok) {
      await response.json().catch(() => ({}));
      const errorType = getErrorType(response.status);
      yield { type: 'error', error: { type: errorType, message: getErrorMessage(errorType) } };
      return;
    }

    const reader = response.body?.getReader();
    if (!reader) {
      yield { type: 'error', error: { type: 'network', message: 'Failed to read response stream' } };
      return;
    }

    const decoder = new TextDecoder();
    let buffer = '';
    let inputTokens = 0;
    let outputTokens = 0;

    try {
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n');
        buffer = lines.pop() || '';

        for (const line of lines) {
          const trimmedLine = line.trim();
          if (!trimmedLine || !trimmedLine.startsWith('data: ')) continue;

          const data = trimmedLine.slice(6);
          if (data === '[DONE]') continue;

          try {
            const parsed = JSON.parse(data);
            
            // Extract usage info if present
            if (parsed.usage) {
              inputTokens = parsed.usage.prompt_tokens || 0;
              outputTokens = parsed.usage.completion_tokens || 0;
            }

            // Extract content delta
            const delta = parsed.choices?.[0]?.delta;
            if (delta?.content) {
              yield { type: 'content', data: delta.content };
            }
          } catch {
            // Ignore parse errors for malformed chunks
          }
        }
      }

      // Yield final usage data
      if (inputTokens > 0 || outputTokens > 0) {
        yield { type: 'usage', data: { input: inputTokens, output: outputTokens } };
      }
    } finally {
      reader.releaseLock();
    }
  } catch (error) {
    if (error instanceof Error) {
      if (error.name === 'AbortError') {
        return;
      }
      yield { type: 'error', error: { type: 'network', message: error.message } };
    } else {
      yield { type: 'error', error: { type: 'network', message: 'Unknown error occurred' } };
    }
  }
}

export async function validateApiKey(apiKey: string): Promise<{ valid: boolean; error?: string }> {
  try {
    const response = await fetch(`${OPENROUTER_API_URL}/auth/key`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
    });

    if (response.ok) {
      return { valid: true };
    }

    const data = await response.json().catch(() => ({}));
    return { valid: false, error: data.error?.message || 'Invalid API key' };
  } catch {
    return { valid: false, error: 'Failed to validate API key' };
  }
}

function getErrorType(status: number): ChatError['type'] {
  switch (status) {
    case 401:
      return 'invalid_key';
    case 402:
      return 'no_credits';
    case 429:
      return 'rate_limited';
    case 500:
    case 502:
    case 503:
      return 'model_error';
    default:
      return 'network';
  }
}

function getErrorMessage(type: ChatError['type']): string {
  switch (type) {
    case 'invalid_key':
      return 'Your API key is invalid. Check Settings.';
    case 'no_credits':
      return 'Insufficient OpenRouter credits.';
    case 'rate_limited':
      return 'Rate limited. Try again in a moment.';
    case 'model_error':
      return 'Model error. Please try again.';
    case 'budget_exceeded':
      return 'Daily token budget exceeded.';
    default:
      return 'Connection lost. Retrying...';
  }
}
