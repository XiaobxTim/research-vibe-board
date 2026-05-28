"use client";

import { useState } from "react";
import { useResearchStore } from "@/lib/store";
import { clsx } from "clsx";
import {
  ClipboardPaste,
  Lightbulb,
  BookOpen,
  Target,
  Gauge,
  AlertTriangle,
  Wrench,
  HelpCircle,
  Sparkles,
  Trash2,
  RefreshCw,
  FlaskConical,
  ChevronRight,
  Zap,
} from "lucide-react";

export function ResearchContextPanel() {
  const [text, setText] = useState("");
  const researchContext = useResearchStore((s) => s.researchContext);
  const isGenerating = useResearchStore((s) => s.isGenerating);
  const tree = useResearchStore((s) => s.tree);
  const digestContext = useResearchStore((s) => s.digestContext);
  const clearContext = useResearchStore((s) => s.clearContext);
  const regenerateTreeWithContext = useResearchStore((s) => s.regenerateTreeWithContext);
  const improveCriticWithContext = useResearchStore((s) => s.improveCriticWithContext);

  const handleDigest = () => {
    const trimmed = text.trim();
    if (!trimmed) return;
    digestContext(trimmed);
    setText("");
  };

  // Show context results if we have them
  if (researchContext) {
    return (
      <div className="p-5 space-y-5 overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 px-2.5 py-1 rounded-lg bg-cyan-950/30 border border-cyan-500/20">
            <BookOpen className="w-3.5 h-3.5 text-cyan-400" />
            <span className="text-xs font-semibold text-cyan-300">Research Context</span>
          </div>
          <button
            onClick={clearContext}
            className="flex items-center gap-1 px-2 py-1 text-[10px] text-zinc-500 hover:text-red-400 transition-colors"
          >
            <Trash2 className="w-3 h-3" />
            Clear
          </button>
        </div>

        {/* Summary */}
        <div className="p-4 bg-white/[0.03] border border-white/[0.06] rounded-xl">
          <p className="text-sm text-zinc-300 leading-relaxed">{researchContext.summary}</p>
        </div>

        {/* Key Findings */}
        {researchContext.keyFindings.length > 0 && (
          <Section title="Key Findings" icon={Lightbulb} color="text-amber-400" border="border-amber-500/10" bg="bg-amber-950/10">
            {researchContext.keyFindings.map((f, i) => (
              <div key={i} className="flex items-start gap-2 text-xs text-zinc-300">
                <span className="text-amber-400 font-mono text-[11px] mt-0.5">{i + 1}.</span>
                <span>{f}</span>
              </div>
            ))}
          </Section>
        )}

        {/* Related Works */}
        {researchContext.relatedWorks.length > 0 && (
          <Section title="Related Works" icon={BookOpen} color="text-blue-400" border="border-blue-500/10" bg="bg-blue-950/10">
            {researchContext.relatedWorks.map((w) => (
              <div key={w.id} className="p-3 bg-white/[0.02] border border-white/[0.05] rounded-xl">
                <div className="flex items-start justify-between gap-2 mb-1">
                  <h5 className="text-xs font-semibold text-zinc-200">{w.title}</h5>
                  <span className={clsx("shrink-0 px-1.5 py-0.5 rounded text-[9px] font-medium uppercase", w.relevance === "High" ? "bg-emerald-500/15 text-emerald-300" : w.relevance === "Medium" ? "bg-amber-500/15 text-amber-300" : "bg-zinc-500/15 text-zinc-400")}>{w.relevance}</span>
                </div>
                <p className="text-[11px] text-zinc-400 mb-1.5">{w.summary}</p>
                <div className="flex items-center gap-2 text-[10px] text-zinc-500">
                  {w.authors && <span>{w.authors}</span>}
                  {w.year && <span>· {w.year}</span>}
                  {w.venue && <span>· {w.venue}</span>}
                </div>
              </div>
            ))}
          </Section>
        )}

        {/* Baselines, Metrics, Risks, Hints, Questions */}
        <div className="grid grid-cols-1 gap-3">
          {researchContext.possibleBaselines.length > 0 && (
            <ListSection title="Possible Baselines" icon={Target} color="text-violet-400" items={researchContext.possibleBaselines} />
          )}
          {researchContext.possibleMetrics.length > 0 && (
            <ListSection title="Possible Metrics" icon={Gauge} color="text-cyan-400" items={researchContext.possibleMetrics} />
          )}
          {researchContext.noveltyRisks.length > 0 && (
            <ListSection title="Novelty Risks" icon={AlertTriangle} color="text-rose-400" items={researchContext.noveltyRisks} />
          )}
          {researchContext.implementationHints.length > 0 && (
            <ListSection title="Implementation Hints" icon={Wrench} color="text-emerald-400" items={researchContext.implementationHints} />
          )}
          {researchContext.openQuestions.length > 0 && (
            <ListSection title="Open Questions" icon={HelpCircle} color="text-zinc-400" items={researchContext.openQuestions} />
          )}
        </div>

        {/* Gap & Title */}
        {researchContext.suggestedResearchGap && (
          <div className="p-4 bg-violet-950/20 border border-violet-500/20 rounded-xl">
            <h4 className="text-[11px] font-semibold text-violet-400 uppercase tracking-widest mb-2">Research Gap</h4>
            <p className="text-xs text-zinc-300">{researchContext.suggestedResearchGap}</p>
          </div>
        )}
        {researchContext.suggestedTitle && (
          <div className="p-4 bg-amber-950/10 border border-amber-500/20 rounded-xl">
            <h4 className="text-[11px] font-semibold text-amber-400 uppercase tracking-widest mb-2">Suggested Title</h4>
            <p className="text-xs text-zinc-200 font-semibold">{researchContext.suggestedTitle}</p>
          </div>
        )}

        {/* Actions */}
        <div className="space-y-2 pt-2 border-t border-white/[0.06]">
          <ActionBtn onClick={regenerateTreeWithContext} disabled={!tree || isGenerating} icon={RefreshCw} label="Regenerate Tree with Context" />
          <ActionBtn onClick={improveCriticWithContext} disabled={!tree || isGenerating} icon={Sparkles} label="Improve Critic with Context" />
          <ActionBtn onClick={() => { if (tree) get().generateArtifact("checklist"); }} disabled={!tree || isGenerating} icon={FlaskConical} label="Generate Experiments from Context" />
        </div>
      </div>
    );
  }

  // Input state
  return (
    <div className="flex flex-col items-center justify-center h-full p-8 text-center">
      <div className="w-16 h-16 rounded-2xl bg-cyan-950/30 border border-cyan-500/20 flex items-center justify-center mb-4">
        <ClipboardPaste className="w-7 h-7 text-cyan-400" />
      </div>
      <h3 className="text-sm font-semibold text-zinc-300 mb-1">Paste Research Context</h3>
      <p className="text-xs text-zinc-500 mb-4 max-w-sm leading-relaxed">
        Paste ChatGPT search results, paper summaries, arXiv abstracts, or your own research notes. The system will digest them and use them to improve your plan.
      </p>

      <textarea
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder={`Paste anything useful here...\n\nExamples:\n- ChatGPT search results about your topic\n- Paper titles and abstracts from arXiv\n- Related work summaries\n- Baseline methods and metrics\n- Your own research notes`}
        rows={10}
        className="w-full px-4 py-3 mb-4 bg-zinc-900/70 border border-zinc-700/60 rounded-xl text-sm text-zinc-200 placeholder:text-zinc-500 focus:outline-none focus:ring-2 focus:ring-cyan-500/40 focus:border-cyan-500/30 resize-none transition-all"
        disabled={isGenerating}
      />

      <div className="flex gap-2">
        <button
          onClick={handleDigest}
          disabled={isGenerating || !text.trim()}
          className="flex items-center gap-2 px-5 py-2.5 bg-cyan-600 hover:bg-cyan-500 disabled:opacity-40 text-white text-sm font-semibold rounded-xl transition-all shadow-lg shadow-cyan-600/20"
        >
          <Zap className="w-4 h-4" />
          {isGenerating ? "Digesting..." : "Digest Context"}
        </button>
        {text.trim() && (
          <button
            onClick={() => setText("")}
            className="px-3 py-2.5 text-xs text-zinc-500 hover:text-zinc-300 transition-colors"
          >
            Clear
          </button>
        )}
      </div>
    </div>
  );
}

// Helpers
function Section({ title, icon: Icon, color, border, bg, children }: {
  title: string; icon: React.ComponentType<{ className?: string }>; color: string; border: string; bg: string; children: React.ReactNode;
}) {
  return (
    <div className={`p-4 ${bg} border ${border} rounded-xl`}>
      <h4 className={`flex items-center gap-1.5 text-[11px] font-semibold ${color} uppercase tracking-widest mb-3`}>
        <Icon className="w-3 h-3" />{title}
      </h4>
      <div className="space-y-1.5">{children}</div>
    </div>
  );
}

function ListSection({ title, icon: Icon, color, items }: { title: string; icon: React.ComponentType<{ className?: string }>; color: string; items: string[] }) {
  return (
    <div className="p-4 bg-white/[0.03] border border-white/[0.06] rounded-xl">
      <h4 className={`flex items-center gap-1.5 text-[11px] font-semibold ${color} uppercase tracking-widest mb-2`}><Icon className="w-3 h-3" />{title}</h4>
      <ul className="space-y-1">
        {items.map((item, i) => (
          <li key={i} className="flex items-start gap-2 text-xs text-zinc-300">
            <ChevronRight className={`w-3 h-3 ${color} mt-0.5 shrink-0`} />{item}
          </li>
        ))}
      </ul>
    </div>
  );
}

function ActionBtn({ onClick, disabled, icon: Icon, label }: {
  onClick: () => void; disabled: boolean; icon: React.ComponentType<{ className?: string }>; label: string;
}) {
  return (
    <button onClick={onClick} disabled={disabled}
      className="w-full flex items-center justify-center gap-2 px-4 py-2.5 bg-white/[0.04] hover:bg-white/[0.08] border border-white/[0.08] disabled:opacity-30 text-zinc-300 text-sm font-semibold rounded-xl transition-all">
      <Icon className="w-4 h-4" />{label}
    </button>
  );
}

const get = useResearchStore.getState;
