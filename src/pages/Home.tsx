import React from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Play, Edit3, Trophy, Users } from 'lucide-react';
import { useProgressStore } from '../levels';

const HomePage: React.FC = () => {
  const navigate = useNavigate();
  const { totalStars, unlockedChapters } = useProgressStore();

  return (
    <div className="min-h-screen bg-gradient-to-b from-emerald-950 via-emerald-900 to-emerald-950 flex flex-col items-center justify-center py-12 px-4">
      <div className="relative mb-12">
        <motion.div
          initial={{ opacity: 0, y: -30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="text-center"
        >
          <h1
            className="text-6xl font-bold text-amber-400 mb-4"
            style={{ fontFamily: '"ZCOOL XiaoWei", serif' }}
          >
            华容道
          </h1>
          <p
            className="text-2xl text-amber-300/70 mb-2"
            style={{ fontFamily: '"ZCOOL XiaoWei", serif' }}
          >
            经典益智 · 创新玩法
          </p>
          <div className="flex items-center justify-center gap-2 text-emerald-300/60">
            <Trophy className="w-4 h-4" />
            <span>已获得 {totalStars} 颗星</span>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3, duration: 0.5 }}
          className="absolute -top-8 -left-8 text-5xl opacity-30"
        >
          🎴
        </motion.div>
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5, duration: 0.5 }}
          className="absolute -bottom-6 -right-6 text-5xl opacity-30"
        >
          🧩
        </motion.div>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4, duration: 0.6 }}
        className="flex flex-col gap-4 w-full max-w-md"
      >
        <button
          onClick={() => navigate('/chapter/beginner')}
          className="group relative flex items-center gap-4 p-5 bg-gradient-to-r from-amber-600 to-amber-500 hover:from-amber-500 hover:to-amber-400 text-white rounded-2xl shadow-lg shadow-amber-500/30 transition-all hover:scale-105 hover:shadow-xl hover:shadow-amber-500/40"
        >
          <div className="p-3 bg-white/20 rounded-xl group-hover:scale-110 transition-transform">
            <Play className="w-8 h-8" />
          </div>
          <div className="text-left flex-1">
            <div className="text-xl font-bold mb-1" style={{ fontFamily: '"ZCOOL XiaoWei", serif' }}>
              开始游戏
            </div>
            <div className="text-amber-100/80 text-sm">选择章节，挑战关卡</div>
          </div>
          <div className="text-amber-200/60">→</div>
        </button>

        <button
          onClick={() => navigate('/editor')}
          className="group relative flex items-center gap-4 p-5 bg-gradient-to-r from-emerald-600 to-emerald-500 hover:from-emerald-500 hover:to-emerald-400 text-white rounded-2xl shadow-lg shadow-emerald-500/30 transition-all hover:scale-105 hover:shadow-xl hover:shadow-emerald-500/40"
        >
          <div className="p-3 bg-white/20 rounded-xl group-hover:scale-110 transition-transform">
            <Edit3 className="w-8 h-8" />
          </div>
          <div className="text-left flex-1">
            <div className="text-xl font-bold mb-1" style={{ fontFamily: '"ZCOOL XiaoWei", serif' }}>
              关卡编辑器
            </div>
            <div className="text-emerald-100/80 text-sm">创建你的专属关卡</div>
          </div>
          <div className="text-emerald-200/60">→</div>
        </button>

        <button
          onClick={() => navigate('/multiplayer')}
          className="group relative flex items-center gap-4 p-5 bg-gradient-to-r from-purple-600 to-purple-500 hover:from-purple-500 hover:to-purple-400 text-white rounded-2xl shadow-lg shadow-purple-500/30 transition-all hover:scale-105 hover:shadow-xl hover:shadow-purple-500/40 opacity-80 cursor-not-allowed"
          disabled
        >
          <div className="p-3 bg-white/20 rounded-xl">
            <Users className="w-8 h-8" />
          </div>
          <div className="text-left flex-1">
            <div className="text-xl font-bold mb-1" style={{ fontFamily: '"ZCOOL XiaoWei", serif' }}>
              对战模式
            </div>
            <div className="text-purple-100/80 text-sm">即将上线...</div>
          </div>
          <div className="text-purple-200/60">🔒</div>
        </button>
      </motion.div>

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.8, duration: 0.6 }}
        className="mt-12 text-center"
      >
        <div className="flex items-center justify-center gap-8 text-emerald-300/50 text-sm">
          <div className="flex items-center gap-2">
            <span className="w-3 h-3 rounded-full bg-amber-400" />
            <span>{unlockedChapters.length} 章节已解锁</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-3 h-3 rounded-full bg-emerald-400" />
            <span>多种方块类型</span>
          </div>
        </div>
      </motion.div>

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1, duration: 0.6 }}
        className="mt-8 text-emerald-400/40 text-xs"
      >
        v1.0.0 · 华容道变种
      </motion.div>
    </div>
  );
};

export default HomePage;
