import React from 'react';
import { motion } from 'framer-motion';
import { blockRegistry } from '../engine/blockRegistry';
import { IBlockType } from '../engine/types';
import { ArrowRight, ArrowLeft, ArrowUp, ArrowDown, Magnet } from 'lucide-react';

interface BlockPaletteProps {
  onSelectBlockType: (typeId: string) => void;
  selectedTypeId: string | null;
}

const BlockItem: React.FC<{
  blockType: IBlockType;
  isSelected: boolean;
  onClick: () => void;
}> = ({ blockType, isSelected, onClick }) => {
  const cellSize = 24;
  const gap = 2;
  const width = blockType.width * cellSize + (blockType.width - 1) * gap;
  const height = blockType.height * cellSize + (blockType.height - 1) * gap;

  const getDirectionIcon = () => {
    if (blockType.id === 'o-r') return <ArrowRight className="w-3 h-3" />;
    if (blockType.id === 'o-l') return <ArrowLeft className="w-3 h-3" />;
    if (blockType.id === 'o-u') return <ArrowUp className="w-3 h-3" />;
    if (blockType.id === 'o-d') return <ArrowDown className="w-3 h-3" />;
    return null;
  };

  return (
    <motion.div
      whileHover={{ scale: 1.05 }}
      whileTap={{ scale: 0.95 }}
      onClick={onClick}
      className={`p-3 rounded-xl cursor-pointer transition-all ${
        isSelected
          ? 'bg-amber-500/30 ring-2 ring-amber-400'
          : 'bg-emerald-800/40 hover:bg-emerald-800/60'
      }`}
    >
      <div className="flex flex-col items-center gap-2">
        <div
          className="relative rounded-lg flex items-center justify-center"
          style={{
            width,
            height,
            backgroundColor: blockType.color,
            boxShadow: `
              inset 0 1px 2px rgba(255,255,255,0.2),
              inset 0 -1px 2px rgba(0,0,0,0.2),
              0 2px 4px rgba(0,0,0,0.2)
            `,
          }}
        >
          {blockType.isTarget && (
            <span className="text-white text-xs font-bold" style={{ fontFamily: '"ZCOOL XiaoWei", serif' }}>
              曹
            </span>
          )}
          {blockType.isSticky && (
            <Magnet className="w-3 h-3 text-white/80" />
          )}
          {blockType.allowedDirections && (
            <div className="text-white/80">
              {getDirectionIcon()}
            </div>
          )}
        </div>
        <span className="text-xs text-emerald-100/80 text-center">
          {blockType.name}
        </span>
      </div>
    </motion.div>
  );
};

const BlockPalette: React.FC<BlockPaletteProps> = ({ onSelectBlockType, selectedTypeId }) => {
  const blockTypes = blockRegistry.getAll();

  const categories = [
    {
      name: '基础块',
      types: blockTypes.filter(t => !t.isTarget && !t.allowedDirections && !t.isSticky),
    },
    {
      name: '目标块',
      types: blockTypes.filter(t => t.isTarget),
    },
    {
      name: '单向块',
      types: blockTypes.filter(t => t.allowedDirections),
    },
    {
      name: '特殊块',
      types: blockTypes.filter(t => t.isSticky),
    },
  ];

  return (
    <div className="bg-emerald-900/60 backdrop-blur-sm rounded-2xl p-4">
      <h3 className="text-lg font-bold text-amber-400 mb-4" style={{ fontFamily: '"ZCOOL XiaoWei", serif' }}>
        方块库
      </h3>

      <div className="space-y-4 max-h-[600px] overflow-y-auto pr-2">
        {categories.map((category) => (
          <div key={category.name}>
            <h4 className="text-sm text-emerald-300/70 mb-2">{category.name}</h4>
            <div className="grid grid-cols-2 gap-2">
              {category.types.map((blockType) => (
                <BlockItem
                  key={blockType.id}
                  blockType={blockType}
                  isSelected={selectedTypeId === blockType.id}
                  onClick={() => onSelectBlockType(blockType.id)}
                />
              ))}
            </div>
          </div>
        ))}
      </div>

      <div className="mt-4 pt-4 border-t border-emerald-700/50">
        <p className="text-xs text-emerald-300/60">
          点击选择方块，然后点击棋盘放置
        </p>
      </div>
    </div>
  );
};

export default BlockPalette;
