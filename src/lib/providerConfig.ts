import { AIProviderConfig, AIProviderType } from "@/types/research";

const CONFIG_KEY = "research-vibe-board:provider-config";

const DEFAULTS: Record<Exclude<AIProviderType, "mock">, { baseUrl: string; model: string }> = {
  deepseek: { baseUrl: "https://api.deepseek.com", model: "deepseek-chat" },
  "openai-compatible": { baseUrl: "https://api.openai.com/v1", model: "gpt-4o-mini" },
  custom: { baseUrl: "", model: "" },
};

export function getProviderConfig(): AIProviderConfig | null {
  try {
    const raw = localStorage.getItem(CONFIG_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as AIProviderConfig;
  } catch {
    return null;
  }
}

export function saveProviderConfig(config: AIProviderConfig): void {
  try {
    localStorage.setItem(CONFIG_KEY, JSON.stringify(config));
  } catch { /* quota */ }
}

export function clearProviderConfig(): void {
  try {
    localStorage.removeItem(CONFIG_KEY);
  } catch { /* ignore */ }
}

export function hasValidProviderConfig(config: AIProviderConfig | null): boolean {
  if (!config) return false;
  if (config.provider === "mock") return true;
  if (!config.apiKey) return false;
  if (config.provider === "custom" && !config.baseUrl) return false;
  return true;
}

export function getProviderDisplayName(config: AIProviderConfig): string {
  if (config.provider === "mock") return "Mock Demo";
  if (config.provider === "deepseek") return `DeepSeek / ${config.model || "deepseek-chat"}`;
  if (config.provider === "openai-compatible") return `OpenAI / ${config.model || "gpt-4o-mini"}`;
  return `Custom / ${config.model || "unknown"}`;
}

export function getDefaultsForProvider(provider: AIProviderType): { baseUrl: string; model: string } {
  if (provider === "mock") return { baseUrl: "", model: "" };
  return DEFAULTS[provider] ?? { baseUrl: "", model: "" };
}

export function resolveEndpoint(baseUrl: string): string {
  const clean = baseUrl.replace(/\/+$/, "");
  if (clean.endsWith("/chat/completions")) return clean;
  if (clean.endsWith("/v1")) return `${clean}/chat/completions`;
  return `${clean}/chat/completions`;
}
