"use client";

import { memo } from "react";
import { Handle, Position, type NodeProps } from "@xyflow/react";
import { ResearchNode } from "@/types/research";
import { clsx } from "clsx";
import {
  Sprout,
  Swords,
  BookOpen,
  CircleDot,
  Hexagon,
  FlaskConical,
  Gauge,
  AlertTriangle,
  FileText,
  ListTodo,
} from "lucide-react";

const TYPE_CONFIG: Record<string, { bg: string; border: string; glow: string; badge: string; accent: string }> = {
  seed: {
    bg: "bg-amber-950/40",
    border: "border-amber-500/50",
    glow: "shadow-[0_0_20px_rgba(245,158,11,0.15)]",
    badge: "bg-amber-500/20 text-amber-300 border-amber-500/30",
    accent: "text-amber-400",
  },
  problem: {
    bg: "bg-red-950/30",
    border: "border-red-500/40",
    glow: "shadow-[0_0_20px_rgba(239,68,68,0.1)]",
    badge: "bg-red-500/20 text-red-300 border-red-500/30",
    accent: "text-red-400",
  },
  literature: {
    bg: "bg-blue-950/30",
    border: "border-blue-500/40",
    glow: "shadow-[0_0_20px_rgba(59,130,246,0.1)]",
    badge: "bg-blue-500/20 text-blue-300 border-blue-500/30",
    accent: "text-blue-400",
  },
  gap: {
    bg: "bg-orange-950/30",
    border: "border-orange-500/40",
    glow: "shadow-[0_0_20px_rgba(249,115,22,0.1)]",
    badge: "bg-orange-500/20 text-orange-300 border-orange-500/30",
    accent: "text-orange-400",
  },
  method: {
    bg: "bg-violet-950/40",
    border: "border-violet-500/50",
    glow: "shadow-[0_0_25px_rgba(139,92,246,0.2)]",
    badge: "bg-violet-500/20 text-violet-300 border-violet-500/30",
    accent: "text-violet-400",
  },
  experiment: {
    bg: "bg-emerald-950/30",
    border: "border-emerald-500/40",
    glow: "shadow-[0_0_20px_rgba(16,185,129,0.1)]",
    badge: "bg-emerald-500/20 text-emerald-300 border-emerald-500/30",
    accent: "text-emerald-400",
  },
  metric: {
    bg: "bg-cyan-950/30",
    border: "border-cyan-500/40",
    glow: "shadow-[0_0_20px_rgba(6,182,212,0.1)]",
    badge: "bg-cyan-500/20 text-cyan-300 border-cyan-500/30",
    accent: "text-cyan-400",
  },
  risk: {
    bg: "bg-rose-950/30",
    border: "border-rose-500/40",
    glow: "shadow-[0_0_20px_rgba(244,63,94,0.1)]",
    badge: "bg-rose-500/20 text-rose-300 border-rose-500/30",
    accent: "text-rose-400",
  },
  writing: {
    bg: "bg-slate-800/40",
    border: "border-slate-500/40",
    glow: "shadow-[0_0_20px_rgba(100,116,139,0.1)]",
    badge: "bg-slate-500/20 text-slate-300 border-slate-500/30",
    accent: "text-slate-400",
  },
  plan: {
    bg: "bg-teal-950/30",
    border: "border-teal-500/40",
    glow: "shadow-[0_0_20px_rgba(20,184,166,0.1)]",
    badge: "bg-teal-500/20 text-teal-300 border-teal-500/30",
    accent: "text-teal-400",
  },
};

const ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
  seed: Sprout,
  problem: Swords,
  literature: BookOpen,
  gap: CircleDot,
  method: Hexagon,
  experiment: FlaskConical,
  metric: Gauge,
  risk: AlertTriangle,
  writing: FileText,
  plan: ListTodo,
};

function ResearchNodeCard({ data, id, selected }: NodeProps) {
  const nodeData = data as unknown as ResearchNode;
  const config = TYPE_CONFIG[nodeData.type] ?? TYPE_CONFIG.problem;
  const Icon = ICONS[nodeData.type] ?? CircleDot;
  const isContextRef = id.startsWith("ctx-ref-");

  return (
    <div
      className={clsx(
        "group relative px-5 py-4 rounded-2xl border-2 min-w-[230px] max-w-[290px] backdrop-blur-xl transition-all duration-300 cursor-pointer",
        config.bg,
        config.border,
        config.glow,
        selected
          ? "ring-2 ring-white/40 scale-[1.04] border-white/50 shadow-[0_0_40px_rgba(139,92,246,0.3)] z-10"
          : "hover:border-white/25 hover:scale-[1.01]"
      )}
    >
      <Handle
        type="target"
        position={Position.Top}
        className="!bg-violet-400/70 !w-2.5 !h-2.5 !border-2 !border-zinc-900"
      />
      <Handle
        type="source"
        position={Position.Bottom}
        className="!bg-violet-400/70 !w-2.5 !h-2.5 !border-2 !border-zinc-900"
      />

      {/* Glow line on top */}
      <div
        className={clsx(
          "absolute top-0 left-4 right-4 h-px bg-gradient-to-r from-transparent via-current to-transparent opacity-0 group-hover:opacity-40 transition-opacity duration-500",
          config.accent
        )}
      />

      {/* Header */}
      <div className="flex items-center gap-2.5 mb-3">
        <div
          className={clsx(
            "flex items-center justify-center w-7 h-7 rounded-lg",
            config.badge
          )}
        >
          <Icon className="w-3.5 h-3.5" />
        </div>
        <span
          className={clsx(
            "px-2 py-0.5 rounded-md text-[10px] font-semibold uppercase tracking-widest border",
            config.badge
          )}
        >
          {nodeData.type}
        </span>
        {nodeData.score !== undefined && (
          <span className="ml-auto text-[10px] text-zinc-600 font-mono tabular-nums">
            {nodeData.score}
          </span>
        )}
      </div>

      {/* Title */}
      <h3 className="text-sm font-bold text-zinc-100 leading-snug mb-2 tracking-tight">
        {nodeData.title}
      </h3>

      {/* Summary */}
      <p className="text-[11px] text-zinc-400 leading-relaxed line-clamp-2">
        {nodeData.summary}
      </p>

      {/* Footer */}
      <div className="mt-3 flex items-center justify-between">
        {isContextRef && (
          <div className="flex items-center gap-1 text-[10px] text-cyan-400 font-medium">
            <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 shadow-[0_0_6px_rgba(6,182,212,0.6)]" />
            Reference
          </div>
        )}
        {!isContextRef && nodeData.status === "expanded" && (
          <div className="flex items-center gap-1.5 text-[10px] text-emerald-400">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 shadow-[0_0_6px_rgba(16,185,129,0.6)]" />
            Expanded
          </div>
        )}
        {nodeData.status === "seed" && (
          <div className="flex items-center gap-1.5 text-[10px] text-amber-400">
            <span className="w-1.5 h-1.5 rounded-full bg-amber-400 shadow-[0_0_6px_rgba(245,158,11,0.6)] animate-pulse" />
            Explore
          </div>
        )}
        {nodeData.children.length > 0 && (
          <span className="ml-auto text-[10px] text-zinc-600">
            {nodeData.children.length} sub-node{nodeData.children.length > 1 ? "s" : ""}
          </span>
        )}
      </div>

      {/* Selected indicator */}
      {selected && (
        <div className="absolute -inset-px rounded-2xl bg-gradient-to-r from-violet-500/20 via-fuchsia-500/20 to-violet-500/20 pointer-events-none" />
      )}
    </div>
  );
}

export default memo(ResearchNodeCard);
