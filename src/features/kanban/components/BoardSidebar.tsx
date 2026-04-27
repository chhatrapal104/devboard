import { useState } from "react";
import { useAppDispatch, useAppSelector } from "@/app/hooks";
import {
  selectAllBoards, selectActiveBoardId, setActiveBoard,
  addBoard, deleteBoard, renameBoard,
} from "../slices/kanbanSlice";
import { Plus, Trash2, LayoutDashboard, Check, X } from "lucide-react";

export function BoardSidebar() {
  const dispatch = useAppDispatch();
  const boards = useAppSelector(selectAllBoards);
  const activeBoardId = useAppSelector(selectActiveBoardId);
  const [showAdd, setShowAdd] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState("");

  function handleAdd() {
    if (!newTitle.trim()) return;
    dispatch(addBoard({ title: newTitle.trim() }));
    setNewTitle("");
    setShowAdd(false);
  }

  function startEdit(id: string, current: string) {
    setEditingId(id);
    setEditTitle(current);
  }

  function saveEdit() {
    if (editingId && editTitle.trim()) dispatch(renameBoard({ id: editingId, title: editTitle.trim() }));
    setEditingId(null);
  }

  return (
    <aside className="w-60 shrink-0 bg-white dark:bg-gray-800 border-r border-gray-200 dark:border-gray-700 flex flex-col h-[calc(100vh-4rem)]">
      <div className="p-4 border-b border-gray-100 dark:border-gray-700">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Boards</h3>
          <button
            onClick={() => setShowAdd(true)}
            className="p-1 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg text-gray-400 hover:text-primary-600 transition-colors"
          >
            <Plus className="h-4 w-4" />
          </button>
        </div>

        {showAdd && (
          <div className="mt-2">
            <input
              autoFocus
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              onKeyDown={(e) => { if (e.key === "Enter") handleAdd(); if (e.key === "Escape") setShowAdd(false); }}
              placeholder="Board name…"
              className="w-full px-2 py-1.5 text-sm bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-lg outline-none focus:ring-2 focus:ring-primary-500"
            />
            <div className="flex gap-1 mt-1.5">
              <button onClick={handleAdd} className="p-1 bg-primary-600 text-white rounded-md hover:bg-primary-700">
                <Check className="h-3.5 w-3.5" />
              </button>
              <button onClick={() => setShowAdd(false)} className="p-1 text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-md">
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        )}
      </div>

      <nav className="flex-1 overflow-y-auto p-2 space-y-0.5 scrollbar-thin">
        {boards.map((board) => (
          <div
            key={board.id}
            className={`
              group flex items-center gap-2 px-3 py-2 rounded-lg cursor-pointer transition-colors
              ${board.id === activeBoardId
                ? "bg-primary-50 dark:bg-primary-900/30 text-primary-700 dark:text-primary-300"
                : "text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700/50"
              }
            `}
            onClick={() => dispatch(setActiveBoard(board.id))}
          >
            <LayoutDashboard className="h-4 w-4 shrink-0" />
            {editingId === board.id ? (
              <input
                autoFocus
                value={editTitle}
                onChange={(e) => setEditTitle(e.target.value)}
                onKeyDown={(e) => { if (e.key === "Enter") saveEdit(); if (e.key === "Escape") setEditingId(null); }}
                onBlur={saveEdit}
                onClick={(e) => e.stopPropagation()}
                className="flex-1 bg-transparent border-b border-primary-500 outline-none text-sm"
              />
            ) : (
              <span
                className="flex-1 text-sm font-medium truncate"
                onDoubleClick={(e) => { e.stopPropagation(); startEdit(board.id, board.title); }}
              >
                {board.title}
              </span>
            )}
            <button
              onClick={(e) => { e.stopPropagation(); dispatch(deleteBoard(board.id)); }}
              className="opacity-0 group-hover:opacity-100 p-0.5 text-gray-300 hover:text-red-500 transition-all shrink-0"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          </div>
        ))}
      </nav>
    </aside>
  );
}
