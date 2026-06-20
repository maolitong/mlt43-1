import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowLeft,
  Undo2,
  Redo2,
  Trash2,
  Play,
  Square,
  Share2,
  Download,
  Upload,
  CheckCircle,
  XCircle,
  AlertTriangle,
  Copy,
  Check,
} from 'lucide-react';
import { useEditorState } from './useEditorState';
import BlockPalette from './BlockPalette';
import EditorCanvas from './EditorCanvas';
import { encodeBoard, decodeBoard, isValidShareCode } from '../serialization/codec';
import { solver } from '../solver/solver';
import { GamePage } from '../game';

const EditorPage: React.FC = () => {
  const navigate = useNavigate();
  const editor = useEditorState();
  const [selectedBlockTypeId, setSelectedBlockTypeId] = useState<string | null>(null);
  const [shareCode, setShareCode] = useState('');
  const [showShareModal, setShowShareModal] = useState(false);
  const [showImportModal, setShowImportModal] = useState(false);
  const [importCode, setImportCode] = useState('');
  const [importError, setImportError] = useState('');
  const [copied, setCopied] = useState(false);
  const [isValidating, setIsValidating] = useState(false);
  const [validationResult, setValidationResult] = useState<{
    valid: boolean;
    reason?: string;
    minSteps?: number;
  } | null>(null);

  const generatedShareCode = encodeBoard(editor.board);

  const handleGenerateShareCode = () => {
    setShareCode(generatedShareCode);
    setShowShareModal(true);
  };

  const handleCopyShareCode = async () => {
    try {
      await navigator.clipboard.writeText(shareCode);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (e) {
      console.error('Failed to copy:', e);
    }
  };

  const handleImport = () => {
    setImportError('');
    if (!isValidShareCode(importCode)) {
      setImportError('无效的分享码格式');
      return;
    }

    try {
      const { board, minSteps, name } = decodeBoard(importCode);
      editor.loadBoard(board);
      setShowImportModal(false);
      setImportCode('');
    } catch (e) {
      setImportError('分享码解析失败：' + (e as Error).message);
    }
  };

  const handleValidate = async () => {
    setIsValidating(true);
    setValidationResult(null);

    try {
      const result = await solver.validate(editor.board);
      if (result.valid) {
        const solveResult = await solver.solve(editor.board, 5000);
        setValidationResult({
          valid: true,
          minSteps: solveResult.minSteps || undefined,
        });
      } else {
        setValidationResult({
          valid: false,
          reason: result.reason,
        });
      }
    } catch (e) {
      setValidationResult({
        valid: false,
        reason: '验证失败：' + (e as Error).message,
      });
    } finally {
      setIsValidating(false);
    }
  };

  if (editor.isPlaytestMode) {
    return (
      <GamePage
        customBoard={editor.board}
        customLevel={{ title: '试玩模式', minSteps: 50 }}
        onExit={() => editor.setIsPlaytestMode(false)}
      />
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-emerald-950 via-emerald-900 to-emerald-950 py-8 px-4">
      <div className="max-w-7xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center justify-between mb-6"
        >
          <button
            onClick={() => navigate('/')}
            className="flex items-center gap-2 text-emerald-300/80 hover:text-white transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
            <span>返回</span>
          </button>

          <h1
            className="text-3xl font-bold text-amber-400"
            style={{ fontFamily: '"ZCOOL XiaoWei", serif' }}
          >
            🎨 关卡编辑器
          </h1>

          <div className="w-24" />
        </motion.div>

        <div className="flex flex-col lg:flex-row gap-6">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.1 }}
            className="lg:w-64 flex-shrink-0"
          >
            <BlockPalette
              selectedTypeId={selectedBlockTypeId}
              onSelectBlockType={(id) => {
                setSelectedBlockTypeId(id === selectedBlockTypeId ? null : id);
                editor.setSelectedBlockId(null);
              }}
            />
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="flex-1 flex flex-col items-center"
          >
            <EditorCanvas
              board={editor.board}
              selectedBlockId={editor.selectedBlockId}
              onSelectBlock={editor.setSelectedBlockId}
              onAddBlock={(typeId, x, y) => {
                const success = editor.addBlock(typeId, x, y);
                if (success) {
                  setSelectedBlockTypeId(null);
                }
                return success;
              }}
              onRemoveBlock={editor.removeBlock}
              onMoveBlock={editor.moveBlock}
              onSetExitPosition={editor.setExitPosition}
              selectedBlockTypeId={selectedBlockTypeId}
            />

            {!editor.validation.valid && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="mt-6 p-4 bg-red-900/50 border border-red-500/50 rounded-xl max-w-md"
              >
                <div className="flex items-start gap-2">
                  <AlertTriangle className="w-5 h-5 text-red-400 flex-shrink-0 mt-0.5" />
                  <div>
                    <div className="text-red-300 font-medium mb-1">关卡配置错误</div>
                    <ul className="text-red-200/70 text-sm space-y-1">
                      {editor.validation.errors.map((error, i) => (
                        <li key={i}>• {error}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              </motion.div>
            )}

            {validationResult && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className={`mt-6 p-4 rounded-xl max-w-md ${
                  validationResult.valid
                    ? 'bg-green-900/50 border border-green-500/50'
                    : 'bg-red-900/50 border border-red-500/50'
                }`}
              >
                <div className="flex items-center gap-2">
                  {validationResult.valid ? (
                    <CheckCircle className="w-5 h-5 text-green-400" />
                  ) : (
                    <XCircle className="w-5 h-5 text-red-400" />
                  )}
                  <div>
                    <div
                      className={`font-medium ${
                        validationResult.valid ? 'text-green-300' : 'text-red-300'
                      }`}
                    >
                      {validationResult.valid ? '关卡可解' : '关卡不可解'}
                    </div>
                    {validationResult.minSteps && (
                      <div className="text-green-200/70 text-sm">
                        最少步数：{validationResult.minSteps}
                      </div>
                    )}
                    {validationResult.reason && (
                      <div className="text-red-200/70 text-sm">{validationResult.reason}</div>
                    )}
                  </div>
                </div>
              </motion.div>
            )}
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.3 }}
            className="lg:w-64 flex-shrink-0 space-y-4"
          >
            <div className="bg-emerald-900/60 backdrop-blur-sm rounded-2xl p-4">
              <h3 className="text-lg font-bold text-amber-400 mb-4" style={{ fontFamily: '"ZCOOL XiaoWei", serif' }}>
                操作
              </h3>

              <div className="grid grid-cols-2 gap-2 mb-4">
                <button
                  onClick={editor.undo}
                  disabled={!editor.canUndo}
                  className={`flex items-center justify-center gap-2 py-3 rounded-xl transition-all ${
                    editor.canUndo
                      ? 'bg-emerald-700/60 hover:bg-emerald-700 text-white hover:scale-105'
                      : 'bg-gray-700/50 text-gray-500 cursor-not-allowed'
                  }`}
                >
                  <Undo2 className="w-4 h-4" />
                  <span className="text-sm">撤销</span>
                </button>
                <button
                  onClick={editor.redo}
                  disabled={!editor.canRedo}
                  className={`flex items-center justify-center gap-2 py-3 rounded-xl transition-all ${
                    editor.canRedo
                      ? 'bg-emerald-700/60 hover:bg-emerald-700 text-white hover:scale-105'
                      : 'bg-gray-700/50 text-gray-500 cursor-not-allowed'
                  }`}
                >
                  <Redo2 className="w-4 h-4" />
                  <span className="text-sm">重做</span>
                </button>
              </div>

              <button
                onClick={editor.clearBoard}
                className="w-full flex items-center justify-center gap-2 py-3 bg-red-900/60 hover:bg-red-800 text-white rounded-xl transition-all hover:scale-105 mb-4"
              >
                <Trash2 className="w-4 h-4" />
                <span className="text-sm">清空棋盘</span>
              </button>

              <div className="border-t border-emerald-700/50 pt-4 space-y-2">
                <button
                  onClick={() => editor.setIsPlaytestMode(true)}
                  disabled={!editor.validation.valid}
                  className={`w-full flex items-center justify-center gap-2 py-3 rounded-xl transition-all ${
                    editor.validation.valid
                      ? 'bg-gradient-to-r from-amber-600 to-amber-500 hover:from-amber-500 hover:to-amber-400 text-white font-bold hover:scale-105 shadow-lg shadow-amber-500/30'
                      : 'bg-gray-700/50 text-gray-500 cursor-not-allowed'
                  }`}
                >
                  <Play className="w-4 h-4" />
                  <span>试玩</span>
                </button>

                <button
                  onClick={handleValidate}
                  disabled={isValidating}
                  className="w-full flex items-center justify-center gap-2 py-3 bg-blue-600/60 hover:bg-blue-600 text-white rounded-xl transition-all hover:scale-105"
                >
                  {isValidating ? (
                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  ) : (
                    <CheckCircle className="w-4 h-4" />
                  )}
                  <span>{isValidating ? '验证中...' : '验证可解性'}</span>
                </button>
              </div>
            </div>

            <div className="bg-emerald-900/60 backdrop-blur-sm rounded-2xl p-4">
              <h3 className="text-lg font-bold text-amber-400 mb-4" style={{ fontFamily: '"ZCOOL XiaoWei", serif' }}>
                分享
              </h3>

              <div className="space-y-2">
                <button
                  onClick={handleGenerateShareCode}
                  disabled={!editor.validation.valid}
                  className={`w-full flex items-center justify-center gap-2 py-3 rounded-xl transition-all ${
                    editor.validation.valid
                      ? 'bg-purple-600/60 hover:bg-purple-600 text-white hover:scale-105'
                      : 'bg-gray-700/50 text-gray-500 cursor-not-allowed'
                  }`}
                >
                  <Share2 className="w-4 h-4" />
                  <span>生成分享码</span>
                </button>

                <button
                  onClick={() => setShowImportModal(true)}
                  className="w-full flex items-center justify-center gap-2 py-3 bg-emerald-700/60 hover:bg-emerald-700 text-white rounded-xl transition-all hover:scale-105"
                >
                  <Upload className="w-4 h-4" />
                  <span>导入分享码</span>
                </button>
              </div>
            </div>

            <div className="bg-emerald-900/60 backdrop-blur-sm rounded-2xl p-4">
              <h3 className="text-lg font-bold text-amber-400 mb-3" style={{ fontFamily: '"ZCOOL XiaoWei", serif' }}>
                统计
              </h3>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-emerald-300/70">方块数量</span>
                  <span className="text-white font-medium">{editor.board.blocks.length}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-emerald-300/70">网格尺寸</span>
                  <span className="text-white font-medium">
                    {editor.board.width}×{editor.board.height}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-emerald-300/70">目标块</span>
                  <span className={editor.board.blocks.some(b => b.isTarget) ? 'text-green-400' : 'text-red-400'}>
                    {editor.board.blocks.some(b => b.isTarget) ? '已放置' : '未放置'}
                  </span>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </div>

      <AnimatePresence>
        {showShareModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm"
            onClick={() => setShowShareModal(false)}
          >
            <motion.div
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-gradient-to-br from-emerald-800 to-emerald-900 rounded-3xl p-8 max-w-lg w-full shadow-2xl"
            >
              <h3 className="text-2xl font-bold text-amber-400 mb-4" style={{ fontFamily: '"ZCOOL XiaoWei", serif' }}>
                分享关卡
              </h3>

              <p className="text-emerald-200/70 mb-4">
                复制以下分享码发送给朋友，他们可以通过「导入分享码」功能加载这个关卡。
              </p>

              <div className="relative mb-6">
                <textarea
                  readOnly
                  value={shareCode}
                  className="w-full h-32 p-4 bg-emerald-950/50 border border-emerald-700/50 rounded-xl text-emerald-100 font-mono text-sm resize-none"
                />
                <button
                  onClick={handleCopyShareCode}
                  className="absolute top-2 right-2 p-2 bg-emerald-700/60 hover:bg-emerald-700 rounded-lg transition-all"
                >
                  {copied ? <Check className="w-4 h-4 text-green-400" /> : <Copy className="w-4 h-4 text-white" />}
                </button>
              </div>

              <div className="flex gap-3">
                <button
                  onClick={() => setShowShareModal(false)}
                  className="flex-1 py-3 bg-gray-700/60 hover:bg-gray-700 text-white rounded-xl transition-all"
                >
                  关闭
                </button>
                <a
                  href={`data:text/plain;charset=utf-8,${encodeURIComponent(shareCode)}`}
                  download="huarongdao-level.txt"
                  className="flex-1 flex items-center justify-center gap-2 py-3 bg-blue-600/60 hover:bg-blue-600 text-white rounded-xl transition-all"
                >
                  <Download className="w-4 h-4" />
                  <span>下载文件</span>
                </a>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showImportModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm"
            onClick={() => setShowImportModal(false)}
          >
            <motion.div
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-gradient-to-br from-emerald-800 to-emerald-900 rounded-3xl p-8 max-w-lg w-full shadow-2xl"
            >
              <h3 className="text-2xl font-bold text-amber-400 mb-4" style={{ fontFamily: '"ZCOOL XiaoWei", serif' }}>
                导入分享码
              </h3>

              <p className="text-emerald-200/70 mb-4">
                粘贴分享码以加载关卡。
              </p>

              <textarea
                value={importCode}
                onChange={(e) => {
                  setImportCode(e.target.value.trim());
                  setImportError('');
                }}
                placeholder="粘贴分享码..."
                className="w-full h-32 p-4 bg-emerald-950/50 border border-emerald-700/50 rounded-xl text-emerald-100 font-mono text-sm resize-none mb-4"
              />

              {importError && (
                <div className="mb-4 p-3 bg-red-900/50 border border-red-500/50 rounded-xl text-red-300 text-sm">
                  {importError}
                </div>
              )}

              <div className="flex gap-3">
                <button
                  onClick={() => {
                    setShowImportModal(false);
                    setImportCode('');
                    setImportError('');
                  }}
                  className="flex-1 py-3 bg-gray-700/60 hover:bg-gray-700 text-white rounded-xl transition-all"
                >
                  取消
                </button>
                <button
                  onClick={handleImport}
                  disabled={!importCode}
                  className={`flex-1 py-3 rounded-xl transition-all ${
                    importCode
                      ? 'bg-gradient-to-r from-amber-600 to-amber-500 hover:from-amber-500 hover:to-amber-400 text-white font-bold'
                      : 'bg-gray-700/50 text-gray-500 cursor-not-allowed'
                  }`}
                >
                  导入
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default EditorPage;
