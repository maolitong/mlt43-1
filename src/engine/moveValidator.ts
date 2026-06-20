import { Board, Block, Direction } from './types';
import { blockRegistry } from './blockRegistry';

export const directionDelta: Record<Direction, { dx: number; dy: number }> = {
  up: { dx: 0, dy: -1 },
  down: { dx: 0, dy: 1 },
  left: { dx: -1, dy: 0 },
  right: { dx: 1, dy: 0 },
};

export function getDirectionOpposite(direction: Direction): Direction {
  const opposites: Record<Direction, Direction> = {
    up: 'down',
    down: 'up',
    left: 'right',
    right: 'left',
  };
  return opposites[direction];
}

export function isInBounds(
  x: number,
  y: number,
  width: number,
  height: number,
  board: Board
): boolean {
  return x >= 0 && y >= 0 && x + width <= board.width && y + height <= board.height;
}

export function blocksOverlap(a: Block, b: Block): boolean {
  if (a.id === b.id) return false;
  return (
    a.x < b.x + b.width &&
    a.x + a.width > b.x &&
    a.y < b.y + b.height &&
    a.y + a.height > b.y
  );
}

export function getBlockAt(board: Board, x: number, y: number): Block | null {
  for (const block of board.blocks) {
    if (
      x >= block.x &&
      x < block.x + block.width &&
      y >= block.y &&
      y < block.y + block.height
    ) {
      return block;
    }
  }
  return null;
}

export function getStickyNeighbors(block: Block, board: Board): Block[] {
  const result: Block[] = [];
  const stickyDirs = blockRegistry.getStickyDirections(block);

  for (const dir of stickyDirs) {
    const { dx, dy } = directionDelta[dir];
    for (let i = 0; i < block.width; i++) {
      for (let j = 0; j < block.height; j++) {
        const nx = block.x + i + dx;
        const ny = block.y + j + dy;
        const neighbor = getBlockAt(board, nx, ny);
        if (neighbor && neighbor.id !== block.id && !result.includes(neighbor)) {
          result.push(neighbor);
        }
      }
    }
  }

  return result;
}

export function canMoveBlock(
  block: Block,
  direction: Direction,
  board: Board,
  movedBlocks: Set<string> = new Set()
): boolean {
  if (!blockRegistry.canMoveBlock(block, direction, board)) {
    return false;
  }

  const { dx, dy } = directionDelta[direction];
  const newX = block.x + dx;
  const newY = block.y + dy;

  if (!isInBounds(newX, newY, block.width, block.height, board)) {
    return false;
  }

  const tempBlock = { ...block, x: newX, y: newY };
  const overlappingBlocks = board.blocks.filter(
    (b) => b.id !== block.id && blocksOverlap(tempBlock, b)
  );

  for (const overlapping of overlappingBlocks) {
    if (movedBlocks.has(overlapping.id)) {
      return false;
    }

    if (blockRegistry.isStickyBlock(block)) {
      movedBlocks.add(block.id);
      if (!canMoveBlock(overlapping, direction, board, movedBlocks)) {
        return false;
      }
    } else if (blockRegistry.isStickyBlock(overlapping)) {
      movedBlocks.add(overlapping.id);
      if (!canMoveBlock(overlapping, direction, board, movedBlocks)) {
        return false;
      }
    } else {
      return false;
    }
  }

  return true;
}

export function getMaxMoveSteps(
  block: Block,
  direction: Direction,
  board: Board
): number {
  let steps = 0;
  while (canMoveBlock(block, direction, board)) {
    const { dx, dy } = directionDelta[direction];
    block = { ...block, x: block.x + dx, y: block.y + dy };
    steps++;
    if (steps > board.width + board.height) break;
  }
  return steps;
}
