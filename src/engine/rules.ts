import { Board, Block, Direction, Move, GameState, StarRating } from './types';
import { blockRegistry } from './blockRegistry';
import { directionDelta, canMoveBlock, getDirectionOpposite } from './moveValidator';

export function createInitialState(board: Board): GameState {
  return {
    board: cloneBoard(board),
    moves: [],
    steps: 0,
    isComplete: false,
  };
}

export function cloneBoard(board: Board): Board {
  return {
    ...board,
    blocks: board.blocks.map((b) => ({ ...b })),
  };
}

export function checkWin(board: Board): boolean {
  const targetBlock = board.blocks.find((b) => b.isTarget);
  if (!targetBlock) return false;

  const { exit } = board;
  return targetBlock.x === exit.x && targetBlock.y === exit.y;
}

export function moveBlock(
  board: Board,
  blockId: string,
  direction: Direction,
  steps: number = 1
): { board: Board; movedBlocks: string[] } | null {
  const blockIndex = board.blocks.findIndex((b) => b.id === blockId);
  if (blockIndex === -1) return null;

  const block = board.blocks[blockIndex];
  const movedBlocks: string[] = [];
  const newBoard = cloneBoard(board);
  const { dx, dy } = directionDelta[direction];

  const blocksToMove: { block: Block; order: number }[] = [{ block: newBoard.blocks[blockIndex], order: 0 }];
  const visited = new Set<string>([blockId]);

  let queueIndex = 0;
  while (queueIndex < blocksToMove.length) {
    const current = blocksToMove[queueIndex];
    const currentBlock = current.block;

    for (let s = 0; s < steps; s++) {
      if (!canMoveBlock(currentBlock, direction, newBoard)) {
        return null;
      }
    }

    const testBlock = { ...currentBlock };
    for (let s = 0; s < steps; s++) {
      testBlock.x += dx;
      testBlock.y += dy;
    }

    const overlapping = newBoard.blocks.filter(
      (b) =>
        !visited.has(b.id) &&
        b.x < testBlock.x + testBlock.width &&
        b.x + b.width > testBlock.x &&
        b.y < testBlock.y + testBlock.height &&
        b.y + b.height > testBlock.y
    );

    for (const overlap of overlapping) {
      if (blockRegistry.isStickyBlock(currentBlock) || blockRegistry.isStickyBlock(overlap)) {
        visited.add(overlap.id);
        blocksToMove.push({ block: overlap, order: current.order + 1 });
      } else {
        return null;
      }
    }

    queueIndex++;
  }

  blocksToMove.sort((a, b) => b.order - a.order);

  for (const item of blocksToMove) {
    const blockToMove = newBoard.blocks.find((b) => b.id === item.block.id);
    if (blockToMove) {
      const from = { x: blockToMove.x, y: blockToMove.y };
      blockToMove.x += dx * steps;
      blockToMove.y += dy * steps;
      movedBlocks.push(blockToMove.id);
      blockRegistry.onBlockMove(blockToMove, from, { x: blockToMove.x, y: blockToMove.y });
    }
  }

  return { board: newBoard, movedBlocks };
}

export function applyMove(state: GameState, move: Move): GameState | null {
  const result = moveBlock(state.board, move.blockId, move.direction, move.steps);
  if (!result) return null;

  const newState: GameState = {
    ...state,
    board: result.board,
    moves: [...state.moves, move],
    steps: state.steps + move.steps,
    isComplete: checkWin(result.board),
  };

  return newState;
}

export function undoMove(state: GameState): GameState | null {
  if (state.moves.length === 0) return null;

  const newMoves = [...state.moves];
  const lastMove = newMoves.pop()!;
  const oppositeDirection = getDirectionOpposite(lastMove.direction);

  let currentBoard = cloneBoard(state.board);
  const oppositeMove: Move = {
    blockId: lastMove.blockId,
    direction: oppositeDirection,
    steps: lastMove.steps,
  };

  const result = moveBlock(currentBoard, oppositeMove.blockId, oppositeMove.direction, oppositeMove.steps);
  if (!result) return null;

  return {
    ...state,
    board: result.board,
    moves: newMoves,
    steps: state.steps - lastMove.steps,
    isComplete: false,
  };
}

export function calculateStarRating(currentSteps: number, minSteps: number): StarRating {
  let stars: 0 | 1 | 2 | 3 = 0;

  if (currentSteps === minSteps) {
    stars = 3;
  } else if (currentSteps <= Math.ceil(minSteps * 1.5)) {
    stars = 2;
  } else if (currentSteps <= Math.ceil(minSteps * 2)) {
    stars = 1;
  }

  return {
    stars,
    currentSteps,
    minSteps,
  };
}

export function getValidMoves(board: Board): Move[] {
  const moves: Move[] = [];
  const directions: Direction[] = ['up', 'down', 'left', 'right'];

  for (const block of board.blocks) {
    for (const direction of directions) {
      if (canMoveBlock(block, direction, board)) {
        moves.push({
          blockId: block.id,
          direction,
          steps: 1,
        });
      }
    }
  }

  return moves;
}

export function validateBoard(board: Board): { valid: boolean; errors: string[] } {
  const errors: string[] = [];

  const targetBlocks = board.blocks.filter((b) => b.isTarget);
  if (targetBlocks.length === 0) {
    errors.push('必须包含一个目标块（曹操）');
  } else if (targetBlocks.length > 1) {
    errors.push('只能有一个目标块');
  }

  for (let i = 0; i < board.blocks.length; i++) {
    for (let j = i + 1; j < board.blocks.length; j++) {
      const a = board.blocks[i];
      const b = board.blocks[j];
      if (
        a.x < b.x + b.width &&
        a.x + a.width > b.x &&
        a.y < b.y + b.height &&
        a.y + a.height > b.y
      ) {
        errors.push(`方块 "${a.id}" 和 "${b.id}" 位置重叠`);
      }
    }
  }

  for (const block of board.blocks) {
    if (
      block.x < 0 ||
      block.y < 0 ||
      block.x + block.width > board.width ||
      block.y + block.height > board.height
    ) {
      errors.push(`方块 "${block.id}" 超出棋盘边界`);
    }
  }

  const target = targetBlocks[0];
  if (target && board.exit) {
    if (
      board.exit.x < 0 ||
      board.exit.y < 0 ||
      board.exit.x + target.width > board.width ||
      board.exit.y + target.height > board.height
    ) {
      errors.push('出口位置超出棋盘边界');
    }
  }

  return {
    valid: errors.length === 0,
    errors,
  };
}
