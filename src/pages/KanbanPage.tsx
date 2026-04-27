import { useState } from "react";
import { useAppSelector } from "@/app/hooks";
import { selectActiveBoardId } from "@/features/kanban/slices/kanbanSlice";
import { BoardSidebar } from "@/features/kanban/components/BoardSidebar";
import { KanbanBoard } from "@/features/kanban/components/KanbanBoard";
import { PanelLeft } from "lucide-react";

export function KanbanPage() {
  const activeBoardId = useAppSelector(selectActiveBoardId);
  const [sidebarOpen, setSidebarOpen] = useState(true);

  return (
    <div className="flex h-[calc(100vh-3.5rem)] overflow-hidden">
      {/* Sidebar */}
      <aside
        className={`${
          sidebarOpen ? "w-60" : "w-0"
        } transition-all duration-200 overflow-hidden flex-shrink-0 bg-white dark:bg-gray-900 border-r border-gray-200 dark:border-gray-800`}
      >
        <div className="w-60 h-full">
          <BoardSidebar />
        </div>
      </aside>

      {/* Main area */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Toolbar */}
        <div className="h-10 flex items-center px-3 gap-2 border-b border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 shrink-0">
          <button
            onClick={() => setSidebarOpen((p) => !p)}
            className="p-1 rounded hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-400"
            aria-label="Toggle sidebar"
          >
            <PanelLeft className="h-4 w-4" />
          </button>
          <span className="text-xs text-gray-400">
            {activeBoardId ? "Drag cards between columns" : "Select or create a board →"}
          </span>
        </div>

        {/* Board */}
        <div className="flex-1 overflow-auto p-4">
          {activeBoardId ? (
            <KanbanBoard />
          ) : (
            <div className="flex items-center justify-center h-full text-gray-400 text-sm">
              No board selected. Create one from the sidebar.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
