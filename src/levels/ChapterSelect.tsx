import React from 'react';
import { motion } from 'framer-motion';
import { Lock, Star, ChevronRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { chapters, ChapterData } from './levelsData';
import { useProgressStore } from './progressStore';

interface ChapterCardProps {
  chapter: ChapterData;
  isUnlocked: boolean;
  progress: { completed: number; total: number; stars: number };
  index: number;
}

const ChapterCard: React.FC<ChapterCardProps> = ({ chapter, isUnlocked, progress, index }) => {
  const navigate = useNavigate();
  const maxStars = progress.total * 3;
  const progressPercent = progress.total > 0 ? (progress.completed / progress.total) * 100 : 0;

  const handleClick = () => {
    if (isUnlocked) {
      navigate(`/chapter/${chapter.id}`);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.1, duration: 0.5 }}
      whileHover={isUnlocked ? { scale: 1.03, y: -4 } : {}}
      whileTap={isUnlocked ? { scale: 0.98 } : {}}
      onClick={handleClick}
      className={`relative overflow-hidden rounded-2xl p-6 cursor-pointer transition-all duration-300 ${
        isUnlocked
          ? 'bg-gradient-to-br from-emerald-800/90 to-emerald-900/90 hover:shadow-2xl hover:shadow-emerald-900/30'
          : 'bg-gray-800/60 cursor-not-allowed'
      }`}
    >
      <div className="absolute top-0 right-0 w-32 h-32 opacity-10">
        <div className="text-8xl">{chapter.icon || '📜'}</div>
      </div>

      <div className="relative z-10">
        <div className="flex items-start justify-between mb-4">
          <div>
            <h3 className={`text-xl font-bold mb-1 ${isUnlocked ? 'text-amber-300' : 'text-gray-400'}`}>
              {chapter.title}
            </h3>
            <p className={`text-sm ${isUnlocked ? 'text-emerald-200/70' : 'text-gray-500'}`}>
              {chapter.description}
            </p>
          </div>
          {!isUnlocked && (
            <div className="p-2 bg-gray-700/50 rounded-full">
              <Lock className="w-5 h-5 text-gray-400" />
            </div>
          )}
          {isUnlocked && (
            <div className="p-2 bg-amber-500/20 rounded-full">
              <ChevronRight className="w-5 h-5 text-amber-400" />
            </div>
          )}
        </div>

        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <span className={`text-sm ${isUnlocked ? 'text-emerald-200' : 'text-gray-500'}`}>
              {progress.completed}/{progress.total} 关卡
            </span>
            <div className="flex items-center gap-1">
              <Star className={`w-4 h-4 ${isUnlocked ? 'text-amber-400 fill-amber-400' : 'text-gray-600'}`} />
              <span className={`text-sm font-medium ${isUnlocked ? 'text-amber-300' : 'text-gray-500'}`}>
                {progress.stars}/{maxStars}
              </span>
            </div>
          </div>

          <div className="h-2 bg-gray-700/50 rounded-full overflow-hidden">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${progressPercent}%` }}
              transition={{ delay: 0.3 + index * 0.1, duration: 0.8, ease: 'easeOut' }}
              className={`h-full rounded-full ${
                isUnlocked ? 'bg-gradient-to-r from-amber-500 to-amber-400' : 'bg-gray-600'
              }`}
            />
          </div>
        </div>
      </div>
    </motion.div>
  );
};

const ChapterSelect: React.FC = () => {
  const navigate = useNavigate();
  const isChapterUnlocked = useProgressStore((state) => state.isChapterUnlocked);
  const getChapterProgress = useProgressStore((state) => state.getChapterProgress);
  const totalStars = useProgressStore((state) => state.totalStars);
  const unlockedChapters = useProgressStore((state) => state.unlockedChapters);

  const totalPossibleStars = chapters.reduce((sum, c) => sum + c.levels.length * 3, 0);

  return (
    <div className="min-h-screen bg-gradient-to-b from-emerald-950 via-emerald-900 to-emerald-950">
      <div className="max-w-5xl mx-auto px-4 py-8">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-12"
        >
          <h1 className="text-5xl font-bold text-amber-400 mb-3" style={{ fontFamily: '"ZCOOL XiaoWei", serif' }}>
            华容道
          </h1>
          <p className="text-emerald-200/70 text-lg mb-6">经典益智游戏 · 现代演绎</p>

          <div className="inline-flex items-center gap-3 px-6 py-3 bg-emerald-800/50 rounded-2xl">
            <div className="flex items-center gap-2">
              <Star className="w-5 h-5 text-amber-400 fill-amber-400" />
              <span className="text-amber-300 font-bold text-xl">{totalStars}</span>
              <span className="text-emerald-300/60">/ {totalPossibleStars}</span>
            </div>
            <div className="w-px h-6 bg-emerald-700/50" />
            <div className="text-emerald-200/80">
              已解锁 {unlockedChapters.length}/{chapters.length} 章节
            </div>
          </div>
        </motion.div>

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {chapters.map((chapter, index) => (
            <ChapterCard
              key={chapter.id}
              chapter={chapter}
              isUnlocked={isChapterUnlocked(chapter.id)}
              progress={getChapterProgress(chapter.id)}
              index={index}
            />
          ))}
        </div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.8 }}
          className="mt-12 text-center"
        >
          <button
            onClick={() => navigate('/editor')}
            className="px-8 py-4 bg-gradient-to-r from-amber-600 to-amber-500 hover:from-amber-500 hover:to-amber-400 text-white font-bold rounded-xl shadow-lg hover:shadow-amber-500/30 transition-all duration-300 hover:scale-105"
          >
            🎨 关卡编辑器
          </button>
        </motion.div>
      </div>
    </div>
  );
};

export default ChapterSelect;
