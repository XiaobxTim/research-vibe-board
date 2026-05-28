"use client";

import { useState } from "react";
import { loadBoards, deleteBoard, duplicateBoard, renameBoard, setActiveBoardId } from "@/lib/history";
import type { SavedBoard } from "@/types/research";
import { Clock, Trash2, ArrowRight, Copy, Pencil, X, Check, FileText, MessageSquareWarning } from "lucide-react";
import { formatDate } from "@/lib/storage";

export function HistoryPanel() {
  const [boards, setBoards] = useState<SavedBoard[]>(() => {
    if (typeof window === "undefined") return [];
    return loadBoards();
  });
  const [renaming, setRenaming] = useState<string | null>(null);
  const [renameValue, setRenameValue] = useState("");

  const refresh = () => setBoards(loadBoards());

  const handleDelete = (id: string) => {
    if (!confirm("Delete this saved board?")) return;
    deleteBoard(id);
    refresh();
  };

  const handleDuplicate = (id: string) => {
    duplicateBoard(id);
    refresh();
  };

  const handleRename = (id: string) => {
    if (renameValue.trim()) {
      renameBoard(id, renameValue.trim());
      setRenaming(null);
      refresh();
    }
  };

  const handleRestore = (board: SavedBoard) => {
    setActiveBoardId(board.id);
    if (board.tree) localStorage.setItem("research-vibe-board:tree", JSON.stringify(board.tree));
    if (board.critique) localStorage.setItem("research-vibe-board:critique", JSON.stringify(board.critique));
    if (board.artifacts.length > 0) localStorage.setItem("research-vibe-board:artifacts", JSON.stringify(board.artifacts));
    if (board.researchContext) localStorage.setItem("research-vibe-board:researchContext", JSON.stringify(board.researchContext));
    if (board.references.length > 0) localStorage.setItem("research-vibe-board:references", JSON.stringify(board.references));
    window.location.reload();
  };

  if (boards.length === 0) return null;

  return (
    <div className="w-full max-w-3xl mx-auto mt-16 animate-in fade-in duration-500">
      <div className="flex items-center gap-2 mb-5">
        <Clock className="w-4 h-4 text-zinc-500" />
        <h3 className="text-sm font-semibold text-zinc-400 uppercase tracking-widest">Research History</h3>
        <span className="text-[10px] text-zinc-600 ml-auto">{boards.length} board{boards.length !== 1 ? "s" : ""}</span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {boards.map((board) => (
          <div key={board.id} className="group p-4 bg-white/[0.03] border border-white/[0.06] rounded-xl hover:border-white/[0.12] hover:bg-white/[0.04] transition-all">
            {/* Title */}
            <div className="flex items-start justify-between gap-2 mb-1">
              {renaming === board.id ? (
                <div className="flex items-center gap-1 flex-1">
                  <input
                    value={renameValue}
                    onChange={(e) => setRenameValue(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && handleRename(board.id)}
                    className="flex-1 px-2 py-0.5 bg-zinc-800 border border-zinc-600 rounded text-xs text-zinc-200"
                    autoFocus
                  />
                  <button onClick={() => handleRename(board.id)} className="p-1 text-emerald-400"><Check className="w-3 h-3" /></button>
                  <button onClick={() => setRenaming(null)} className="p-1 text-zinc-500"><X className="w-3 h-3" /></button>
                </div>
              ) : (
                <h4 className="text-sm font-semibold text-zinc-200 line-clamp-1 flex-1">{board.title}</h4>
              )}
            </div>

            {/* Idea preview */}
            <p className="text-[11px] text-zinc-500 line-clamp-1 mb-3">{board.idea}</p>

            {/* Stats */}
            <div className="flex items-center gap-3 mb-3 text-[10px] text-zinc-500">
              <span className="flex items-center gap-1"><FileText className="w-3 h-3" />{board.tree?.nodes.length ?? 0} nodes</span>
              {board.critique && <span className="flex items-center gap-1"><MessageSquareWarning className="w-3 h-3" />{board.critique.overallScore}</span>}
              <span>{board.references.length} refs</span>
              <span className="ml-auto">{formatDate(board.updatedAt)}</span>
            </div>

            {/* Actions */}
            <div className="flex items-center gap-1">
              <button onClick={() => handleRestore(board)} className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2 bg-violet-600/20 border border-violet-500/30 text-violet-300 text-xs font-medium rounded-lg hover:bg-violet-600/30 transition-all">
                <ArrowRight className="w-3 h-3" />Open
              </button>
              <button onClick={() => handleDuplicate(board.id)} className="p-2 text-zinc-500 hover:text-zinc-300 hover:bg-white/[0.05] rounded-lg transition-all" title="Duplicate">
                <Copy className="w-3 h-3" />
              </button>
              <button onClick={() => { setRenaming(board.id); setRenameValue(board.title); }} className="p-2 text-zinc-500 hover:text-zinc-300 hover:bg-white/[0.05] rounded-lg transition-all" title="Rename">
                <Pencil className="w-3 h-3" />
              </button>
              <button onClick={() => handleDelete(board.id)} className="p-2 text-zinc-500 hover:text-red-400 hover:bg-white/[0.05] rounded-lg transition-all opacity-0 group-hover:opacity-100" title="Delete">
                <Trash2 className="w-3 h-3" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
