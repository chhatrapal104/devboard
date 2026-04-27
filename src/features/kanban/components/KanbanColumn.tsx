import { useState } from "react";
import { useSortable, SortableContext, verticalListSortingStrategy } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { useAppDispatch, useAppSelector } from "@/app/hooks";
import { deleteColumn, renameColumn, addCard, selectColumnCards, type Column } from "../slices/kanbanSlice";
import { KanbanCard } from "./KanbanCard";
import { MoreHorizontal, Plus, Trash2, Check, X } from "lucide-react";

interface Props { column: Column }

export function KanbanColumn({ column }: Props) {
  const dispatch = useAppDispatch();
  const cards = useAppSelector(selectColumnCards(column.id));

  const [isEditingTitle, setIsEditingTitle] = useState(false);
  const [titleInput, setTitleInput] = useState(column.title);
  const [showMenu, setShowMenu] = useState(false);
  const [showAddCard, setShowAddCard] = useState(false);
  const [newCardTitle, setNewCardTitle] = useState("");

  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: column.id,
    data: { type: "column" },
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.4 : 1,
  };

  function handleRename() {
    if (titleInput.trim()) dispatch(renameColumn({ id: column.id, title: titleInput.trim() }));
    setIsEditingTitle(false);
  }

  function handleAddCard() {
    if (!newCardTitle.trim()) return;
    dispatch(addCard({
      title: newCardTitle.trim(),
      description: "",
      priority: "medium",
      dueDate: null,
      labels: [],
      columnId: column.id,
      boardId: column.boardId,
    }));
    setNewCardTitle("");
    setShowAddCard(false);
  }

  return (
    <div ref={setNodeRef} style={style} className="w-72 shrink-0 flex flex-col">
      {/* Column Header */}
      <div
        {...attributes}
        {...listeners}
        className="flex items-center justify-between px-3 py-2.5 bg-white dark:bg-gray-800 rounded-t-xl border border-b-0 border-gray-200 dark:border-gray-700 cursor-grab active:cursor-grabbing"
      >
        <div className="flex items-center gap-2 flex-1 min-w-0">
          <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: column.color }} />
          {isEditingTitle ? (
            <input
              autoFocus
              value={titleInput}
              onChange={(e) => setTitleInput(e.target.value)}
              onKeyDown={(e) => { if (e.key === "Enter") handleRename(); if (e.key === "Escape") setIsEditingTitle(false); }}
              onBlur={handleRename}
              className="flex-1 text-sm font-semibold bg-transparent border-b border-primary-500 outline-none"
            />
          ) : (
            <span
              onDoubleClick={() => setIsEditingTitle(true)}
              className="text-sm font-semibold text-gray-700 dark:text-gray-200 truncate cursor-text"
            >
              {column.title}
            </span>
          )}
          <span className="text-xs bg-gray-100 dark:bg-gray-700 text-gray-500 dark:text-gray-400 rounded-full px-1.5 py-0.5 shrink-0">
            {cards.length}
          </span>
        </div>

        <div className="relative ml-1" onMouseLeave={() => setShowMenu(false)}>
          <button onMouseEnter={() => setShowMenu(true)} className="p-1 rounded hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-400">
            <MoreHorizontal className="h-4 w-4" />
          </button>
          {showMenu && (
            <div className="absolute right-0 top-7 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg shadow-lg z-20 w-36">
              <button
                onClick={() => { setIsEditingTitle(true); setShowMenu(false); }}
                className="w-full flex items-center gap-2 px-3 py-2 text-sm hover:bg-gray-50 dark:hover:bg-gray-700"
              >
                <Check className="h-3.5 w-3.5" /> Rename
              </button>
              <button
                onClick={() => { dispatch(deleteColumn(column.id)); }}
                className="w-full flex items-center gap-2 px-3 py-2 text-sm text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20"
              >
                <Trash2 className="h-3.5 w-3.5" /> Delete
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Cards */}
      <div className="flex-1 bg-gray-50 dark:bg-gray-800/50 border border-t-0 border-b-0 border-gray-200 dark:border-gray-700 p-2 flex flex-col gap-2 min-h-[4rem]">
        <SortableContext items={cards.map((c) => c.id)} strategy={verticalListSortingStrategy}>
          {cards.map((card) => (
            <KanbanCard key={card.id} cardId={card.id} />
          ))}
        </SortableContext>
      </div>

      {/* Add Card Footer */}
      <div className="bg-white dark:bg-gray-800 rounded-b-xl border border-t-0 border-gray-200 dark:border-gray-700 p-2">
        {showAddCard ? (
          <>
            <textarea
              autoFocus
              value={newCardTitle}
              onChange={(e) => setNewCardTitle(e.target.value)}
              onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); handleAddCard(); } if (e.key === "Escape") setShowAddCard(false); }}
              placeholder="Card title…"
              rows={2}
              className="w-full px-2 py-1.5 text-sm bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-lg outline-none focus:ring-2 focus:ring-primary-500 resize-none"
            />
            <div className="flex gap-1.5 mt-1.5">
              <button onClick={handleAddCard} className="p-1 bg-primary-600 text-white rounded-md hover:bg-primary-700">
                <Check className="h-3.5 w-3.5" />
              </button>
              <button onClick={() => setShowAddCard(false)} className="p-1 text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-md">
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          </>
        ) : (
          <button
            onClick={() => setShowAddCard(true)}
            className="w-full flex items-center gap-1.5 px-2 py-1.5 text-sm text-gray-400 hover:text-primary-600 hover:bg-primary-50 dark:hover:bg-primary-900/20 rounded-lg transition-colors"
          >
            <Plus className="h-3.5 w-3.5" />
            Add card
          </button>
        )}
      </div>
    </div>
  );
}
