import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Star, Trophy, Home, RotateCcw, ArrowRight } from 'lucide-react';
import { StarRating } from '../engine/types';

interface WinModalProps {
  isOpen: boolean;
  rating: StarRating;
  levelTitle?: string;
  onNext?: () => void;
  onRetry: () => void;
  onHome: () => void;
  hasNext?: boolean;
}

const WinModal: React.FC<WinModalProps> = ({
  isOpen,
  rating,
  levelTitle,
  onNext,
  onRetry,
  onHome,
  hasNext,
}) => {
  const { stars, currentSteps, minSteps } = rating;
  const isPerfect = stars === 3;

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm"
        >
          <motion.div
            initial={{ scale: 0.8, y: 50 }}
            animate={{ scale: 1, y: 0 }}
            exit={{ scale: 0.8, y: 50 }}
            transition={{ type: 'spring', damping: 25, stiffness: 300 }}
            className="relative max-w-md w-full bg-gradient-to-br from-emerald-800 to-emerald-900 rounded-3xl p-8 shadow-2xl overflow-hidden"
          >
            <div className="absolute inset-0 opacity-10">
              {Array.from({ length: 20 }).map((_, i) => (
                <motion.div
                  key={i}
                  initial={{
                    x: `${Math.random() * 100}%`,
                    y: '100%',
                    opacity: 0,
                  }}
                  animate={{
                    y: '-20%',
                    opacity: [0, 1, 0],
                  }}
                  transition={{
                    duration: 3 + Math.random() * 2,
                    repeat: Infinity,
                    delay: Math.random() * 2,
                  }}
                  className="absolute w-2 h-2 bg-amber-400 rounded-full"
                />
              ))}
            </div>

            <div className="relative z-10 text-center">
              <motion.div
                initial={{ scale: 0, rotate: -180 }}
                animate={{ scale: 1, rotate: 0 }}
                transition={{ delay: 0.2, type: 'spring' }}
                className="inline-flex items-center justify-center w-20 h-20 bg-gradient-to-br from-amber-400 to-amber-600 rounded-full mb-6 shadow-lg"
              >
                <Trophy className="w-10 h-10 text-white" />
              </motion.div>

              <motion.h2
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
                className="text-3xl font-bold text-amber-400 mb-2"
                style={{ fontFamily: '"ZCOOL XiaoWei", serif' }}
              >
                {isPerfect ? '完美通关！' : '恭喜过关！'}
              </motion.h2>

              {levelTitle && (
                <motion.p
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.4 }}
                  className="text-emerald-200/80 mb-6"
                >
                  {levelTitle}
                </motion.p>
              )}

              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.5 }}
                className="flex justify-center gap-3 mb-6"
              >
                {[1, 2, 3].map((i) => (
                  <motion.div
                    key={i}
                    initial={{ scale: 0, rotate: -30 }}
                    animate={{
                      scale: i <= stars ? 1 : 0.8,
                      rotate: i <= stars ? [0, -10, 10, 0] : 0,
                    }}
                    transition={{
                      delay: 0.6 + i * 0.15,
                      type: 'spring',
                      stiffness: 300,
                    }}
                  >
                    <Star
                      className={`w-12 h-12 transition-all ${
                        i <= stars
                          ? 'text-amber-400 fill-amber-400 drop-shadow-[0_0_15px_rgba(251,191,36,0.5)]'
                          : 'text-gray-600'
                      }`}
                    />
                  </motion.div>
                ))}
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.8 }}
                className="grid grid-cols-2 gap-4 mb-8 p-4 bg-emerald-950/50 rounded-2xl"
              >
                <div className="text-center">
                  <div className="text-emerald-300/70 text-sm mb-1">本次步数</div>
                  <div className="text-3xl font-bold text-white">{currentSteps}</div>
                </div>
                <div className="text-center">
                  <div className="text-amber-400/70 text-sm mb-1">最少步数</div>
                  <div className="text-3xl font-bold text-amber-400">{minSteps}</div>
                </div>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 1 }}
                className="flex gap-3"
              >
                <button
                  onClick={onHome}
                  className="flex-1 flex items-center justify-center gap-2 py-3 px-4 bg-emerald-700/60 hover:bg-emerald-700 text-white rounded-xl transition-all hover:scale-105"
                >
                  <Home className="w-5 h-5" />
                  <span>返回</span>
                </button>
                <button
                  onClick={onRetry}
                  className="flex-1 flex items-center justify-center gap-2 py-3 px-4 bg-gray-700/60 hover:bg-gray-700 text-white rounded-xl transition-all hover:scale-105"
                >
                  <RotateCcw className="w-5 h-5" />
                  <span>重玩</span>
                </button>
                {hasNext && onNext && (
                  <button
                    onClick={onNext}
                    className="flex-1 flex items-center justify-center gap-2 py-3 px-4 bg-gradient-to-r from-amber-600 to-amber-500 hover:from-amber-500 hover:to-amber-400 text-white font-bold rounded-xl transition-all hover:scale-105 shadow-lg shadow-amber-500/30"
                  >
                    <span>下一关</span>
                    <ArrowRight className="w-5 h-5" />
                  </button>
                )}
              </motion.div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default WinModal;
