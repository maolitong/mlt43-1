import React, { useMemo } from 'react';
import { motion } from 'framer-motion';
import { Board, Direction, Move } from '../engine/types';
import Block from './Block';

interface GameBoardProps {
  board: Board;
  cellSize?: number;
  gap?: number;
  onMove: (blockId: string, direction: Direction, steps: number) => boolean;
  hintMove?: Move | null;
  showHint?: boolean;
  isAnimating?: boolean;
  disabled?: boolean;
}

const GameBoard: React.FC<GameBoardProps> = ({
  board,
  cellSize = 72,
  gap = 6,
  onMove,
  hintMove,
  showHint,
  isAnimating,
  disabled,
}) => {
  const boardWidth = board.width * cellSize + (board.width - 1) * gap;
  const boardHeight = board.height * cellSize + (board.height - 1) * gap;

  const gridCells = useMemo(() => {
    const cells = [];
    for (let y = 0; y < board.height; y++) {
      for (let x = 0; x < board.width; x++) {
        cells.push({ x, y });
      }
    }
    return cells;
  }, [board.width, board.height]);

  const exitLeft = board.exit.x * (cellSize + gap);
  const exitTop = board.exit.y * (cellSize + gap);
  const exitWidth = 2 * cellSize + gap;
  const exitHeight = 2 * cellSize + gap;

  return (
    <div className="relative">
      <div
        className="relative rounded-2xl p-4"
        style={{
          background: 'linear-gradient(145deg, #8b6914 0%, #6b4c0d 50%, #4a3508 100%)',
          boxShadow: `
            inset 0 2px 8px rgba(255,255,255,0.1),
            inset 0 -4px 12px rgba(0,0,0,0.3),
            0 12px 40px rgba(0,0,0,0.5)
          `,
        }}
      >
        <div
          className="relative rounded-xl overflow-hidden"
          style={{
            width: boardWidth,
            height: boardHeight,
            background: `
              repeating-linear-gradient(
                0deg,
                transparent,
                transparent ${cellSize + gap - 1}px,
                rgba(0,0,0,0.15) ${cellSize + gap - 1}px,
                rgba(0,0,0,0.15) ${cellSize + gap}px
              ),
              repeating-linear-gradient(
                90deg,
                transparent,
                transparent ${cellSize + gap - 1}px,
                rgba(0,0,0,0.15) ${cellSize + gap - 1}px,
                rgba(0,0,0,0.15) ${cellSize + gap}px
              ),
              linear-gradient(145deg, #5c8a7e 0%, #3d6b5f 50%, #2d5a4e 100%)
            `,
          }}
        >
          {gridCells.map(({ x, y }) => (
            <div
              key={`${x}-${y}`}
              className="absolute rounded-lg"
              style={{
                left: x * (cellSize + gap),
                top: y * (cellSize + gap),
                width: cellSize,
                height: cellSize,
                background: 'rgba(0,0,0,0.1)',
                boxShadow: 'inset 0 1px 2px rgba(0,0,0,0.2)',
              }}
            />
          ))}

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="absolute rounded-xl border-4 border-dashed border-amber-400/60 pointer-events-none"
            style={{
              left: exitLeft,
              top: exitTop,
              width: exitWidth,
              height: exitHeight,
              background: 'linear-gradient(145deg, rgba(244, 211, 94, 0.15), rgba(244, 211, 94, 0.05))',
              boxShadow: 'inset 0 0 30px rgba(244, 211, 94, 0.2)',
            }}
          >
            <div className="absolute inset-0 flex items-center justify-center">
              <span className="text-amber-400/80 text-sm font-medium">出口</span>
            </div>
          </motion.div>

          {board.blocks.map((block) => (
            <Block
              key={block.id}
              block={block}
              cellSize={cellSize}
              gap={gap}
              onMove={onMove}
              isHinted={showHint && hintMove?.blockId === block.id}
              hintDirection={hintMove?.direction}
              isAnimating={isAnimating}
              disabled={disabled}
            />
          ))}
        </div>
      </div>

      <div className="absolute -bottom-3 left-1/2 -translate-x-1/2 w-4/5 h-6 bg-black/30 blur-xl rounded-full" />
    </div>
  );
};

export default GameBoard;
