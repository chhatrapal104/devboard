import { useState } from "react";
import {
  DndContext,
  DragOverlay,
  PointerSensor,
  useSensor,
  useSensors,
  type DragStartEvent,
  type DragEndEvent,
  type DragOverEvent,
} from "@dnd-kit/core";
import { SortableContext, horizontalListSortingStrategy } from "@dnd-kit/sortable";
import { useAppDispatch, useAppSelector } from "@/app/hooks";
import {
  selectActiveBoardId,
  selectBoardById,
  selectBoardColumns,
  moveCard,
  reorderColumns,
  addColumn,
} from "../slices/kanbanSlice";
import { KanbanColumn } from "./KanbanColumn";
import { KanbanCard } from "./KanbanCard";
import { Plus } from "lucide-react";

export function KanbanBoard() {
  const dispatch = useAppDispatch();
  const activeBoardId = useAppSelector(selectActiveBoardId);
  const board = useAppSelector((s) =>
    activeBoardId ? selectBoardById(s, activeBoardId) : undefined
  );
  const columns = useAppSelector(
    activeBoardId ? selectBoardColumns(activeBoardId) : () => []
  );

  const [activeCardId, setActiveCardId] = useState<string | null>(null);
  const [activeCardColumnId, setActiveCardColumnId] = useState<string | null>(null);
  const [newColTitle, setNewColTitle] = useState("");
  const [showAddCol, setShowAddCol] = useState(false);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } })
  );

  if (!board || !activeBoardId) {
    return (
      <div className="flex items-center justify-center h-64 text-gray-400 dark:text-gray-600">
        <p>No board selected. Create one from the sidebar.</p>
      </div>
    );
  }

  function handleDragStart(event: DragStartEvent) {
    const { active } = event;
    if (active.data.current?.type === "card") {
      setActiveCardId(active.id as string);
      setActiveCardColumnId(active.data.current.columnId);
    }
  }

  function handleDragOver(event: DragOverEvent) {
    const { active, over } = event;
    if (!over || active.id === over.id) return;
    const activeType = active.data.current?.type;
    if (activeType !== "card") return;

    const overColumnId =
      over.data.current?.type === "column"
        ? (over.id as string)
        : over.data.current?.columnId;

    if (overColumnId && activeCardColumnId && overColumnId !== activeCardColumnId) {
      const toCol = columns.find((c) => c.id === overColumnId);
      if (!toCol) return;
      dispatch(
        moveCard({
          cardId: active.id as string,
          fromColumnId: activeCardColumnId,
          toColumnId: overColumnId,
          toIndex: toCol.cardIds.length,
        })
      );
      setActiveCardColumnId(overColumnId);
    }
  }

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    setActiveCardId(null);
    setActiveCardColumnId(null);
    if (!over || active.id === over.id) return;

    // Column reorder
    if (active.data.current?.type === "column" && over.data.current?.type === "column") {
      const fromIdx = columns.findIndex((c) => c.id === active.id);
      const toIdx = columns.findIndex((c) => c.id === over.id);
      if (fromIdx !== -1 && toIdx !== -1) {
        dispatch(reorderColumns({ boardId: activeBoardId, fromIndex: fromIdx, toIndex: toIdx }));
      }
    }

    // Card drop into specific position within column
    if (active.data.current?.type === "card" && over.data.current?.type === "card") {
      const fromColId = active.data.current.columnId as string;
      const toColId = over.data.current.columnId as string;
      const toCol = columns.find((c) => c.id === toColId);
      if (!toCol) return;
      const toIdx = toCol.cardIds.indexOf(over.id as string);
      dispatch(
        moveCard({
          cardId: active.id as string,
          fromColumnId: fromColId,
          toColumnId: toColId,
          toIndex: toIdx >= 0 ? toIdx : toCol.cardIds.length,
        })
      );
    }
  }

  function handleAddColumn() {
    if (!newColTitle.trim()) return;
    dispatch(addColumn({ boardId: activeBoardId, title: newColTitle.trim() }));
    setNewColTitle("");
    setShowAddCol(false);
  }

  return (
    <DndContext sensors={sensors} onDragStart={handleDragStart} onDragOver={handleDragOver} onDragEnd={handleDragEnd}>
      <div className="flex gap-4 overflow-x-auto pb-4 min-h-[calc(100vh-12rem)] scrollbar-thin items-start">
        <SortableContext items={columns.map((c) => c.id)} strategy={horizontalListSortingStrategy}>
          {columns.map((col) => (
            <KanbanColumn key={col.id} column={col} />
          ))}
        </SortableContext>

        {/* Add column */}
        {showAddCol ? (
          <div className="w-72 shrink-0 bg-white dark:bg-gray-800 rounded-xl p-3 border border-gray-200 dark:border-gray-700 shadow-sm">
            <input
              autoFocus
              value={newColTitle}
              onChange={(e) => setNewColTitle(e.target.value)}
              onKeyDown={(e) => { if (e.key === "Enter") handleAddColumn(); if (e.key === "Escape") setShowAddCol(false); }}
              placeholder="Column title…"
              className="w-full px-3 py-2 rounded-lg border border-gray-200 dark:border-gray-600 bg-transparent text-sm outline-none focus:ring-2 focus:ring-primary-500"
            />
            <div className="flex gap-2 mt-2">
              <button onClick={handleAddColumn} className="flex-1 py-1.5 bg-primary-600 hover:bg-primary-700 text-white rounded-lg text-sm font-medium transition-colors">
                Add
              </button>
              <button onClick={() => setShowAddCol(false)} className="flex-1 py-1.5 text-sm text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors">
                Cancel
              </button>
            </div>
          </div>
        ) : (
          <button
            onClick={() => setShowAddCol(true)}
            className="w-72 shrink-0 h-12 flex items-center gap-2 px-4 rounded-xl border-2 border-dashed border-gray-300 dark:border-gray-600 text-gray-400 hover:text-primary-600 hover:border-primary-400 transition-colors"
          >
            <Plus className="h-4 w-4" />
            <span className="text-sm font-medium">Add column</span>
          </button>
        )}
      </div>

      <DragOverlay>
        {activeCardId ? <KanbanCard cardId={activeCardId} isDragging /> : null}
      </DragOverlay>
    </DndContext>
  );
}
