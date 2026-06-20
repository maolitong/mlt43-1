import { useState, useCallback } from 'react';
import { Board, Block } from '../engine/types';
import { blockRegistry } from '../engine/blockRegistry';
import { validateBoard } from '../engine/rules';

interface EditorHistoryEntry {
  board: Board;
}

interface UseEditorStateOptions {
  initialBoard?: Board;
  gridWidth?: number;
  gridHeight?: number;
}

export function useEditorState(options: UseEditorStateOptions = {}) {
  const { gridWidth = 5, gridHeight = 4 } = options;

  const createEmptyBoard = useCallback((): Board => {
    return {
      width: gridWidth,
      height: gridHeight,
      blocks: [],
      exit: { x: 1, y: gridHeight - 1 },
    };
  }, [gridWidth, gridHeight]);

  const [board, setBoard] = useState<Board>(() => options.initialBoard || createEmptyBoard());
  const [history, setHistory] = useState<EditorHistoryEntry[]>([]);
  const [historyIndex, setHistoryIndex] = useState(-1);
  const [selectedBlockId, setSelectedBlockId] = useState<string | null>(null);
  const [isPlaytestMode, setIsPlaytestMode] = useState(false);

  const pushHistory = useCallback((newBoard: Board) => {
    const newEntry: EditorHistoryEntry = { board: { ...newBoard, blocks: newBoard.blocks.map(b => ({ ...b })) } };
    setHistory(prev => [...prev.slice(0, historyIndex + 1), newEntry]);
    setHistoryIndex(prev => prev + 1);
  }, [historyIndex]);

  const updateBoard = useCallback((newBoard: Board) => {
    pushHistory(newBoard);
    setBoard(newBoard);
  }, [pushHistory]);

  const addBlock = useCallback((typeId: string, x: number, y: number) => {
    const blockType = blockRegistry.get(typeId);
    if (!blockType) return false;

    const newBlock = blockRegistry.createBlock(typeId, x, y);

    for (const existing of board.blocks) {
      if (
        newBlock.x < existing.x + existing.width &&
        newBlock.x + newBlock.width > existing.x &&
        newBlock.y < existing.y + existing.height &&
        newBlock.y + newBlock.height > existing.y
      ) {
        return false;
      }
    }

    if (
      newBlock.x < 0 ||
      newBlock.y < 0 ||
      newBlock.x + newBlock.width > board.width ||
      newBlock.y + newBlock.height > board.height
    ) {
      return false;
    }

    updateBoard({
      ...board,
      blocks: [...board.blocks, newBlock],
    });

    return true;
  }, [board, updateBoard]);

  const removeBlock = useCallback((blockId: string) => {
    const newBlocks = board.blocks.filter(b => b.id !== blockId);
    updateBoard({ ...board, blocks: newBlocks });
    if (selectedBlockId === blockId) {
      setSelectedBlockId(null);
    }
  }, [board, selectedBlockId, updateBoard]);

  const moveBlock = useCallback((blockId: string, newX: number, newY: number) => {
    const blockIndex = board.blocks.findIndex(b => b.id === blockId);
    if (blockIndex === -1) return false;

    const block = board.blocks[blockIndex];
    const newBlocks = [...board.blocks];
    const movedBlock = { ...block, x: newX, y: newY };

    for (let i = 0; i < newBlocks.length; i++) {
      if (i === blockIndex) continue;
      const existing = newBlocks[i];
      if (
        movedBlock.x < existing.x + existing.width &&
        movedBlock.x + movedBlock.width > existing.x &&
        movedBlock.y < existing.y + existing.height &&
        movedBlock.y + movedBlock.height > existing.y
      ) {
        return false;
      }
    }

    if (
      movedBlock.x < 0 ||
      movedBlock.y < 0 ||
      movedBlock.x + movedBlock.width > board.width ||
      movedBlock.y + movedBlock.height > board.height
    ) {
      return false;
    }

    newBlocks[blockIndex] = movedBlock;
    updateBoard({ ...board, blocks: newBlocks });
    return true;
  }, [board, updateBoard]);

  const clearBoard = useCallback(() => {
    updateBoard(createEmptyBoard());
    setSelectedBlockId(null);
  }, [createEmptyBoard, updateBoard]);

  const undo = useCallback(() => {
    if (historyIndex <= 0) return;
    const newIndex = historyIndex - 1;
    setHistoryIndex(newIndex);
    setBoard({
      ...history[newIndex].board,
      blocks: history[newIndex].board.blocks.map(b => ({ ...b })),
    });
  }, [history, historyIndex]);

  const redo = useCallback(() => {
    if (historyIndex >= history.length - 1) return;
    const newIndex = historyIndex + 1;
    setHistoryIndex(newIndex);
    setBoard({
      ...history[newIndex].board,
      blocks: history[newIndex].board.blocks.map(b => ({ ...b })),
    });
  }, [history, historyIndex]);

  const setExitPosition = useCallback((x: number, y: number) => {
    updateBoard({ ...board, exit: { x, y } });
  }, [board, updateBoard]);

  const setGridSize = useCallback((width: number, height: number) => {
    updateBoard({
      ...board,
      width,
      height,
      blocks: board.blocks.filter(b =>
        b.x >= 0 && b.y >= 0 &&
        b.x + b.width <= width && b.y + b.height <= height
      ),
    });
  }, [board, updateBoard]);

  const canUndo = historyIndex > 0;
  const canRedo = historyIndex < history.length - 1;

  const validation = validateBoard(board);

  const loadBoard = useCallback((newBoard: Board) => {
    setHistory([]);
    setHistoryIndex(-1);
    setBoard(newBoard);
    pushHistory(newBoard);
  }, [pushHistory]);

  return {
    board,
    selectedBlockId,
    setSelectedBlockId,
    addBlock,
    removeBlock,
    moveBlock,
    clearBoard,
    undo,
    redo,
    canUndo,
    canRedo,
    setExitPosition,
    setGridSize,
    validation,
    isPlaytestMode,
    setIsPlaytestMode,
    loadBoard,
  };
}
