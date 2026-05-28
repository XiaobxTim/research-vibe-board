"use client";

import { useState } from "react";
import { ReferenceItem, ReferenceSourceType } from "@/types/research";
import { X } from "lucide-react";

interface Props {
  initial?: Partial<ReferenceItem>;
  onSave: (data: Omit<ReferenceItem, "id" | "addedAt" | "citationKey"> & { citationKey?: string }) => void;
  onCancel: () => void;
}

const SOURCE_TYPES: ReferenceSourceType[] = ["paper", "web", "blog", "github", "documentation", "note", "unknown"];
const RELEVANCES = ["High", "Medium", "Low"];

export function ReferenceForm({ initial, onSave, onCancel }: Props) {
  const [title, setTitle] = useState(initial?.title ?? "");
  const [authors, setAuthors] = useState(initial?.authors ?? "");
  const [year, setYear] = useState(initial?.year ?? "");
  const [venue, setVenue] = useState(initial?.venue ?? "");
  const [url, setUrl] = useState(initial?.url ?? "");
  const [sourceType, setSourceType] = useState<ReferenceSourceType>(initial?.sourceType ?? "paper");
  const [summary, setSummary] = useState(initial?.summary ?? "");
  const [keyContribution, setKeyContribution] = useState(initial?.keyContribution ?? "");
  const [relevance, setRelevance] = useState<"High" | "Medium" | "Low">(initial?.relevance ?? "Medium");
  const [tags, setTags] = useState(initial?.tags?.join(", ") ?? "");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    onSave({
      title: title.trim(),
      authors: authors.trim() || undefined,
      year: year.trim() || undefined,
      venue: venue.trim() || undefined,
      url: url.trim() || undefined,
      sourceType,
      summary: summary.trim(),
      keyContribution: keyContribution.trim() || undefined,
      relevance,
      tags: tags.split(",").map((t) => t.trim()).filter(Boolean),
    });
  };

  const inputClass = "w-full px-3 py-1.5 bg-zinc-900/70 border border-zinc-700/60 rounded-lg text-sm text-zinc-200 placeholder:text-zinc-500 focus:outline-none focus:ring-1 focus:ring-violet-500/40 focus:border-violet-500/30 transition-all";
  const labelClass = "text-[10px] font-semibold text-zinc-500 uppercase tracking-wider mb-1 block";

  return (
    <form onSubmit={handleSubmit} className="p-4 space-y-3 bg-white/[0.02] border border-white/[0.06] rounded-xl">
      <div className="flex items-center justify-between mb-1">
        <h4 className="text-xs font-semibold text-zinc-300">
          {initial?.title ? "Edit Reference" : "Add Reference"}
        </h4>
        <button type="button" onClick={onCancel} className="p-0.5 text-zinc-500 hover:text-zinc-300">
          <X className="w-4 h-4" />
        </button>
      </div>

      <div>
        <label className={labelClass}>Title *</label>
        <input value={title} onChange={(e) => setTitle(e.target.value)} className={inputClass} placeholder="Paper or resource title" required />
      </div>

      <div className="grid grid-cols-3 gap-2">
        <div>
          <label className={labelClass}>Authors</label>
          <input value={authors} onChange={(e) => setAuthors(e.target.value)} className={inputClass} placeholder="Smith et al." />
        </div>
        <div>
          <label className={labelClass}>Year</label>
          <input value={year} onChange={(e) => setYear(e.target.value)} className={inputClass} placeholder="2024" />
        </div>
        <div>
          <label className={labelClass}>Venue</label>
          <input value={venue} onChange={(e) => setVenue(e.target.value)} className={inputClass} placeholder="NeurIPS" />
        </div>
      </div>

      <div>
        <label className={labelClass}>URL</label>
        <input value={url} onChange={(e) => setUrl(e.target.value)} className={inputClass} placeholder="https://arxiv.org/abs/..." />
      </div>

      <div className="grid grid-cols-2 gap-2">
        <div>
          <label className={labelClass}>Source Type</label>
          <select value={sourceType} onChange={(e) => setSourceType(e.target.value as ReferenceSourceType)} className={inputClass}>
            {SOURCE_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
          </select>
        </div>
        <div>
          <label className={labelClass}>Relevance</label>
          <select value={relevance} onChange={(e) => setRelevance(e.target.value as "High" | "Medium" | "Low")} className={inputClass}>
            {RELEVANCES.map((r) => <option key={r} value={r}>{r}</option>)}
          </select>
        </div>
      </div>

      <div>
        <label className={labelClass}>Summary</label>
        <textarea value={summary} onChange={(e) => setSummary(e.target.value)} rows={3} className={inputClass} placeholder="Key findings or notes about this reference..." />
      </div>

      <div>
        <label className={labelClass}>Key Contribution</label>
        <input value={keyContribution} onChange={(e) => setKeyContribution(e.target.value)} className={inputClass} placeholder="What makes this work important?" />
      </div>

      <div>
        <label className={labelClass}>Tags (comma-separated)</label>
        <input value={tags} onChange={(e) => setTags(e.target.value)} className={inputClass} placeholder="diffusion, efficiency, training-free" />
      </div>

      <div className="flex gap-2 pt-2">
        <button type="submit" className="flex-1 px-4 py-2 bg-violet-600 hover:bg-violet-500 text-white text-sm font-semibold rounded-xl transition-all">
          {initial?.title ? "Update" : "Add Reference"}
        </button>
        <button type="button" onClick={onCancel} className="px-4 py-2 bg-white/[0.04] hover:bg-white/[0.08] border border-white/[0.08] text-zinc-300 text-sm rounded-xl transition-all">
          Cancel
        </button>
      </div>
    </form>
  );
}
