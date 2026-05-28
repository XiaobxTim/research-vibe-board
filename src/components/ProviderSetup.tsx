"use client";

import { useState, useEffect } from "react";
import { AIProviderType, AIProviderConfig } from "@/types/research";
import { getProviderConfig, saveProviderConfig, getDefaultsForProvider, hasValidProviderConfig } from "@/lib/providerConfig";
import { clsx } from "clsx";
import { Sparkles, Eye, EyeOff, Shield, CheckCircle } from "lucide-react";

interface Props {
  onConfigured: () => void;
}

const PROVIDERS: { key: AIProviderType; label: string; desc: string }[] = [
  { key: "mock", label: "Mock Demo", desc: "Use built-in demo generation. No API key required — try the app instantly." },
  { key: "deepseek", label: "DeepSeek", desc: "Use DeepSeek's OpenAI-compatible chat completion API." },
  { key: "openai-compatible", label: "OpenAI Compatible", desc: "Use an OpenAI-compatible chat completion API." },
  { key: "custom", label: "Custom Endpoint", desc: "Use any provider with an OpenAI-compatible /chat/completions endpoint." },
];

export function ProviderSetup({ onConfigured }: Props) {
  const [provider, setProvider] = useState<AIProviderType>("mock");
  const [apiKey, setApiKey] = useState("");
  const [baseUrl, setBaseUrl] = useState(() => getDefaultsForProvider("mock").baseUrl);
  const [model, setModel] = useState(() => getDefaultsForProvider("mock").model);
  const [showKey, setShowKey] = useState(false);
  const [testing, setTesting] = useState(false);
  const [testResult, setTestResult] = useState<"ok" | "fail" | null>(null);

  const handleProviderChange = (p: AIProviderType) => {
    setProvider(p);
    const defaults = getDefaultsForProvider(p);
    setBaseUrl(defaults.baseUrl);
    setModel(defaults.model);
    setTestResult(null);
  };

  useEffect(() => {
    const existing = getProviderConfig();
    if (existing && hasValidProviderConfig(existing)) {
      onConfigured();
    }
  }, [onConfigured]);

  const handleSave = () => {
    const config: AIProviderConfig = {
      provider,
      apiKey: provider !== "mock" ? apiKey : undefined,
      baseUrl: provider !== "mock" ? baseUrl : undefined,
      model: provider !== "mock" ? model : undefined,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    saveProviderConfig(config);
    onConfigured();
  };

  const handleMockDemo = () => {
    const config: AIProviderConfig = {
      provider: "mock",
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    saveProviderConfig(config);
    onConfigured();
  };

  const handleTest = async () => {
    if (provider === "mock") { setTestResult("ok"); return; }
    setTesting(true);
    setTestResult(null);
    try {
      const { resolveEndpoint } = await import("@/lib/providerConfig");
      const endpoint = resolveEndpoint(baseUrl);
      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${apiKey}` },
        body: JSON.stringify({ model, messages: [{ role: "user", content: 'Return JSON: {"ok":true}' }], max_tokens: 10, temperature: 0 }),
      });
      setTestResult(res.ok ? "ok" : "fail");
    } catch {
      setTestResult("fail");
    }
    setTesting(false);
  };

  const needsKey = provider !== "mock";
  const canSave = provider === "mock" || (apiKey.trim() && (provider !== "custom" || baseUrl.trim()));

  return (
    <div className="flex items-center justify-center min-h-screen px-4 py-8 bg-zinc-950">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_80%_60%_at_50%_20%,rgba(139,92,246,0.08),transparent_60%)] pointer-events-none" />

      <div className="relative z-10 w-full max-w-lg">
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-violet-600/10 border border-violet-500/25 text-violet-300 text-xs font-medium mb-6">
            <Sparkles className="w-3 h-3" />
            Research Vibe Board
          </div>
          <h1 className="text-3xl font-bold text-zinc-100 mb-2">AI Provider Setup</h1>
          <p className="text-sm text-zinc-500">Choose how you want to power the AI analysis. You can change this later in Settings.</p>
        </div>

        <div className="space-y-4">
          {/* Provider selection */}
          <div className="space-y-2">
            {PROVIDERS.map((p) => (
              <button
                key={p.key}
                onClick={() => handleProviderChange(p.key)}
                className={clsx(
                  "w-full p-4 text-left rounded-xl border transition-all",
                  provider === p.key
                    ? "border-violet-500/50 bg-violet-950/20"
                    : "border-white/[0.06] bg-white/[0.02] hover:border-white/[0.12]"
                )}
              >
                <div className="flex items-center gap-2 mb-1">
                  <span className={clsx("w-3 h-3 rounded-full border-2", provider === p.key ? "border-violet-500 bg-violet-500" : "border-zinc-600")} />
                  <span className="text-sm font-semibold text-zinc-200">{p.label}</span>
                  {p.key === "mock" && <span className="text-[10px] px-1.5 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">No Key</span>}
                </div>
                <p className="text-xs text-zinc-500 ml-5">{p.desc}</p>
              </button>
            ))}
          </div>

          {/* API Key */}
          {needsKey && (
            <div>
              <label className="text-[10px] font-semibold text-zinc-500 uppercase tracking-wider mb-1.5 block">API Key</label>
              <div className="relative">
                <input
                  type={showKey ? "text" : "password"}
                  value={apiKey}
                  onChange={(e) => setApiKey(e.target.value)}
                  placeholder="sk-..."
                  className="w-full px-4 py-2.5 pr-10 bg-zinc-900/70 border border-zinc-700/60 rounded-xl text-sm text-zinc-200 placeholder:text-zinc-500 focus:outline-none focus:ring-2 focus:ring-violet-500/40"
                />
                <button onClick={() => setShowKey(!showKey)} className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-zinc-300">
                  {showKey ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              <p className="text-[10px] text-zinc-600 mt-1.5 flex items-start gap-1">
                <Shield className="w-3 h-3 mt-0.5 shrink-0" />
                Your API key is stored only in this browser&apos;s local storage. Do not use on a shared computer.
              </p>
            </div>
          )}

          {/* Base URL */}
          {needsKey && (
            <div>
              <label className="text-[10px] font-semibold text-zinc-500 uppercase tracking-wider mb-1.5 block">Base URL</label>
              <input
                type="text"
                value={baseUrl}
                onChange={(e) => setBaseUrl(e.target.value)}
                placeholder="https://api.deepseek.com"
                className="w-full px-4 py-2.5 bg-zinc-900/70 border border-zinc-700/60 rounded-xl text-sm text-zinc-200 placeholder:text-zinc-500 focus:outline-none focus:ring-2 focus:ring-violet-500/40"
              />
            </div>
          )}

          {/* Model */}
          {needsKey && (
            <div>
              <label className="text-[10px] font-semibold text-zinc-500 uppercase tracking-wider mb-1.5 block">Model</label>
              <input
                type="text"
                value={model}
                onChange={(e) => setModel(e.target.value)}
                placeholder="deepseek-chat"
                className="w-full px-4 py-2.5 bg-zinc-900/70 border border-zinc-700/60 rounded-xl text-sm text-zinc-200 placeholder:text-zinc-500 focus:outline-none focus:ring-2 focus:ring-violet-500/40"
              />
            </div>
          )}

          {/* Test connection */}
          {needsKey && apiKey.trim() && (
            <button onClick={handleTest} disabled={testing}
              className="w-full flex items-center justify-center gap-2 px-4 py-2 bg-white/[0.04] hover:bg-white/[0.08] border border-white/[0.08] text-zinc-300 text-xs font-medium rounded-xl transition-all disabled:opacity-50">
              {testing ? "Testing..." : "Test Connection"}
              {testResult === "ok" && <CheckCircle className="w-3.5 h-3.5 text-emerald-400" />}
              {testResult === "fail" && <span className="text-red-400 text-[10px]">Connection failed</span>}
            </button>
          )}

          {/* Actions */}
          <div className="flex gap-3 pt-4">
            <button onClick={handleSave} disabled={!canSave}
              className="flex-1 px-4 py-3 bg-violet-600 hover:bg-violet-500 disabled:opacity-30 text-white text-sm font-semibold rounded-xl transition-all shadow-lg shadow-violet-600/20">
              Start Research Board
            </button>
            <button onClick={handleMockDemo}
              className="px-4 py-3 bg-white/[0.04] hover:bg-white/[0.08] border border-white/[0.08] text-zinc-300 text-sm font-medium rounded-xl transition-all">
              Try Mock Demo
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
