"use client";

import { useState } from "react";
import { AIProviderType, AIProviderConfig } from "@/types/research";
import { getProviderConfig, saveProviderConfig, clearProviderConfig, getDefaultsForProvider } from "@/lib/providerConfig";
import { clsx } from "clsx";
import { X, Eye, EyeOff, Shield, CheckCircle } from "lucide-react";

const PROVIDERS: { key: AIProviderType; label: string }[] = [
  { key: "mock", label: "Mock Demo" },
  { key: "deepseek", label: "DeepSeek" },
  { key: "openai-compatible", label: "OpenAI Compatible" },
  { key: "custom", label: "Custom Endpoint" },
];

interface Props {
  onClose: () => void;
  onReset: () => void;
}

export function SettingsPanel({ onClose, onReset }: Props) {
  const existing = getProviderConfig();
  const [provider, setProvider] = useState<AIProviderType>(existing?.provider ?? "mock");
  const [apiKey, setApiKey] = useState(existing?.apiKey ?? "");
  const [baseUrl, setBaseUrl] = useState(existing?.baseUrl ?? "");
  const [model, setModel] = useState(existing?.model ?? "");
  const [showKey, setShowKey] = useState(false);
  const [testing, setTesting] = useState(false);
  const [testResult, setTestResult] = useState<"ok" | "fail" | null>(null);

  const handleProviderChange = (p: AIProviderType) => {
    setProvider(p);
    if (p !== (existing?.provider ?? "mock")) {
      const defaults = getDefaultsForProvider(p);
      setBaseUrl(defaults.baseUrl);
      setModel(defaults.model);
    }
  };

  const handleSave = () => {
    const config: AIProviderConfig = {
      provider,
      apiKey: provider !== "mock" ? apiKey : undefined,
      baseUrl: provider !== "mock" ? baseUrl : undefined,
      model: provider !== "mock" ? model : undefined,
      createdAt: existing?.createdAt ?? new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    saveProviderConfig(config);
    onClose();
    window.location.reload();
  };

  const handleClear = () => {
    clearProviderConfig();
    onReset();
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
        body: JSON.stringify({ model, messages: [{ role: "user", content: '{"ok":true}' }], max_tokens: 10, temperature: 0 }),
      });
      setTestResult(res.ok ? "ok" : "fail");
    } catch {
      setTestResult("fail");
    }
    setTesting(false);
  };

  const needsKey = provider !== "mock";
  const inputClass = "w-full px-3 py-2 bg-zinc-900/70 border border-zinc-700/60 rounded-lg text-sm text-zinc-200 placeholder:text-zinc-500 focus:outline-none focus:ring-1 focus:ring-violet-500/40";

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm" onClick={onClose}>
      <div className="bg-zinc-900 border border-zinc-700/50 rounded-2xl w-full max-w-md mx-4 shadow-2xl max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between p-5 border-b border-white/[0.06]">
          <h3 className="text-sm font-semibold text-zinc-200">Settings</h3>
          <button onClick={onClose} className="p-1 text-zinc-500 hover:text-zinc-300"><X className="w-4 h-4" /></button>
        </div>

        <div className="p-5 space-y-4">
          {/* Provider selector */}
          <div>
            <label className="text-[10px] font-semibold text-zinc-500 uppercase tracking-wider mb-2 block">Provider</label>
            <div className="grid grid-cols-2 gap-2">
              {PROVIDERS.map((p) => (
                <button key={p.key} onClick={() => handleProviderChange(p.key)}
                  className={clsx("px-3 py-2 text-xs font-medium rounded-lg border transition-all",
                    provider === p.key ? "border-violet-500/50 bg-violet-950/20 text-violet-300" : "border-white/[0.06] bg-white/[0.02] text-zinc-400 hover:border-white/[0.12]")}>
                  {p.label}
                </button>
              ))}
            </div>
          </div>

          {needsKey && (
            <>
              <div>
                <label className="text-[10px] font-semibold text-zinc-500 uppercase tracking-wider mb-1.5 block">API Key</label>
                <div className="relative">
                  <input type={showKey ? "text" : "password"} value={apiKey} onChange={(e) => setApiKey(e.target.value)} placeholder="sk-..." className={clsx(inputClass, "pr-10")} />
                  <button onClick={() => setShowKey(!showKey)} className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-zinc-300">
                    {showKey ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>
              <div>
                <label className="text-[10px] font-semibold text-zinc-500 uppercase tracking-wider mb-1.5 block">Base URL</label>
                <input type="text" value={baseUrl} onChange={(e) => setBaseUrl(e.target.value)} className={inputClass} />
              </div>
              <div>
                <label className="text-[10px] font-semibold text-zinc-500 uppercase tracking-wider mb-1.5 block">Model</label>
                <input type="text" value={model} onChange={(e) => setModel(e.target.value)} className={inputClass} />
              </div>

              {apiKey.trim() && (
                <button onClick={handleTest} disabled={testing}
                  className="w-full flex items-center justify-center gap-2 px-4 py-2 bg-white/[0.04] hover:bg-white/[0.08] border border-white/[0.08] text-zinc-300 text-xs font-medium rounded-xl transition-all disabled:opacity-50">
                  {testing ? "Testing..." : "Test Connection"}
                  {testResult === "ok" && <CheckCircle className="w-3.5 h-3.5 text-emerald-400" />}
                  {testResult === "fail" && <span className="text-red-400 text-[10px]">Connection failed</span>}
                </button>
              )}
            </>
          )}

          <div className="pt-2 space-y-2">
            <button onClick={handleSave} className="w-full px-4 py-2.5 bg-violet-600 hover:bg-violet-500 text-white text-sm font-semibold rounded-xl transition-all">
              Save & Reload
            </button>
            <button onClick={handleClear} className="w-full px-4 py-2 text-xs text-zinc-500 hover:text-red-400 transition-colors">
              Clear Config & Return to Setup
            </button>
          </div>

          <p className="text-[10px] text-zinc-600 flex items-start gap-1">
            <Shield className="w-3 h-3 mt-0.5 shrink-0" />
            API keys are stored in browser localStorage and are not included in exports. Avoid using on shared devices.
          </p>
        </div>
      </div>
    </div>
  );
}
