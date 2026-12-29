import { create } from 'zustand';
import { Board } from '@/lib/types';
import { taskDB } from '@/lib/utils/database';
import { useTaskStore } from './taskStore';
import { useSettingsStore } from './settingsStore';
import { ExportData } from '@/lib/utils/exportImport';
import { sanitizeBoardData } from '@/lib/utils/security';
import { logger } from '@/lib/utils/logger';
import {
  validateBoardName,
  checkDuplicateBoardName,
  calculateNextOrder,
  createBoardObject,
  persistBoard,
  reorderBoards,
  persistBoardOrders,
  assignMissingOrders,
  assignMissingIcons,
  createDefaultBoard,
  deserializeBoardDates,
  selectCurrentBoard,
} from '@/lib/utils/boardHelpers';
import {
  createExportBoards,
  createImportBoards,
  createBulkAddBoards,
} from './boardStore.importActions';

/**
 * Loads boards from database, creating default board if none exist
 */
async function loadAndEnsureDefaultBoard(): Promise<Board[]> {
  let boardsData = await taskDB.getBoards();

  if (boardsData.length === 0) {
    const defaultBoardData = createDefaultBoard();
    await taskDB.addBoard(defaultBoardData);
    boardsData = [defaultBoardData];
  }

  return boardsData;
}

/**
 * Processes boards by assigning missing orders, backfilling icon/dot
 * fields on legacy boards, and deserializing dates.
 */
async function processAndOrderBoards(boardsData: Board[]): Promise<Board[]> {
  const { boards: boardsWithOrder, needsUpdate: needsOrderUpdate } = assignMissingOrders(boardsData);
  const { boards: boardsWithIcons, needsUpdate: needsIconUpdate } = assignMissingIcons(boardsWithOrder);

  if (needsOrderUpdate || needsIconUpdate) {
    await persistBoardOrders(boardsWithIcons);
  }

  return boardsWithIcons.map(deserializeBoardDates);
}

/**
 * Restores current board selection from settings
 */
async function restoreCurrentBoard(processedBoards: Board[]): Promise<string | null> {
  const settings = await taskDB.getSettings();
  return selectCurrentBoard(processedBoards, settings?.currentBoardId);
}

interface BoardState {
  boards: Board[];
  currentBoardId: string | null;
  isLoading: boolean;
  error: string | null;
}

interface BoardActions {
  // State management
  setBoards: (boards: Board[]) => void;
  setCurrentBoard: (boardId: string) => Promise<void>;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  
  // Board operations
  addBoard: (board: Omit<Board, 'id' | 'createdAt' | 'updatedAt'>) => Promise<void>;
  updateBoard: (boardId: string, updates: Partial<Board>) => Promise<void>;
  deleteBoard: (boardId: string) => Promise<void>;
  duplicateBoard: (boardId: string) => Promise<void>;
  reorderBoard: (boardId: string, direction: 'up' | 'down') => Promise<void>;
  
  // Board selection
  selectBoard: (boardId: string) => Promise<void>;
  getCurrentBoard: () => Board | null;
  
  // Import/Export operations
  exportBoards: (options?: { includeArchived: boolean }) => ExportData;
  importBoards: (boards: Board[]) => Promise<void>;
  bulkAddBoards: (boards: Board[]) => Promise<void>;
  
  // Store initialization
  initializeBoards: () => Promise<void>;
}

// Guard against concurrent initializeBoards calls (e.g. React StrictMode double
// invocation or overlapping mount effects) creating duplicate default boards.
let initializeBoardsPromise: Promise<void> | null = null;

// Use satisfies operator (TS 5.0+) for type-safe initial state
const initialState = {
  boards: [],
  currentBoardId: null,
  isLoading: false,
  error: null,
} satisfies BoardState;

export const useBoardStore = create<BoardState & BoardActions>((set, get) => ({
  ...initialState,

        setBoards: (boards) => set({ boards }),
        setCurrentBoard: async (boardId) => {
          set({ currentBoardId: boardId });

          try {
            // settingsStore is the single owner of Settings — persist the
            // selection through it instead of writing to the database
            // directly behind its back (see taskStore.filters.ts for the
            // same convention).
            await useSettingsStore.getState().updateSettings({ currentBoardId: boardId });
          } catch (error) {
            logger.warn('Failed to persist current board selection:', error);
          }
        },
        setLoading: (isLoading) => set({ isLoading }),
        setError: (error) => set({ error }),

        addBoard: async (boardData) => {
          try {
            set({ isLoading: true, error: null });

            const boards = get().boards;

            // Validate and check for duplicates
            validateBoardName(boardData.name);
            checkDuplicateBoardName(boards, boardData.name);

            // Create and persist new board
            const order = calculateNextOrder(boards);
            const newBoard = createBoardObject(boardData, order);
            await persistBoard(newBoard);

            set((state) => ({
              boards: [...state.boards, newBoard].sort((a, b) => a.order - b.order),
              isLoading: false,
            }));

            // Set as current if first board
            if (boards.length === 0) {
              set({ currentBoardId: newBoard.id });
            }
          } catch (error) {
            set({
              error: error instanceof Error ? error.message : 'Failed to add board',
              isLoading: false
            });
            throw error;
          }
        },

        updateBoard: async (boardId, updates) => {
          try {
            set({ isLoading: true, error: null });

            const existingBoard = get().boards.find(b => b.id === boardId);
            if (!existingBoard) throw new Error(`Board not found: ${boardId}`);

            // Sanitize text fields if they're being updated
            const sanitizedUpdates = { ...updates };
            if (updates.name !== undefined || updates.description !== undefined) {
              const sanitized = sanitizeBoardData({
                name: updates.name ?? existingBoard.name,
                description: updates.description ?? existingBoard.description,
              });
              if (updates.name !== undefined) sanitizedUpdates.name = sanitized.name;
              if (updates.description !== undefined) sanitizedUpdates.description = sanitized.description;
            }

            const updatedBoard = {
              ...existingBoard,
              ...sanitizedUpdates,
              updatedAt: new Date(),
            };

            await taskDB.updateBoard(updatedBoard);
            
            set((state) => ({
              boards: state.boards.map(b => 
                b.id === boardId ? updatedBoard : b
              ),
              isLoading: false,
            }));
          } catch (error) {
            set({
              error: error instanceof Error ? error.message : 'Failed to update board',
              isLoading: false
            });
            throw error;
          }
        },

        deleteBoard: async (boardId) => {
          try {
            set({ isLoading: true, error: null });
            
            const board = get().boards.find(b => b.id === boardId);
            if (board?.isDefault) {
              throw new Error('Cannot delete the default board');
            }

            // The board and its tasks are gone from storage; now prune the
            // deleted board's tasks from the task store's in-memory state.
            await taskDB.deleteBoard(boardId);
            useTaskStore.getState().removeTasksForBoard(boardId);

            set((state) => {
              const newBoards = state.boards.filter(b => b.id !== boardId);
              let newCurrentBoardId = state.currentBoardId;
              
              // If we deleted the current board, switch to another one
              if (state.currentBoardId === boardId) {
                newCurrentBoardId = newBoards[0]?.id || null;
              }
              
              return {
                boards: newBoards,
                currentBoardId: newCurrentBoardId,
                isLoading: false,
              };
            });
            
            // Update persisted current board if it changed
            const finalState = get();
            if (finalState.currentBoardId && finalState.currentBoardId !== boardId) {
              await get().setCurrentBoard(finalState.currentBoardId);
            }
          } catch (error) {
            set({
              error: error instanceof Error ? error.message : 'Failed to delete board',
              isLoading: false
            });
            throw error;
          }
        },

        duplicateBoard: async (boardId) => {
          try {
            const board = get().boards.find(b => b.id === boardId);
            if (!board) return;

            const duplicatedBoard: Omit<Board, 'id' | 'createdAt' | 'updatedAt'> = {
              name: `${board.name} (Copy)`,
              description: board.description,
              color: board.color,
              isDefault: false,
              order: board.order + 1, // Place after original board, will be resequenced by addBoard
              archivedAt: undefined,
            };

            await get().addBoard(duplicatedBoard);
          } catch (error) {
            set({
              error: error instanceof Error ? error.message : 'Failed to duplicate board'
            });
            throw error;
          }
        },

        reorderBoard: async (boardId, direction) => {
          try {
            set({ isLoading: true, error: null });

            const updatedBoards = reorderBoards(get().boards, boardId, direction);

            if (!updatedBoards) {
              set({ isLoading: false });
              return;
            }

            await persistBoardOrders(updatedBoards);

            set((state) => ({
              boards: state.boards.map(board => {
                const updated = updatedBoards.find(b => b.id === board.id);
                return updated || board;
              }).sort((a, b) => a.order - b.order),
              isLoading: false,
            }));
          } catch (error) {
            set({
              error: error instanceof Error ? error.message : 'Failed to reorder board',
              isLoading: false
            });
          }
        },

        selectBoard: async (boardId) => {
          await get().setCurrentBoard(boardId);
        },

        getCurrentBoard: () => {
          const { boards, currentBoardId } = get();
          return boards.find(b => b.id === currentBoardId) || null;
        },

        // Export/Import operations
        exportBoards: createExportBoards(get),
        importBoards: createImportBoards(set),
        bulkAddBoards: createBulkAddBoards(set),

        initializeBoards: () => {
          if (initializeBoardsPromise) {
            return initializeBoardsPromise;
          }

          initializeBoardsPromise = (async () => {
            try {
              set({ isLoading: true, error: null });

              if (typeof window === 'undefined') {
                set({ isLoading: false });
                return;
              }

              await taskDB.init();
              const boardsData = await loadAndEnsureDefaultBoard();
              const processedBoards = await processAndOrderBoards(boardsData);
              const currentBoardId = await restoreCurrentBoard(processedBoards);

              set({
                boards: processedBoards.sort((a, b) => a.order - b.order),
                currentBoardId,
                isLoading: false
              });
            } catch (error) {
              set({
                error: error instanceof Error ? error.message : 'Failed to initialize boards',
                isLoading: false
              });
            } finally {
              initializeBoardsPromise = null;
            }
          })();

          return initializeBoardsPromise;
        },
}));
