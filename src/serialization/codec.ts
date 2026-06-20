import { Board, Block } from '../engine/types';
import { blockRegistry } from '../engine/blockRegistry';

const BASE62_CHARS = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz';
const PREFIX = 'HRD-v1-';

const TYPE_CODE_MAP: Record<string, string> = {
  target: 'T',
  h2: 'H2',
  h3: 'H3',
  v2: 'V2',
  v3: 'V3',
  '1x1': 'S',
  'o-r': 'OR',
  'o-l': 'OL',
  'o-u': 'OU',
  'o-d': 'OD',
  sticky: 'ST',
};

const CODE_TYPE_MAP: Record<string, string> = Object.fromEntries(
  Object.entries(TYPE_CODE_MAP).map(([k, v]) => [v, k])
);

function base62Encode(num: number): string {
  if (num === 0) return '0';
  let result = '';
  while (num > 0) {
    result = BASE62_CHARS[num % 62] + result;
    num = Math.floor(num / 62);
  }
  return result;
}

function base62Decode(str: string): number {
  let result = 0;
  for (let i = 0; i < str.length; i++) {
    const char = str[i];
    const value = BASE62_CHARS.indexOf(char);
    if (value === -1) throw new Error(`Invalid base62 character: ${char}`);
    result = result * 62 + value;
  }
  return result;
}

function compressJSON(json: string): string {
  try {
    const encoded = new TextEncoder().encode(json);
    let binary = '';
    for (let i = 0; i < encoded.length; i++) {
      binary += String.fromCharCode(encoded[i]);
    }
    return btoa(binary)
      .replace(/\+/g, '-')
      .replace(/\//g, '_')
      .replace(/=+$/, '');
  } catch {
    return btoa(json).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  }
}

function decompressJSON(compressed: string): string {
  try {
    let base64 = compressed.replace(/-/g, '+').replace(/_/g, '/');
    while (base64.length % 4 !== 0) {
      base64 += '=';
    }
    const binary = atob(base64);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i);
    }
    return new TextDecoder().decode(bytes);
  } catch {
    let base64 = compressed.replace(/-/g, '+').replace(/_/g, '/');
    while (base64.length % 4 !== 0) {
      base64 += '=';
    }
    return atob(base64);
  }
}

interface SerializedLevel {
  v: number;
  g: { w: number; h: number };
  b: Array<{ t: string; x: number; y: number }>;
  e: { x: number; y: number };
  m?: number;
  n?: string;
}

export function encodeBoard(board: Board, options?: { minSteps?: number; name?: string }): string {
  const data: SerializedLevel = {
    v: 1,
    g: { w: board.width, h: board.height },
    b: board.blocks.map((block) => ({
      t: TYPE_CODE_MAP[block.type] || block.type,
      x: block.x,
      y: block.y,
    })),
    e: { x: board.exit.x, y: board.exit.y },
  };

  if (options?.minSteps) data.m = options.minSteps;
  if (options?.name) data.n = options.name;

  const json = JSON.stringify(data);
  const compressed = compressJSON(json);
  return `${PREFIX}${compressed}`;
}

export function decodeBoard(shareCode: string): {
  board: Board;
  minSteps?: number;
  name?: string;
} {
  if (!shareCode.startsWith(PREFIX)) {
    throw new Error('无效的分享码格式');
  }

  const compressed = shareCode.slice(PREFIX.length);
  const json = decompressJSON(compressed);
  const data = JSON.parse(json) as SerializedLevel;

  if (data.v !== 1) {
    throw new Error(`不支持的分享码版本: ${data.v}`);
  }

  const blocks: Block[] = data.b.map((b, i) => {
    const typeId = CODE_TYPE_MAP[b.t] || b.t;
    return blockRegistry.createBlock(typeId, b.x, b.y, `block-${i}`);
  });

  const board: Board = {
    width: data.g.w,
    height: data.g.h,
    blocks,
    exit: { x: data.e.x, y: data.e.y },
  };

  return {
    board,
    minSteps: data.m,
    name: data.n,
  };
}

export function isValidShareCode(code: string): boolean {
  if (!code || typeof code !== 'string') return false;
  if (!code.startsWith(PREFIX)) return false;
  try {
    decodeBoard(code);
    return true;
  } catch {
    return false;
  }
}

export function generateShareCodePreview(code: string): string {
  if (code.length <= 16) return code;
  return `${code.slice(0, 8)}...${code.slice(-8)}`;
}
