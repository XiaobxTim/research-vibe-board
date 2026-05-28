"use client";

import { useResearchStore } from "@/lib/store";
import { clsx } from "clsx";
import {
  Copy,
  Network,
  ChevronRight,
  X,
  Sparkles,
  ExternalLink,
} from "lucide-react";

const TYPE_BADGES: Record<string, string> = {
  seed: "bg-amber-500/20 text-amber-300 border-amber-500/30",
  problem: "bg-red-500/20 text-red-300 border-red-500/30",
  literature: "bg-blue-500/20 text-blue-300 border-blue-500/30",
  gap: "bg-orange-500/20 text-orange-300 border-orange-500/30",
  method: "bg-violet-500/20 text-violet-300 border-violet-500/30",
  experiment: "bg-emerald-500/20 text-emerald-300 border-emerald-500/30",
  metric: "bg-cyan-500/20 text-cyan-300 border-cyan-500/30",
  risk: "bg-rose-500/20 text-rose-300 border-rose-500/30",
  writing: "bg-slate-500/20 text-slate-300 border-slate-500/30",
  plan: "bg-teal-500/20 text-teal-300 border-teal-500/30",
};

const TYPE_ICONS: Record<string, string> = {
  seed: "🌱",
  problem: "⚔️",
  literature: "📚",
  gap: "🎯",
  method: "🔮",
  experiment: "🧪",
  metric: "📊",
  risk: "⚠️",
  writing: "📝",
  plan: "📋",
};

export function NodeInspector() {
  const tree = useResearchStore((s) => s.tree);
  const selectedNodeId = useResearchStore((s) => s.selectedNodeId);
  const selectNode = useResearchStore((s) => s.selectNode);
  const expandSelectedNode = useResearchStore((s) => s.expandSelectedNode);
  const isGenerating = useResearchStore((s) => s.isGenerating);
  const error = useResearchStore((s) => s.error);

  if (!tree || !selectedNodeId) {
    return (
      <div className="flex flex-col items-center justify-center h-full p-8 text-center">
        <div className="w-16 h-16 rounded-2xl bg-white/[0.03] border border-white/[0.06] flex items-center justify-center mb-4">
          <Network className="w-7 h-7 text-zinc-600" />
        </div>
        <h3 className="text-sm font-semibold text-zinc-400 mb-1">Node Inspector</h3>
        <p className="text-xs text-zinc-500 max-w-xs leading-relaxed">
          Select any node in the graph to inspect its details, expand sub-nodes, and explore suggested actions.
        </p>
        <div className="mt-5 flex items-center gap-2 text-[10px] text-zinc-600">
          <span className="w-1.5 h-1.5 rounded-full bg-violet-500/60 animate-pulse" />
          Click on any card in the tree
        </div>
      </div>
    );
  }

  const node = tree.nodes.find((n) => n.id === selectedNodeId);
  if (!node) return null;

  const badgeStyle = TYPE_BADGES[node.type] ?? TYPE_BADGES.problem;
  const icon = TYPE_ICONS[node.type] ?? "●";
  const canExpand = node.status !== "expanded";

  const handleCopy = () => {
    const text = `# ${node.title}\n\n**Type:** ${node.type}\n**Summary:** ${node.summary}\n\n${node.details}`;
    navigator.clipboard.writeText(text).then(() => {
      useResearchStore.getState().showToast("Node content copied to clipboard", "success");
    }).catch(() => {
      const ta = document.createElement("textarea");
      ta.value = text;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      document.body.removeChild(ta);
    });
  };

  return (
    <div className="flex flex-col overflow-hidden">
      {/* Header */}
      <div className="p-5 border-b border-white/[0.06]">
        <div className="flex items-center gap-2 mb-3">
          <span className="text-base">{icon}</span>
          <span className={clsx("px-2 py-0.5 rounded-md text-[10px] font-semibold uppercase tracking-wider border", badgeStyle)}>
            {node.type}
          </span>
          <span className="text-[10px] text-zinc-600 uppercase tracking-wider font-medium">
            {node.status}
          </span>
          {node.score !== undefined && (
            <span className="ml-auto text-[11px] text-zinc-500 font-mono tabular-nums">
              Score {node.score}
            </span>
          )}
        </div>
        <h2 className="text-lg font-bold text-zinc-100 mb-2 leading-snug tracking-tight">
          {node.title}
        </h2>
        <p className="text-sm text-zinc-400 leading-relaxed">{node.summary}</p>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-5">
        {/* Details */}
        <div className="mb-6">
          <h4 className="text-[11px] font-semibold text-zinc-500 uppercase tracking-widest mb-3">
            Details
          </h4>
          <div className="text-sm text-zinc-300 leading-relaxed whitespace-pre-wrap bg-white/[0.02] border border-white/[0.05] rounded-xl p-4">
            {node.details}
          </div>
        </div>

        {/* Suggested Actions */}
        {node.suggestedActions.length > 0 && (
          <div className="mb-6">
            <h4 className="text-[11px] font-semibold text-zinc-500 uppercase tracking-widest mb-3">
              Suggested Actions
            </h4>
            <div className="space-y-1.5">
              {node.suggestedActions.map((action, i) => (
                <div
                  key={i}
                  className="flex items-start gap-2.5 px-3 py-2 rounded-lg bg-white/[0.02] border border-white/[0.04] hover:bg-white/[0.04] transition-colors"
                >
                  <ChevronRight className="w-3.5 h-3.5 text-violet-500 mt-0.5 shrink-0" />
                  <span className="text-xs text-zinc-400 leading-relaxed">{action}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Children */}
        {node.children.length > 0 && (
          <div>
            <h4 className="text-[11px] font-semibold text-zinc-500 uppercase tracking-widest mb-3">
              Sub-nodes ({node.children.length})
            </h4>
            <div className="flex flex-wrap gap-1.5">
              {node.children.map((childId) => {
                const child = tree.nodes.find((n) => n.id === childId);
                return child ? (
                  <button
                    key={childId}
                    onClick={() => selectNode(childId)}
                    className="flex items-center gap-1 px-2.5 py-1.5 text-xs bg-white/[0.04] border border-white/[0.08] rounded-lg text-zinc-400 hover:text-zinc-200 hover:border-white/20 hover:bg-white/[0.08] transition-all group"
                  >
                    {child.title}
                    <ExternalLink className="w-3 h-3 opacity-0 group-hover:opacity-100 transition-opacity text-zinc-500" />
                  </button>
                ) : null;
              })}
            </div>
          </div>
        )}
      </div>

      {/* Actions */}
      <div className="p-4 border-t border-white/[0.06] space-y-2 bg-zinc-950/50">
        {error && (
          <p className="text-xs text-red-400 bg-red-950/30 px-3 py-2 rounded-lg border border-red-500/20">
            {error}
          </p>
        )}

        {canExpand && (
          <button
            onClick={expandSelectedNode}
            disabled={isGenerating}
            className="w-full flex items-center justify-center gap-2 px-4 py-2.5 bg-violet-600 hover:bg-violet-500 disabled:bg-violet-800 disabled:opacity-40 text-white text-sm font-semibold rounded-xl transition-all shadow-lg shadow-violet-600/20"
          >
            <Sparkles className="w-4 h-4" />
            {isGenerating ? "Expanding..." : "Expand this node"}
          </button>
        )}

        <div className="flex gap-2">
          <button
            onClick={handleCopy}
            className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2 bg-white/[0.04] hover:bg-white/[0.08] border border-white/[0.08] text-zinc-300 text-xs font-medium rounded-xl transition-all"
          >
            <Copy className="w-3.5 h-3.5" />
            Copy
          </button>
          <button
            onClick={() => selectNode(null)}
            className="flex items-center justify-center gap-1.5 px-3 py-2 text-xs text-zinc-500 hover:text-zinc-300 transition-colors"
          >
            <X className="w-3.5 h-3.5" />
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
