export type Direction = 'up' | 'down' | 'left' | 'right';

export interface Position {
  x: number;
  y: number;
}

export interface Block {
  id: string;
  type: string;
  x: number;
  y: number;
  width: number;
  height: number;
  color: string;
  isTarget?: boolean;
}

export interface Board {
  width: number;
  height: number;
  blocks: Block[];
  exit: Position;
}

export interface Move {
  blockId: string;
  direction: Direction;
  steps: number;
}

export interface GameState {
  board: Board;
  moves: Move[];
  steps: number;
  isComplete: boolean;
}

export interface IBlockType {
  id: string;
  name: string;
  width: number;
  height: number;
  color: string;
  isTarget?: boolean;
  canMove?: (direction: Direction, board: Board, block: Block) => boolean;
  onMove?: (block: Block, from: Position, to: Position) => void;
  allowedDirections?: Direction[];
  isSticky?: boolean;
  stickyDirections?: Direction[];
}

export interface StarRating {
  stars: 0 | 1 | 2 | 3;
  currentSteps: number;
  minSteps: number;
}
