import { Board, Block } from '../engine/types';

export function encodeBoardState(board: Board): string {
  const sortedBlocks = [...board.blocks].sort((a, b) => {
    if (a.isTarget && !b.isTarget) return -1;
    if (!a.isTarget && b.isTarget) return 1;
    if (a.type !== b.type) return a.type.localeCompare(b.type);
    if (a.y !== b.y) return a.y - b.y;
    return a.x - b.x;
  });

  const blockStrs = sortedBlocks.map((b) => `${b.type}:${b.x},${b.y}`);
  return `${board.width}x${board.height}|${blockStrs.join('|')}`;
}

export function encodeBoardStateCompact(board: Board): string {
  const grid: string[][] = Array(board.height)
    .fill(null)
    .map(() => Array(board.width).fill('.'));

  for (const block of board.blocks) {
    const marker = block.isTarget ? 'T' : block.type[0].toUpperCase();
    for (let dy = 0; dy < block.height; dy++) {
      for (let dx = 0; dx < block.width; dx++) {
        const gx = block.x + dx;
        const gy = block.y + dy;
        if (gx >= 0 && gx < board.width && gy >= 0 && gy < board.height) {
          grid[gy][gx] = marker;
        }
      }
    }
  }

  return grid.map((row) => row.join('')).join('/');
}

export function hashBoardState(board: Board): number {
  const state = encodeBoardState(board);
  let hash = 0;
  for (let i = 0; i < state.length; i++) {
    const char = state.charCodeAt(i);
    hash = (hash << 5) - hash + char;
    hash = hash & hash;
  }
  return hash >>> 0;
}

export function areBoardsEqual(a: Board, b: Board): boolean {
  if (a.width !== b.width || a.height !== b.height) return false;
  if (a.blocks.length !== b.blocks.length) return false;

  const aMap = new Map<string, Block>();
  for (const block of a.blocks) {
    aMap.set(block.type, block);
  }

  for (const block of b.blocks) {
    const aBlock = aMap.get(block.type);
    if (!aBlock || aBlock.x !== block.x || aBlock.y !== block.y) {
      return false;
    }
  }

  return true;
}
