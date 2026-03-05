/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/


import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { GameStatus, GameMode, RUN_SPEED_BASE } from './types';

interface GameState {
  status: GameStatus;
  gameMode: GameMode;
  score: number;
  highScore: number;
  lives: number;
  maxLives: number;
  speed: number;
  collectedLetters: number[]; 
  level: number;
  laneCount: number;
  gemsCollected: number;
  distance: number;
  timeLeft: number;
  tutorialStep: number;
  timeSurvived: number;
  challengeObjective: string;
  challengeProgress: number;
  challengeTarget: number;
  
  // Inventory / Abilities
  hasDoubleJump: boolean;
  hasImmortality: boolean;
  isImmortalityActive: boolean;

  // Actions
  startGame: (mode?: GameMode) => void;
  restartGame: () => void;
  takeDamage: () => void;
  addScore: (amount: number) => void;
  collectGem: (value: number) => void;
  collectLetter: (index: number) => void;
  setStatus: (status: GameStatus) => void;
  setDistance: (dist: number) => void;
  tickTime: (delta: number) => void;
  startTutorial: () => void;
  nextTutorialStep: () => void;
  endTutorial: () => void;
  
  // Shop / Abilities
  buyItem: (type: 'DOUBLE_JUMP' | 'MAX_LIFE' | 'HEAL' | 'IMMORTAL', cost: number) => boolean;
  advanceLevel: () => void;
  openShop: () => void;
  closeShop: () => void;
  activateImmortality: () => void;
}

const GEMINI_TARGET = ['G', 'E', 'M', 'I', 'N', 'I'];
const MAX_LEVEL = 3;
const TIME_TRIAL_START = 60; // 60 seconds

export const useStore = create<GameState>()(
  persist(
    (set, get) => ({
      status: GameStatus.MENU,
      gameMode: GameMode.STORY,
      score: 0,
      highScore: 0,
      lives: 3,
      maxLives: 3,
      speed: 0,
      collectedLetters: [],
      level: 1,
      laneCount: 3,
      gemsCollected: 0,
      distance: 0,
      timeLeft: 0,
      tutorialStep: 0,
      timeSurvived: 0,
      challengeObjective: '',
      challengeProgress: 0,
      challengeTarget: 0,
      
      hasDoubleJump: false,
      hasImmortality: false,
      isImmortalityActive: false,

      startGame: (mode = GameMode.STORY) => {
        const isZen = mode === GameMode.ZEN;
        const isChallenge = mode === GameMode.CHALLENGE;
        
        set({ 
          status: GameStatus.PLAYING, 
          gameMode: mode,
          score: 0, 
          lives: isZen ? 999 : 3, 
          maxLives: isZen ? 999 : 3,
          speed: RUN_SPEED_BASE,
          collectedLetters: [],
          level: 1,
          laneCount: 3,
          gemsCollected: 0,
          distance: 0,
          timeLeft: mode === GameMode.TIME_TRIAL ? TIME_TRIAL_START : 0,
          timeSurvived: 0,
          tutorialStep: 0,
          challengeObjective: isChallenge ? 'COLLECT 50 GEMS' : '',
          challengeProgress: 0,
          challengeTarget: isChallenge ? 50 : 0,
          hasDoubleJump: isZen,
          hasImmortality: false,
          isImmortalityActive: false
        });
      },

      startTutorial: () => set({
        status: GameStatus.TUTORIAL,
        tutorialStep: 0,
        score: 0,
        lives: 3,
        speed: 0, // Keep it still for explanation
      }),

      nextTutorialStep: () => set((state) => ({ tutorialStep: state.tutorialStep + 1 })),

      endTutorial: () => set({ status: GameStatus.MENU }),

      restartGame: () => {
        const { gameMode } = get();
        get().startGame(gameMode);
      },

      takeDamage: () => {
        const { lives, isImmortalityActive, score, highScore } = get();
        if (isImmortalityActive) return; // No damage if skill is active

        if (lives > 1) {
          set({ lives: lives - 1 });
        } else {
          const finalScore = score;
          const newHighScore = Math.max(highScore, finalScore);
          set({ 
            lives: 0, 
            status: GameStatus.GAME_OVER, 
            speed: 0,
            highScore: newHighScore
          });
        }
      },

      addScore: (amount) => set((state) => {
        const newScore = state.score + amount;
        return { 
          score: newScore,
          highScore: Math.max(state.highScore, newScore)
        };
      }),
      
      collectGem: (value) => set((state) => {
        const newScore = state.score + value;
        const newGems = state.gemsCollected + 1;
        
        let challengeUpdate = {};
        if (state.gameMode === GameMode.CHALLENGE && state.challengeObjective.includes('GEMS')) {
          const newProgress = state.challengeProgress + 1;
          if (newProgress >= state.challengeTarget) {
            // Challenge Complete!
            setTimeout(() => {
              set({ status: GameStatus.VICTORY, score: state.score + 10000 });
            }, 100);
          }
          challengeUpdate = { challengeProgress: newProgress };
        }

        return { 
          score: newScore, 
          gemsCollected: newGems,
          highScore: Math.max(state.highScore, newScore),
          ...challengeUpdate
        };
      }),

      setDistance: (dist) => set({ distance: dist }),

      collectLetter: (index) => {
        const { collectedLetters, level, speed, score, highScore, gameMode, timeLeft } = get();
        
        if (!collectedLetters.includes(index)) {
          const newLetters = [...collectedLetters, index];
          
          // LINEAR SPEED INCREASE: Add 10% of BASE speed per letter
          const speedIncrease = RUN_SPEED_BASE * 0.10;
          const nextSpeed = speed + speedIncrease;

          const update: Partial<GameState> = {
            collectedLetters: newLetters,
            speed: nextSpeed
          };

          if (gameMode === GameMode.TIME_TRIAL) {
            update.timeLeft = timeLeft + 5; // Add 5 seconds for each letter
          }

          set(update);

          // Check if full word collected
          if (newLetters.length === GEMINI_TARGET.length) {
            if (gameMode === GameMode.STORY) {
              if (level < MAX_LEVEL) {
                get().advanceLevel();
              } else {
                // Victory Condition
                const finalScore = score + 5000;
                set({
                  status: GameStatus.VICTORY,
                  score: finalScore,
                  highScore: Math.max(highScore, finalScore)
                });
              }
            } else {
              // Endless or Time Trial: Just reset word and give bonus
              const bonus = 1000 * level;
              const newScore = score + bonus;
              set({
                collectedLetters: [],
                score: newScore,
                highScore: Math.max(highScore, newScore)
              });
              // In Endless, maybe advance level every N words?
              // For now, let's just keep them in the current level difficulty
              // or maybe advance level automatically in Endless too
              if (gameMode === GameMode.ENDLESS) {
                get().advanceLevel();
              }
            }
          }
        }
      },

      advanceLevel: () => {
        const { level, laneCount, speed, gameMode } = get();
        const nextLevel = level + 1;
        
        const speedIncrease = RUN_SPEED_BASE * 0.40;
        const newSpeed = speed + speedIncrease;

        set({
          level: nextLevel,
          laneCount: Math.min(laneCount + 2, 9), 
          status: GameStatus.PLAYING, 
          speed: newSpeed,
          collectedLetters: [] 
        });
      },

      tickTime: (delta) => {
        const { status, gameMode, timeLeft, timeSurvived, score, highScore, speed, laneCount, level } = get();
        if (status !== GameStatus.PLAYING) return;

        if (gameMode === GameMode.TIME_TRIAL) {
          const nextTime = Math.max(0, timeLeft - delta);
          if (nextTime === 0) {
            set({ 
              timeLeft: 0, 
              status: GameStatus.GAME_OVER, 
              speed: 0,
              highScore: Math.max(highScore, score)
            });
          } else {
            set({ timeLeft: nextTime });
          }
        } else if (gameMode === GameMode.SURVIVAL) {
          const nextTime = timeSurvived + delta;
          
          // Difficulty scaling in Survival mode
          // Every 15 seconds, increase speed and maybe lane count
          const newLevel = Math.floor(nextTime / 15) + 1;
          if (newLevel > level) {
            set({
              level: newLevel,
              speed: speed + (RUN_SPEED_BASE * 0.2),
              laneCount: Math.min(laneCount + 1, 9),
              timeSurvived: nextTime
            });
          } else {
            set({ timeSurvived: nextTime });
          }
        }
      },

      openShop: () => set({ status: GameStatus.SHOP }),
      
      closeShop: () => set({ status: GameStatus.PLAYING }),

      buyItem: (type, cost) => {
        const { score, maxLives, lives } = get();
        
        if (score >= cost) {
          set({ score: score - cost });
          
          switch (type) {
            case 'DOUBLE_JUMP':
              set({ hasDoubleJump: true });
              break;
            case 'MAX_LIFE':
              set({ maxLives: maxLives + 1, lives: lives + 1 });
              break;
            case 'HEAL':
              set({ lives: Math.min(lives + 1, maxLives) });
              break;
            case 'IMMORTAL':
              set({ hasImmortality: true });
              break;
          }
          return true;
        }
        return false;
      },

      activateImmortality: () => {
        const { hasImmortality, isImmortalityActive } = get();
        if (hasImmortality && !isImmortalityActive) {
          set({ isImmortalityActive: true });
          
          setTimeout(() => {
            set({ isImmortalityActive: false });
          }, 5000);
        }
      },

      setStatus: (status) => set({ status }),
    }),
    {
      name: 'neon-gemini-runner-storage',
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({ 
        highScore: state.highScore,
        gemsCollected: state.gemsCollected 
      }), // Only persist high score and total gems
    }
  )
);
