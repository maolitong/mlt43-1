import { Board, Block } from '../engine/types';
import { blockRegistry } from '../engine/blockRegistry';

export interface LevelData {
  id: string;
  title: string;
  description?: string;
  minSteps: number;
  grid: { width: number; height: number };
  exit: { x: number; y: number };
  blocks: Array<{
    type: string;
    x: number;
    y: number;
    id?: string;
  }>;
}

export interface ChapterData {
  id: string;
  title: string;
  description: string;
  order: number;
  icon?: string;
  levels: LevelData[];
}

function createBlocks(
  blockDefs: Array<{ type: string; x: number; y: number; id?: string }>
): Block[] {
  return blockDefs.map((def) =>
    blockRegistry.createBlock(def.type, def.x, def.y, def.id)
  );
}

export function createBoardFromLevel(level: LevelData): Board {
  return {
    width: level.grid.width,
    height: level.grid.height,
    exit: level.exit,
    blocks: createBlocks(level.blocks),
  };
}

export const chapters: ChapterData[] = [
  {
    id: 'beginner',
    title: '初出茅庐',
    description: '学习基础操作，掌握华容道基本玩法',
    order: 0,
    icon: '🎯',
    levels: [
      {
        id: 'b-1',
        title: '横刀立马',
        description: '经典入门关卡，学习滑动操作',
        minSteps: 8,
        grid: { width: 5, height: 4 },
        exit: { x: 1, y: 3 },
        blocks: [
          { type: 'target', x: 1, y: 0, id: 'caocao' },
          { type: 'v2', x: 0, y: 0, id: 'guanyu' },
          { type: 'v2', x: 3, y: 0, id: 'zhangfei' },
          { type: 'h2', x: 1, y: 2, id: 'zhaoyun' },
          { type: '1x1', x: 0, y: 2, id: 'soldier1' },
          { type: '1x1', x: 3, y: 2, id: 'soldier2' },
          { type: '1x1', x: 4, y: 0, id: 'soldier3' },
          { type: '1x1', x: 4, y: 1, id: 'soldier4' },
        ],
      },
      {
        id: 'b-2',
        title: '指挥若定',
        description: '需要更多策略思考',
        minSteps: 12,
        grid: { width: 5, height: 4 },
        exit: { x: 1, y: 3 },
        blocks: [
          { type: 'target', x: 1, y: 0, id: 'caocao' },
          { type: 'v2', x: 0, y: 0, id: 'guanyu' },
          { type: 'v2', x: 3, y: 0, id: 'zhangfei' },
          { type: 'v2', x: 4, y: 0, id: 'zhaoyun' },
          { type: 'h2', x: 0, y: 2, id: 'huangzhong' },
          { type: 'h2', x: 2, y: 2, id: 'machao' },
          { type: '1x1', x: 1, y: 3, id: 'soldier1' },
        ],
      },
      {
        id: 'b-3',
        title: '将拥曹营',
        description: '目标周围都是将领',
        minSteps: 18,
        grid: { width: 5, height: 4 },
        exit: { x: 1, y: 3 },
        blocks: [
          { type: 'target', x: 1, y: 1, id: 'caocao' },
          { type: 'v2', x: 0, y: 0, id: 'guanyu' },
          { type: 'v2', x: 0, y: 2, id: 'zhangfei' },
          { type: 'v2', x: 3, y: 0, id: 'zhaoyun' },
          { type: 'v2', x: 3, y: 2, id: 'huangzhong' },
          { type: 'h2', x: 1, y: 0, id: 'machao' },
          { type: 'h2', x: 1, y: 3, id: 'weiyan' },
          { type: '1x1', x: 4, y: 0, id: 'soldier1' },
          { type: '1x1', x: 4, y: 1, id: 'soldier2' },
        ],
      },
    ],
  },
  {
    id: 'intermediate',
    title: '步步为营',
    description: '中等难度关卡，考验你的智慧',
    order: 1,
    icon: '⚔️',
    levels: [
      {
        id: 'i-1',
        title: '齐头并进',
        description: '两个横向块需要配合移动',
        minSteps: 22,
        grid: { width: 5, height: 4 },
        exit: { x: 1, y: 3 },
        blocks: [
          { type: 'target', x: 1, y: 0, id: 'caocao' },
          { type: 'h3', x: 0, y: 2, id: 'block1' },
          { type: 'h3', x: 0, y: 3, id: 'block2' },
          { type: 'v2', x: 3, y: 0, id: 'zhangfei' },
          { type: '1x1', x: 4, y: 0, id: 'soldier1' },
          { type: '1x1', x: 4, y: 1, id: 'soldier2' },
        ],
      },
      {
        id: 'i-2',
        title: '兵分三路',
        description: '使用单向块的特殊规则',
        minSteps: 28,
        grid: { width: 5, height: 4 },
        exit: { x: 1, y: 3 },
        blocks: [
          { type: 'target', x: 1, y: 1, id: 'caocao' },
          { type: 'o-r', x: 0, y: 0, id: 'oneway1' },
          { type: 'o-l', x: 3, y: 0, id: 'oneway2' },
          { type: 'v2', x: 0, y: 2, id: 'zhangfei' },
          { type: 'v2', x: 4, y: 2, id: 'zhaoyun' },
          { type: 'h2', x: 1, y: 0, id: 'block1' },
          { type: '1x1', x: 1, y: 3, id: 'soldier1' },
          { type: '1x1', x: 2, y: 3, id: 'soldier2' },
        ],
      },
      {
        id: 'i-3',
        title: '粘滞突围',
        description: '粘性块会带动相邻块一起移动',
        minSteps: 35,
        grid: { width: 5, height: 4 },
        exit: { x: 1, y: 3 },
        blocks: [
          { type: 'target', x: 1, y: 1, id: 'caocao' },
          { type: 'sticky', x: 0, y: 1, id: 'sticky1' },
          { type: 'sticky', x: 3, y: 1, id: 'sticky2' },
          { type: 'v2', x: 0, y: 0, id: 'zhangfei' },
          { type: 'v2', x: 4, y: 0, id: 'zhaoyun' },
          { type: 'h2', x: 1, y: 0, id: 'block1' },
          { type: 'h2', x: 1, y: 3, id: 'block2' },
          { type: '1x1', x: 0, y: 3, id: 'soldier1' },
          { type: '1x1', x: 4, y: 3, id: 'soldier2' },
        ],
      },
    ],
  },
  {
    id: 'advanced',
    title: '运筹帷幄',
    description: '高难度关卡，需要深度思考',
    order: 2,
    icon: '🏆',
    levels: [
      {
        id: 'a-1',
        title: '四面楚歌',
        description: '曹操被团团围住',
        minSteps: 50,
        grid: { width: 5, height: 4 },
        exit: { x: 1, y: 3 },
        blocks: [
          { type: 'target', x: 1, y: 1, id: 'caocao' },
          { type: 'v3', x: 0, y: 0, id: 'genera1' },
          { type: 'v3', x: 4, y: 0, id: 'genera2' },
          { type: 'h2', x: 1, y: 0, id: 'block1' },
          { type: 'h2', x: 1, y: 3, id: 'block2' },
          { type: 'o-d', x: 2, y: 0, id: 'oneway1' },
          { type: 'sticky', x: 0, y: 3, id: 'sticky1' },
          { type: 'sticky', x: 3, y: 3, id: 'sticky2' },
          { type: '1x1', x: 4, y: 3, id: 'soldier1' },
        ],
      },
      {
        id: 'a-2',
        title: '华容道',
        description: '经典华容道布局，挑战最少步数',
        minSteps: 81,
        grid: { width: 5, height: 4 },
        exit: { x: 1, y: 3 },
        blocks: [
          { type: 'target', x: 1, y: 0, id: 'caocao' },
          { type: 'v2', x: 0, y: 0, id: 'guanyu' },
          { type: 'v2', x: 3, y: 0, id: 'zhangfei' },
          { type: 'v2', x: 0, y: 2, id: 'zhaoyun' },
          { type: 'v2', x: 3, y: 2, id: 'huangzhong' },
          { type: 'h2', x: 1, y: 2, id: 'machao' },
          { type: '1x1', x: 1, y: 3, id: 'soldier1' },
          { type: '1x1', x: 2, y: 3, id: 'soldier2' },
          { type: '1x1', x: 4, y: 0, id: 'soldier3' },
          { type: '1x1', x: 4, y: 1, id: 'soldier4' },
        ],
      },
    ],
  },
];

export function getAllLevels(): LevelData[] {
  return chapters.flatMap((c) => c.levels);
}

export function getLevelById(levelId: string): LevelData | undefined {
  return getAllLevels().find((l) => l.id === levelId);
}

export function getChapterById(chapterId: string): ChapterData | undefined {
  return chapters.find((c) => c.id === chapterId);
}

export function getNextLevel(levelId: string): LevelData | null {
  const allLevels = getAllLevels();
  const index = allLevels.findIndex((l) => l.id === levelId);
  if (index >= 0 && index < allLevels.length - 1) {
    return allLevels[index + 1];
  }
  return null;
}

export function getPreviousLevel(levelId: string): LevelData | null {
  const allLevels = getAllLevels();
  const index = allLevels.findIndex((l) => l.id === levelId);
  if (index > 0) {
    return allLevels[index - 1];
  }
  return null;
}
