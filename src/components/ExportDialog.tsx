"use client";

import { useState } from "react";
import { useResearchStore } from "@/lib/store";
import { exportAsPdf } from "@/lib/exportPdf";
import { copyToClipboard, downloadTextFile } from "@/lib/storage";
import { slugifyFilename } from "@/lib/citations";
import { X, Copy, Download, Printer, FileText } from "lucide-react";

interface Props {
  onClose: () => void;
}

export function ExportDialog({ onClose }: Props) {
  const tree = useResearchStore((s) => s.tree);
  const critique = useResearchStore((s) => s.critique);
  const artifacts = useResearchStore((s) => s.artifacts);
  const researchContext = useResearchStore((s) => s.researchContext);
  const references = useResearchStore((s) => s.references);
  const showToast = useResearchStore((s) => s.showToast);

  const [sections, setSections] = useState({
    tree: true, context: true, critique: true, artifacts: true, references: true,
  });

  if (!tree) return null;

  const toggleSection = (key: keyof typeof sections) => {
    setSections((s) => ({ ...s, [key]: !s[key] }));
  };

  const buildFilteredMarkdown = () => {
    // Build markdown with selected sections
    const parts: string[] = [];
    parts.push(`# ${tree.idea.slice(0, 80)}`);
    parts.push("");
    parts.push(`**Generated:** ${new Date().toLocaleDateString()}`);
    parts.push("");

    if (sections.tree) {
      parts.push("## Research Tree");
      parts.push("");
      for (const node of tree.nodes) {
        parts.push(`### ${node.title}`);
        parts.push(`- **Type:** ${node.type}`);
        if (node.score) parts.push(`- **Score:** ${node.score}`);
        parts.push(`**Summary:** ${node.summary}`);
        parts.push("");
        parts.push(node.details);
        parts.push("");
        parts.push("---");
        parts.push("");
      }
    }

    if (sections.context && researchContext) {
      parts.push("## Manual Research Context");
      parts.push("");
      parts.push(`**Summary:** ${researchContext.summary}`);
      parts.push("");
      if (researchContext.keyFindings.length > 0) {
        parts.push("### Key Findings");
        researchContext.keyFindings.forEach((f) => parts.push(`- ${f}`));
        parts.push("");
      }
      if (researchContext.suggestedResearchGap) {
        parts.push(`**Research Gap:** ${researchContext.suggestedResearchGap}`);
        parts.push("");
      }
    }

    if (sections.critique && critique) {
      parts.push("## Idea Critic");
      parts.push(`- Overall Score: ${critique.overallScore}/100`);
      parts.push(`- Novelty: ${critique.noveltyRisk} | Feasibility: ${critique.feasibility}`);
      parts.push(`- Paper Potential: ${critique.paperPotential}`);
      parts.push("");
      parts.push("### Feedback");
      critique.feedback.forEach((f) => parts.push(`- ${f}`));
      parts.push("");
    }

    if (sections.artifacts && artifacts.length > 0) {
      artifacts.forEach((a) => {
        parts.push(a.markdown);
        parts.push("");
        parts.push("---");
        parts.push("");
      });
    }

    if (sections.references && references.length > 0) {
      parts.push("## References");
      parts.push("");
      references.forEach((ref) => {
        parts.push(`### [${ref.citationKey}] ${ref.title}`);
        if (ref.authors) parts.push(`- Authors: ${ref.authors}`);
        if (ref.year) parts.push(`- Year: ${ref.year}`);
        if (ref.venue) parts.push(`- Venue: ${ref.venue}`);
        if (ref.url) parts.push(`- URL: ${ref.url}`);
        parts.push(`- Relevance: ${ref.relevance}`);
        parts.push(`- Summary: ${ref.summary}`);
        parts.push("");
      });
    }

    return parts.join("\n");
  };

  const handleCopyMd = async () => {
    const md = buildFilteredMarkdown();
    await copyToClipboard(md);
    showToast("Markdown copied to clipboard", "success");
  };

  const handleDownloadMd = () => {
    const md = buildFilteredMarkdown();
    const filename = `research-vibe-${slugifyFilename(tree.idea.slice(0, 40))}.md`;
    downloadTextFile(filename, md);
    showToast("Markdown downloaded", "success");
  };

  const handlePdf = () => {
    exportAsPdf(tree, critique, artifacts, researchContext);
    showToast("Print dialog opened — choose Save as PDF", "success");
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm" onClick={onClose}>
      <div className="bg-zinc-900 border border-zinc-700/50 rounded-2xl w-full max-w-md mx-4 shadow-2xl" onClick={(e) => e.stopPropagation()}>
        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b border-white/[0.06]">
          <div className="flex items-center gap-2">
            <FileText className="w-4 h-4 text-violet-400" />
            <h3 className="text-sm font-semibold text-zinc-200">Export Research Plan</h3>
          </div>
          <button onClick={onClose} className="p-1 text-zinc-500 hover:text-zinc-300">
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Sections */}
        <div className="p-5 space-y-2">
          <p className="text-[10px] font-semibold text-zinc-500 uppercase tracking-wider mb-2">Include Sections</p>
          {[
            { key: "tree" as const, label: "Research Tree" },
            { key: "context" as const, label: "Research Context" },
            { key: "critique" as const, label: "Idea Critic" },
            { key: "artifacts" as const, label: "Artifacts (Sprint, Checklist, etc.)" },
            { key: "references" as const, label: `References (${references.length})` },
          ].map(({ key, label }) => (
            <label key={key} className="flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-white/[0.03] cursor-pointer">
              <input
                type="checkbox"
                checked={sections[key]}
                onChange={() => toggleSection(key)}
                className="w-4 h-4 rounded accent-violet-600"
              />
              <span className="text-xs text-zinc-300">{label}</span>
            </label>
          ))}
        </div>

        {/* Actions */}
        <div className="p-5 pt-0 space-y-2">
          <button onClick={handleCopyMd} className="w-full flex items-center justify-center gap-2 px-4 py-2.5 bg-violet-600 hover:bg-violet-500 text-white text-sm font-semibold rounded-xl transition-all">
            <Copy className="w-4 h-4" />Copy Markdown
          </button>
          <div className="grid grid-cols-2 gap-2">
            <button onClick={handleDownloadMd} className="flex items-center justify-center gap-2 px-4 py-2.5 bg-white/[0.04] hover:bg-white/[0.08] border border-white/[0.08] text-zinc-300 text-sm font-semibold rounded-xl transition-all">
              <Download className="w-4 h-4" />Download .md
            </button>
            <button onClick={handlePdf} className="flex items-center justify-center gap-2 px-4 py-2.5 bg-white/[0.04] hover:bg-white/[0.08] border border-white/[0.08] text-zinc-300 text-sm font-semibold rounded-xl transition-all">
              <Printer className="w-4 h-4" />Print PDF
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
