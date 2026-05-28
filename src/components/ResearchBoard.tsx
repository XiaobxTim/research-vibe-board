"use client";

import { useState } from "react";
import { ReactFlowProvider } from "@xyflow/react";
import { Toolbar } from "./Toolbar";
import { ResearchGraph } from "./ResearchGraph";
import { NodeInspector } from "./NodeInspector";
import { CriticPanel } from "./CriticPanel";
import { ArtifactPanel } from "./ArtifactPanel";
import { Toast } from "./Toast";
import { useResearchStore } from "@/lib/store";
import { clsx } from "clsx";
import { Eye, MessageSquareWarning, FileText, ClipboardPaste, Library, Zap } from "lucide-react";
import { ResearchContextPanel } from "./ResearchContextPanel";
import { ReferencesPanel } from "./ReferencesPanel";
import { DiagnosisPanel } from "./DiagnosisPanel";
import { SettingsPanel } from "./SettingsPanel";

type RightPanel = "inspector" | "context" | "references" | "diagnosis" | "critic" | "artifacts";

const TABS: { key: RightPanel; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { key: "inspector", label: "Inspector", icon: Eye },
  { key: "context", label: "Context", icon: ClipboardPaste },
  { key: "references", label: "Refs", icon: Library },
  { key: "diagnosis", label: "Diagnosis", icon: Zap },
  { key: "critic", label: "Critic", icon: MessageSquareWarning },
  { key: "artifacts", label: "Artifacts", icon: FileText },
];

interface ResearchBoardProps {
  onResetProvider: () => void;
}

export function ResearchBoard({ onResetProvider }: ResearchBoardProps) {
  const [rightPanel, setRightPanel] = useState<RightPanel>("inspector");
  const isGenerating = useResearchStore((s) => s.isGenerating);
  const generationPhase = useResearchStore((s) => s.generationPhase);
  const [showSettings, setShowSettings] = useState(false);

  return (
    <ReactFlowProvider>
      <div className="flex flex-col h-screen bg-zinc-950">
        <Toolbar onOpenSettings={() => setShowSettings(true)} />

        {/* Status bar */}
        {isGenerating && generationPhase && (
          <div className="flex items-center justify-center gap-2.5 px-4 py-1.5 bg-violet-950/30 border-b border-violet-500/20">
            <svg className="animate-spin h-3 w-3 text-violet-400" viewBox="0 0 24 24" fill="none">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
            </svg>
            <span className="text-[11px] text-violet-300 font-medium">{generationPhase}</span>
          </div>
        )}

        {/* Main content */}
        <div className="flex flex-1 overflow-hidden">
          {/* Graph */}
          <div className="flex-1 relative">
            <ResearchGraph />
            {/* Bottom-left hint */}
            <div className="absolute bottom-4 left-4 text-[10px] text-zinc-600 pointer-events-none">
              Scroll to zoom · Drag to pan · Click nodes to inspect
            </div>
          </div>

          {/* Right panel */}
          <div className="w-96 border-l border-white/[0.08] bg-zinc-950/70 backdrop-blur-xl flex flex-col overflow-hidden">
            {/* Right panel tabs */}
            <div className="flex border-b border-white/[0.06] bg-zinc-900/50">
              {TABS.map(({ key, label, icon: Icon }) => (
                <button
                  key={key}
                  onClick={() => setRightPanel(key)}
                  className={clsx(
                    "flex-1 flex items-center justify-center gap-1.5 px-3 py-3 text-[11px] font-semibold transition-all border-b-2",
                    rightPanel === key
                      ? "border-violet-500 text-violet-300 bg-violet-950/15"
                      : "border-transparent text-zinc-500 hover:text-zinc-400 hover:bg-white/[0.02]"
                  )}
                >
                  <Icon className="w-3.5 h-3.5" />
                  {label}
                </button>
              ))}
            </div>

            {/* Panel content */}
            <div className="flex-1 overflow-y-auto">
              {rightPanel === "inspector" && <NodeInspector />}
              {rightPanel === "context" && <ResearchContextPanel />}
              {rightPanel === "references" && <ReferencesPanel />}
              {rightPanel === "diagnosis" && <DiagnosisPanel />}
              {rightPanel === "critic" && <CriticPanel />}
              {rightPanel === "artifacts" && <ArtifactPanel />}
            </div>
          </div>
        </div>

        <Toast />
        {showSettings && <SettingsPanel onClose={() => setShowSettings(false)} onReset={onResetProvider} />}
      </div>
    </ReactFlowProvider>
  );
}
