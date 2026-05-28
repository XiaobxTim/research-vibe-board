"use client";

import { useState } from "react";
import { clsx } from "clsx";
import { useResearchStore } from "@/lib/store";
import { ExportDialog } from "./ExportDialog";
import { getProviderConfig, getProviderDisplayName } from "@/lib/providerConfig";
import {
  Plus, MessageSquareWarning, CalendarRange, ClipboardCheck,
  BookTemplate, FileCode, RotateCcw, Sparkles,
  ClipboardPaste, Cpu, FileDown, Settings,
} from "lucide-react";

export function Toolbar({ onOpenSettings }: { onOpenSettings: () => void }) {
  const { tree, isGenerating, runCritique, generateArtifact, reset } = useResearchStore();
  const [showExport, setShowExport] = useState(false);

  if (!tree) return null;

  const primaryBtn = (active?: boolean) =>
    clsx(
      "flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all duration-200",
      "border hover:shadow-lg",
      "disabled:opacity-40 disabled:cursor-not-allowed",
      active
        ? "bg-violet-600/30 border-violet-500/50 text-violet-200 shadow-violet-500/10"
        : "bg-white/5 border-white/10 text-zinc-300 hover:bg-white/10 hover:border-white/20"
    );

  const accentBtn = () =>
    clsx(
      primaryBtn(),
      "bg-emerald-600/15 border-emerald-500/30 text-emerald-300 hover:bg-emerald-600/25 hover:border-emerald-500/50"
    );

  return (
    <>
      <div className="flex items-center gap-1.5 px-4 py-2.5 border-b border-white/[0.08] bg-zinc-900/80 backdrop-blur-xl">
        <div className="flex items-center gap-2 mr-3 pr-3 border-r border-white/[0.08]">
          <Sparkles className="w-3.5 h-3.5 text-violet-400" />
          <span className="text-xs font-bold text-zinc-300 tracking-tight">Research Vibe</span>
        </div>

        <button onClick={reset} className={primaryBtn()} title="Start a new idea">
          <Plus className="w-3.5 h-3.5" />New
        </button>

        <div className="w-px h-5 bg-white/[0.06] mx-1" />
        <ToolbarContextButton />

        <button onClick={runCritique} disabled={isGenerating} className={primaryBtn()}>
          <MessageSquareWarning className="w-3.5 h-3.5" />Critic
        </button>

        {(["sprint","checklist","outline","readme"] as const).map((type) => {
          const icons: Record<string, React.ReactNode> = {
            sprint: <CalendarRange className="w-3.5 h-3.5" />,
            checklist: <ClipboardCheck className="w-3.5 h-3.5" />,
            outline: <BookTemplate className="w-3.5 h-3.5" />,
            readme: <FileCode className="w-3.5 h-3.5" />,
          };
          const labels: Record<string, string> = {
            sprint: "Sprint", checklist: "Checklist", outline: "Outline", readme: "README",
          };
          return (
            <button key={type} onClick={() => generateArtifact(type)} disabled={isGenerating} className={primaryBtn()}>
              {icons[type]}{labels[type]}
            </button>
          );
        })}

        <div className="w-px h-5 bg-white/[0.06] mx-1" />

        <button onClick={() => setShowExport(true)} className={accentBtn()}>
          <FileDown className="w-3.5 h-3.5" />Export
        </button>

        <div className="ml-auto flex items-center gap-2">
          <button onClick={onOpenSettings} className="p-1.5 rounded-lg text-zinc-500 hover:text-zinc-300 hover:bg-white/[0.05] transition-all" title="Settings">
            <Settings className="w-3.5 h-3.5" />
          </button>
          <ProviderBadge />
          {isGenerating && (
            <div className="flex items-center gap-2 px-2.5 py-1 rounded-lg bg-violet-950/30 border border-violet-500/20">
              <svg className="animate-spin h-3 w-3 text-violet-400" viewBox="0 0 24 24" fill="none">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
              </svg>
              <span className="text-[10px] text-violet-300 font-medium">
                {useResearchStore.getState().generationPhase || "Working..."}
              </span>
            </div>
          )}
          <button
            onClick={reset}
            className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs text-zinc-500 hover:text-red-400 hover:bg-red-950/20 transition-all"
            title="Reset and return to home"
          >
            <RotateCcw className="w-3 h-3" />Reset
          </button>
        </div>
      </div>
      {showExport && <ExportDialog onClose={() => setShowExport(false)} />}
    </>
  );
}

function ToolbarContextButton() {
  const researchContext = useResearchStore((s) => s.researchContext);
  const isGenerating = useResearchStore((s) => s.isGenerating);

  return (
    <button disabled={isGenerating}
      className={clsx(
        "flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all duration-200",
        "border hover:shadow-lg", "disabled:opacity-40 disabled:cursor-not-allowed",
        researchContext
          ? "bg-cyan-600/20 border-cyan-500/30 text-cyan-300"
          : "bg-white/5 border-white/10 text-zinc-300 hover:bg-white/10 hover:border-white/20"
      )}
      title="Paste research context"
    >
      <ClipboardPaste className="w-3.5 h-3.5" />Context
    </button>
  );
}

function ProviderBadge() {
  let displayName = "Mock Demo";
  let isMock = true;
  try {
    const cfg = getProviderConfig();
    if (cfg) {
      isMock = cfg.provider === "mock";
      displayName = getProviderDisplayName(cfg);
    }
  } catch { /* SSR */ }

  return (
    <div
      className={clsx(
        "flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-medium border",
        isMock
          ? "bg-zinc-800/50 border-zinc-700/50 text-zinc-500"
          : "bg-emerald-950/30 border-emerald-500/30 text-emerald-400"
      )}
      title={isMock ? "Mock Demo — generic placeholder content" : `${displayName} — Real API`}
    >
      <Cpu className="w-3 h-3" />
      {displayName}
      <span className={clsx("text-[8px] ml-0.5", isMock ? "text-zinc-600" : "text-emerald-500")}>
        {isMock ? "Mock" : "Real API"}
      </span>
    </div>
  );
}
