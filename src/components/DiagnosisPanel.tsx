"use client";

import { useState } from "react";
import { useResearchStore } from "@/lib/store";
import { clsx } from "clsx";
import {
  RefreshCw, GitBranch, Shield, Cpu, ListChecks,
  Gauge, Target, FileSearch, Zap, Play, AlertTriangle,
  ArrowRight, Copy,
} from "lucide-react";

type TabKey = "rewrite" | "taxonomy" | "novelty" | "method" | "baselines" | "evaluation" | "positioning" | "quality";

const TABS: { key: TabKey; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { key: "rewrite", label: "Rewrite", icon: RefreshCw },
  { key: "taxonomy", label: "Taxonomy", icon: GitBranch },
  { key: "novelty", label: "Novelty", icon: Shield },
  { key: "method", label: "Modules", icon: Cpu },
  { key: "baselines", label: "Baselines", icon: ListChecks },
  { key: "evaluation", label: "Eval Plan", icon: Gauge },
  { key: "positioning", label: "Positioning", icon: Target },
  { key: "quality", label: "Quality", icon: FileSearch },
];

export function DiagnosisPanel() {
  const [activeTab, setActiveTab] = useState<TabKey>("rewrite");
  const tree = useResearchStore((s) => s.tree);
  const isGenerating = useResearchStore((s) => s.isGenerating);
  const showToast = useResearchStore((s) => s.showToast);

  const runRewriteTree = useResearchStore((s) => s.runRewriteTree);
  const runTaxonomy = useResearchStore((s) => s.runTaxonomy);
  const runNoveltyDiagnosis = useResearchStore((s) => s.runNoveltyDiagnosis);
  const runMethodDecomposition = useResearchStore((s) => s.runMethodDecomposition);
  const runBaselinePlan = useResearchStore((s) => s.runBaselinePlan);
  const runEvaluationPlan = useResearchStore((s) => s.runEvaluationPlan);
  const runResearchPositioning = useResearchStore((s) => s.runResearchPositioning);
  const runReportQuality = useResearchStore((s) => s.runReportQuality);
  const runFullDiagnosis = useResearchStore((s) => s.runFullDiagnosis);

  const treeRewriteReport = useResearchStore((s) => s.treeRewriteReport);
  const relatedWorkTaxonomy = useResearchStore((s) => s.relatedWorkTaxonomy);
  const noveltyDiagnosis = useResearchStore((s) => s.noveltyDiagnosis);
  const methodDecomposition = useResearchStore((s) => s.methodDecomposition);
  const baselinePlan = useResearchStore((s) => s.baselinePlan);
  const evaluationPlan = useResearchStore((s) => s.evaluationPlan);
  const researchPositioning = useResearchStore((s) => s.researchPositioning);
  const reportQualityScore = useResearchStore((s) => s.reportQualityScore);

  if (!tree) {
    return (
      <div className="flex flex-col items-center justify-center h-full p-8 text-center">
        <Zap className="w-10 h-10 text-zinc-600 mb-3" />
        <p className="text-sm text-zinc-500">Generate a research tree first</p>
      </div>
    );
  }

  const actions: Record<TabKey, { run: () => Promise<void>; label: string }> = {
    rewrite: { run: runRewriteTree, label: "Rewrite Tree with Context" },
    taxonomy: { run: runTaxonomy, label: "Generate Related Work Taxonomy" },
    novelty: { run: runNoveltyDiagnosis, label: "Diagnose Novelty Risks" },
    method: { run: runMethodDecomposition, label: "Decompose Method" },
    baselines: { run: runBaselinePlan, label: "Rank Baselines" },
    evaluation: { run: runEvaluationPlan, label: "Generate Evaluation Plan" },
    positioning: { run: runResearchPositioning, label: "Generate Positioning" },
    quality: { run: runReportQuality, label: "Score Report Quality" },
  };

  const handleCopy = (text: string) => {
    navigator.clipboard.writeText(text).then(() => showToast("Copied", "success"));
  };

  return (
    <div className="flex flex-col h-full">
      {/* Tabs */}
      <div className="flex border-b border-white/[0.06] overflow-x-auto">
        {TABS.map(({ key, label, icon: Icon }) => (
          <button key={key} onClick={() => setActiveTab(key)}
            className={clsx("flex items-center gap-1 px-2.5 py-2.5 text-[10px] font-semibold transition-all border-b-2 whitespace-nowrap",
              activeTab === key ? "border-violet-500 text-violet-300 bg-violet-950/15" : "border-transparent text-zinc-500 hover:text-zinc-400")}>
            <Icon className="w-3 h-3" />{label}
          </button>
        ))}
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {/* Full diagnosis button */}
        <button onClick={runFullDiagnosis} disabled={isGenerating}
          className="w-full flex items-center justify-center gap-2 px-4 py-2.5 bg-gradient-to-r from-violet-600 to-fuchsia-600 hover:from-violet-500 hover:to-fuchsia-500 disabled:opacity-40 text-white text-sm font-bold rounded-xl transition-all shadow-lg">
          <Play className="w-4 h-4" />Run Full Diagnosis
        </button>

        {/* Action button */}
        <button onClick={actions[activeTab].run} disabled={isGenerating}
          className="w-full flex items-center justify-center gap-2 px-4 py-2 bg-white/[0.04] hover:bg-white/[0.08] border border-white/[0.08] disabled:opacity-30 text-zinc-300 text-xs font-semibold rounded-xl transition-all">
          <Play className="w-3.5 h-3.5" />{actions[activeTab].label}
        </button>

        {/* Panels */}
        {activeTab === "rewrite" && treeRewriteReport && <RewritePanel report={treeRewriteReport} onCopy={handleCopy} />}
        {activeTab === "taxonomy" && relatedWorkTaxonomy && <TaxonomyPanel taxonomy={relatedWorkTaxonomy} />}
        {activeTab === "novelty" && noveltyDiagnosis && <NoveltyPanel diagnosis={noveltyDiagnosis} />}
        {activeTab === "method" && methodDecomposition && <MethodPanel decomposition={methodDecomposition} />}
        {activeTab === "baselines" && baselinePlan && <BaselinesPanel plan={baselinePlan} />}
        {activeTab === "evaluation" && evaluationPlan && <EvalPanel plan={evaluationPlan} />}
        {activeTab === "positioning" && researchPositioning && <PositioningPanel positioning={researchPositioning} onCopy={handleCopy} />}
        {activeTab === "quality" && reportQualityScore && <QualityPanel quality={reportQualityScore} />}

        {!getActive(activeTab, { treeRewriteReport, relatedWorkTaxonomy, noveltyDiagnosis, methodDecomposition, baselinePlan, evaluationPlan, researchPositioning, reportQualityScore }) && (
          <div className="text-center py-8">
            <p className="text-xs text-zinc-500">Click &ldquo;{actions[activeTab].label}&rdquo; to generate this analysis</p>
          </div>
        )}
      </div>
    </div>
  );
}

function getActive(key: TabKey, state: Record<string, unknown>): boolean {
  const map: Record<TabKey, string> = {
    rewrite: "treeRewriteReport", taxonomy: "relatedWorkTaxonomy", novelty: "noveltyDiagnosis",
    method: "methodDecomposition", baselines: "baselinePlan", evaluation: "evaluationPlan",
    positioning: "researchPositioning", quality: "reportQualityScore",
  };
  return !!state[map[key]];
}

// Sub-panels

function RewritePanel({ report, onCopy }: { report: import("@/types/research").TreeRewriteReport; onCopy: (t: string) => void }) {
  const mismatches = Array.isArray(report.detectedMismatch) ? report.detectedMismatch : [];
  const changedNodes = Array.isArray(report.changedNodes) ? report.changedNodes : [];
  return (
    <div className="space-y-4">
      <ScoreBadge label="Alignment" value={report.alignmentScore ?? 0} />
      <Section title="Old Focus"><p className="text-xs text-zinc-400">{report.oldFocus ?? ""}</p></Section>
      <Section title="New Focus"><p className="text-xs text-emerald-300 font-semibold">{report.newFocus ?? ""}</p></Section>
      {mismatches.length > 0 && (
        <Section title="Detected Mismatches">
          {mismatches.map((m: string, i: number) => <p key={i} className="text-xs text-amber-300 flex gap-2"><AlertTriangle className="w-3 h-3 mt-0.5 shrink-0" />{m}</p>)}
        </Section>
      )}
      {changedNodes.length > 0 && (
        <Section title="Changed Nodes">
          {changedNodes.map((n: { oldTitle: string; newTitle: string; reason: string }, i: number) => (
            <div key={i} className="p-2 bg-white/[0.02] rounded-lg text-xs">
              <p className="text-zinc-500 line-through">{n.oldTitle}</p>
              <p className="text-emerald-300 flex gap-1"><ArrowRight className="w-3 h-3" />{n.newTitle}</p>
              <p className="text-zinc-500 mt-1">{n.reason}</p>
            </div>
          ))}
        </Section>
      )}
      <Section title="Rewrite Rationale"><p className="text-xs text-zinc-300">{report.rewriteRationale ?? ""}</p></Section>
      <button onClick={() => onCopy(JSON.stringify(report, null, 2))} className="text-[10px] text-zinc-500 hover:text-zinc-300 flex items-center gap-1"><Copy className="w-3 h-3" />Copy JSON</button>
    </div>
  );
}

function TaxonomyPanel({ taxonomy }: { taxonomy: import("@/types/research").RelatedWorkTaxonomy }) {
  const cats = Array.isArray(taxonomy.categories) ? taxonomy.categories : [];
  const baselines = Array.isArray(taxonomy.directBaselines) ? taxonomy.directBaselines : [];
  return (
    <div className="space-y-4">
      <p className="text-xs text-zinc-300">{taxonomy.summary ?? ""}</p>
      {baselines.length > 0 && <Section title="Direct Baselines">{baselines.map((b,i)=><p key={i} className="text-xs text-emerald-300">• {b}</p>)}</Section>}
      {cats.map((cat) => (
        <div key={cat.id} className="p-3 bg-white/[0.02] border border-white/[0.05] rounded-xl">
          <h4 className="text-xs font-semibold text-zinc-200 mb-1">{cat.name}</h4>
          <p className="text-[11px] text-zinc-400 mb-2">{cat.description}</p>
          <p className="text-[10px] text-violet-400 mb-1">Relationship: {cat.relationshipToCurrentIdea}</p>
          <p className="text-[10px] text-amber-400">Gap: {cat.gapAnalysis}</p>
        </div>
      ))}
    </div>
  );
}

function NoveltyPanel({ diagnosis }: { diagnosis: import("@/types/research").NoveltyDiagnosis }) {
  const risks = Array.isArray(diagnosis.risks) ? diagnosis.risks : [];
  return (
    <div className="space-y-4">
      <ScoreBadge label="Novelty Score" value={diagnosis.overallNoveltyScore ?? 0} />
      <p className="text-xs text-zinc-300">{diagnosis.summary ?? ""}</p>
      <Section title="Strongest Contribution"><p className="text-xs text-emerald-300">{diagnosis.strongestContributionCandidate ?? ""}</p></Section>
      <Section title="Risks">
        {risks.map((r) => (
          <div key={r.id} className="p-3 bg-white/[0.02] border border-white/[0.05] rounded-xl space-y-1.5">
            <div className="flex items-center justify-between"><span className="text-xs font-semibold text-zinc-200">{r.risk}</span><span className={clsx("text-[10px] px-1.5 py-0.5 rounded font-medium", r.severity==="High"?"bg-red-500/20 text-red-300":r.severity==="Medium"?"bg-amber-500/20 text-amber-300":"bg-emerald-500/20 text-emerald-300")}>{r.severity}</span></div>
            <p className="text-[11px] text-zinc-400"><strong>Why:</strong> {r.whyItMatters}</p>
            <p className="text-[11px] text-violet-400"><strong>Fix:</strong> {r.howToFix}</p>
            <p className="text-[11px] text-cyan-400"><strong>Experiment:</strong> {r.suggestedExperiment}</p>
          </div>
        ))}
      </Section>
    </div>
  );
}

function MethodPanel({ decomposition }: { decomposition: import("@/types/research").MethodDecomposition }) {
  const modules = Array.isArray(decomposition.modules) ? decomposition.modules : [];
  return (
    <div className="space-y-4">
      <p className="text-xs font-semibold text-zinc-200">{decomposition.methodName ?? ""}</p>
      <p className="text-xs text-zinc-400">{decomposition.oneSentenceSummary ?? ""}</p>
      {decomposition.pseudocode && <Section title="Pseudocode"><pre className="text-[10px] text-zinc-300 bg-zinc-900 p-3 rounded-lg overflow-x-auto font-mono">{decomposition.pseudocode}</pre></Section>}
      {modules.map((mod) => (
        <div key={mod.id} className="p-3 bg-white/[0.02] border border-white/[0.05] rounded-xl space-y-1">
          <h4 className="text-xs font-semibold text-violet-300">{mod.name}</h4>
          <p className="text-[11px] text-zinc-400"><strong>Purpose:</strong> {mod.purpose}</p>
          <p className="text-[11px] text-zinc-500"><strong>Inputs:</strong> {mod.inputs.join(", ")}</p>
          <p className="text-[11px] text-zinc-500"><strong>Outputs:</strong> {mod.outputs.join(", ")}</p>
          <p className="text-[11px] text-amber-400"><strong>Overhead:</strong> {mod.expectedOverhead}</p>
        </div>
      ))}
    </div>
  );
}

function BaselinesPanel({ plan }: { plan: import("@/types/research").BaselinePlan }) {
  const cats = ["Must-have", "Strong", "Optional", "Discussion-only"] as const;
  const baselines = Array.isArray(plan.baselines) ? plan.baselines : [];
  return (
    <div className="space-y-4">
      <p className="text-xs text-zinc-300">{plan.summary ?? ""}</p>
      {cats.map((cat) => {
        const items = baselines.filter((b) => b.category === cat);
        if (!items.length) return null;
        return (
          <Section key={cat} title={`${cat} (${items.length})`}>
            {items.map((b) => (
              <div key={b.id} className="p-2 bg-white/[0.02] rounded-lg text-xs space-y-0.5">
                <div className="flex items-center justify-between"><span className="font-semibold text-zinc-200">{b.name}</span><span className={clsx("text-[10px]", b.implementationDifficulty==="Low"?"text-emerald-400":b.implementationDifficulty==="Medium"?"text-amber-400":"text-red-400")}>{b.implementationDifficulty}</span></div>
                <p className="text-zinc-500">{b.reason}</p>
              </div>
            ))}
          </Section>
        );
      })}
    </div>
  );
}

function EvalPanel({ plan }: { plan: import("@/types/research").EvaluationPlan }) {
  const mechMetrics = Array.isArray(plan.mechanismMetrics) ? plan.mechanismMetrics : [];
  const ablations = Array.isArray(plan.ablations) ? plan.ablations : [];
  return (
    <div className="space-y-4">
      {mechMetrics.length > 0 && (
        <Section title={`Mechanism Metrics (${mechMetrics.length})`}>
          {mechMetrics.map((m) => (
            <div key={m.id} className="text-xs text-zinc-300 py-1"><span className="text-cyan-400 font-mono">{m.name}</span> — {m.definition}</div>
          ))}
        </Section>
      )}
      {ablations.length > 0 && (
        <Section title={`Ablations (${ablations.length})`}>
          {ablations.map((a) => (
            <div key={a.id} className="p-2 bg-white/[0.02] rounded-lg text-xs space-y-0.5">
              <p className="font-semibold text-zinc-200">{a.name}</p>
              <p className="text-zinc-500"><strong>Hypothesis:</strong> {a.hypothesis}</p>
              <p className="text-violet-400"><strong>Do:</strong> {a.whatToDisableOrChange}</p>
            </div>
          ))}
        </Section>
      )}
    </div>
  );
}

function PositioningPanel({ positioning, onCopy }: { positioning: import("@/types/research").ResearchPositioning; onCopy: (t: string) => void }) {
  return (
    <div className="space-y-3">
      <Section title="One-Line Pitch"><p className="text-sm font-semibold text-zinc-100">{positioning.oneLinePitch}</p><button onClick={() => onCopy(positioning.oneLinePitch)} className="text-[10px] text-violet-400 flex items-center gap-1 mt-1"><Copy className="w-3 h-3" />Copy pitch</button></Section>
      <Section title="Why Different"><p className="text-xs text-zinc-300">{positioning.whyDifferent}</p></Section>
      <Section title="Recommended Title"><p className="text-xs font-semibold text-amber-300">{positioning.finalRecommendedTitle}</p></Section>
      <Section title="Venue"><p className="text-xs text-zinc-400">{positioning.targetVenueLevel}</p></Section>
    </div>
  );
}

function QualityPanel({ quality }: { quality: import("@/types/research").ReportQualityScore }) {
  const issues = Array.isArray(quality.issues) ? quality.issues : [];
  return (
    <div className="space-y-4">
      <ScoreBadge label="Overall" value={quality.overallScore ?? 0} />
      <div className="grid grid-cols-2 gap-2 text-[10px]"><ScorePill label="Alignment" v={quality.alignmentScore ?? 0} /><ScorePill label="Novelty" v={quality.noveltyClarityScore ?? 0} /><ScorePill label="Method" v={quality.methodSpecificityScore ?? 0} /><ScorePill label="Eval" v={quality.evaluationCompletenessScore ?? 0} /><ScorePill label="Refs" v={quality.referenceUsefulnessScore ?? 0} /></div>
      {issues.map((iss) => (
        <div key={iss.id} className="p-2 bg-white/[0.02] rounded-lg text-xs flex gap-2">
          <span className={clsx("shrink-0 px-1 py-0.5 rounded text-[9px] font-medium", iss.severity==="High"?"bg-red-500/20 text-red-300":"bg-amber-500/20 text-amber-300")}>{iss.severity}</span>
          <div><p className="text-zinc-300">{iss.issue}</p><p className="text-zinc-500">{iss.suggestion}</p></div>
        </div>
      ))}
    </div>
  );
}

// Mini components
function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <h4 className="text-[10px] font-semibold text-zinc-500 uppercase tracking-wider mb-2">{title}</h4>
      <div className="space-y-1.5">{children}</div>
    </div>
  );
}

function ScoreBadge({ label, value }: { label: string; value: number }) {
  return (
    <div className="flex items-center justify-between p-3 bg-white/[0.03] border border-white/[0.06] rounded-xl">
      <span className="text-xs text-zinc-400">{label}</span>
      <span className={clsx("text-lg font-bold", value >= 70 ? "text-emerald-400" : value >= 50 ? "text-amber-400" : "text-red-400")}>{value}</span>
    </div>
  );
}

function ScorePill({ label, v }: { label: string; v: number }) {
  return <div className="flex justify-between items-center p-2 bg-white/[0.02] rounded-lg"><span className="text-zinc-500">{label}</span><span className={clsx("font-semibold", v>=70?"text-emerald-400":v>=50?"text-amber-400":"text-red-400")}>{v}</span></div>;
}
