import { useState, useCallback, useEffect } from 'react';
import { Board, GameState, Move, Direction, StarRating } from '../engine/types';
import { createInitialState, applyMove, undoMove, calculateStarRating, checkWin } from '../engine/rules';
import { canMoveBlock } from '../engine/moveValidator';
import { solver } from '../solver/solver';

interface UseGameStateOptions {
  minSteps?: number;
  onComplete?: (rating: StarRating) => void;
}

export function useGameState(initialBoard: Board, options: UseGameStateOptions = {}) {
  const [gameState, setGameState] = useState<GameState>(() => createInitialState(initialBoard));
  const [isAnimating, setIsAnimating] = useState(false);
  const [hintMove, setHintMove] = useState<Move | null>(null);
  const [showHint, setShowHint] = useState(false);

  useEffect(() => {
    setGameState(createInitialState(initialBoard));
    setHintMove(null);
    setShowHint(false);
  }, [initialBoard]);

  const moveBlock = useCallback((blockId: string, direction: Direction, steps: number = 1) => {
    if (isAnimating || gameState.isComplete) return false;

    const block = gameState.board.blocks.find((b) => b.id === blockId);
    if (!block) return false;

    if (!canMoveBlock(block, direction, gameState.board)) {
      return false;
    }

    const move: Move = { blockId, direction, steps };
    const newState = applyMove(gameState, move);

    if (newState) {
      setIsAnimating(true);
      setGameState(newState);
      setShowHint(false);
      setHintMove(null);

      setTimeout(() => {
        setIsAnimating(false);
        if (newState.isComplete && options.onComplete) {
          const minSteps = options.minSteps || newState.steps;
          const rating = calculateStarRating(newState.steps, minSteps);
          options.onComplete(rating);
        }
      }, 250);

      return true;
    }

    return false;
  }, [gameState, isAnimating, options]);

  const undo = useCallback(() => {
    if (isAnimating || gameState.moves.length === 0) return;

    const newState = undoMove(gameState);
    if (newState) {
      setIsAnimating(true);
      setGameState(newState);
      setShowHint(false);
      setTimeout(() => setIsAnimating(false), 250);
    }
  }, [gameState, isAnimating]);

  const reset = useCallback(() => {
    setGameState(createInitialState(initialBoard));
    setHintMove(null);
    setShowHint(false);
  }, [initialBoard]);

  const getHint = useCallback(async () => {
    if (gameState.isComplete) return;

    setShowHint(false);
    try {
      const hint = await solver.getHint(gameState.board);
      if (hint) {
        setHintMove(hint);
        setShowHint(true);
      }
    } catch (e) {
      console.error('Failed to get hint:', e);
    }
  }, [gameState]);

  const canUndo = gameState.moves.length > 0 && !isAnimating;
  const starRating = options.minSteps
    ? calculateStarRating(gameState.steps, options.minSteps)
    : null;

  return {
    gameState,
    isAnimating,
    hintMove,
    showHint,
    moveBlock,
    undo,
    reset,
    getHint,
    canUndo,
    starRating,
    setShowHint,
  };
}
