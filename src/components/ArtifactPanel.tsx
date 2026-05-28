"use client";

import { useState } from "react";
import { useResearchStore } from "@/lib/store";
import { MarkdownPreview } from "./MarkdownPreview";
import { clsx } from "clsx";
import {
  CalendarRange,
  ClipboardCheck,
  BookTemplate,
  FileCode,
  Download,
  Sparkles,
} from "lucide-react";

const TABS: {
  key: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  description: string;
}[] = [
  {
    key: "sprint",
    label: "Sprint Plan",
    icon: CalendarRange,
    description: "A 7-day research sprint with daily deliverables and milestones",
  },
  {
    key: "checklist",
    label: "Checklist",
    icon: ClipboardCheck,
    description: "Comprehensive experiment checklist covering baselines, ablations, and metrics",
  },
  {
    key: "outline",
    label: "Outline",
    icon: BookTemplate,
    description: "8-section paper outline structured for your target venue",
  },
  {
    key: "readme",
    label: "README",
    icon: FileCode,
    description: "Polished README draft with quick start and repository structure",
  },
];

export function ArtifactPanel() {
  const artifacts = useResearchStore((s) => s.artifacts);
  const activeArtifactType = useResearchStore((s) => s.activeArtifactType);
  const generateArtifact = useResearchStore((s) => s.generateArtifact);
  const isGenerating = useResearchStore((s) => s.isGenerating);

  const [activeTab, setActiveTab] = useState<string>(
    activeArtifactType ?? "sprint"
  );

  const activeArtifact = artifacts.find((a) => a.type === activeTab);
  const currentTab = TABS.find((t) => t.key === activeTab)!;

  return (
    <div className="flex flex-col h-full">
      {/* Tabs */}
      <div className="flex border-b border-white/[0.06]">
        {TABS.map(({ key, label, icon: Icon }) => (
          <button
            key={key}
            onClick={() => setActiveTab(key)}
            className={clsx(
              "flex-1 flex items-center justify-center gap-1.5 px-2 py-3 text-[11px] font-semibold transition-all border-b-2",
              activeTab === key
                ? "border-violet-500 text-violet-300 bg-violet-950/15"
                : "border-transparent text-zinc-500 hover:text-zinc-400 hover:bg-white/[0.02]"
            )}
          >
            <Icon className="w-3.5 h-3.5" />
            {label}
          </button>
        ))}
      </div>

      {/* Content */}
      {activeArtifact ? (
        <div className="flex-1 overflow-hidden flex flex-col">
          <MarkdownPreview markdown={activeArtifact.markdown} />
          <div className="px-5 py-3 border-t border-white/[0.06] bg-zinc-950/50">
            <button
              onClick={() => {
                generateArtifact(activeTab as "sprint" | "checklist" | "outline" | "readme");
              }}
              className="flex items-center justify-center gap-1.5 w-full px-3 py-2 bg-white/[0.04] hover:bg-white/[0.08] border border-white/[0.08] text-zinc-400 text-xs font-medium rounded-xl transition-all"
            >
              <Sparkles className="w-3.5 h-3.5" />
              Regenerate
            </button>
          </div>
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center h-full p-8 text-center">
          <div className="w-16 h-16 rounded-2xl bg-white/[0.03] border border-white/[0.06] flex items-center justify-center mb-4">
            <currentTab.icon className="w-7 h-7 text-zinc-600" />
          </div>
          <h3 className="text-sm font-semibold text-zinc-400 mb-1">
            {currentTab.label}
          </h3>
          <p className="text-xs text-zinc-500 mb-5 max-w-xs leading-relaxed">
            {currentTab.description}
          </p>
          <button
            onClick={() =>
              generateArtifact(
                activeTab as "sprint" | "checklist" | "outline" | "readme"
              )
            }
            disabled={isGenerating}
            className="flex items-center gap-2 px-5 py-2.5 bg-violet-600 hover:bg-violet-500 disabled:opacity-50 text-white text-sm font-semibold rounded-xl transition-all shadow-lg shadow-violet-600/20"
          >
            <Download className="w-4 h-4" />
            {isGenerating && activeArtifactType === activeTab
              ? "Generating..."
              : `Generate ${currentTab.label}`}
          </button>
        </div>
      )}
    </div>
  );
}
