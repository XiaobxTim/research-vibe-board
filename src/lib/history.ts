import { SavedBoard } from "@/types/research";

const BOARDS_KEY = "research-vibe-board:saved-boards";
const ACTIVE_KEY = "research-vibe-board:active-board-id";
export const MAX_BOARDS = 50;

export function loadBoards(): SavedBoard[] {
  try {
    const raw = localStorage.getItem(BOARDS_KEY);
    if (!raw) return [];
    return JSON.parse(raw) as SavedBoard[];
  } catch {
    return [];
  }
}

export function saveBoards(boards: SavedBoard[]): void {
  try {
    localStorage.setItem(BOARDS_KEY, JSON.stringify(boards.slice(0, MAX_BOARDS)));
  } catch { /* quota */ }
}

export function getBoard(id: string): SavedBoard | undefined {
  return loadBoards().find((b) => b.id === id);
}

export function saveBoard(board: SavedBoard): void {
  const boards = loadBoards();
  const idx = boards.findIndex((b) => b.id === board.id);
  const updated = { ...board, updatedAt: new Date().toISOString() };
  if (idx >= 0) {
    boards[idx] = updated;
  } else {
    boards.unshift(updated);
  }
  saveBoards(boards);
}

export function deleteBoard(id: string): void {
  saveBoards(loadBoards().filter((b) => b.id !== id));
  if (getActiveBoardId() === id) setActiveBoardId(null);
}

export function duplicateBoard(id: string): SavedBoard | undefined {
  const board = getBoard(id);
  if (!board) return undefined;
  const newBoard: SavedBoard = {
    ...JSON.parse(JSON.stringify(board)),
    id: `board-${Date.now()}`,
    title: `${board.title} (Copy)`,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
  saveBoard(newBoard);
  return newBoard;
}

export function renameBoard(id: string, newTitle: string): void {
  const boards = loadBoards();
  const board = boards.find((b) => b.id === id);
  if (board) {
    board.title = newTitle;
    board.updatedAt = new Date().toISOString();
    saveBoards(boards);
  }
}

export function getActiveBoardId(): string | null {
  try {
    return localStorage.getItem(ACTIVE_KEY);
  } catch {
    return null;
  }
}

export function setActiveBoardId(id: string | null): void {
  try {
    if (id) localStorage.setItem(ACTIVE_KEY, id);
    else localStorage.removeItem(ACTIVE_KEY);
  } catch { /* ignore */ }
}

// Migration: convert old single-board format to SavedBoard
export function migrateLegacyData(): void {
  try {
    const oldTree = localStorage.getItem("research-vibe-board:tree");
    if (!oldTree) return;

    const existing = loadBoards();
    if (existing.length > 0) return; // Already migrated

    const tree = JSON.parse(oldTree);
    const critiqueRaw = localStorage.getItem("research-vibe-board:critique");
    const artifactsRaw = localStorage.getItem("research-vibe-board:artifacts");
    const ctxRaw = localStorage.getItem("research-vibe-board:researchContext");

    const board: SavedBoard = {
      id: tree.id ?? `board-legacy-${Date.now()}`,
      title: tree.idea ? tree.idea.slice(0, 80) : "Legacy Board",
      idea: tree.idea ?? "",
      createdAt: tree.createdAt ?? new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      tree,
      critique: critiqueRaw ? JSON.parse(critiqueRaw) : null,
      artifacts: artifactsRaw ? JSON.parse(artifactsRaw) : [],
      researchContext: ctxRaw ? JSON.parse(ctxRaw) : null,
      references: [],
    };

    saveBoard(board);
    setActiveBoardId(board.id);
    console.log("Migrated legacy board to SavedBoard format");
  } catch {
    console.warn("Legacy migration skipped");
  }
}
