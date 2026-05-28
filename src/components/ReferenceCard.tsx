"use client";

import { ReferenceItem } from "@/types/research";
import { clsx } from "clsx";
import { BookOpen, Globe, FileText, ExternalLink, Copy, Trash2, Edit3, Tag } from "lucide-react";

const SOURCE_ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
  paper: FileText, web: Globe, blog: Globe, github: Globe,
  documentation: BookOpen, note: BookOpen, unknown: FileText,
};

interface Props {
  item: ReferenceItem;
  onEdit?: () => void;
  onDelete?: () => void;
  onCopyCitation?: () => void;
  onCopyBibtex?: () => void;
}

export function ReferenceCard({ item, onEdit, onDelete, onCopyCitation, onCopyBibtex }: Props) {
  const Icon = SOURCE_ICONS[item.sourceType] ?? FileText;

  return (
    <div className="group p-3.5 bg-white/[0.02] border border-white/[0.05] rounded-xl hover:border-white/[0.1] hover:bg-white/[0.03] transition-all">
      <div className="flex items-start justify-between gap-2 mb-2">
        <div className="flex items-center gap-2 min-w-0 flex-1">
          <Icon className="w-3.5 h-3.5 text-zinc-500 shrink-0" />
          <h5 className="text-xs font-semibold text-zinc-200 leading-snug line-clamp-2">{item.title}</h5>
        </div>
        <span className={clsx(
          "shrink-0 px-1.5 py-0.5 rounded text-[9px] font-medium uppercase",
          item.relevance === "High" ? "bg-emerald-500/15 text-emerald-300"
            : item.relevance === "Medium" ? "bg-amber-500/15 text-amber-300"
            : "bg-zinc-500/15 text-zinc-400"
        )}>{item.relevance}</span>
      </div>

      <div className="flex items-center gap-2 text-[10px] text-zinc-500 mb-2 flex-wrap">
        {item.authors && <span className="truncate max-w-[180px]">{item.authors}</span>}
        {item.year && <span>· {item.year}</span>}
        {item.venue && <span>· {item.venue}</span>}
        {item.url && (
          <a href={item.url} target="_blank" rel="noopener noreferrer"
            className="flex items-center gap-0.5 text-violet-400 hover:text-violet-300 ml-auto">
            <ExternalLink className="w-2.5 h-2.5" />link
          </a>
        )}
      </div>

      {item.summary && (
        <p className="text-[11px] text-zinc-400 leading-relaxed mb-2 line-clamp-2">{item.summary}</p>
      )}

      <div className="flex items-center gap-2 flex-wrap">
        <span className="px-1.5 py-0.5 rounded text-[9px] font-mono bg-violet-500/10 text-violet-300 border border-violet-500/20 select-all">
          [{item.citationKey}]
        </span>
        {item.tags.slice(0, 3).map((tag) => (
          <span key={tag} className="flex items-center gap-0.5 text-[9px] text-zinc-500">
            <Tag className="w-2.5 h-2.5" />{tag}
          </span>
        ))}
      </div>

      <div className="flex items-center gap-1 mt-2 pt-2 border-t border-white/[0.04] opacity-0 group-hover:opacity-100 transition-opacity">
        <button onClick={onEdit} className="flex items-center gap-1 px-2 py-1 text-[10px] text-zinc-500 hover:text-zinc-300 hover:bg-white/[0.05] rounded transition-all">
          <Edit3 className="w-3 h-3" />Edit
        </button>
        <button onClick={onCopyCitation} className="flex items-center gap-1 px-2 py-1 text-[10px] text-zinc-500 hover:text-cyan-400 hover:bg-white/[0.05] rounded transition-all">
          <Copy className="w-3 h-3" />Cite
        </button>
        <button onClick={onCopyBibtex} className="flex items-center gap-1 px-2 py-1 text-[10px] text-zinc-500 hover:text-amber-400 hover:bg-white/[0.05] rounded transition-all">
          <Copy className="w-3 h-3" />BibTeX
        </button>
        <button onClick={onDelete} className="flex items-center gap-1 px-2 py-1 text-[10px] text-zinc-500 hover:text-red-400 hover:bg-white/[0.05] rounded transition-all ml-auto">
          <Trash2 className="w-3 h-3" />Del
        </button>
      </div>
    </div>
  );
}
