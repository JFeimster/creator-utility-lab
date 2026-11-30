/** Server-side extension boundary. No provider is configured and this module makes no requests. */
export type AIProvider = 'openai' | 'gemini';
export type AIRequest = { provider: AIProvider; task: string; input: string };
export type AIResponse = { status: 'unconfigured'; message: string };

export async function runOptionalAI(_request: AIRequest): Promise<AIResponse> {
  if (typeof window !== 'undefined') throw new Error('AI provider boundaries may only be called from server code.');
  return { status: 'unconfigured', message: 'Optional AI providers are not configured. Use the local tool rules instead.' };
}
