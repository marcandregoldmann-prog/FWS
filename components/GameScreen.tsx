import React, { useEffect, useState } from 'react';
import { GameCommand, GameTheme } from '../types';
import { THEME_CONFIG } from '../constants';

interface GameScreenProps {
  command: GameCommand | null;
  isIdle: boolean;
  theme: GameTheme;
  displayDuration: number;
}

export const GameScreen: React.FC<GameScreenProps> = ({ command, isIdle, theme, displayDuration }) => {
  const [animationKey, setAnimationKey] = useState(0);
  const themeConfig = THEME_CONFIG[theme];

  // Trigger re-animation when command changes
  useEffect(() => {
    setAnimationKey(prev => prev + 1);
  }, [command]);

  // IDLE STATE
  if (isIdle) {
    return (
      <div className={`flex flex-col items-center justify-center h-full text-center p-8 space-y-8 animate-float`}>
        <div className="text-9xl filter drop-shadow-[0_0_15px_rgba(255,255,255,0.3)]">
          {themeConfig.icon}
        </div>
        <h1 className="text-5xl md:text-7xl font-bold text-white tracking-tight drop-shadow-lg">
          Feuer, Wasser, Sturm
        </h1>
        <p className={`text-xl text-slate-100 max-w-lg leading-relaxed bg-white/10 p-6 rounded-2xl backdrop-blur-md border border-white/20 shadow-xl`}>
          Drücke "Start", um das Spiel zu beginnen. <br/>
          <span className="text-sm opacity-80 mt-2 block font-normal">Aktuelles Design: {themeConfig.label}</span>
        </p>
      </div>
    );
  }

  // RUNNING AROUND STATE
  if (!command) {
    return (
      <div className="flex flex-col items-center justify-center h-full relative overflow-hidden">
        {/* Ambient Particles */}
        <div className="absolute inset-0 opacity-20">
            <div className="absolute top-10 left-10 w-20 h-20 bg-white rounded-full blur-xl animate-pulse"></div>
            <div className="absolute bottom-20 right-20 w-32 h-32 bg-white rounded-full blur-xl animate-pulse delay-700"></div>
        </div>

        <div className="relative z-10 flex flex-col items-center justify-center">
             {/* Combined Spinner and Emoji Container */}
             <div className="relative w-40 h-40 mb-8 flex items-center justify-center">
                <div className={`absolute inset-0 border-8 border-t-${themeConfig.accent}-500 border-white/10 rounded-full animate-spin`}></div>
                <div className="relative z-10 text-6xl">
                   🏃
                </div>
             </div>
            <p className="mt-4 text-4xl text-white font-black animate-pulse tracking-wider drop-shadow-lg">
              LAUFEN!
            </p>
            <p className="text-white/60 text-lg mt-2">Hör gut zu...</p>
        </div>
      </div>
    );
  }

  // COMMAND STATE
  const colorMap: Record<string, string> = {
    red: 'from-red-600 to-red-900',
    blue: 'from-blue-500 to-blue-900',
    slate: 'from-slate-500 to-slate-800',
    yellow: 'from-yellow-500 to-yellow-800',
    cyan: 'from-cyan-500 to-cyan-900',
    green: 'from-green-500 to-green-900',
    purple: 'from-purple-500 to-purple-900',
    pink: 'from-pink-500 to-pink-900',
    orange: 'from-orange-500 to-orange-900',
  };

  const bgGradient = colorMap[command.color] || 'from-indigo-600 to-purple-900';
  
  return (
    <div key={animationKey} className="flex flex-col items-center justify-center h-full pop-in relative overflow-hidden w-full">
        {/* Immersive Background for Command */}
        <div className={`absolute inset-0 bg-gradient-to-br ${bgGradient} opacity-100 transition-all duration-500 z-0`}></div>
        
        {/* Dynamic Background Pattern based on theme */}
        <div className="absolute inset-0 opacity-30 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-white via-transparent to-transparent z-0"></div>

        {/* Countdown Timer Ring - Positioned Absolutely to Screen to avoid layout shift */}
        <div className="absolute top-4 right-4 md:top-8 md:right-8 z-20">
            <svg className="w-16 h-16 md:w-20 md:h-20 transform -rotate-90">
                <circle cx="50%" cy="50%" r="40%" stroke="currentColor" strokeWidth="6" fill="none" className="text-black/20" />
                <circle 
                    cx="50%" cy="50%" r="40%" 
                    stroke="currentColor" strokeWidth="6" fill="none" 
                    className="text-white"
                    strokeDasharray="250"
                    strokeDashoffset="0"
                    style={{
                            strokeDashoffset: '0',
                            animation: `countdownStroke ${displayDuration}s linear forwards`
                    }}
                />
            </svg>
            <style>{`
                @keyframes countdownStroke {
                    to { stroke-dashoffset: 250; }
                }
            `}</style>
        </div>

        <div className="relative z-10 flex flex-col items-center text-center p-4 w-full max-w-5xl mx-auto">
            
            {/* Icon */}
            <div className={`text-[10rem] md:text-[16rem] leading-none mb-4 filter drop-shadow-2xl animate-float`}>
                {command.icon}
            </div>
            
            {/* Label */}
            <h2 className="text-7xl md:text-9xl font-black uppercase tracking-wider text-white drop-shadow-lg mb-8">
                {command.label}
            </h2>
            
            {/* Description Card */}
            <div className="w-full max-w-3xl bg-black/30 backdrop-blur-xl border border-white/20 p-6 md:p-8 rounded-3xl shadow-2xl animate-in slide-in-from-bottom-10 duration-500">
                <p className="text-3xl md:text-5xl font-bold text-white tracking-wide">
                   {command.description}
                </p>
            </div>
        </div>
    </div>
  );
};