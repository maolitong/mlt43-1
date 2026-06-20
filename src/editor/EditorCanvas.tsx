import React, { useRef, useState, useCallback } from 'react';
import { motion } from 'framer-motion';
import { Board, Block, Direction } from '../engine/types';
import { blockRegistry } from '../engine/blockRegistry';
import { Trash2, Move } from 'lucide-react';

interface EditorCanvasProps {
  board: Board;
  selectedBlockId: string | null;
  onSelectBlock: (blockId: string | null) => void;
  onAddBlock: (typeId: string, x: number, y: number) => boolean;
  onRemoveBlock: (blockId: string) => void;
  onMoveBlock: (blockId: string, x: number, y: number) => boolean;
  onSetExitPosition: (x: number, y: number) => void;
  selectedBlockTypeId: string | null;
  cellSize?: number;
  gap?: number;
}

const EditorCanvas: React.FC<EditorCanvasProps> = ({
  board,
  selectedBlockId,
  onSelectBlock,
  onAddBlock,
  onRemoveBlock,
  onMoveBlock,
  onSetExitPosition,
  selectedBlockTypeId,
  cellSize = 72,
  gap = 6,
}) => {
  const canvasRef = useRef<HTMLDivElement>(null);
  const [dragState, setDragState] = useState<{
    blockId: string;
    startX: number;
    startY: number;
    offsetX: number;
    offsetY: number;
  } | null>(null);
  const [hoverCell, setHoverCell] = useState<{ x: number; y: number } | null>(null);
  const [isDraggingExit, setIsDraggingExit] = useState(false);

  const boardWidth = board.width * cellSize + (board.width - 1) * gap;
  const boardHeight = board.height * cellSize + (board.height - 1) * gap;

  const getCellFromPosition = useCallback(
    (clientX: number, clientY: number) => {
      if (!canvasRef.current) return null;
      const rect = canvasRef.current.getBoundingClientRect();
      const x = Math.floor((clientX - rect.left) / (cellSize + gap));
      const y = Math.floor((clientY - rect.top) / (cellSize + gap));
      if (x >= 0 && x < board.width && y >= 0 && y < board.height) {
        return { x, y };
      }
      return null;
    },
    [board.width, board.height, cellSize, gap]
  );

  const handleCanvasClick = useCallback(
    (e: React.MouseEvent) => {
      if (dragState) return;

      const cell = getCellFromPosition(e.clientX, e.clientY);
      if (!cell) return;

      const clickedBlock = board.blocks.find(
        (b) =>
          cell.x >= b.x &&
          cell.x < b.x + b.width &&
          cell.y >= b.y &&
          cell.y < b.y + b.height
      );

      if (clickedBlock) {
        onSelectBlock(clickedBlock.id === selectedBlockId ? null : clickedBlock.id);
      } else if (selectedBlockTypeId) {
        onAddBlock(selectedBlockTypeId, cell.x, cell.y);
      } else {
        onSelectBlock(null);
      }
    },
    [board.blocks, dragState, getCellFromPosition, onAddBlock, onSelectBlock, selectedBlockId, selectedBlockTypeId]
  );

  const handleBlockMouseDown = useCallback(
    (e: React.MouseEvent, block: Block) => {
      e.stopPropagation();
      onSelectBlock(block.id);

      const rect = canvasRef.current?.getBoundingClientRect();
      if (!rect) return;

      setDragState({
        blockId: block.id,
        startX: block.x,
        startY: block.y,
        offsetX: e.clientX - rect.left - block.x * (cellSize + gap),
        offsetY: e.clientY - rect.top - block.y * (cellSize + gap),
      });
    },
    [cellSize, gap, onSelectBlock]
  );

  const handleMouseMove = useCallback(
    (e: MouseEvent) => {
      const cell = getCellFromPosition(e.clientX, e.clientY);
      setHoverCell(cell);

      if (dragState && cell) {
        const block = board.blocks.find((b) => b.id === dragState.blockId);
        if (block) {
          const newX = cell.x;
          const newY = cell.y;
          if (newX !== block.x || newY !== block.y) {
            const success = onMoveBlock(dragState.blockId, newX, newY);
            if (success) {
              setDragState((prev) => (prev ? { ...prev, startX: newX, startY: newY } : null));
            }
          }
        }
      }

      if (isDraggingExit && cell) {
        onSetExitPosition(cell.x, cell.y);
      }
    },
    [board.blocks, dragState, getCellFromPosition, isDraggingExit, onMoveBlock, onSetExitPosition]
  );

  const handleMouseUp = useCallback(() => {
    setDragState(null);
    setIsDraggingExit(false);
  }, []);

  const handleKeyDown = useCallback(
    (e: KeyboardEvent) => {
      if (!selectedBlockId) return;

      const block = board.blocks.find((b) => b.id === selectedBlockId);
      if (!block) return;

      let dx = 0,
        dy = 0;
      switch (e.key) {
        case 'ArrowUp':
          dy = -1;
          break;
        case 'ArrowDown':
          dy = 1;
          break;
        case 'ArrowLeft':
          dx = -1;
          break;
        case 'ArrowRight':
          dx = 1;
          break;
        case 'Delete':
        case 'Backspace':
          e.preventDefault();
          onRemoveBlock(selectedBlockId);
          return;
        default:
          return;
      }

      e.preventDefault();
      onMoveBlock(selectedBlockId, block.x + dx, block.y + dy);
    },
    [board.blocks, onMoveBlock, onRemoveBlock, selectedBlockId]
  );

  React.useEffect(() => {
    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleMouseUp);
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [handleMouseMove, handleMouseUp, handleKeyDown]);

  const exitLeft = board.exit.x * (cellSize + gap);
  const exitTop = board.exit.y * (cellSize + gap);
  const exitWidth = 2 * cellSize + gap;
  const exitHeight = 2 * cellSize + gap;

  const selectedBlockType = selectedBlockTypeId
    ? blockRegistry.get(selectedBlockTypeId)
    : null;

  const previewWidth = selectedBlockType
    ? selectedBlockType.width * cellSize + (selectedBlockType.width - 1) * gap
    : 0;
  const previewHeight = selectedBlockType
    ? selectedBlockType.height * cellSize + (selectedBlockType.height - 1) * gap
    : 0;

  return (
    <div className="relative">
      <div
        ref={canvasRef}
        className="relative rounded-2xl p-4 cursor-crosshair"
        style={{
          background: 'linear-gradient(145deg, #8b6914 0%, #6b4c0d 50%, #4a3508 100%)',
          boxShadow: `
            inset 0 2px 8px rgba(255,255,255,0.1),
            inset 0 -4px 12px rgba(0,0,0,0.3),
            0 12px 40px rgba(0,0,0,0.5)
          `,
        }}
        onClick={handleCanvasClick}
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
          {Array.from({ length: board.height }).map((_, y) =>
            Array.from({ length: board.width }).map((_, x) => (
              <div
                key={`${x}-${y}`}
                className={`absolute rounded-lg transition-colors duration-150 ${
                  hoverCell?.x === x && hoverCell?.y === y
                    ? 'bg-amber-400/30'
                    : 'bg-black/10'
                }`}
                style={{
                  left: x * (cellSize + gap),
                  top: y * (cellSize + gap),
                  width: cellSize,
                  height: cellSize,
                  boxShadow: 'inset 0 1px 2px rgba(0,0,0,0.2)',
                }}
              />
            ))
          )}

          <motion.div
            className="absolute rounded-xl border-4 border-dashed cursor-move z-10"
            style={{
              left: exitLeft,
              top: exitTop,
              width: exitWidth,
              height: exitHeight,
              borderColor: 'rgba(244, 211, 94, 0.6)',
              background: 'linear-gradient(145deg, rgba(244, 211, 94, 0.15), rgba(244, 211, 94, 0.05))',
              boxShadow: 'inset 0 0 30px rgba(244, 211, 94, 0.2)',
            }}
            onMouseDown={(e) => {
              e.stopPropagation();
              setIsDraggingExit(true);
            }}
          >
            <div className="absolute inset-0 flex items-center justify-center gap-2">
              <Move className="w-4 h-4 text-amber-400/80" />
              <span className="text-amber-400/80 text-sm font-medium">出口</span>
            </div>
          </motion.div>

          {hoverCell && selectedBlockType && !dragState && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.6 }}
              className="absolute rounded-xl pointer-events-none z-20"
              style={{
                left: hoverCell.x * (cellSize + gap),
                top: hoverCell.y * (cellSize + gap),
                width: previewWidth,
                height: previewHeight,
                backgroundColor: selectedBlockType.color,
                border: '2px dashed rgba(255,255,255,0.5)',
              }}
            />
          )}

          {board.blocks.map((block) => {
            const isSelected = selectedBlockId === block.id;
            const blockType = blockRegistry.get(block.type);
            const left = block.x * (cellSize + gap);
            const top = block.y * (cellSize + gap);
            const width = block.width * cellSize + (block.width - 1) * gap;
            const height = block.height * cellSize + (block.height - 1) * gap;

            return (
              <motion.div
                key={block.id}
                initial={false}
                animate={{
                  x: left,
                  y: top,
                  scale: isSelected ? 1.02 : 1,
                  zIndex: isSelected ? 30 : 20,
                }}
                transition={{ type: 'spring', stiffness: 500, damping: 30 }}
                style={{
                  width,
                  height,
                  position: 'absolute',
                }}
                onMouseDown={(e) => handleBlockMouseDown(e, block)}
                className={`
                  rounded-xl cursor-grab active:cursor-grabbing select-none
                  shadow-lg transition-shadow duration-200
                  ${isSelected ? 'ring-4 ring-amber-400 ring-opacity-75 shadow-2xl' : 'hover:shadow-xl'}
                `}
              >
                <div
                  className="w-full h-full rounded-xl flex items-center justify-center relative overflow-hidden"
                  style={{
                    backgroundColor: block.color,
                    boxShadow: `
                      inset 0 2px 4px rgba(255,255,255,0.2),
                      inset 0 -2px 4px rgba(0,0,0,0.2),
                      0 4px 8px rgba(0,0,0,0.3)
                    `,
                  }}
                >
                  {block.isTarget && (
                    <div className="absolute inset-0 bg-gradient-to-br from-red-400/20 to-red-900/20" />
                  )}

                  {block.isTarget && (
                    <div
                      className="relative z-10 text-white font-bold text-lg"
                      style={{ fontFamily: '"ZCOOL XiaoWei", serif' }}
                    >
                      曹操
                    </div>
                  )}

                  {blockType?.isSticky && (
                    <div className="absolute top-1 right-1 p-1 bg-white/20 rounded-full">
                      <div className="w-3 h-3 text-white/80">🧲</div>
                    </div>
                  )}

                  {blockType?.allowedDirections && blockType.allowedDirections.length > 0 && (
                    <div className="absolute bottom-1 left-1/2 -translate-x-1/2 flex gap-0.5">
                      {blockType.allowedDirections.map((dir) => (
                        <div
                          key={dir}
                          className="p-0.5 bg-white/20 rounded-full text-white/70 text-xs"
                        >
                          {dir === 'up' && '↑'}
                          {dir === 'down' && '↓'}
                          {dir === 'left' && '←'}
                          {dir === 'right' && '→'}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>

      {selectedBlockId && (
        <motion.button
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          onClick={() => onRemoveBlock(selectedBlockId)}
          className="absolute -bottom-4 left-1/2 -translate-x-1/2 flex items-center gap-2 px-4 py-2 bg-red-600 hover:bg-red-500 text-white rounded-xl shadow-lg transition-all hover:scale-105 z-50"
        >
          <Trash2 className="w-4 h-4" />
          <span className="text-sm">删除选中</span>
        </motion.button>
      )}

      <div className="absolute -bottom-3 left-1/2 -translate-x-1/2 w-4/5 h-6 bg-black/30 blur-xl rounded-full" />
    </div>
  );
};

export default EditorCanvas;
