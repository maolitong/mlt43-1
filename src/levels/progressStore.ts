import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { chapters, getAllLevels, getLevelById, ChapterData, LevelData } from './levelsData';

export interface LevelProgress {
  levelId: string;
  completed: boolean;
  bestSteps: number | null;
  stars: number;
  lastPlayed: number | null;
}

export interface CustomLevel {
  id: string;
  shareCode: string;
  name: string;
  createdAt: number;
  data: unknown;
  bestSteps?: number;
  stars?: number;
}

interface ProgressState {
  unlockedChapters: string[];
  levelProgress: Record<string, LevelProgress>;
  customLevels: CustomLevel[];
  totalStars: number;
  unlockChapter: (chapterId: string) => void;
  isChapterUnlocked: (chapterId: string) => boolean;
  isLevelUnlocked: (levelId: string) => boolean;
  updateLevelProgress: (levelId: string, steps: number, stars: number) => void;
  getLevelProgress: (levelId: string) => LevelProgress | null;
  getChapterProgress: (chapterId: string) => { completed: number; total: number; stars: number };
  addCustomLevel: (level: Omit<CustomLevel, 'id' | 'createdAt'>) => void;
  removeCustomLevel: (id: string) => void;
  resetProgress: () => void;
}

const initialUnlockedChapters = [chapters[0]?.id || 'beginner'];

function getInitialProgress(): Record<string, LevelProgress> {
  const progress: Record<string, LevelProgress> = {};
  getAllLevels().forEach((level) => {
    progress[level.id] = {
      levelId: level.id,
      completed: false,
      bestSteps: null,
      stars: 0,
      lastPlayed: null,
    };
  });
  return progress;
}

export const useProgressStore = create<ProgressState>()(
  persist(
    (set, get) => ({
      unlockedChapters: initialUnlockedChapters,
      levelProgress: getInitialProgress(),
      customLevels: [],
      totalStars: 0,

      unlockChapter: (chapterId: string) => {
        set((state) => {
          if (state.unlockedChapters.includes(chapterId)) return state;
          return {
            unlockedChapters: [...state.unlockedChapters, chapterId],
          };
        });
      },

      isChapterUnlocked: (chapterId: string) => {
        return get().unlockedChapters.includes(chapterId);
      },

      isLevelUnlocked: (levelId: string) => {
        const level = getLevelById(levelId);
        if (!level) return false;

        const chapter = chapters.find((c) => c.levels.some((l) => l.id === levelId));
        if (!chapter) return false;

        if (!get().isChapterUnlocked(chapter.id)) return false;

        const levelIndex = chapter.levels.findIndex((l) => l.id === levelId);
        if (levelIndex === 0) return true;

        const prevLevel = chapter.levels[levelIndex - 1];
        const prevProgress = get().levelProgress[prevLevel.id];
        return prevProgress?.completed || false;
      },

      updateLevelProgress: (levelId: string, steps: number, stars: number) => {
        set((state) => {
          const current = state.levelProgress[levelId];
          const newBest = current.bestSteps === null ? steps : Math.min(current.bestSteps, steps);
          const newStars = Math.max(current.stars, stars);
          const isNewComplete = !current.completed;

          const updatedProgress = {
            ...state.levelProgress,
            [levelId]: {
              ...current,
              completed: true,
              bestSteps: newBest,
              stars: newStars,
              lastPlayed: Date.now(),
            },
          };

          let newUnlockedChapters = state.unlockedChapters;
          if (isNewComplete) {
            const level = getLevelById(levelId);
            const chapter = chapters.find((c) => c.levels.some((l) => l.id === levelId));
            if (level && chapter) {
              const levelIndex = chapter.levels.findIndex((l) => l.id === levelId);
              if (levelIndex === chapter.levels.length - 1) {
                const nextChapter = chapters.find((c) => c.order === chapter.order + 1);
                if (nextChapter && !newUnlockedChapters.includes(nextChapter.id)) {
                  newUnlockedChapters = [...newUnlockedChapters, nextChapter.id];
                }
              }
            }
          }

          const totalStars = Object.values(updatedProgress).reduce((sum, p) => sum + p.stars, 0);

          return {
            levelProgress: updatedProgress,
            unlockedChapters: newUnlockedChapters,
            totalStars,
          };
        });
      },

      getLevelProgress: (levelId: string) => {
        return get().levelProgress[levelId] || null;
      },

      getChapterProgress: (chapterId: string) => {
        const chapter = chapters.find((c) => c.id === chapterId);
        if (!chapter) return { completed: 0, total: 0, stars: 0 };

        const progress = get().levelProgress;
        let completed = 0;
        let stars = 0;

        chapter.levels.forEach((level) => {
          const lp = progress[level.id];
          if (lp?.completed) completed++;
          stars += lp?.stars || 0;
        });

        return { completed, total: chapter.levels.length, stars };
      },

      addCustomLevel: (level) => {
        set((state) => ({
          customLevels: [
            ...state.customLevels,
            {
              ...level,
              id: `custom-${Date.now()}`,
              createdAt: Date.now(),
            },
          ],
        }));
      },

      removeCustomLevel: (id: string) => {
        set((state) => ({
          customLevels: state.customLevels.filter((l) => l.id !== id),
        }));
      },

      resetProgress: () => {
        set({
          unlockedChapters: initialUnlockedChapters,
          levelProgress: getInitialProgress(),
          totalStars: 0,
        });
      },
    }),
    {
      name: 'hrd-progress-storage',
      version: 1,
    }
  )
);
