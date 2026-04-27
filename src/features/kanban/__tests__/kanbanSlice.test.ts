import { describe, it, expect, beforeEach } from "vitest";
import { configureStore } from "@reduxjs/toolkit";
import kanbanReducer, {
  addBoard,
  deleteBoard,
  renameBoard,
  setActiveBoard,
  addColumn,
  deleteColumn,
  renameColumn,
  addCard,
  updateCard,
  deleteCard,
  moveCard,
  reorderColumns,
  selectActiveBoardId,
  selectBoardColumns,
  selectColumnCards,
} from "../slices/kanbanSlice";

// ─── Helper: fresh store with NO persisted state ──────────────────────────────
function makeStore() {
  // Clear localStorage so seed data doesn't pollute tests
  localStorage.clear();
  return configureStore({
    reducer: { kanban: kanbanReducer },
  });
}

type Store = ReturnType<typeof makeStore>;
const getActiveBoardId = (store: Store) => selectActiveBoardId(store.getState());
const getBoardCols = (store: Store, boardId: string) =>
  selectBoardColumns(boardId)(store.getState());
const getColCards = (store: Store, colId: string) =>
  selectColumnCards(colId)(store.getState());

// ─── Boards ───────────────────────────────────────────────────────────────────

describe("boards", () => {
  it("adds a board and sets it as active", () => {
    const store = makeStore();
    store.dispatch(addBoard({ title: "My Board" }));
    const state = store.getState().kanban;
    const boards = Object.values(state.boards.entities);
    expect(boards).toHaveLength(1);
    expect(boards[0]?.title).toBe("My Board");
    expect(state.activeBoardId).toBe(boards[0]?.id);
  });

  it("adds multiple boards", () => {
    const store = makeStore();
    store.dispatch(addBoard({ title: "Alpha" }));
    store.dispatch(addBoard({ title: "Beta" }));
    expect(Object.keys(store.getState().kanban.boards.entities)).toHaveLength(2);
  });

  it("deletes a board and clears activeBoardId when only board", () => {
    const store = makeStore();
    store.dispatch(addBoard({ title: "Solo Board" }));
    const id = getActiveBoardId(store)!;
    store.dispatch(deleteBoard(id));
    expect(store.getState().kanban.activeBoardId).toBeNull();
    expect(store.getState().kanban.boards.entities[id]).toBeUndefined();
  });

  it("deletes a board and switches active to remaining board", () => {
    const store = makeStore();
    store.dispatch(addBoard({ title: "Board A" }));
    const idA = getActiveBoardId(store)!;
    store.dispatch(addBoard({ title: "Board B" }));
    store.dispatch(deleteBoard(getActiveBoardId(store)!)); // delete Board B
    expect(getActiveBoardId(store)).toBe(idA);
  });

  it("renames a board", () => {
    const store = makeStore();
    store.dispatch(addBoard({ title: "Old Name" }));
    const id = getActiveBoardId(store)!;
    store.dispatch(renameBoard({ id, title: "New Name" }));
    expect(store.getState().kanban.boards.entities[id]?.title).toBe("New Name");
  });

  it("switches active board", () => {
    const store = makeStore();
    store.dispatch(addBoard({ title: "Board 1" }));
    const id1 = getActiveBoardId(store)!;
    store.dispatch(addBoard({ title: "Board 2" }));
    // Board 2 is now active; switch back
    store.dispatch(setActiveBoard(id1));
    expect(getActiveBoardId(store)).toBe(id1);
  });
});

// ─── Columns ──────────────────────────────────────────────────────────────────

describe("columns", () => {
  let store: Store;
  let boardId: string;

  beforeEach(() => {
    store = makeStore();
    store.dispatch(addBoard({ title: "Test Board" }));
    boardId = getActiveBoardId(store)!;
  });

  it("adds a column to the active board", () => {
    store.dispatch(addColumn({ boardId, title: "To Do" }));
    const cols = getBoardCols(store, boardId);
    expect(cols).toHaveLength(1);
    expect(cols[0].title).toBe("To Do");
  });

  it("board.columnIds tracks added columns in order", () => {
    store.dispatch(addColumn({ boardId, title: "Col A" }));
    store.dispatch(addColumn({ boardId, title: "Col B" }));
    const cols = getBoardCols(store, boardId);
    expect(cols.map((c) => c.title)).toEqual(["Col A", "Col B"]);
  });

  it("deletes a column and removes from board.columnIds", () => {
    store.dispatch(addColumn({ boardId, title: "In Progress" }));
    const colId = getBoardCols(store, boardId)[0].id;
    store.dispatch(deleteColumn(colId));
    expect(getBoardCols(store, boardId)).toHaveLength(0);
    expect(store.getState().kanban.columns.entities[colId]).toBeUndefined();
  });

  it("renames a column", () => {
    store.dispatch(addColumn({ boardId, title: "Draft" }));
    const colId = getBoardCols(store, boardId)[0].id;
    store.dispatch(renameColumn({ id: colId, title: "Review" }));
    expect(store.getState().kanban.columns.entities[colId]?.title).toBe("Review");
  });

  it("reorders columns via reorderColumns", () => {
    store.dispatch(addColumn({ boardId, title: "First" }));
    store.dispatch(addColumn({ boardId, title: "Second" }));
    store.dispatch(addColumn({ boardId, title: "Third" }));
    // Move "First" (index 0) to end (index 2)
    store.dispatch(reorderColumns({ boardId, fromIndex: 0, toIndex: 2 }));
    const titles = getBoardCols(store, boardId).map((c) => c.title);
    expect(titles[2]).toBe("First");
  });
});

// ─── Cards ────────────────────────────────────────────────────────────────────

describe("cards", () => {
  let store: Store;
  let boardId: string;
  let columnId: string;

  beforeEach(() => {
    store = makeStore();
    store.dispatch(addBoard({ title: "Test Board" }));
    boardId = getActiveBoardId(store)!;
    store.dispatch(addColumn({ boardId, title: "To Do" }));
    columnId = getBoardCols(store, boardId)[0].id;
  });

  function addTestCard(title = "Test Card") {
    store.dispatch(
      addCard({
        title,
        description: "",
        priority: "medium",
        dueDate: null,
        labels: [],
        columnId,
        boardId,
      })
    );
    return getColCards(store, columnId).find((c) => c.title === title)!;
  }

  it("adds a card to a column", () => {
    addTestCard("Fix bug");
    const cards = getColCards(store, columnId);
    expect(cards).toHaveLength(1);
    expect(cards[0].title).toBe("Fix bug");
  });

  it("card appears in column.cardIds", () => {
    const card = addTestCard("My Card");
    const col = store.getState().kanban.columns.entities[columnId]!;
    expect(col.cardIds).toContain(card.id);
  });

  it("updates card fields", () => {
    const card = addTestCard("Write tests");
    store.dispatch(
      updateCard({ id: card.id, changes: { priority: "high", description: "Add RTL tests" } })
    );
    const updated = store.getState().kanban.cards.entities[card.id]!;
    expect(updated.priority).toBe("high");
    expect(updated.description).toBe("Add RTL tests");
  });

  it("updates card labels", () => {
    const card = addTestCard("Label test");
    store.dispatch(updateCard({ id: card.id, changes: { labels: ["frontend", "urgent"] } }));
    expect(store.getState().kanban.cards.entities[card.id]?.labels).toEqual(["frontend", "urgent"]);
  });

  it("deletes a card and removes from column.cardIds", () => {
    const card = addTestCard("To remove");
    store.dispatch(deleteCard(card.id));
    expect(getColCards(store, columnId)).toHaveLength(0);
    expect(store.getState().kanban.cards.entities[card.id]).toBeUndefined();
  });

  it("moves a card to a different column", () => {
    store.dispatch(addColumn({ boardId, title: "Done" }));
    const doneColId = getBoardCols(store, boardId)[1].id;

    const card = addTestCard("Migrate me");

    store.dispatch(
      moveCard({ cardId: card.id, fromColumnId: columnId, toColumnId: doneColId, toIndex: 0 })
    );

    expect(getColCards(store, columnId)).toHaveLength(0);
    expect(getColCards(store, doneColId)[0].id).toBe(card.id);
    expect(store.getState().kanban.cards.entities[card.id]?.columnId).toBe(doneColId);
  });

  it("moveCard preserves toIndex position", () => {
    store.dispatch(addColumn({ boardId, title: "Done" }));
    const doneColId = getBoardCols(store, boardId)[1].id;

    // Add two existing cards to Done
    store.dispatch(addCard({ title: "Existing A", description: "", priority: "low", dueDate: null, labels: [], columnId: doneColId, boardId }));
    store.dispatch(addCard({ title: "Existing B", description: "", priority: "low", dueDate: null, labels: [], columnId: doneColId, boardId }));

    const card = addTestCard("Insert at 1");
    store.dispatch(moveCard({ cardId: card.id, fromColumnId: columnId, toColumnId: doneColId, toIndex: 1 }));

    expect(getColCards(store, doneColId)[1].id).toBe(card.id);
  });

  it("cascade-deletes all column cards when column is deleted", () => {
    addTestCard("Card 1");
    addTestCard("Card 2");
    const cardIds = getColCards(store, columnId).map((c) => c.id);
    expect(cardIds).toHaveLength(2);

    store.dispatch(deleteColumn(columnId));
    cardIds.forEach((id) => {
      expect(store.getState().kanban.cards.entities[id]).toBeUndefined();
    });
  });

  it("cascade-deletes all columns and cards when board is deleted", () => {
    addTestCard("Card A");
    addTestCard("Card B");
    const cardIds = getColCards(store, columnId).map((c) => c.id);

    store.dispatch(deleteBoard(boardId));

    expect(store.getState().kanban.columns.entities[columnId]).toBeUndefined();
    cardIds.forEach((id) => {
      expect(store.getState().kanban.cards.entities[id]).toBeUndefined();
    });
  });
});
