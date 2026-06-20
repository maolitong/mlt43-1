import React, { useState, useMemo, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, RotateCcw, Undo2, Lightbulb } from 'lucide-react';
import {
  getLevelById,
  getNextLevel,
  createBoardFromLevel,
  useProgressStore,
  LevelData,
} from '../levels';
import { StarRating, Board } from '../engine/types';
import { useGameState } from './useGameState';
import GameBoard from './GameBoard';
import StatusBar from './StatusBar';
import WinModal from './WinModal';

interface GamePageProps {
  customBoard?: Board;
  customLevel?: {
    title?: string;
    minSteps?: number;
    shareCode?: string;
  };
  onExit?: () => void;
}

const GamePage: React.FC<GamePageProps> = ({ customBoard, customLevel, onExit }) => {
  const { levelId } = useParams<{ levelId: string }>();
  const navigate = useNavigate();
  const [showWinModal, setShowWinModal] = useState(false);
  const [finalRating, setFinalRating] = useState<StarRating | null>(null);
  const updateLevelProgress = useProgressStore((state) => state.updateLevelProgress);

  const level = useMemo(() => {
    if (customBoard) {
      return {
        id: 'custom',
        title: customLevel?.title || '自定义关卡',
        minSteps: customLevel?.minSteps || 50,
        grid: { width: customBoard.width, height: customBoard.height },
        exit: customBoard.exit,
        blocks: [],
      } as LevelData;
    }
    return levelId ? getLevelById(levelId) : null;
  }, [levelId, customBoard, customLevel]);

  const initialBoard = useMemo(() => {
    if (customBoard) return customBoard;
    return level ? createBoardFromLevel(level) : null;
  }, [level, customBoard]);

  const handleComplete = useCallback(
    (rating: StarRating) => {
      setFinalRating(rating);
      setShowWinModal(true);
      if (level && level.id !== 'custom') {
        updateLevelProgress(level.id, rating.currentSteps, rating.stars);
      }
    },
    [level, updateLevelProgress]
  );

  const game = useGameState(initialBoard!, {
    minSteps: level?.minSteps,
    onComplete: handleComplete,
  });

  const nextLevel = level && level.id !== 'custom' ? getNextLevel(level.id) : null;

  const handleRetry = () => {
    setShowWinModal(false);
    setFinalRating(null);
    game.reset();
  };

  const handleNext = () => {
    setShowWinModal(false);
    setFinalRating(null);
    if (nextLevel) {
      navigate(`/play/${nextLevel.id}`);
    }
  };

  const handleHome = () => {
    setShowWinModal(false);
    if (onExit) {
      onExit();
    } else if (level && level.id !== 'custom') {
      const chapter = levelId
        ? getLevelById(levelId)?.id.startsWith('b-')
          ? 'beginner'
          : level.id.startsWith('i-')
          ? 'intermediate'
          : 'advanced'
        : 'beginner';
      navigate(`/chapter/${chapter}`);
    } else {
      navigate('/');
    }
  };

  if (!level || !initialBoard) {
    return (
      <div className="min-h-screen bg-emerald-950 flex items-center justify-center">
        <div className="text-center">
          <p className="text-emerald-200/70 mb-4">关卡不存在</p>
          <button
            onClick={() => navigate('/')}
            className="px-6 py-2 bg-amber-600 hover:bg-amber-500 text-white rounded-lg"
          >
            返回首页
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-emerald-950 via-emerald-900 to-emerald-950 py-8 px-4">
      <div className="max-w-2xl mx-auto">
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="mb-6"
        >
          <button
            onClick={handleHome}
            className="flex items-center gap-2 text-emerald-300/80 hover:text-white transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
            <span>返回</span>
          </button>
        </motion.div>

        <StatusBar
          currentSteps={game.gameState.steps}
          minSteps={level.minSteps}
          starRating={game.starRating}
          levelTitle={level.title}
        />

        <div className="flex justify-center mb-8">
          <GameBoard
            board={game.gameState.board}
            cellSize={72}
            gap={6}
            onMove={game.moveBlock}
            hintMove={game.hintMove}
            showHint={game.showHint}
            isAnimating={game.isAnimating}
            disabled={game.gameState.isComplete}
          />
        </div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="flex justify-center gap-4"
        >
          <button
            onClick={game.undo}
            disabled={!game.canUndo}
            className={`flex items-center gap-2 px-6 py-3 rounded-xl font-medium transition-all ${
              game.canUndo
                ? 'bg-emerald-700/80 hover:bg-emerald-700 text-white hover:scale-105'
                : 'bg-gray-700/50 text-gray-500 cursor-not-allowed'
            }`}
          >
            <Undo2 className="w-5 h-5" />
            <span>撤销</span>
          </button>

          <button
            onClick={game.reset}
            className="flex items-center gap-2 px-6 py-3 bg-gray-700/80 hover:bg-gray-700 text-white rounded-xl font-medium transition-all hover:scale-105"
          >
            <RotateCcw className="w-5 h-5" />
            <span>重置</span>
          </button>

          <button
            onClick={game.getHint}
            disabled={game.gameState.isComplete}
            className={`flex items-center gap-2 px-6 py-3 rounded-xl font-medium transition-all ${
              !game.gameState.isComplete
                ? 'bg-amber-600/80 hover:bg-amber-600 text-white hover:scale-105'
                : 'bg-gray-700/50 text-gray-500 cursor-not-allowed'
            }`}
          >
            <Lightbulb className="w-5 h-5" />
            <span>提示</span>
          </button>
        </motion.div>

        <WinModal
          isOpen={showWinModal}
          rating={finalRating!}
          levelTitle={level.title}
          onNext={handleNext}
          onRetry={handleRetry}
          onHome={handleHome}
          hasNext={!!nextLevel}
        />
      </div>
    </div>
  );
};

export default GamePage;
