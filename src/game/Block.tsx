import React, { useRef, useState, useCallback, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Block as BlockType, Direction } from '../engine/types';
import { blockRegistry } from '../engine/blockRegistry';
import { ArrowRight, ArrowLeft, ArrowUp, ArrowDown, Magnet } from 'lucide-react';

interface BlockProps {
  block: BlockType;
  cellSize: number;
  gap: number;
  onMove: (blockId: string, direction: Direction, steps: number) => boolean;
  isHinted?: boolean;
  hintDirection?: Direction;
  isAnimating?: boolean;
  disabled?: boolean;
}

const Block: React.FC<BlockProps> = ({
  block,
  cellSize,
  gap,
  onMove,
  isHinted,
  hintDirection,
  isAnimating,
  disabled,
}) => {
  const blockRef = useRef<HTMLDivElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });

  const blockType = blockRegistry.get(block.type);
  const isSticky = blockType?.isSticky;
  const allowedDirections = blockType?.allowedDirections;

  const width = block.width * cellSize + (block.width - 1) * gap;
  const height = block.height * cellSize + (block.height - 1) * gap;
  const left = block.x * (cellSize + gap);
  const top = block.y * (cellSize + gap);

  const handleDragStart = useCallback((clientX: number, clientY: number) => {
    if (disabled || isAnimating) return;
    setIsDragging(true);
    setDragStart({ x: clientX, y: clientY });
    setDragOffset({ x: 0, y: 0 });
  }, [disabled, isAnimating]);

  const handleDragMove = useCallback((clientX: number, clientY: number) => {
    if (!isDragging) return;

    const dx = clientX - dragStart.x;
    const dy = clientY - dragStart.y;
    const threshold = cellSize * 0.3;

    let direction: Direction | null = null;
    let steps = 1;

    if (Math.abs(dx) > Math.abs(dy)) {
      if (dx > threshold) direction = 'right';
      else if (dx < -threshold) direction = 'left';
      steps = Math.min(Math.floor(Math.abs(dx) / cellSize) + 1, 5);
    } else {
      if (dy > threshold) direction = 'down';
      else if (dy < -threshold) direction = 'up';
      steps = Math.min(Math.floor(Math.abs(dy) / cellSize) + 1, 5);
    }

    if (direction && (!allowedDirections || allowedDirections.includes(direction))) {
      const moved = onMove(block.id, direction, steps);
      if (moved) {
        setIsDragging(false);
        setDragOffset({ x: 0, y: 0 });
      }
    } else {
      setDragOffset({ x: dx * 0.3, y: dy * 0.3 });
    }
  }, [isDragging, dragStart, cellSize, allowedDirections, onMove, block.id]);

  const handleDragEnd = useCallback(() => {
    setIsDragging(false);
    setDragOffset({ x: 0, y: 0 });
  }, []);

  useEffect(() => {
    if (!isDragging) return;

    const handleMouseMove = (e: MouseEvent) => handleDragMove(e.clientX, e.clientY);
    const handleMouseUp = () => handleDragEnd();
    const handleTouchMove = (e: TouchEvent) => {
      if (e.touches.length > 0) {
        handleDragMove(e.touches[0].clientX, e.touches[0].clientY);
      }
    };
    const handleTouchEnd = () => handleDragEnd();

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleMouseUp);
    window.addEventListener('touchmove', handleTouchMove, { passive: true });
    window.addEventListener('touchend', handleTouchEnd);

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
      window.removeEventListener('touchmove', handleTouchMove);
      window.removeEventListener('touchend', handleTouchEnd);
    };
  }, [isDragging, handleDragMove, handleDragEnd]);

  const DirectionIcon = ({ direction }: { direction: Direction }) => {
    const icons = {
      up: ArrowUp,
      down: ArrowDown,
      left: ArrowLeft,
      right: ArrowRight,
    };
    const Icon = icons[direction];
    return <Icon className="w-4 h-4" />;
  };

  const getDirectionArrowRotation = (direction?: Direction) => {
    if (!direction) return 0;
    const rotations: Record<Direction, number> = {
      up: -90,
      down: 90,
      left: 180,
      right: 0,
    };
    return rotations[direction];
  };

  return (
    <motion.div
      ref={blockRef}
      initial={false}
      animate={{
        x: left + dragOffset.x,
        y: top + dragOffset.y,
        scale: isDragging ? 1.02 : 1,
      }}
      transition={{
        type: isDragging ? 'tween' : 'spring',
        stiffness: isDragging ? 1000 : 500,
        damping: isDragging ? 30 : 25,
        duration: isAnimating ? 0.25 : 0,
      }}
      style={{
        width,
        height,
        position: 'absolute',
        touchAction: 'none',
      }}
      onMouseDown={(e) => handleDragStart(e.clientX, e.clientY)}
      onTouchStart={(e) => {
        if (e.touches.length > 0) {
          handleDragStart(e.touches[0].clientX, e.touches[0].clientY);
        }
      }}
      className={`
        rounded-xl cursor-grab active:cursor-grabbing select-none
        shadow-lg transition-shadow duration-200
        ${isDragging ? 'shadow-2xl z-50' : 'hover:shadow-xl'}
        ${disabled ? 'cursor-not-allowed opacity-80' : ''}
        ${isHinted ? 'ring-4 ring-amber-400 ring-opacity-75' : ''}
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

        {isSticky && (
          <div className="absolute top-1 right-1 p-1 bg-white/20 rounded-full">
            <Magnet className="w-3 h-3 text-white/80" />
          </div>
        )}

        {allowedDirections && allowedDirections.length > 0 && (
          <div className="absolute bottom-1 left-1/2 -translate-x-1/2 flex gap-0.5">
            {allowedDirections.map((dir) => (
              <div
                key={dir}
                className="p-0.5 bg-white/20 rounded-full"
                style={{ transform: `rotate(${getDirectionArrowRotation(dir)}deg)` }}
              >
                <ArrowRight className="w-2.5 h-2.5 text-white/70" />
              </div>
            ))}
          </div>
        )}

        {block.isTarget && (
          <div className="relative z-10 text-white font-bold text-lg" style={{ fontFamily: '"ZCOOL XiaoWei", serif' }}>
            曹操
          </div>
        )}

        <AnimatePresence>
          {isHinted && hintDirection && (
            <motion.div
              initial={{ opacity: 0, scale: 0.5 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.5 }}
              className="absolute inset-0 flex items-center justify-center pointer-events-none"
            >
              <motion.div
                animate={{
                  x: hintDirection === 'right' ? [0, 10, 0] : hintDirection === 'left' ? [0, -10, 0] : 0,
                  y: hintDirection === 'down' ? [0, 10, 0] : hintDirection === 'up' ? [0, -10, 0] : 0,
                }}
                transition={{ repeat: Infinity, duration: 1 }}
                className="p-3 bg-amber-400/90 rounded-full shadow-lg"
              >
                <DirectionIcon direction={hintDirection} />
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
};

export default React.memo(Block);
