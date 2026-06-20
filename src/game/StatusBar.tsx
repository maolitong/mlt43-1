import React from 'react';
import { motion } from 'framer-motion';
import { Star, Footprints, Target } from 'lucide-react';
import { StarRating } from '../engine/types';

interface StatusBarProps {
  currentSteps: number;
  minSteps?: number;
  starRating?: StarRating | null;
  levelTitle?: string;
}

const StatusBar: React.FC<StatusBarProps> = ({
  currentSteps,
  minSteps,
  starRating,
  levelTitle,
}) => {
  const getStarProgress = () => {
    if (!minSteps) return 0;
    const ratio = currentSteps / minSteps;
    if (ratio <= 1) return 100;
    if (ratio <= 1.5) return 66;
    if (ratio <= 2) return 33;
    return 0;
  };

  const progress = getStarProgress();
  const stars = starRating?.stars || 0;

  return (
    <motion.div
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      className="w-full max-w-xl mx-auto mb-6"
    >
      {levelTitle && (
        <h2
          className="text-center text-2xl font-bold text-amber-400 mb-4"
          style={{ fontFamily: '"ZCOOL XiaoWei", serif' }}
        >
          {levelTitle}
        </h2>
      )}

      <div className="bg-emerald-900/60 backdrop-blur-sm rounded-2xl p-4 shadow-xl">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-emerald-800/80 rounded-xl">
              <Footprints className="w-5 h-5 text-emerald-300" />
            </div>
            <div>
              <div className="text-emerald-300/70 text-xs">当前步数</div>
              <div className="text-3xl font-bold text-white">{currentSteps}</div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {[1, 2, 3].map((i) => (
              <motion.div
                key={i}
                initial={{ scale: 1 }}
                animate={{
                  scale: i <= stars ? [1, 1.3, 1] : 1,
                  rotate: i <= stars ? [0, -10, 10, 0] : 0,
                }}
                transition={{ delay: i * 0.15, duration: 0.5 }}
              >
                <Star
                  className={`w-8 h-8 transition-all duration-300 ${
                    i <= stars
                      ? 'text-amber-400 fill-amber-400 drop-shadow-lg'
                      : 'text-gray-600'
                  }`}
                />
              </motion.div>
            ))}
          </div>

          <div className="flex items-center gap-3">
            <div>
              <div className="text-amber-400/70 text-xs text-right">目标步数</div>
              <div className="text-3xl font-bold text-amber-400">{minSteps || '?'}</div>
            </div>
            <div className="p-2 bg-amber-500/20 rounded-xl">
              <Target className="w-5 h-5 text-amber-400" />
            </div>
          </div>
        </div>

        {minSteps && (
          <div className="relative">
            <div className="h-3 bg-emerald-950/50 rounded-full overflow-hidden">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${progress}%` }}
                transition={{ duration: 0.5 }}
                className={`h-full rounded-full ${
                  stars === 3
                    ? 'bg-gradient-to-r from-amber-400 to-amber-300'
                    : stars === 2
                    ? 'bg-gradient-to-r from-emerald-400 to-emerald-300'
                    : stars === 1
                    ? 'bg-gradient-to-r from-orange-400 to-orange-300'
                    : 'bg-gradient-to-r from-gray-400 to-gray-300'
                }`}
              />
            </div>
            <div className="flex justify-between mt-1 text-xs text-emerald-300/60">
              <span>3星 (1x)</span>
              <span>2星 (1.5x)</span>
              <span>1星 (2x)</span>
            </div>
          </div>
        )}
      </div>
    </motion.div>
  );
};

export default StatusBar;
