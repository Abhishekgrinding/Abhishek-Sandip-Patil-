/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/


import React, { useState, useEffect } from 'react';
import { Heart, Zap, Trophy, MapPin, Diamond, Rocket, ArrowUpCircle, Shield, Activity, PlusCircle, Play, Info, X, ChevronRight, MousePointer2, Keyboard } from 'lucide-react';
import { useStore } from '../../store';
import { GameStatus, GameMode, GEMINI_COLORS, ShopItem, RUN_SPEED_BASE } from '../../types';
import { audio } from '../System/Audio';

// Available Shop Items
const SHOP_ITEMS: ShopItem[] = [
    {
        id: 'DOUBLE_JUMP',
        name: 'DOUBLE JUMP',
        description: 'Jump again in mid-air. Essential for high obstacles.',
        cost: 1000,
        icon: ArrowUpCircle,
        oneTime: true
    },
    {
        id: 'MAX_LIFE',
        name: 'MAX LIFE UP',
        description: 'Permanently adds a heart slot and heals you.',
        cost: 1500,
        icon: Activity
    },
    {
        id: 'HEAL',
        name: 'REPAIR KIT',
        description: 'Restores 1 Life point instantly.',
        cost: 1000,
        icon: PlusCircle
    },
    {
        id: 'IMMORTAL',
        name: 'IMMORTALITY',
        description: 'Unlock Ability: Press Space/Tap to be invincible for 5s.',
        cost: 3000,
        icon: Shield,
        oneTime: true
    }
];

const ShopScreen: React.FC = () => {
    const { score, buyItem, closeShop, hasDoubleJump, hasImmortality } = useStore();
    const [items, setItems] = useState<ShopItem[]>([]);

    useEffect(() => {
        // Select 3 random items, filtering out one-time items already bought
        let pool = SHOP_ITEMS.filter(item => {
            if (item.id === 'DOUBLE_JUMP' && hasDoubleJump) return false;
            if (item.id === 'IMMORTAL' && hasImmortality) return false;
            return true;
        });

        // Shuffle and pick 3
        pool = pool.sort(() => 0.5 - Math.random());
        setItems(pool.slice(0, 3));
    }, [hasDoubleJump, hasImmortality]);

    return (
        <div className="absolute inset-0 bg-black/90 z-[100] text-white pointer-events-auto backdrop-blur-md overflow-y-auto">
             <div className="flex flex-col items-center justify-center min-h-full py-8 px-4">
                 <h2 className="text-3xl md:text-4xl font-black text-cyan-400 mb-2 font-cyber tracking-widest text-center">CYBER SHOP</h2>
                 <div className="flex items-center text-yellow-400 mb-6 md:mb-8">
                     <span className="text-base md:text-lg mr-2">AVAILABLE CREDITS:</span>
                     <span className="text-xl md:text-2xl font-bold">{score.toLocaleString()}</span>
                 </div>

                 <div className="grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-6 max-w-4xl w-full mb-8">
                     {items.map(item => {
                         const Icon = item.icon;
                         const canAfford = score >= item.cost;
                         return (
                             <div key={item.id} className="bg-gray-900/80 border border-gray-700 p-4 md:p-6 rounded-xl flex flex-col items-center text-center hover:border-cyan-500 transition-colors">
                                 <div className="bg-gray-800 p-3 md:p-4 rounded-full mb-3 md:mb-4">
                                     <Icon className="w-6 h-6 md:w-8 md:h-8 text-cyan-400" />
                                 </div>
                                 <h3 className="text-lg md:text-xl font-bold mb-2">{item.name}</h3>
                                 <p className="text-gray-400 text-xs md:text-sm mb-4 h-10 md:h-12 flex items-center justify-center">{item.description}</p>
                                 <button 
                                    onClick={() => buyItem(item.id as any, item.cost)}
                                    disabled={!canAfford}
                                    className={`px-4 md:px-6 py-2 rounded font-bold w-full text-sm md:text-base ${canAfford ? 'bg-gradient-to-r from-cyan-600 to-blue-600 hover:brightness-110' : 'bg-gray-700 cursor-not-allowed opacity-50'}`}
                                 >
                                     {item.cost} GEMS
                                 </button>
                             </div>
                         );
                     })}
                 </div>

                 <button 
                    onClick={closeShop}
                    className="flex items-center px-8 md:px-10 py-3 md:py-4 bg-gradient-to-r from-purple-600 to-pink-600 text-white font-bold text-lg md:text-xl rounded hover:scale-105 transition-all shadow-[0_0_20px_rgba(255,0,255,0.4)]"
                 >
                     RESUME MISSION <Play className="ml-2 w-5 h-5" fill="white" />
                 </button>
             </div>
        </div>
    );
};

const TutorialOverlay: React.FC = () => {
    const { tutorialStep, nextTutorialStep, endTutorial } = useStore();

    const steps = [
        {
            title: "WELCOME RECRUIT",
            content: "Welcome to VOXEL RUNNER. You are a pilot racing through the neon cosmos. Let's get you up to speed.",
            icon: Rocket,
            color: "text-cyan-400"
        },
        {
            title: "CONTROLS: MOVEMENT",
            content: "Use LEFT/RIGHT ARROW keys or SWIPE on your screen to switch lanes. Precision is key to survival.",
            icon: Keyboard,
            color: "text-purple-400"
        },
        {
            title: "CONTROLS: JUMPING",
            content: "Press UP ARROW or SPACEBAR (or TAP the screen) to jump. Some obstacles can only be cleared by jumping!",
            icon: ArrowUpCircle,
            color: "text-blue-400"
        },
        {
            title: "THE MISSION: GEMINI",
            content: "Collect the glowing letters to spell 'GEMINI'. Completing the word advances your level and grants massive bonuses.",
            icon: Info,
            color: "text-emerald-400"
        },
        {
            title: "COLLECTIBLES",
            content: "Gems grant you credits. Use credits in the Cyber Shop to buy permanent upgrades and abilities.",
            icon: Diamond,
            color: "text-yellow-400"
        },
        {
            title: "DANGER AHEAD",
            content: "Avoid spikes, aliens, and missiles. Each hit costs you a life. Lose all lives, and the mission ends.",
            icon: Activity,
            color: "text-red-500"
        },
        {
            title: "GAME MODES",
            content: "Story: 3 Levels of increasing difficulty. Endless: Infinite run. Time Trial: Race against the clock. Zen: No obstacles, just vibes.",
            icon: Zap,
            color: "text-pink-400"
        },
        {
            title: "CYBER SHOP",
            content: "A portal appears between levels. Enter it to buy Double Jump, Max Life upgrades, or Immortality skills.",
            icon: Shield,
            color: "text-orange-400"
        }
    ];

    const currentStep = steps[tutorialStep];
    const isLastStep = tutorialStep === steps.length - 1;

    return (
        <div className="absolute inset-0 bg-black/80 z-[110] flex items-center justify-center p-4 backdrop-blur-md pointer-events-auto">
            <div className="bg-gray-900 border-2 border-white/10 rounded-3xl p-8 max-w-lg w-full shadow-[0_0_50px_rgba(0,255,255,0.1)] relative overflow-hidden">
                <div className="absolute top-0 left-0 w-full h-1 bg-gray-800">
                    <div 
                        className="h-full bg-cyan-500 transition-all duration-500" 
                        style={{ width: `${((tutorialStep + 1) / steps.length) * 100}%` }}
                    ></div>
                </div>

                <div className="flex flex-col items-center text-center">
                    <div className={`p-4 rounded-full bg-white/5 mb-6 ${currentStep.color}`}>
                        <currentStep.icon className="w-12 h-12" />
                    </div>
                    
                    <h2 className={`text-2xl font-black font-cyber mb-4 tracking-widest ${currentStep.color}`}>
                        {currentStep.title}
                    </h2>
                    
                    <p className="text-gray-300 text-lg leading-relaxed mb-8">
                        {currentStep.content}
                    </p>

                    <div className="flex w-full space-x-4">
                        <button 
                            onClick={endTutorial}
                            className="flex-1 px-6 py-3 bg-white/5 hover:bg-white/10 text-gray-400 font-bold rounded-xl transition-all border border-white/5"
                        >
                            SKIP
                        </button>
                        <button 
                            onClick={isLastStep ? endTutorial : nextTutorialStep}
                            className="flex-[2] px-6 py-3 bg-gradient-to-r from-cyan-600 to-blue-600 text-white font-black rounded-xl hover:scale-105 transition-all shadow-[0_0_20px_rgba(0,255,255,0.3)] flex items-center justify-center tracking-widest"
                        >
                            {isLastStep ? "READY TO RUN" : "NEXT"} <ChevronRight className="ml-2 w-5 h-5" />
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export const HUD: React.FC = () => {
  const { 
    score, highScore, lives, maxLives, collectedLetters, status, level, 
    restartGame, startGame, gemsCollected, distance, isImmortalityActive, 
    speed, gameMode, timeLeft, startTutorial, timeSurvived, 
    challengeObjective, challengeProgress, challengeTarget 
  } = useStore();
  const target = ['G', 'E', 'M', 'I', 'N', 'I'];

  // Common container style
  const containerClass = "absolute inset-0 pointer-events-none flex flex-col justify-between p-4 md:p-8 z-50";

  if (status === GameStatus.SHOP) {
      return <ShopScreen />;
  }

  if (status === GameStatus.TUTORIAL) {
      return <TutorialOverlay />;
  }

  if (status === GameStatus.MENU) {
      return (
          <div className="absolute inset-0 flex items-center justify-center z-[100] bg-black/80 backdrop-blur-sm p-4 pointer-events-auto">
              {/* Card Container */}
              <div className="relative w-full max-w-md rounded-3xl overflow-hidden shadow-[0_0_50px_rgba(0,255,255,0.2)] border border-white/10 animate-in zoom-in-95 duration-500">
                
                {/* Image Container - Auto height to fit full image without cropping */}
                <div className="relative w-full bg-gray-900">
                     <img 
                      src="https://www.gstatic.com/aistudio/starter-apps/gemini_runner/gemini_runner.png" 
                      alt="Gemini Runner Cover" 
                      className="w-full h-auto block"
                     />
                     
                     {/* Gradient Overlay for text readability */}
                     <div className="absolute inset-0 bg-gradient-to-t from-[#050011] via-black/30 to-transparent"></div>
                     
                     {/* Content positioned at the bottom of the card */}
                     <div className="absolute inset-0 flex flex-col justify-end items-center p-6 pb-8 text-center z-10">
                        <div className="grid grid-cols-1 gap-3 w-full">
                            <button 
                              onClick={() => { audio.init(); startGame(GameMode.STORY); }}
                              className="w-full group relative px-6 py-3 bg-white/10 backdrop-blur-md border border-white/20 text-white font-black text-lg rounded-xl hover:bg-white/20 transition-all shadow-[0_0_20px_rgba(0,255,255,0.2)] hover:shadow-[0_0_30px_rgba(0,255,255,0.4)] hover:border-cyan-400 overflow-hidden"
                            >
                                <div className="absolute inset-0 bg-gradient-to-r from-cyan-500/40 via-purple-500/40 to-pink-500/40 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-700"></div>
                                <span className="relative z-10 tracking-widest flex items-center justify-center">
                                    STORY MODE <Play className="ml-2 w-4 h-4 fill-white" />
                                </span>
                            </button>

                            <div className="grid grid-cols-2 gap-3">
                                <button 
                                onClick={() => { audio.init(); startGame(GameMode.ENDLESS); }}
                                className="group relative px-4 py-3 bg-white/5 backdrop-blur-md border border-white/10 text-white font-bold text-sm rounded-xl hover:bg-white/10 transition-all hover:border-purple-400 overflow-hidden"
                                >
                                    <span className="relative z-10 tracking-widest flex items-center justify-center">
                                        ENDLESS
                                    </span>
                                </button>

                                <button 
                                onClick={() => { audio.init(); startGame(GameMode.TIME_TRIAL); }}
                                className="group relative px-4 py-3 bg-white/5 backdrop-blur-md border border-white/10 text-white font-bold text-sm rounded-xl hover:bg-white/10 transition-all hover:border-yellow-400 overflow-hidden"
                                >
                                    <span className="relative z-10 tracking-widest flex items-center justify-center">
                                        TIME TRIAL
                                    </span>
                                </button>
                            </div>

                            <div className="grid grid-cols-2 gap-3">
                                <button 
                                onClick={() => { audio.init(); startGame(GameMode.ZEN); }}
                                className="group relative px-4 py-3 bg-white/5 backdrop-blur-md border border-white/10 text-white font-bold text-sm rounded-xl hover:bg-white/10 transition-all hover:border-emerald-400 overflow-hidden"
                                >
                                    <span className="relative z-10 tracking-widest flex items-center justify-center">
                                        ZEN MODE
                                    </span>
                                </button>

                                <button 
                                onClick={() => { audio.init(); startGame(GameMode.SURVIVAL); }}
                                className="group relative px-4 py-3 bg-white/5 backdrop-blur-md border border-white/10 text-white font-bold text-sm rounded-xl hover:bg-white/10 transition-all hover:border-red-400 overflow-hidden"
                                >
                                    <span className="relative z-10 tracking-widest flex items-center justify-center">
                                        SURVIVAL
                                    </span>
                                </button>
                            </div>

                            <div className="grid grid-cols-2 gap-3">
                                <button 
                                onClick={() => { audio.init(); startGame(GameMode.CHALLENGE); }}
                                className="group relative px-4 py-3 bg-white/5 backdrop-blur-md border border-white/10 text-white font-bold text-sm rounded-xl hover:bg-white/10 transition-all hover:border-orange-400 overflow-hidden"
                                >
                                    <span className="relative z-10 tracking-widest flex items-center justify-center">
                                        CHALLENGE
                                    </span>
                                </button>

                                <button 
                                onClick={() => { audio.init(); startTutorial(); }}
                                className="group relative px-4 py-3 bg-cyan-500/10 backdrop-blur-md border border-cyan-500/30 text-cyan-400 font-bold text-sm rounded-xl hover:bg-cyan-500/20 transition-all hover:border-cyan-400 overflow-hidden"
                                >
                                    <span className="relative z-10 tracking-widest flex items-center justify-center">
                                        TUTORIAL
                                    </span>
                                </button>
                            </div>
                        </div>

                        <p className="text-cyan-400/60 text-[10px] md:text-xs font-mono mt-4 tracking-wider">
                            [ ARROWS / SWIPE TO MOVE ]
                        </p>

                        {highScore > 0 && (
                            <div className="mt-4 px-4 py-2 bg-black/40 rounded-lg border border-cyan-500/20">
                                <span className="text-cyan-400/80 text-xs font-mono tracking-widest uppercase mr-2">Personal Best:</span>
                                <span className="text-cyan-400 font-bold font-cyber">{highScore.toLocaleString()}</span>
                            </div>
                        )}
                     </div>
                </div>
              </div>
          </div>
      );
  }

  if (status === GameStatus.GAME_OVER) {
      return (
          <div className="absolute inset-0 bg-black/90 z-[100] text-white pointer-events-auto backdrop-blur-sm overflow-y-auto">
              <div className="flex flex-col items-center justify-center min-h-full py-8 px-4">
                <h1 className="text-4xl md:text-6xl font-black text-white mb-6 drop-shadow-[0_0_10px_rgba(255,0,0,0.8)] font-cyber text-center">GAME OVER</h1>
                
                <div className="grid grid-cols-1 gap-3 md:gap-4 text-center mb-8 w-full max-w-md">
                    <div className="bg-gray-900/80 p-3 md:p-4 rounded-lg border border-gray-700 flex items-center justify-between">
                        <div className="flex items-center text-yellow-400 text-sm md:text-base"><Trophy className="mr-2 w-4 h-4 md:w-5 md:h-5"/> {gameMode === GameMode.TIME_TRIAL ? 'MODE' : 'LEVEL'}</div>
                        <div className="text-xl md:text-2xl font-bold font-mono">
                            {gameMode === GameMode.STORY ? `${level} / 3` : gameMode === GameMode.ENDLESS ? `LVL ${level}` : gameMode === GameMode.ZEN ? 'ZEN' : gameMode === GameMode.SURVIVAL ? `SURVIVED ${Math.floor(timeSurvived)}s` : gameMode === GameMode.CHALLENGE ? 'CHALLENGE' : `TIME TRIAL`}
                        </div>
                    </div>
                    <div className="bg-gray-900/80 p-3 md:p-4 rounded-lg border border-gray-700 flex items-center justify-between">
                        <div className="flex items-center text-cyan-400 text-sm md:text-base"><Diamond className="mr-2 w-4 h-4 md:w-5 md:h-5"/> GEMS COLLECTED</div>
                        <div className="text-xl md:text-2xl font-bold font-mono">{gemsCollected}</div>
                    </div>
                    <div className="bg-gray-900/80 p-3 md:p-4 rounded-lg border border-gray-700 flex items-center justify-between">
                        <div className="flex items-center text-purple-400 text-sm md:text-base"><MapPin className="mr-2 w-4 h-4 md:w-5 md:h-5"/> DISTANCE</div>
                        <div className="text-xl md:text-2xl font-bold font-mono">{Math.floor(distance)} LY</div>
                    </div>
                     <div className="bg-gray-800/50 p-3 md:p-4 rounded-lg flex items-center justify-between mt-2">
                        <div className="flex items-center text-white text-sm md:text-base">TOTAL SCORE</div>
                        <div className="text-2xl md:text-3xl font-bold font-cyber text-transparent bg-clip-text bg-gradient-to-r from-yellow-400 to-orange-500">{score.toLocaleString()}</div>
                    </div>
                    {highScore > score && (
                        <div className="text-gray-500 text-xs font-mono mt-1">
                            BEST: {highScore.toLocaleString()}
                        </div>
                    )}
                    {score >= highScore && score > 0 && (
                        <div className="text-yellow-400 text-xs font-mono mt-1 animate-pulse">
                            NEW PERSONAL BEST!
                        </div>
                    )}
                </div>

                <button 
                  onClick={() => { audio.init(); restartGame(); }}
                  className="px-8 md:px-10 py-3 md:py-4 bg-gradient-to-r from-cyan-500 to-blue-600 text-white font-bold text-lg md:text-xl rounded hover:scale-105 transition-all shadow-[0_0_20px_rgba(0,255,255,0.4)]"
                >
                    RUN AGAIN
                </button>
              </div>
          </div>
      );
  }

  if (status === GameStatus.VICTORY) {
    return (
        <div className="absolute inset-0 bg-gradient-to-b from-purple-900/90 to-black/95 z-[100] text-white pointer-events-auto backdrop-blur-md overflow-y-auto">
            <div className="flex flex-col items-center justify-center min-h-full py-8 px-4">
                <Rocket className="w-16 h-16 md:w-24 md:h-24 text-yellow-400 mb-4 animate-bounce drop-shadow-[0_0_15px_rgba(255,215,0,0.6)]" />
                <h1 className="text-3xl md:text-7xl font-black text-transparent bg-clip-text bg-gradient-to-r from-yellow-300 via-orange-500 to-pink-500 mb-2 drop-shadow-[0_0_20px_rgba(255,165,0,0.6)] font-cyber text-center leading-tight">
                    MISSION COMPLETE
                </h1>
                <p className="text-cyan-300 text-sm md:text-2xl font-mono mb-8 tracking-widest text-center">
                    THE ANSWER TO THE UNIVERSE HAS BEEN FOUND
                </p>
                
                <div className="grid grid-cols-1 gap-4 text-center mb-8 w-full max-w-md">
                    <div className="bg-black/60 p-6 rounded-xl border border-yellow-500/30 shadow-[0_0_15px_rgba(255,215,0,0.1)]">
                        <div className="text-xs md:text-sm text-gray-400 mb-1 tracking-wider">FINAL SCORE</div>
                        <div className="text-3xl md:text-4xl font-bold font-cyber text-yellow-400">{score.toLocaleString()}</div>
                    </div>
                     <div className="grid grid-cols-2 gap-4">
                        <div className="bg-black/60 p-4 rounded-lg border border-white/10">
                            <div className="text-xs text-gray-400">GEMS</div>
                            <div className="text-xl md:text-2xl font-bold text-cyan-400">{gemsCollected}</div>
                        </div>
                        <div className="bg-black/60 p-4 rounded-lg border border-white/10">
                             <div className="text-xs text-gray-400">DISTANCE</div>
                            <div className="text-xl md:text-2xl font-bold text-purple-400">{Math.floor(distance)} LY</div>
                        </div>
                     </div>
                </div>

                <button 
                  onClick={() => { audio.init(); restartGame(); }}
                  className="px-8 md:px-12 py-4 md:py-5 bg-white text-black font-black text-lg md:text-xl rounded hover:scale-105 transition-all shadow-[0_0_40px_rgba(255,255,255,0.3)] tracking-widest"
                >
                    RESTART MISSION
                </button>
            </div>
        </div>
    );
  }

  return (
    <div className={containerClass}>
        {/* Top Bar */}
        <div className="flex justify-between items-start w-full">
            <div className="flex flex-col">
                <div className="text-3xl md:text-5xl font-bold text-cyan-400 drop-shadow-[0_0_10px_#00ffff] font-cyber">
                    {score.toLocaleString()}
                </div>
            </div>
            
            <div className="flex space-x-1 md:space-x-2">
                {gameMode !== GameMode.ZEN && [...Array(maxLives)].map((_, i) => (
                    <Heart 
                        key={i} 
                        className={`w-6 h-6 md:w-8 md:h-8 ${i < lives ? 'text-pink-500 fill-pink-500' : 'text-gray-800 fill-gray-800'} drop-shadow-[0_0_5px_#ff0054]`} 
                    />
                ))}
            </div>
        </div>
        
        {/* Level Indicator - Moved to Top Center aligned with Score/Hearts */}
        <div className="absolute top-5 left-1/2 transform -translate-x-1/2 flex flex-col items-center space-y-1 z-50">
            <div className="text-sm md:text-lg text-purple-300 font-bold tracking-wider font-mono bg-black/50 px-3 py-1 rounded-full border border-purple-500/30 backdrop-blur-sm">
                {gameMode === GameMode.STORY ? `LEVEL ${level} / 3` : 
                 gameMode === GameMode.ENDLESS ? `ENDLESS LVL ${level}` : 
                 gameMode === GameMode.ZEN ? 'ZEN MODE' : 
                 gameMode === GameMode.SURVIVAL ? 'SURVIVAL MODE' :
                 gameMode === GameMode.CHALLENGE ? 'CHALLENGE MODE' :
                 `TIME TRIAL`}
            </div>
            {gameMode === GameMode.TIME_TRIAL && (
                <div className={`text-xl md:text-3xl font-black font-cyber ${timeLeft < 10 ? 'text-red-500 animate-pulse' : 'text-yellow-400'} drop-shadow-[0_0_10px_rgba(0,0,0,0.5)]`}>
                    {timeLeft.toFixed(1)}s
                </div>
            )}
            {gameMode === GameMode.SURVIVAL && (
                <div className="text-xl md:text-2xl font-black font-cyber text-red-400 drop-shadow-[0_0_10px_rgba(0,0,0,0.5)]">
                    {timeSurvived.toFixed(1)}s
                </div>
            )}
            {gameMode === GameMode.CHALLENGE && (
                <div className="flex flex-col items-center">
                    <div className="text-xs md:text-sm text-orange-400 font-bold tracking-widest uppercase">
                        {challengeObjective}
                    </div>
                    <div className="text-lg md:text-xl font-black font-cyber text-white">
                        {challengeProgress} / {challengeTarget}
                    </div>
                </div>
            )}
        </div>

        {/* Active Skill Indicator */}
        {isImmortalityActive && (
             <div className="absolute top-24 left-1/2 transform -translate-x-1/2 text-yellow-400 font-bold text-xl md:text-2xl animate-pulse flex items-center drop-shadow-[0_0_10px_gold]">
                 <Shield className="mr-2 fill-yellow-400" /> IMMORTAL
             </div>
        )}

        {/* Gemini Collection Status - Just below Top Bar */}
        <div className="absolute top-16 md:top-24 left-1/2 transform -translate-x-1/2 flex space-x-2 md:space-x-3">
            {target.map((char, idx) => {
                const isCollected = collectedLetters.includes(idx);
                const color = GEMINI_COLORS[idx];

                return (
                    <div 
                        key={idx}
                        style={{
                            borderColor: isCollected ? color : 'rgba(55, 65, 81, 1)',
                            // Use dark text (almost black) when collected to contrast with neon background
                            color: isCollected ? 'rgba(0, 0, 0, 0.8)' : 'rgba(55, 65, 81, 1)',
                            boxShadow: isCollected ? `0 0 20px ${color}` : 'none',
                            backgroundColor: isCollected ? color : 'rgba(0, 0, 0, 0.9)'
                        }}
                        className={`w-8 h-10 md:w-10 md:h-12 flex items-center justify-center border-2 font-black text-lg md:text-xl font-cyber rounded-lg transform transition-all duration-300`}
                    >
                        {char}
                    </div>
                );
            })}
        </div>

        {/* Bottom Overlay */}
        <div className="w-full flex justify-end items-end">
             <div className="flex items-center space-x-2 text-cyan-500 opacity-70">
                 <Zap className="w-4 h-4 md:w-6 md:h-6 animate-pulse" />
                 <span className="font-mono text-base md:text-xl">SPEED {Math.round((speed / RUN_SPEED_BASE) * 100)}%</span>
             </div>
        </div>
    </div>
  );
};
