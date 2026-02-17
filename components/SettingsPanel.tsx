import React, { useState } from 'react';
import { GameCommand, GameCommandType, GameSettings, GameTheme, VoicePersona } from '../types';
import { COMMANDS, THEME_CONFIG, PERSONA_PROMPTS } from '../constants';

interface SettingsPanelProps {
  settings: GameSettings;
  updateSettings: (s: Partial<GameSettings>) => void;
  activeCommands: (GameCommandType | string)[];
  toggleCommand: (c: GameCommandType | string) => void;
  customCommands: GameCommand[];
  addCustomCommand: (c: GameCommand) => void;
  removeCustomCommand: (id: string) => void;
}

type Tab = 'RULES' | 'COMMANDS' | 'STYLE';

export const SettingsPanel: React.FC<SettingsPanelProps> = ({ 
  settings, 
  updateSettings, 
  activeCommands, 
  toggleCommand,
  customCommands,
  addCustomCommand,
  removeCustomCommand
}) => {
  const [activeTab, setActiveTab] = useState<Tab>('RULES');
  
  // Custom Command State
  const [newCmdLabel, setNewCmdLabel] = useState('');
  const [newCmdIcon, setNewCmdIcon] = useState('🌪️');
  const [newCmdDesc, setNewCmdDesc] = useState('');
  const [newCmdColor, setNewCmdColor] = useState('purple');

  const handleAdd = () => {
    if (!newCmdLabel || !newCmdIcon || !newCmdDesc) return;
    
    const newCommand: GameCommand = {
      type: `custom-${Date.now()}`,
      label: newCmdLabel,
      icon: newCmdIcon,
      description: newCmdDesc,
      color: newCmdColor,
      isCustom: true
    };
    
    addCustomCommand(newCommand);
    setNewCmdLabel('');
    setNewCmdDesc('');
  };

  const availableColors = ['red', 'blue', 'green', 'yellow', 'purple', 'pink', 'orange', 'cyan', 'slate'];

  const renderTabButton = (id: Tab, label: string, icon: string) => (
      <button 
        key={id}
        onClick={() => setActiveTab(id)}
        className={`flex-1 py-4 text-center font-bold text-sm uppercase tracking-wider transition-all border-b-2 ${
            activeTab === id 
            ? 'border-indigo-500 text-white bg-white/5' 
            : 'border-transparent text-slate-400 hover:text-slate-200 hover:bg-white/5'
        }`}
      >
          <span className="block text-2xl mb-1">{icon}</span>
          {label}
      </button>
  );

  return (
    <div className="bg-slate-900/95 backdrop-blur-2xl rounded-3xl shadow-2xl w-full max-w-3xl mx-auto border border-slate-700 max-h-[90vh] flex flex-col overflow-hidden pointer-events-auto">
      
      {/* Header Tabs */}
      <div className="flex border-b border-slate-700 bg-slate-900/50 flex-shrink-0">
        {renderTabButton('RULES', 'Regeln', '⏱️')}
        {renderTabButton('STYLE', 'Design & Audio', '🎨')}
        {renderTabButton('COMMANDS', 'Befehle', '⚡')}
      </div>

      {/* Content Area */}
      <div className="flex-grow overflow-y-auto p-6 space-y-8">
        
        {/* RULES TAB */}
        {activeTab === 'RULES' && (
            <div className="space-y-8 animate-in fade-in duration-300">
                <div className="bg-slate-800 p-6 rounded-2xl border border-slate-700">
                    <h4 className="text-indigo-400 font-bold uppercase text-xs tracking-widest mb-6">Zeitsteuerung</h4>
                    
                     {/* Display Duration */}
                    <div className="mb-8">
                        <div className="flex justify-between mb-4 items-end">
                            <span className="text-white font-medium text-lg">Dauer des Befehls</span>
                            <span className="text-2xl font-black text-indigo-400">{settings.displayDuration} <span className="text-sm font-normal text-slate-400">Sekunden</span></span>
                        </div>
                        <input 
                            type="range" 
                            min="3" 
                            max="15" 
                            value={settings.displayDuration}
                            onChange={(e) => updateSettings({ displayDuration: parseInt(e.target.value) })}
                            className="w-full h-3 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-indigo-500"
                        />
                         <p className="text-xs text-slate-500 mt-2">Wie lange müssen die Kinder die Position halten.</p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                        {/* Min Interval */}
                        <div>
                            <div className="flex justify-between mb-2">
                                <span className="text-white font-medium">Min. Laufen</span>
                                <span className="text-indigo-400 font-bold">{settings.minInterval}s</span>
                            </div>
                            <input 
                                type="range" 
                                min="2" 
                                max="20" 
                                value={settings.minInterval}
                                onChange={(e) => {
                                    const val = parseInt(e.target.value);
                                    updateSettings({ minInterval: val, maxInterval: Math.max(val, settings.maxInterval) });
                                }}
                                className="w-full h-2 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-indigo-500"
                            />
                        </div>

                        {/* Max Interval */}
                        <div>
                            <div className="flex justify-between mb-2">
                                <span className="text-white font-medium">Max. Laufen</span>
                                <span className="text-indigo-400 font-bold">{settings.maxInterval}s</span>
                            </div>
                            <input 
                                type="range" 
                                min="2" 
                                max="30" 
                                value={settings.maxInterval}
                                onChange={(e) => {
                                    const val = parseInt(e.target.value);
                                    updateSettings({ maxInterval: val, minInterval: Math.min(val, settings.minInterval) });
                                }}
                                className="w-full h-2 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-indigo-500"
                            />
                        </div>
                    </div>
                </div>
            </div>
        )}

        {/* STYLE TAB */}
        {activeTab === 'STYLE' && (
             <div className="space-y-8 animate-in fade-in duration-300">
                
                {/* Themes */}
                <div className="bg-slate-800 p-6 rounded-2xl border border-slate-700">
                    <h4 className="text-indigo-400 font-bold uppercase text-xs tracking-widest mb-4">Design Thema</h4>
                    <div className="grid grid-cols-2 gap-4">
                        {Object.values(GameTheme).map((themeKey) => {
                            const conf = THEME_CONFIG[themeKey];
                            const isSelected = settings.theme === themeKey;
                            return (
                                <button
                                    key={themeKey}
                                    onClick={() => updateSettings({ theme: themeKey })}
                                    className={`relative p-4 rounded-xl text-left border-2 transition-all overflow-hidden ${
                                        isSelected 
                                        ? `border-${conf.accent}-500 bg-white/10` 
                                        : 'border-slate-700 hover:border-slate-600 bg-slate-900'
                                    }`}
                                >
                                    <div className={`absolute inset-0 opacity-20 ${conf.bg}`}></div>
                                    <span className="relative z-10 text-3xl mb-2 block">{conf.icon}</span>
                                    <span className={`relative z-10 font-bold ${isSelected ? 'text-white' : 'text-slate-400'}`}>
                                        {conf.label}
                                    </span>
                                </button>
                            )
                        })}
                    </div>
                </div>

                {/* Audio Personas */}
                <div className="bg-slate-800 p-6 rounded-2xl border border-slate-700">
                    <h4 className="text-indigo-400 font-bold uppercase text-xs tracking-widest mb-4">Stimme & Persönlichkeit</h4>
                    <div className="space-y-3">
                        {Object.values(VoicePersona).map((personaKey) => {
                            const conf = PERSONA_PROMPTS[personaKey];
                            const isSelected = settings.persona === personaKey;
                            return (
                                <button
                                    key={personaKey}
                                    onClick={() => updateSettings({ persona: personaKey })}
                                    className={`w-full flex items-center justify-between p-4 rounded-xl border-2 transition-all ${
                                        isSelected 
                                        ? 'border-indigo-500 bg-indigo-900/20 text-white' 
                                        : 'border-slate-700 bg-slate-900 text-slate-400 hover:bg-slate-800'
                                    }`}
                                >
                                    <span className="font-bold">{conf.label}</span>
                                    {isSelected && <span className="text-indigo-400">●</span>}
                                </button>
                            )
                        })}
                    </div>
                </div>
             </div>
        )}

        {/* COMMANDS TAB */}
        {activeTab === 'COMMANDS' && (
             <div className="space-y-8 animate-in fade-in duration-300">
                
                {/* Standard List */}
                <div>
                     <h4 className="text-indigo-400 font-bold uppercase text-xs tracking-widest mb-4">Standard</h4>
                     <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                        {COMMANDS.map(cmd => (
                            <button
                                key={cmd.type}
                                onClick={() => toggleCommand(cmd.type)}
                                className={`flex flex-col items-center justify-center p-3 rounded-xl border-2 transition-all ${
                                    activeCommands.includes(cmd.type)
                                    ? 'bg-indigo-900/50 border-indigo-500 text-white'
                                    : 'bg-slate-900 border-slate-700 text-slate-600 grayscale opacity-60'
                                }`}
                            >
                                <span className="text-3xl mb-1">{cmd.icon}</span>
                                <span className="font-medium text-sm">{cmd.label}</span>
                            </button>
                        ))}
                    </div>
                </div>

                {/* Custom List */}
                <div>
                    <h4 className="text-indigo-400 font-bold uppercase text-xs tracking-widest mb-4">Eigene Befehle</h4>
                    <div className="grid grid-cols-1 gap-3 mb-6">
                        {customCommands.map(cmd => (
                            <div key={cmd.type} className={`relative flex items-center p-3 rounded-xl border-2 transition-all ${
                                    activeCommands.includes(cmd.type)
                                    ? 'bg-purple-900/20 border-purple-500'
                                    : 'bg-slate-900 border-slate-700 grayscale opacity-60'
                                }`}>
                                <button 
                                    onClick={() => toggleCommand(cmd.type)}
                                    className="flex-grow flex items-center space-x-4 text-left"
                                >
                                    <div className={`w-12 h-12 rounded-full flex items-center justify-center bg-${cmd.color}-900/50 text-2xl border border-${cmd.color}-500/30`}>
                                        {cmd.icon}
                                    </div>
                                    <div>
                                        <span className="block font-bold text-white text-lg">{cmd.label}</span>
                                        <span className="block text-sm text-slate-400">{cmd.description}</span>
                                    </div>
                                </button>
                                <button 
                                    onClick={() => removeCustomCommand(cmd.type as string)}
                                    className="p-3 text-slate-500 hover:text-red-400 hover:bg-white/5 rounded-lg transition-colors"
                                >
                                    🗑️
                                </button>
                            </div>
                        ))}
                    </div>

                    {/* Creator */}
                    <div className="bg-slate-800 p-6 rounded-2xl border border-slate-700">
                        <h5 className="text-white font-bold mb-4">Erstellen</h5>
                        <div className="space-y-4">
                            <div className="flex gap-4">
                                <input 
                                    type="text" 
                                    placeholder="Name (z.B. Lava)" 
                                    value={newCmdLabel}
                                    onChange={e => setNewCmdLabel(e.target.value)}
                                    className="flex-grow bg-slate-900 border border-slate-600 rounded-xl px-4 py-3 text-white focus:border-indigo-500 outline-none"
                                />
                                <input 
                                    type="text" 
                                    placeholder="🌋" 
                                    value={newCmdIcon}
                                    onChange={e => setNewCmdIcon(e.target.value)}
                                    className="w-16 text-center bg-slate-900 border border-slate-600 rounded-xl px-2 py-3 text-white focus:border-indigo-500 outline-none"
                                />
                            </div>
                            <input 
                                type="text" 
                                placeholder="Anweisung (z.B. Boden ist heiß!)" 
                                value={newCmdDesc}
                                onChange={e => setNewCmdDesc(e.target.value)}
                                className="w-full bg-slate-900 border border-slate-600 rounded-xl px-4 py-3 text-white focus:border-indigo-500 outline-none"
                            />
                            
                            <div className="flex gap-2 overflow-x-auto py-2">
                                {availableColors.map(color => (
                                    <button
                                        key={color}
                                        onClick={() => setNewCmdColor(color)}
                                        className={`w-10 h-10 rounded-full border-4 flex-shrink-0 transition-transform ${
                                            newCmdColor === color ? 'border-white scale-110' : 'border-transparent scale-100'
                                        }`}
                                        style={{ backgroundColor: color === 'slate' ? '#475569' : color }}
                                    />
                                ))}
                            </div>

                            <button 
                                onClick={handleAdd}
                                disabled={!newCmdLabel || !newCmdIcon || !newCmdDesc}
                                className="w-full py-3 bg-indigo-600 hover:bg-indigo-500 disabled:bg-slate-700 disabled:text-slate-500 text-white rounded-xl font-bold transition-all shadow-lg shadow-indigo-500/20"
                            >
                                Hinzufügen
                            </button>
                        </div>
                    </div>
                </div>
             </div>
        )}

      </div>
    </div>
  );
};