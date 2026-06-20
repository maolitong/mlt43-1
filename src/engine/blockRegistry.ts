import { IBlockType, Direction, Board, Block, Position } from './types';

/**
 * ========================================
 * 🔌 块类型插件系统 - 新增块类型指南
 * ========================================
 *
 * 本系统采用插件式架构，新增块类型只需实现 IBlockType 接口
 * 并调用 blockRegistry.register() 即可，无需修改核心引擎代码。
 *
 * ----------------------------------------
 * 📋 IBlockType 接口字段说明：
 * ----------------------------------------
 *
 * 基础属性：
 * ┌──────────────┬──────────┬────────────────────────────────────┐
 * │ 字段         │ 类型     │ 说明                               │
 * ├──────────────┼──────────┼────────────────────────────────────┤
 * │ id           │ string   │ 唯一标识符，如 'my-custom-block'   │
 * │ name         │ string   │ 显示名称，如 '我的自定义块'        │
 * │ width        │ number   │ 宽度（格子数）                     │
 * │ height       │ number   │ 高度（格子数）                     │
 * │ color        │ string   │ 颜色（CSS 颜色值）                 │
 * │ isTarget     │ boolean  │ 是否为目标块（曹操）               │
 * └──────────────┴──────────┴────────────────────────────────────┘
 *
 * 规则插件点（核心扩展能力）：
 * ┌─────────────────────┬────────────────────────────────────────────────┐
 * │ 字段                │ 签名                                         │
 * ├─────────────────────┼────────────────────────────────────────────────┤
 * │ allowedDirections   │ Direction[]                                   │
 * │                     │ 限制块只能向特定方向移动                     │
 * │                     │ 例：allowedDirections: ['right'] 只能向右移  │
 * ├─────────────────────┼────────────────────────────────────────────────┤
 * │ isSticky            │ boolean                                       │
 * │                     │ 是否为粘性块，移动时带动相邻方块               │
 * ├─────────────────────┼────────────────────────────────────────────────┤
 * │ stickyDirections    │ Direction[]                                   │
 * │                     │ 粘性作用方向，默认四方向                       │
 * ├─────────────────────┼────────────────────────────────────────────────┤
 * │ canMove             │ (direction, board, block) => boolean          │
 * │                     │ 自定义移动验证逻辑，返回 false 阻止移动        │
 * ├─────────────────────┼────────────────────────────────────────────────┤
 * │ onMove              │ (block, from, to) => void                    │
 * │                     │ 移动成功后的回调，可触发特殊效果               │
 * └─────────────────────┴────────────────────────────────────────────────┘
 *
 * ----------------------------------------
 * 🚀 新增块类型示例：
 * ----------------------------------------
 *
 * // 1. 单向块（只能向右移动）
 * blockRegistry.register({
 *   id: 'oneway-right',
 *   name: '单向块（右）',
 *   width: 1,
 *   height: 2,
 *   color: '#4a90d9',
 *   allowedDirections: ['right'],
 * });
 *
 * // 2. 粘性块（移动时带动相邻方块）
 * blockRegistry.register({
 *   id: 'magnet',
 *   name: '磁铁块',
 *   width: 1,
 *   height: 1,
 *   color: '#9b59b6',
 *   isSticky: true,
 *   stickyDirections: ['up', 'down'], // 只在上下方向有粘性
 * });
 *
 * // 3. 自定义逻辑块（只能在偶数行移动）
 * blockRegistry.register({
 *   id: 'even-row-block',
 *   name: '偶数行块',
 *   width: 1,
 *   height: 1,
 *   color: '#27ae60',
 *   canMove: (direction, board, block) => {
 *     // 只允许在偶数行移动
 *     return block.y % 2 === 0;
 *   },
 *   onMove: (block, from, to) => {
 *     console.log(`块从 (${from.x},${from.y}) 移动到 (${to.x},${to.y})`);
 *   },
 * });
 *
 * // 4. 可销毁块（移动3次后消失）- 使用 onMove 回调
 * const moveCounts = new Map<string, number>();
 * blockRegistry.register({
 *   id: 'fragile',
 *   name: '易碎块',
 *   width: 1,
 *   height: 1,
 *   color: '#e74c3c',
 *   canMove: (direction, board, block) => {
 *     const count = moveCounts.get(block.id) || 0;
 *     return count < 3; // 只能移动3次
 *   },
 *   onMove: (block, from, to) => {
 *     const count = (moveCounts.get(block.id) || 0) + 1;
 *     moveCounts.set(block.id, count);
 *     if (count >= 3) {
 *       // 3次后自动消失（需要配合规则引擎实现）
 *       console.log('易碎块已破碎！');
 *     }
 *   },
 * });
 *
 * ----------------------------------------
 * 🔧 注册时机：
 * ----------------------------------------
 * - 在应用启动时注册（推荐：main.tsx 或 App.tsx）
 * - 在动态加载插件时注册
 * - 可随时 unregister() 注销块类型
 *
 * ----------------------------------------
 * 📌 注意事项：
 * ----------------------------------------
 * 1. id 必须全局唯一，建议使用命名空间前缀
 * 2. canMove 中不要修改 board 状态，只做验证
 * 3. onMove 中如需修改状态，请使用事件机制通知上层
 * 4. 粘性块的移动逻辑在 moveValidator.ts 中实现递归检查
 * 5. 编辑器会自动发现新注册的块类型并显示在方块库中
 * 6. 求解器会自动考虑新块类型的移动规则
 *
 * ----------------------------------------
 * 📁 相关文件：
 * ----------------------------------------
 * - types.ts           # IBlockType 接口定义
 * - moveValidator.ts   # 移动验证（含粘性块逻辑）
 * - rules.ts           # 规则引擎（调用 canMove/onMove）
 * - BlockPalette.tsx   # 编辑器方块库（自动枚举块类型）
 * - solver.ts          # BFS 求解器（自动适配移动规则）
 * ========================================
 */

class BlockRegistry {
  private blockTypes: Map<string, IBlockType> = new Map();

  register(blockType: IBlockType): void {
    this.blockTypes.set(blockType.id, blockType);
  }

  unregister(id: string): void {
    this.blockTypes.delete(id);
  }

  get(id: string): IBlockType | undefined {
    return this.blockTypes.get(id);
  }

  getAll(): IBlockType[] {
    return Array.from(this.blockTypes.values());
  }

  createBlock(typeId: string, x: number, y: number, id?: string): Block {
    const blockType = this.get(typeId);
    if (!blockType) {
      throw new Error(`Block type "${typeId}" not registered`);
    }
    return {
      id: id || `${typeId}-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      type: typeId,
      x,
      y,
      width: blockType.width,
      height: blockType.height,
      color: blockType.color,
      isTarget: blockType.isTarget,
    };
  }

  canMoveBlock(block: Block, direction: Direction, board: Board): boolean {
    const blockType = this.get(block.type);
    if (!blockType) return false;

    if (blockType.allowedDirections) {
      if (!blockType.allowedDirections.includes(direction)) {
        return false;
      }
    }

    if (blockType.canMove) {
      if (!blockType.canMove(direction, board, block)) {
        return false;
      }
    }

    return true;
  }

  onBlockMove(block: Block, from: Position, to: Position): void {
    const blockType = this.get(block.type);
    if (blockType?.onMove) {
      blockType.onMove(block, from, to);
    }
  }

  isStickyBlock(block: Block): boolean {
    const blockType = this.get(block.type);
    return blockType?.isSticky || false;
  }

  getStickyDirections(block: Block): Direction[] {
    const blockType = this.get(block.type);
    return blockType?.stickyDirections || ['up', 'down', 'left', 'right'];
  }
}

export const blockRegistry = new BlockRegistry();

blockRegistry.register({
  id: 'target',
  name: '曹操',
  width: 2,
  height: 2,
  color: '#c44536',
  isTarget: true,
});

blockRegistry.register({
  id: 'h2',
  name: '横向二格',
  width: 2,
  height: 1,
  color: '#8b6914',
});

blockRegistry.register({
  id: 'h3',
  name: '横向三格',
  width: 3,
  height: 1,
  color: '#6b4c0d',
});

blockRegistry.register({
  id: 'v2',
  name: '纵向二格',
  width: 1,
  height: 2,
  color: '#2d5a4e',
});

blockRegistry.register({
  id: 'v3',
  name: '纵向三格',
  width: 1,
  height: 3,
  color: '#1a3c34',
});

blockRegistry.register({
  id: '1x1',
  name: '单格',
  width: 1,
  height: 1,
  color: '#4a5568',
});

blockRegistry.register({
  id: 'o-r',
  name: '单向块（右）',
  width: 1,
  height: 2,
  color: '#4a90d9',
  allowedDirections: ['right'],
});

blockRegistry.register({
  id: 'o-l',
  name: '单向块（左）',
  width: 1,
  height: 2,
  color: '#4a90d9',
  allowedDirections: ['left'],
});

blockRegistry.register({
  id: 'o-u',
  name: '单向块（上）',
  width: 2,
  height: 1,
  color: '#4a90d9',
  allowedDirections: ['up'],
});

blockRegistry.register({
  id: 'o-d',
  name: '单向块（下）',
  width: 2,
  height: 1,
  color: '#4a90d9',
  allowedDirections: ['down'],
});

blockRegistry.register({
  id: 'sticky',
  name: '粘性块',
  width: 1,
  height: 1,
  color: '#9b59b6',
  isSticky: true,
  stickyDirections: ['up', 'down', 'left', 'right'],
});
