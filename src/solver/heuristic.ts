import { Board } from '../engine/types';

export function manhattanDistanceToExit(board: Board): number {
  const targetBlock = board.blocks.find((b) => b.isTarget);
  if (!targetBlock) return Infinity;

  const { exit } = board;
  const dx = Math.abs(targetBlock.x - exit.x);
  const dy = Math.abs(targetBlock.y - exit.y);

  return dx + dy;
}

export function blockingPiecesCount(board: Board): number {
  const targetBlock = board.blocks.find((b) => b.isTarget);
  if (!targetBlock) return Infinity;

  const { exit } = board;
  let blocking = 0;

  const minX = Math.min(targetBlock.x, exit.x);
  const maxX = Math.max(targetBlock.x + targetBlock.width, exit.x + targetBlock.width);
  const minY = Math.min(targetBlock.y, exit.y);
  const maxY = Math.max(targetBlock.y + targetBlock.height, exit.y + targetBlock.height);

  for (const block of board.blocks) {
    if (block.isTarget) continue;

    if (
      block.x < maxX &&
      block.x + block.width > minX &&
      block.y < maxY &&
      block.y + block.height > minY
    ) {
      blocking++;
    }
  }

  return blocking;
}

export function evaluateBoard(board: Board): number {
  const distance = manhattanDistanceToExit(board);
  const blocking = blockingPiecesCount(board);

  return distance * 10 + blocking * 5;
}

export function getPotentialMovesScore(board: Board): number {
  const targetBlock = board.blocks.find((b) => b.isTarget);
  if (!targetBlock) return -1;

  const directions = [
    { dx: 1, dy: 0 },
    { dx: -1, dy: 0 },
    { dx: 0, dy: 1 },
    { dx: 0, dy: -1 },
  ];

  let freeDirections = 0;
  for (const dir of directions) {
    const nx = targetBlock.x + dir.dx;
    const ny = targetBlock.y + dir.dy;

    let isBlocked = false;
    for (const block of board.blocks) {
      if (block.isTarget) continue;
      if (
        nx < block.x + block.width &&
        nx + targetBlock.width > block.x &&
        ny < block.y + block.height &&
        ny + targetBlock.height > block.y
      ) {
        isBlocked = true;
        break;
      }
    }

    if (
      !isBlocked &&
      nx >= 0 &&
      ny >= 0 &&
      nx + targetBlock.width <= board.width &&
      ny + targetBlock.height <= board.height
    ) {
      freeDirections++;
    }
  }

  return freeDirections;
}
