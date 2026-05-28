"use client";

import { useState } from "react";
import { useResearchStore } from "@/lib/store";
import { DEMO_IDEAS } from "@/lib/demoIdeas";
import { ArrowRight, Sparkles, Wand2 } from "lucide-react";
import { HistoryPanel } from "./HistoryPanel";

const PLACEHOLDERS = [
  '"I want to make diffusion LLM decoding faster by reducing remask redundancy."',
  '"I want to optimize GPU cluster scheduling for mixed deep learning workloads."',
  '"I want to improve KV cache efficiency for long-context LLM inference."',
];

export function HeroInput({ onResetProvider }: { onResetProvider?: () => void }) {
  const [idea, setIdea] = useState("");
  const [placeholderIdx, setPlaceholderIdx] = useState(0);
  const { generateTree, isGenerating, generationPhase } = useResearchStore();

  const handleSubmit = () => {
    const trimmed = idea.trim();
    if (!trimmed) return;
    generateTree(trimmed);
  };

  const handleDemo = (text: string) => {
    generateTree(text);
  };

  const cyclePlaceholder = () => {
    setPlaceholderIdx((prev) => (prev + 1) % PLACEHOLDERS.length);
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen px-4 py-16 relative overflow-hidden">
      {/* Animated background */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_80%_60%_at_50%_20%,rgba(139,92,246,0.12),transparent_60%)]" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_60%_50%_at_80%_80%,rgba(236,72,153,0.06),transparent_50%)]" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_50%_40%_at_20%_70%,rgba(245,158,11,0.05),transparent_50%)]" />
        {/* Grid pattern */}
        <div
          className="absolute inset-0 opacity-[0.03]"
          style={{
            backgroundImage:
              "linear-gradient(rgba(139,92,246,0.5) 1px, transparent 1px), linear-gradient(90deg, rgba(139,92,246,0.5) 1px, transparent 1px)",
            backgroundSize: "60px 60px",
          }}
        />
      </div>

      <div className="relative z-10 max-w-3xl w-full mx-auto text-center">
        {/* Badge */}
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-violet-600/10 border border-violet-500/25 text-violet-300 text-xs font-medium mb-8 animate-in fade-in duration-700">
          <Sparkles className="w-3 h-3" />
          AI-Powered Research Copilot
        </div>

        <h1 className="text-5xl md:text-6xl lg:text-7xl font-extrabold tracking-tight mb-5 animate-in fade-in slide-in-from-bottom-2 duration-700">
          <span className="bg-gradient-to-r from-violet-400 via-fuchsia-400 to-amber-400 bg-clip-text text-transparent">
            Research Vibe Board
          </span>
        </h1>
        <p className="text-lg md:text-xl text-zinc-400 mb-3 max-w-2xl mx-auto animate-in fade-in slide-in-from-bottom-3 duration-700 delay-100">
          Drop your research idea. Watch it grow into an executable paper plan.
        </p>
        <p className="text-sm text-zinc-500 mb-12 animate-in fade-in duration-700 delay-150">
          From intuition → problem → method → experiment → paper outline
        </p>

        {/* Input */}
        <div className="relative mb-5 animate-in fade-in slide-in-from-bottom-4 duration-700 delay-200">
          <textarea
            value={idea}
            onChange={(e) => setIdea(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                handleSubmit();
              }
            }}
            placeholder={PLACEHOLDERS[placeholderIdx]}
            rows={4}
            className="w-full px-6 py-5 bg-zinc-900/70 border border-zinc-700/60 rounded-2xl text-zinc-200 placeholder:text-zinc-500 focus:outline-none focus:ring-2 focus:ring-violet-500/50 focus:border-violet-500/40 resize-none text-base transition-all shadow-lg shadow-black/20"
            disabled={isGenerating}
          />
          <button
            onClick={cyclePlaceholder}
            className="absolute bottom-3 right-3 text-[10px] text-zinc-600 hover:text-zinc-400 transition-colors"
            title="Cycle through example ideas"
          >
            Try an example ↗
          </button>

          {isGenerating && (
            <div className="absolute inset-0 bg-zinc-950/70 backdrop-blur-sm rounded-2xl flex flex-col items-center justify-center gap-3">
              <div className="flex items-center gap-3 text-violet-300">
                <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24" fill="none">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                </svg>
                <span className="text-sm font-medium animate-pulse">
                  {generationPhase || "Growing your research tree..."}
                </span>
              </div>
              {/* Progress steps */}
              <div className="flex items-center gap-1.5">
                {["Parse", "Structure", "Research", "Method"].map((step, i) => (
                  <div key={step} className="flex items-center gap-1.5">
                    <div
                      className="w-2 h-2 rounded-full bg-violet-500/60"
                      style={{ animationDelay: `${i * 0.3}s` }}
                    />
                    <span className="text-[10px] text-zinc-600">{step}</span>
                    {i < 3 && <div className="w-4 h-px bg-zinc-800" />}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Buttons */}
        <div className="flex items-center justify-center gap-3 mb-14 animate-in fade-in slide-in-from-bottom-5 duration-700 delay-300">
          <button
            onClick={handleSubmit}
            disabled={isGenerating || !idea.trim()}
            className="group px-7 py-3 bg-violet-600 hover:bg-violet-500 disabled:bg-violet-800 disabled:opacity-40 text-white font-semibold rounded-xl transition-all duration-200 disabled:cursor-not-allowed shadow-lg shadow-violet-600/20 hover:shadow-violet-500/30"
          >
            <span className="flex items-center gap-2">
              Grow Research Tree
              <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
            </span>
          </button>
          <span className="text-sm text-zinc-700">or</span>
          <button
            onClick={() => handleDemo(DEMO_IDEAS[0].text)}
            disabled={isGenerating}
            className="group px-6 py-3 bg-white/5 hover:bg-white/10 border border-white/10 hover:border-white/20 text-zinc-300 rounded-xl font-semibold transition-all duration-200 disabled:opacity-50"
          >
            <span className="flex items-center gap-2">
              <Wand2 className="w-4 h-4 text-zinc-500" />
              Try Mock UI Demo
            </span>
          </button>
        </div>

        {/* Feature Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 animate-in fade-in duration-700 delay-500">
          {[
            {
              icon: "◇",
              label: "Idea Decomposition",
              desc: "Break ideas into structured research trees",
            },
            {
              icon: "◎",
              label: "GPT Research Search",
              desc: "Find related work, baselines & novelty risks",
            },
            {
              icon: "◎",
              label: "Research Critic",
              desc: "Evaluate novelty, feasibility & paper potential",
            },
            {
              icon: "▣",
              label: "Experiment Planner",
              desc: "Generate sprints, checklists & paper outlines",
            },
          ].map(({ icon, label, desc }) => (
            <div
              key={label}
              className="p-4 bg-white/[0.03] border border-white/[0.07] rounded-xl text-left hover:bg-white/[0.06] hover:border-white/[0.12] transition-all duration-300 group/card"
            >
              <div className="text-violet-400 text-lg mb-2.5 group-hover/card:scale-110 transition-transform duration-300">
                {icon}
              </div>
              <div className="text-sm font-semibold text-zinc-300 mb-1">{label}</div>
              <div className="text-xs text-zinc-500 leading-relaxed">{desc}</div>
            </div>
          ))}
        </div>

        {/* Demo ideas */}
        <div className="mt-14 animate-in fade-in duration-700 delay-700">
          <p className="text-[11px] text-zinc-600 mb-3 uppercase tracking-widest font-medium">
            Try these demo ideas
          </p>
          <div className="flex flex-wrap items-center justify-center gap-2">
            {DEMO_IDEAS.map((demo) => (
              <button
                key={demo.label}
                onClick={() => handleDemo(demo.text)}
                disabled={isGenerating}
                className="px-4 py-2 text-xs bg-white/[0.04] border border-white/[0.08] rounded-xl text-zinc-400 hover:text-zinc-200 hover:border-white/20 hover:bg-white/[0.08] transition-all duration-200 disabled:opacity-50"
              >
                {demo.label}
              </button>
            ))}
          </div>
        </div>

        {/* History */}
        <HistoryPanel />
      </div>
    </div>
  );
}
