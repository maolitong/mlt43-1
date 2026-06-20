import React from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, Lock, Star, Trophy } from 'lucide-react';
import { getChapterById, LevelData } from './levelsData';
import { useProgressStore } from './progressStore';

interface LevelCardProps {
  level: LevelData;
  index: number;
  isUnlocked: boolean;
  progress: { completed: boolean; bestSteps: number | null; stars: number } | null;
}

const LevelCard: React.FC<LevelCardProps> = ({ level, index, isUnlocked, progress }) => {
  const navigate = useNavigate();

  const handleClick = () => {
    if (isUnlocked) {
      navigate(`/play/${level.id}`);
    }
  };

  const renderStars = () => {
    const stars = progress?.stars || 0;
    return (
      <div className="flex gap-1">
        {[1, 2, 3].map((i) => (
          <Star
            key={i}
            className={`w-4 h-4 transition-all duration-300 ${
              i <= stars
                ? 'text-amber-400 fill-amber-400 scale-100'
                : 'text-gray-600 scale-90'
            }`}
          />
        ))}
      </div>
    );
  };

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.8 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ delay: index * 0.08, duration: 0.4 }}
      whileHover={isUnlocked ? { scale: 1.05, y: -2 } : {}}
      whileTap={isUnlocked ? { scale: 0.95 } : {}}
      onClick={handleClick}
      className={`relative aspect-square rounded-2xl p-4 cursor-pointer transition-all duration-300 ${
        isUnlocked
          ? progress?.completed
            ? 'bg-gradient-to-br from-emerald-700/80 to-emerald-800/80 hover:shadow-xl hover:shadow-emerald-900/40'
            : 'bg-gradient-to-br from-emerald-800/60 to-emerald-900/60 hover:shadow-lg hover:shadow-emerald-900/30'
          : 'bg-gray-800/50 cursor-not-allowed'
      }`}
    >
      <div className="absolute inset-0 flex items-center justify-center opacity-5">
        <span className="text-8xl font-bold text-white">{index + 1}</span>
      </div>

      <div className="relative z-10 h-full flex flex-col">
        <div className="flex justify-between items-start">
          <div className={`text-2xl font-bold ${isUnlocked ? 'text-amber-300' : 'text-gray-600'}`}>
            {index + 1}
          </div>
          {!isUnlocked ? (
            <Lock className="w-5 h-5 text-gray-500" />
          ) : progress?.completed && progress.stars === 3 ? (
            <Trophy className="w-5 h-5 text-amber-400" />
          ) : null}
        </div>

        <div className="flex-1 flex flex-col justify-center items-center">
          <h4 className={`text-center font-medium mb-2 ${isUnlocked ? 'text-white' : 'text-gray-500'}`}>
            {level.title}
          </h4>
          {isUnlocked ? (
            renderStars()
          ) : (
            <div className="text-xs text-gray-600">完成上一关解锁</div>
          )}
        </div>

        {isUnlocked && (
          <div className="text-center">
            {progress?.bestSteps ? (
              <div className="text-xs text-emerald-300/70">
                最佳: {progress.bestSteps} 步
              </div>
            ) : (
              <div className="text-xs text-emerald-400/60">
                目标: {level.minSteps} 步
              </div>
            )}
          </div>
        )}
      </div>
    </motion.div>
  );
};

const LevelGrid: React.FC = () => {
  const { chapterId } = useParams<{ chapterId: string }>();
  const navigate = useNavigate();
  const chapter = getChapterById(chapterId || '');
  const isLevelUnlocked = useProgressStore((state) => state.isLevelUnlocked);
  const getLevelProgress = useProgressStore((state) => state.getLevelProgress);
  const getChapterProgress = useProgressStore((state) => state.getChapterProgress);

  if (!chapter) {
    return (
      <div className="min-h-screen bg-emerald-950 flex items-center justify-center">
        <div className="text-center">
          <p className="text-emerald-200/70 mb-4">章节不存在</p>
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

  const chapterProgress = getChapterProgress(chapter.id);
  const maxStars = chapter.levels.length * 3;

  return (
    <div className="min-h-screen bg-gradient-to-b from-emerald-950 via-emerald-900 to-emerald-950">
      <div className="max-w-4xl mx-auto px-4 py-8">
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="mb-8"
        >
          <button
            onClick={() => navigate('/')}
            className="flex items-center gap-2 text-emerald-300/80 hover:text-white transition-colors mb-4"
          >
            <ArrowLeft className="w-5 h-5" />
            <span>返回章节选择</span>
          </button>

          <div className="flex items-end justify-between">
            <div>
              <h2
                className="text-4xl font-bold text-amber-400 mb-2"
                style={{ fontFamily: '"ZCOOL XiaoWei", serif' }}
              >
                {chapter.icon} {chapter.title}
              </h2>
              <p className="text-emerald-200/70">{chapter.description}</p>
            </div>
            <div className="flex items-center gap-3 px-4 py-2 bg-emerald-800/50 rounded-xl">
              <Star className="w-5 h-5 text-amber-400 fill-amber-400" />
              <span className="text-amber-300 font-bold">{chapterProgress.stars}</span>
              <span className="text-emerald-300/60">/ {maxStars}</span>
            </div>
          </div>

          <div className="mt-4 h-2 bg-emerald-900/50 rounded-full overflow-hidden">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${(chapterProgress.completed / chapter.levels.length) * 100}%` }}
              transition={{ delay: 0.3, duration: 0.8 }}
              className="h-full bg-gradient-to-r from-amber-500 to-amber-400 rounded-full"
            />
          </div>
          <div className="mt-2 text-sm text-emerald-300/60">
            已完成 {chapterProgress.completed}/{chapter.levels.length} 关卡
          </div>
        </motion.div>

        <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 gap-4">
          {chapter.levels.map((level, index) => (
            <LevelCard
              key={level.id}
              level={level}
              index={index}
              isUnlocked={isLevelUnlocked(level.id)}
              progress={getLevelProgress(level.id)}
            />
          ))}
        </div>
      </div>
    </div>
  );
};

export default LevelGrid;
