"use client";

import { useResearchStore } from "@/lib/store";
import { clsx } from "clsx";
import { Shield, Lightbulb, Wrench, FlaskConical, Trophy, MessageSquareWarning } from "lucide-react";

function ScoreBar({ label, value, icon: Icon }: { label: string; value: string; icon: React.ComponentType<{ className?: string }> }) {
  const widthMap: Record<string, string> = {
    Low: "w-1/4",
    Medium: "w-2/4",
    High: "w-3/4",
  };
  const colorMap: Record<string, string> = {
    Low: "bg-emerald-500",
    Medium: "bg-amber-500",
    High: "bg-red-500",
  };

  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between">
        <span className="flex items-center gap-1.5 text-xs text-zinc-400">
          <Icon className="w-3 h-3" />
          {label}
        </span>
        <span
          className={clsx(
            "text-[10px] font-semibold px-2 py-0.5 rounded-md border",
            value === "Low"
              ? "bg-emerald-500/10 text-emerald-300 border-emerald-500/30"
              : value === "Medium"
              ? "bg-amber-500/10 text-amber-300 border-amber-500/30"
              : "bg-red-500/10 text-red-300 border-red-500/30"
          )}
        >
          {value}
        </span>
      </div>
      <div className="h-1.5 bg-white/[0.05] rounded-full overflow-hidden">
        <div
          className={clsx(
            "h-full rounded-full transition-all duration-1000 ease-out",
            widthMap[value] ?? "w-1/2",
            colorMap[value] ?? "bg-amber-500"
          )}
        />
      </div>
    </div>
  );
}

export function CriticPanel() {
  const critique = useResearchStore((s) => s.critique);
  const runCritique = useResearchStore((s) => s.runCritique);
  const isGenerating = useResearchStore((s) => s.isGenerating);

  if (!critique) {
    return (
      <div className="flex flex-col items-center justify-center h-full p-8 text-center">
        <div className="w-16 h-16 rounded-2xl bg-violet-950/30 border border-violet-500/20 flex items-center justify-center mb-4">
          <MessageSquareWarning className="w-7 h-7 text-violet-400" />
        </div>
        <h3 className="text-sm font-semibold text-zinc-300 mb-1">Idea Critic</h3>
        <p className="text-xs text-zinc-500 mb-5 max-w-xs leading-relaxed">
          Evaluate your research idea across novelty, feasibility, implementation difficulty, and paper potential.
        </p>
        <button
          onClick={runCritique}
          disabled={isGenerating}
          className="px-5 py-2.5 bg-violet-600 hover:bg-violet-500 disabled:opacity-50 text-white text-sm font-medium rounded-xl transition-all shadow-lg shadow-violet-600/20"
        >
          {isGenerating ? "Analyzing..." : "Run Idea Critic"}
        </button>
      </div>
    );
  }

  const scoreColor =
    critique.overallScore >= 75
      ? "from-emerald-500 to-emerald-400"
      : critique.overallScore >= 50
      ? "from-amber-500 to-amber-400"
      : "from-red-500 to-red-400";

  const scoreBg =
    critique.overallScore >= 75
      ? "bg-emerald-500/10 border-emerald-500/30"
      : critique.overallScore >= 50
      ? "bg-amber-500/10 border-amber-500/30"
      : "bg-red-500/10 border-red-500/30";

  return (
    <div className="p-5 space-y-5 overflow-y-auto">
      {/* Overall Score ring */}
      <div className="flex flex-col items-center">
        <div
          className={clsx(
            "relative w-24 h-24 rounded-full flex items-center justify-center border-2",
            scoreBg
          )}
        >
          <svg className="absolute inset-0 w-24 h-24 -rotate-90" viewBox="0 0 96 96">
            <circle
              cx="48" cy="48" r="42"
              fill="none"
              stroke="currentColor"
              strokeWidth="4"
              className="text-white/[0.05]"
            />
            <circle
              cx="48" cy="48" r="42"
              fill="none"
              stroke="currentColor"
              strokeWidth="4"
              strokeLinecap="round"
              strokeDasharray={`${(critique.overallScore / 100) * 264} 264`}
              className={clsx("transition-all duration-1000 ease-out", scoreColor)}
            />
          </svg>
          <span className={clsx("text-2xl font-extrabold bg-gradient-to-br bg-clip-text text-transparent", scoreColor)}>
            {critique.overallScore}
          </span>
        </div>
        <p className="text-[11px] text-zinc-500 mt-2 font-medium uppercase tracking-wider">
          Overall Score
        </p>
      </div>

      {/* Assessment scores */}
      <div className="space-y-4 p-4 bg-white/[0.03] border border-white/[0.06] rounded-xl">
        <h4 className="text-[11px] font-semibold text-zinc-400 uppercase tracking-widest mb-4">
          Assessment
        </h4>
        <ScoreBar label="Novelty Risk" value={critique.noveltyRisk} icon={Lightbulb} />
        <ScoreBar label="Feasibility" value={critique.feasibility} icon={Wrench} />
        <ScoreBar label="Implementation Difficulty" value={critique.implementationDifficulty} icon={Shield} />
        <ScoreBar label="Evaluation Clarity" value={critique.evaluationClarity} icon={FlaskConical} />
        <div className="flex items-center justify-between pt-3 border-t border-white/[0.06]">
          <span className="flex items-center gap-1.5 text-xs text-zinc-400">
            <Trophy className="w-3 h-3" />
            Paper Potential
          </span>
          <span className="text-xs font-semibold text-violet-300">
            {critique.paperPotential}
          </span>
        </div>
      </div>

      {/* Feedback */}
      <div>
        <h4 className="text-[11px] font-semibold text-zinc-400 uppercase tracking-widest mb-3">
          Critical Feedback
        </h4>
        <div className="space-y-2">
          {critique.feedback.map((fb, i) => (
            <div
              key={i}
              className="flex items-start gap-3 p-3.5 bg-white/[0.02] border border-white/[0.05] rounded-xl hover:bg-white/[0.04] transition-colors"
            >
              <span className="text-violet-400 text-[11px] font-mono font-bold mt-0.5 shrink-0 w-5 text-right">
                {i + 1}
              </span>
              <p className="text-xs text-zinc-300 leading-relaxed">{fb}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Narrowed Idea */}
      <div className="p-4 bg-violet-950/20 border border-violet-500/20 rounded-xl">
        <h4 className="text-[11px] font-semibold text-violet-400 uppercase tracking-widest mb-2 flex items-center gap-1.5">
          <Lightbulb className="w-3 h-3" />
          How to Narrow the Idea
        </h4>
        <p className="text-xs text-zinc-300 leading-relaxed">{critique.narrowedIdea}</p>
      </div>

      {/* Suggested Title */}
      <div className="p-4 bg-amber-950/10 border border-amber-500/20 rounded-xl">
        <h4 className="text-[11px] font-semibold text-amber-400 uppercase tracking-widest mb-2 flex items-center gap-1.5">
          <Trophy className="w-3 h-3" />
          Suggested Stronger Title
        </h4>
        <p className="text-xs text-zinc-200 leading-relaxed font-semibold">
          {critique.suggestedTitle}
        </p>
      </div>
    </div>
  );
}
