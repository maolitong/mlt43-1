import { Board, Move } from '../engine/types';
import { getValidMoves, moveBlock, checkWin, validateBoard } from '../engine/rules';
import { encodeBoardState } from './stateEncoder';

export interface SolverResult {
  solvable: boolean;
  minSteps: number | null;
  solution: Move[] | null;
  error?: string;
}

export interface ISolver {
  solve(initialState: Board, timeoutMs?: number): Promise<SolverResult>;
  validate(initialState: Board): Promise<{ valid: boolean; reason?: string }>;
  getHint(currentState: Board): Promise<Move | null>;
}

interface SearchNode {
  board: Board;
  moves: Move[];
  depth: number;
}

class BFSSolver implements ISolver {
  private maxDepth = 100;
  private maxStates = 100000;

  async solve(initialState: Board, timeoutMs: number = 30000): Promise<SolverResult> {
    const validation = validateBoard(initialState);
    if (!validation.valid) {
      return {
        solvable: false,
        minSteps: null,
        solution: null,
        error: validation.errors.join('; '),
      };
    }

    if (checkWin(initialState)) {
      return {
        solvable: true,
        minSteps: 0,
        solution: [],
      };
    }

    return new Promise((resolve) => {
      const timeout = setTimeout(() => {
        resolve({
          solvable: false,
          minSteps: null,
          solution: null,
          error: '求解超时，状态空间过大',
        });
      }, timeoutMs);

      const result = this.bfsSync(initialState);
      clearTimeout(timeout);
      resolve(result);
    });
  }

  private bfsSync(initialState: Board): SolverResult {
    const visited = new Set<string>();
    const queue: SearchNode[] = [];

    const initialKey = encodeBoardState(initialState);
    visited.add(initialKey);
    queue.push({ board: initialState, moves: [], depth: 0 });

    let statesExplored = 0;

    while (queue.length > 0) {
      const current = queue.shift()!;
      statesExplored++;

      if (statesExplored > this.maxStates) {
        return {
          solvable: false,
          minSteps: null,
          solution: null,
          error: '超出最大状态搜索限制',
        };
      }

      if (current.depth > this.maxDepth) {
        continue;
      }

      const validMoves = getValidMoves(current.board);

      for (const move of validMoves) {
        const result = moveBlock(current.board, move.blockId, move.direction, move.steps);
        if (!result) continue;

        const newBoard = result.board;
        const newKey = encodeBoardState(newBoard);

        if (visited.has(newKey)) continue;
        visited.add(newKey);

        const newMoves = [...current.moves, move];

        if (checkWin(newBoard)) {
          return {
            solvable: true,
            minSteps: newMoves.reduce((sum, m) => sum + m.steps, 0),
            solution: newMoves,
          };
        }

        queue.push({
          board: newBoard,
          moves: newMoves,
          depth: current.depth + 1,
        });
      }
    }

    return {
      solvable: false,
      minSteps: null,
      solution: null,
      error: '搜索完成，未找到解法',
    };
  }

  async validate(initialState: Board): Promise<{ valid: boolean; reason?: string }> {
    const validation = validateBoard(initialState);
    if (!validation.valid) {
      return { valid: false, reason: validation.errors.join('; ') };
    }

    const result = await this.solve(initialState, 5000);
    if (!result.solvable) {
      return { valid: false, reason: result.error || '该关卡无解' };
    }

    return { valid: true };
  }

  async getHint(currentState: Board): Promise<Move | null> {
    const result = await this.solve(currentState, 5000);
    if (result.solvable && result.solution && result.solution.length > 0) {
      return result.solution[0];
    }
    return null;
  }
}

class PlaceholderSolver implements ISolver {
  async solve(initialState: Board): Promise<SolverResult> {
    const validation = validateBoard(initialState);
    if (!validation.valid) {
      return {
        solvable: false,
        minSteps: null,
        solution: null,
        error: validation.errors.join('; '),
      };
    }

    return {
      solvable: true,
      minSteps: null,
      solution: null,
      error: '求解器占位：完整BFS实现将在后续版本提供',
    };
  }

  async validate(initialState: Board): Promise<{ valid: boolean; reason?: string }> {
    const validation = validateBoard(initialState);
    if (!validation.valid) {
      return { valid: false, reason: validation.errors.join('; ') };
    }
    return { valid: true };
  }

  async getHint(): Promise<Move | null> {
    return null;
  }
}

export const solver: ISolver = new BFSSolver();
export const placeholderSolver: ISolver = new PlaceholderSolver();
