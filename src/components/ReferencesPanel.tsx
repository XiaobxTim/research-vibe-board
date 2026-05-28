"use client";

import { useState, useMemo } from "react";
import { useResearchStore } from "@/lib/store";
import { ReferenceItem } from "@/types/research";
import { ReferenceCard } from "./ReferenceCard";
import { ReferenceForm } from "./ReferenceForm";
import { formatBibtex, formatCitationText } from "@/lib/citations";
import { copyToClipboard } from "@/lib/storage";
import { Plus, Search, Library } from "lucide-react";

export function ReferencesPanel() {
  const references = useResearchStore((s) => s.references);
  const addReference = useResearchStore((s) => s.addReference);
  const updateReference = useResearchStore((s) => s.updateReference);
  const deleteReference = useResearchStore((s) => s.deleteReference);
  const showToast = useResearchStore((s) => s.showToast);

  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  const filtered = useMemo(() => {
    if (!search.trim()) return references;
    const q = search.toLowerCase();
    return references.filter(
      (r) =>
        r.title.toLowerCase().includes(q) ||
        r.tags.some((t) => t.toLowerCase().includes(q)) ||
        r.citationKey.toLowerCase().includes(q) ||
        (r.authors ?? "").toLowerCase().includes(q) ||
        r.sourceType.toLowerCase().includes(q)
    );
  }, [references, search]);

  const handleAdd = (data: Omit<ReferenceItem, "id" | "addedAt" | "citationKey">) => {
    if (editingId) {
      updateReference(editingId, data);
      setEditingId(null);
    } else {
      addReference(data);
    }
    setShowForm(false);
  };

  const handleEdit = (id: string) => {
    setEditingId(id);
    setShowForm(true);
  };

  const handleCopyCitation = (ref: ReferenceItem) => {
    copyToClipboard(`[${ref.citationKey}] ${formatCitationText(ref)}`);
    showToast("Citation copied", "success");
  };

  const handleCopyBibtex = (ref: ReferenceItem) => {
    copyToClipboard(formatBibtex(ref));
    showToast("BibTeX copied", "success");
  };

  const editingRef = editingId ? references.find((r) => r.id === editingId) : null;

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="p-4 border-b border-white/[0.06] space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Library className="w-4 h-4 text-amber-400" />
            <h3 className="text-sm font-semibold text-zinc-200">
              References ({references.length})
            </h3>
          </div>
          <button
            onClick={() => { setShowForm(!showForm); setEditingId(null); }}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-violet-600 hover:bg-violet-500 text-white text-xs font-semibold rounded-lg transition-all"
          >
            <Plus className="w-3.5 h-3.5" />
            Add
          </button>
        </div>

        {/* Search */}
        {references.length > 0 && (
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-zinc-500" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by title, tag, author, type..."
              className="w-full pl-9 pr-3 py-1.5 bg-zinc-900/70 border border-zinc-700/60 rounded-lg text-xs text-zinc-200 placeholder:text-zinc-500 focus:outline-none focus:ring-1 focus:ring-violet-500/40"
            />
          </div>
        )}
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {/* Form */}
        {showForm && (
          <ReferenceForm
            initial={editingRef ?? undefined}
            onSave={handleAdd}
            onCancel={() => { setShowForm(false); setEditingId(null); }}
          />
        )}

        {/* Empty state */}
        {!showForm && references.length === 0 && (
          <div className="flex flex-col items-center justify-center py-12 text-center">
            <Library className="w-10 h-10 text-zinc-600 mb-3" />
            <p className="text-sm text-zinc-500 mb-1">No references yet</p>
            <p className="text-xs text-zinc-600 mb-4">
              Add papers manually or extract them from pasted research context
            </p>
            <button
              onClick={() => setShowForm(true)}
              className="px-4 py-2 bg-violet-600/20 border border-violet-500/30 text-violet-300 text-xs font-medium rounded-lg hover:bg-violet-600/30 transition-all"
            >
              Add First Reference
            </button>
          </div>
        )}

        {/* Filtered list */}
        {filtered.map((rf) => (
          <ReferenceCard
            key={rf.id}
            item={rf}
            onEdit={() => handleEdit(rf.id)}
            onDelete={() => deleteReference(rf.id)}
            onCopyCitation={() => handleCopyCitation(rf)}
            onCopyBibtex={() => handleCopyBibtex(rf)}
          />
        ))}

        {search && filtered.length === 0 && (
          <p className="text-center text-xs text-zinc-500 py-8">No references match &quot;{search}&quot;</p>
        )}
      </div>
    </div>
  );
}
