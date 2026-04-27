/**
 * kanbanSlice.ts
 *
 * Architecture decision: We use three separate EntityAdapters
 * (boards, columns, cards) to keep state normalized — no deeply
 * nested objects. Relationships are expressed via ID references:
 *   Board  → columnIds: string[]
 *   Column → cardIds:   string[]
 *   Card   → columnId: string, boardId: string
 *
 * This makes moves O(1) and avoids mutating nested structures.
 * Redux Toolkit's immer integration lets us write "mutating" code
 * that is actually applied immutably under the hood.
 */

import {
  createSlice,
  createEntityAdapter,
  nanoid,
  type PayloadAction,
} from "@reduxjs/toolkit";
import type { RootState } from "@/app/store";

// ─── Types ───────────────────────────────────────────────────────────────────

export type Priority = "low" | "medium" | "high";

export interface Card {
  id: string;
  title: string;
  description: string;
  priority: Priority;
  dueDate: string | null;
  labels: string[];
  columnId: string;
  boardId: string;
  createdAt: string;
}

export interface Column {
  id: string;
  title: string;
  cardIds: string[];
  boardId: string;
  color: string;
}

export interface Board {
  id: string;
  title: string;
  description: string;
  columnIds: string[];
  createdAt: string;
}

export interface KanbanState {
  boards: ReturnType<typeof boardsAdapter.getInitialState>;
  columns: ReturnType<typeof columnsAdapter.getInitialState>;
  cards: ReturnType<typeof cardsAdapter.getInitialState>;
  activeBoardId: string | null;
}

// ─── Entity Adapters ─────────────────────────────────────────────────────────

const boardsAdapter = createEntityAdapter<Board>();
const columnsAdapter = createEntityAdapter<Column>();
const cardsAdapter = createEntityAdapter<Card>();

// ─── Seed Data ───────────────────────────────────────────────────────────────

const DEMO_BOARD_ID = "board-demo";
const COL_TODO = "col-todo";
const COL_DOING = "col-doing";
const COL_DONE = "col-done";

const seedCards: Card[] = [
  {
    id: "card-1", title: "Set up project structure", description: "Initialize Vite, Tailwind, RTK",
    priority: "high", dueDate: "2025-12-01", labels: ["setup"], columnId: COL_DONE, boardId: DEMO_BOARD_ID, createdAt: new Date().toISOString(),
  },
  {
    id: "card-2", title: "Build Kanban board UI", description: "Columns, cards, drag & drop",
    priority: "high", dueDate: "2025-12-05", labels: ["feature"], columnId: COL_DOING, boardId: DEMO_BOARD_ID, createdAt: new Date().toISOString(),
  },
  {
    id: "card-3", title: "GitHub Dashboard", description: "User search, repo list, language chart",
    priority: "medium", dueDate: "2025-12-10", labels: ["feature"], columnId: COL_TODO, boardId: DEMO_BOARD_ID, createdAt: new Date().toISOString(),
  },
  {
    id: "card-4", title: "Write unit tests", description: "RTL tests for slices and components",
    priority: "medium", dueDate: "2025-12-12", labels: ["testing"], columnId: COL_TODO, boardId: DEMO_BOARD_ID, createdAt: new Date().toISOString(),
  },
  {
    id: "card-5", title: "Deploy to Vercel", description: "Set up CI/CD pipeline",
    priority: "low", dueDate: null, labels: ["devops"], columnId: COL_TODO, boardId: DEMO_BOARD_ID, createdAt: new Date().toISOString(),
  },
];

const seedColumns: Column[] = [
  { id: COL_TODO, title: "To Do", cardIds: ["card-3", "card-4", "card-5"], boardId: DEMO_BOARD_ID, color: "#6366f1" },
  { id: COL_DOING, title: "In Progress", cardIds: ["card-2"], boardId: DEMO_BOARD_ID, color: "#f59e0b" },
  { id: COL_DONE, title: "Done", cardIds: ["card-1"], boardId: DEMO_BOARD_ID, color: "#10b981" },
];

const seedBoard: Board = {
  id: DEMO_BOARD_ID,
  title: "DevBoard Project",
  description: "Track the development of this very app!",
  columnIds: [COL_TODO, COL_DOING, COL_DONE],
  createdAt: new Date().toISOString(),
};

// ─── Load/Save from localStorage ─────────────────────────────────────────────

const STORAGE_KEY = "devboard-kanban-v2";

function loadState(): KanbanState | undefined {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : undefined;
  } catch { return undefined; }
}

function buildInitialState(): KanbanState {
  const persisted = loadState();
  if (persisted) return persisted;
  return {
    boards: boardsAdapter.setAll(boardsAdapter.getInitialState(), [seedBoard]),
    columns: columnsAdapter.setAll(columnsAdapter.getInitialState(), seedColumns),
    cards: cardsAdapter.setAll(cardsAdapter.getInitialState(), seedCards),
    activeBoardId: DEMO_BOARD_ID,
  };
}

// ─── Slice ────────────────────────────────────────────────────────────────────

const kanbanSlice = createSlice({
  name: "kanban",
  initialState: buildInitialState(),
  reducers: {
    // ── Board actions ──────────────────────────────────────────────────────
    addBoard(state, action: PayloadAction<{ title: string; description?: string }>) {
      const board: Board = {
        id: nanoid(),
        title: action.payload.title,
        description: action.payload.description ?? "",
        columnIds: [],
        createdAt: new Date().toISOString(),
      };
      boardsAdapter.addOne(state.boards, board);
      state.activeBoardId = board.id;
      persist(state);
    },
    deleteBoard(state, action: PayloadAction<string>) {
      const board = state.boards.entities[action.payload];
      if (!board) return;
      // cascade delete columns and cards
      board.columnIds.forEach((colId) => {
        const col = state.columns.entities[colId];
        if (col) {
          cardsAdapter.removeMany(state.cards, col.cardIds);
          columnsAdapter.removeOne(state.columns, colId);
        }
      });
      boardsAdapter.removeOne(state.boards, action.payload);
      const remaining = state.boards.ids;
      state.activeBoardId = remaining.length > 0 ? (remaining[0] as string) : null;
      persist(state);
    },
    setActiveBoard(state, action: PayloadAction<string>) {
      state.activeBoardId = action.payload;
    },
    renameBoard(state, action: PayloadAction<{ id: string; title: string }>) {
      boardsAdapter.updateOne(state.boards, { id: action.payload.id, changes: { title: action.payload.title } });
      persist(state);
    },

    // ── Column actions ─────────────────────────────────────────────────────
    addColumn(state, action: PayloadAction<{ boardId: string; title: string; color?: string }>) {
      const column: Column = {
        id: nanoid(),
        title: action.payload.title,
        cardIds: [],
        boardId: action.payload.boardId,
        color: action.payload.color ?? "#6366f1",
      };
      columnsAdapter.addOne(state.columns, column);
      const board = state.boards.entities[action.payload.boardId];
      if (board) board.columnIds.push(column.id);
      persist(state);
    },
    deleteColumn(state, action: PayloadAction<string>) {
      const col = state.columns.entities[action.payload];
      if (!col) return;
      cardsAdapter.removeMany(state.cards, col.cardIds);
      columnsAdapter.removeOne(state.columns, action.payload);
      const board = state.boards.entities[col.boardId];
      if (board) board.columnIds = board.columnIds.filter((id) => id !== action.payload);
      persist(state);
    },
    renameColumn(state, action: PayloadAction<{ id: string; title: string }>) {
      columnsAdapter.updateOne(state.columns, { id: action.payload.id, changes: { title: action.payload.title } });
      persist(state);
    },

    // ── Card actions ───────────────────────────────────────────────────────
    addCard(state, action: PayloadAction<Omit<Card, "id" | "createdAt">>) {
      const card: Card = {
        ...action.payload,
        id: nanoid(),
        createdAt: new Date().toISOString(),
      };
      cardsAdapter.addOne(state.cards, card);
      const col = state.columns.entities[card.columnId];
      if (col) col.cardIds.push(card.id);
      persist(state);
    },
    updateCard(state, action: PayloadAction<{ id: string; changes: Partial<Card> }>) {
      cardsAdapter.updateOne(state.cards, action.payload);
      persist(state);
    },
    deleteCard(state, action: PayloadAction<string>) {
      const card = state.cards.entities[action.payload];
      if (!card) return;
      const col = state.columns.entities[card.columnId];
      if (col) col.cardIds = col.cardIds.filter((id) => id !== action.payload);
      cardsAdapter.removeOne(state.cards, action.payload);
      persist(state);
    },

    // ── Drag & Drop ────────────────────────────────────────────────────────
    moveCard(
      state,
      action: PayloadAction<{
        cardId: string;
        fromColumnId: string;
        toColumnId: string;
        toIndex: number;
      }>
    ) {
      const { cardId, fromColumnId, toColumnId, toIndex } = action.payload;
      const fromCol = state.columns.entities[fromColumnId];
      const toCol = state.columns.entities[toColumnId];
      const card = state.cards.entities[cardId];
      if (!fromCol || !toCol || !card) return;

      fromCol.cardIds = fromCol.cardIds.filter((id) => id !== cardId);
      toCol.cardIds.splice(toIndex, 0, cardId);
      card.columnId = toColumnId;
      persist(state);
    },
    reorderColumns(
      state,
      action: PayloadAction<{ boardId: string; fromIndex: number; toIndex: number }>
    ) {
      const { boardId, fromIndex, toIndex } = action.payload;
      const board = state.boards.entities[boardId];
      if (!board) return;
      const [moved] = board.columnIds.splice(fromIndex, 1);
      board.columnIds.splice(toIndex, 0, moved);
      persist(state);
    },
  },
});

// Persist to localStorage after every mutation
function persist(state: KanbanState) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch { /* quota exceeded or SSR */ }
}

export const {
  addBoard, deleteBoard, setActiveBoard, renameBoard,
  addColumn, deleteColumn, renameColumn,
  addCard, updateCard, deleteCard,
  moveCard, reorderColumns,
} = kanbanSlice.actions;

// ─── Selectors ────────────────────────────────────────────────────────────────

export const { selectAll: selectAllBoards, selectById: selectBoardById } =
  boardsAdapter.getSelectors((s: RootState) => s.kanban.boards);

export const { selectAll: selectAllColumns, selectById: selectColumnById } =
  columnsAdapter.getSelectors((s: RootState) => s.kanban.columns);

export const { selectAll: selectAllCards, selectById: selectCardById } =
  cardsAdapter.getSelectors((s: RootState) => s.kanban.cards);

export const selectActiveBoardId = (s: RootState) => s.kanban.activeBoardId;

export const selectBoardColumns = (boardId: string) => (s: RootState) => {
  const board = s.kanban.boards.entities[boardId];
  if (!board) return [];
  return board.columnIds
    .map((id) => s.kanban.columns.entities[id])
    .filter(Boolean) as Column[];
};

export const selectColumnCards = (columnId: string) => (s: RootState) => {
  const col = s.kanban.columns.entities[columnId];
  if (!col) return [];
  return col.cardIds
    .map((id) => s.kanban.cards.entities[id])
    .filter(Boolean) as Card[];
};

export default kanbanSlice.reducer;
