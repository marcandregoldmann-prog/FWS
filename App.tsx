import React, { useState, useEffect, useCallback, useRef } from 'react';
import { COMMANDS, DEFAULT_SETTINGS, THEME_CONFIG } from './constants';
import { GameCommand, GameCommandType, GameState, GameSettings } from './types';
import { GameScreen } from './components/GameScreen';
import { SettingsPanel } from './components/SettingsPanel';
import { speakCommand } from './services/ttsService';
import { resumeAudioContext } from './utils/audio';

const App: React.FC = () => {
  const [gameState, setGameState] = useState<GameState>(GameState.IDLE);
  const [currentCommand, setCurrentCommand] = useState<GameCommand | null>(null);
  const [settings, setSettings] = useState<GameSettings>(DEFAULT_SETTINGS);
  
  // Initialize active commands with defaults
  const [activeCommandIDs, setActiveCommandIDs] = useState<(GameCommandType | string)[]>([
    GameCommandType.FEUER,
    GameCommandType.WASSER,
    GameCommandType.STURM
  ]);
  
  const [customCommands, setCustomCommands] = useState<GameCommand[]>([]);
  const [showSettings, setShowSettings] = useState(false);

  // Refs for game loop
  const gameStateRef = useRef(gameState);
  const activeIDsRef = useRef(activeCommandIDs);
  const customCommandsRef = useRef(customCommands);
  const settingsRef = useRef(settings);
  const currentCommandRef = useRef(currentCommand);

  useEffect(() => { gameStateRef.current = gameState; }, [gameState]);
  useEffect(() => { activeIDsRef.current = activeCommandIDs; }, [activeCommandIDs]);
  useEffect(() => { customCommandsRef.current = customCommands; }, [customCommands]);
  useEffect(() => { settingsRef.current = settings; }, [settings]);
  useEffect(() => { currentCommandRef.current = currentCommand; }, [currentCommand]);

  const getAllCommands = useCallback(() => {
    return [...COMMANDS, ...customCommandsRef.current];
  }, []);

  const getActiveCommands = useCallback(() => {
    const all = getAllCommands();
    return all.filter(c => activeIDsRef.current.includes(c.type));
  }, [getAllCommands]);

  const toggleCommand = (type: GameCommandType | string) => {
      setActiveCommandIDs(prev => {
          if (prev.includes(type) && prev.length <= 1) return prev; 
          return prev.includes(type) ? prev.filter(t => t !== type) : [...prev, type];
      });
  };

  const addCustomCommand = (cmd: GameCommand) => {
      setCustomCommands(prev => [...prev, cmd]);
      setActiveCommandIDs(prev => [...prev, cmd.type]); 
  };

  const removeCustomCommand = (id: string) => {
      setCustomCommands(prev => prev.filter(c => c.type !== id));
      setActiveCommandIDs(prev => prev.filter(t => t !== id));
  };

  const updateSettings = (newSettings: Partial<GameSettings>) => {
      setSettings(prev => ({ ...prev, ...newSettings }));
  };

  const handleStart = async () => {
    await resumeAudioContext();
    setGameState(GameState.PLAYING);
    setCurrentCommand(null);
    setShowSettings(false);
  };

  const handleStop = () => {
    setGameState(GameState.IDLE);
    setCurrentCommand(null);
  };

  useEffect(() => {
    let timeoutId: number;
    let audioTimeoutId: number;

    const runGameLoop = async () => {
        if (gameStateRef.current !== GameState.PLAYING) return;

        const currentSettings = settingsRef.current;
        const waitTime = Math.floor(Math.random() * (currentSettings.maxInterval - currentSettings.minInterval + 1)) + currentSettings.minInterval;
        
        await new Promise(resolve => {
            timeoutId = window.setTimeout(resolve, waitTime * 1000);
        });

        if (gameStateRef.current !== GameState.PLAYING) return;

        const active = getActiveCommands();
        if (active.length === 0) return; 

        let nextCommand = active[Math.floor(Math.random() * active.length)];
        
        if (active.length > 1 && currentCommandRef.current?.type === nextCommand.type) {
             const currentIndex = active.findIndex(c => c.type === nextCommand.type);
             const nextIndex = (currentIndex + 1) % active.length;
             nextCommand = active[nextIndex];
        }

        setCurrentCommand(nextCommand);

        // Pass the selected persona to the TTS service
        audioTimeoutId = window.setTimeout(() => {
            if (gameStateRef.current === GameState.PLAYING) {
                speakCommand(nextCommand.label, currentSettings.persona);
            }
        }, 500);

        await new Promise(resolve => {
            timeoutId = window.setTimeout(resolve, currentSettings.displayDuration * 1000);
        });

        if (gameStateRef.current !== GameState.PLAYING) return;

        setCurrentCommand(null);
        runGameLoop();
    };

    if (gameState === GameState.PLAYING) {
        runGameLoop();
    }

    return () => {
        window.clearTimeout(timeoutId);
        window.clearTimeout(audioTimeoutId);
    };
  }, [gameState, getActiveCommands]); 

  // Get current theme config
  const themeConfig = THEME_CONFIG[settings.theme];

  return (
    <div className={`min-h-screen ${themeConfig.bg} transition-colors duration-700 flex flex-col relative overflow-hidden font-fredoka`}>
      
      {/* Settings Overlay - Moved to root and z-index increased */}
      {showSettings && gameState === GameState.IDLE && (
        <div className="absolute inset-0 z-[100] bg-black/80 backdrop-blur-md flex items-center justify-center p-4 transition-all animate-in fade-in zoom-in-95 duration-200">
            <SettingsPanel 
                settings={settings}
                updateSettings={updateSettings}
                activeCommands={activeCommandIDs}
                toggleCommand={toggleCommand}
                customCommands={customCommands}
                addCustomCommand={addCustomCommand}
                removeCustomCommand={removeCustomCommand}
            />
             {/* Close button for mobile convenience if clicking outside is hard */}
             <button 
                className="absolute top-4 right-4 p-2 text-white/50 hover:text-white md:hidden"
                onClick={() => setShowSettings(false)}
             >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
             </button>
        </div>
      )}

      {/* Dynamic Header */}
      <header className="absolute top-0 left-0 right-0 p-4 z-50 flex justify-between items-center pointer-events-none">
        <div className="bg-black/30 backdrop-blur-md rounded-full px-4 py-2 border border-white/10 shadow-lg pointer-events-auto">
            <span className="text-xs font-bold text-white uppercase tracking-widest flex items-center gap-2">
                <span className={`w-3 h-3 rounded-full ${gameState === GameState.IDLE ? 'bg-slate-500' : 'bg-green-500 animate-pulse shadow-[0_0_10px_rgba(34,197,94,0.5)]'}`}></span>
                {gameState === GameState.IDLE ? 'PAUSE' : 'LIVE'}
            </span>
        </div>
        
        {gameState === GameState.IDLE && (
            <button 
                onClick={() => setShowSettings(!showSettings)}
                className="pointer-events-auto p-3 rounded-full bg-white/10 hover:bg-white/20 backdrop-blur-md border border-white/10 text-white transition-all shadow-lg hover:rotate-90 duration-300"
            >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
            </button>
        )}
      </header>

      {/* Main Content */}
      <main className="flex-grow relative flex items-center justify-center">
         <div className="w-full h-full absolute inset-0">
             <GameScreen 
                command={currentCommand} 
                isIdle={gameState === GameState.IDLE}
                theme={settings.theme}
                displayDuration={settings.displayDuration}
             />
         </div>
      </main>

      {/* Footer Controls */}
      <footer className="p-8 flex justify-center z-30 pb-12">
        {gameState === GameState.IDLE ? (
            <button
                onClick={handleStart}
                disabled={activeCommandIDs.length === 0}
                className={`group relative flex items-center justify-center px-16 py-6 text-3xl font-bold text-white transition-all duration-300 bg-${themeConfig.accent}-600 rounded-full shadow-[0_0_30px_rgba(255,255,255,0.2)] hover:scale-105 active:scale-95 overflow-hidden
                ${activeCommandIDs.length === 0 ? 'opacity-50 cursor-not-allowed grayscale' : ''}`}
            >
                <span className="absolute w-0 h-0 transition-all duration-500 ease-out bg-white rounded-full group-hover:w-96 group-hover:h-96 opacity-10"></span>
                <span className="flex items-center space-x-4">
                   <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10" viewBox="0 0 20 20" fill="currentColor">
                       <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM9.555 7.168A1 1 0 008 8v4a1 1 0 001.555.832l3-2a1 1 0 000-1.664l-3-2z" clipRule="evenodd" />
                   </svg>
                   <span>LOS GEHT'S</span>
                </span>
            </button>
        ) : (
            <button
                onClick={handleStop}
                className="group relative flex items-center justify-center px-12 py-5 text-2xl font-bold text-white transition-all duration-200 bg-red-600/90 backdrop-blur rounded-full shadow-lg hover:bg-red-500 hover:shadow-red-900/50 hover:-translate-y-1 active:scale-95 border border-red-400/30"
            >
                <span className="flex items-center space-x-3">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" viewBox="0 0 20 20" fill="currentColor">
                        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8 7a1 1 0 00-1 1v4a1 1 0 001 1h4a1 1 0 001-1V8a1 1 0 00-1-1H8z" clipRule="evenodd" />
                    </svg>
                    <span>STOPP</span>
                </span>
            </button>
        )}
      </footer>
    </div>
  );
};

export default App;
