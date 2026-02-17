import { GameCommand, GameCommandType, GameSettings, GameTheme, VoicePersona } from './types';

export const COMMANDS: GameCommand[] = [
  {
    type: GameCommandType.FEUER,
    label: 'Feuer',
    color: 'red',
    icon: '🔥',
    description: 'Hinlegen!',
  },
  {
    type: GameCommandType.WASSER,
    label: 'Wasser',
    color: 'blue',
    icon: '🌊',
    description: 'Hochklettern!',
  },
  {
    type: GameCommandType.STURM,
    label: 'Sturm',
    color: 'slate',
    icon: '🌪️',
    description: 'Festhalten!',
  },
  {
    type: GameCommandType.POPCORN,
    label: 'Popcorn',
    color: 'yellow',
    icon: '🍿',
    description: 'Mit Händen und Füßen stampfen!',
  },
  {
    type: GameCommandType.EIS,
    label: 'Eis',
    color: 'cyan',
    icon: '❄️',
    description: 'Nicht bewegen!',
  },
  {
    type: GameCommandType.KAUGUMMI,
    label: 'Kaugummi',
    color: 'pink',
    icon: '🍬',
    description: 'An Wand kleben!',
  },
  {
    type: GameCommandType.FLAMINGO,
    label: 'Flamingo',
    color: 'orange',
    icon: '🦩',
    description: 'Auf ein Bein stellen!',
  },
  {
    type: GameCommandType.CD_PLAYER,
    label: 'CD-Player',
    color: 'purple',
    icon: '💿',
    description: 'Auf dem Boden drehen!',
  }
];

export const DEFAULT_SETTINGS: GameSettings = {
  displayDuration: 8,
  minInterval: 4,
  maxInterval: 10,
  theme: GameTheme.SPACE,
  persona: VoicePersona.FRIENDLY
};

export const THEME_CONFIG: Record<GameTheme, { label: string, bg: string, accent: string, icon: string }> = {
  [GameTheme.SPACE]: { 
    label: 'Weltraum', 
    bg: 'bg-slate-900', 
    accent: 'indigo',
    icon: '🚀' 
  },
  [GameTheme.JUNGLE]: { 
    label: 'Dschungel', 
    bg: 'bg-green-950', 
    accent: 'green',
    icon: '🌴' 
  },
  [GameTheme.OCEAN]: { 
    label: 'Ozean', 
    bg: 'bg-blue-950', 
    accent: 'cyan',
    icon: '🐙' 
  },
  [GameTheme.MAGIC]: { 
    label: 'Magie', 
    bg: 'bg-purple-950', 
    accent: 'pink',
    icon: '✨' 
  }
};

export const PERSONA_PROMPTS: Record<VoicePersona, { label: string, prompt: string }> = {
  [VoicePersona.FRIENDLY]: {
    label: 'Best Buddy',
    prompt: 'Du bist ein motivierter, fröhlicher Spielleiter. Rufe kurz und enthusiastisch.'
  },
  [VoicePersona.DRILL_SERGEANT]: {
    label: 'Drill Sergeant',
    prompt: 'Du bist ein strenger Trainer. Befehle kurz, laut und militärisch knapp!'
  },
  [VoicePersona.ROBOT]: {
    label: 'Roboter',
    prompt: 'Du bist ein Roboter. Sprich nur das nötigste Wort, mechanisch und präzise.'
  },
  [VoicePersona.FAIRY]: {
    label: 'Märchenwesen',
    prompt: 'Du bist ein magisches Wesen. Rufe zauberhaft, aber kurz und knapp.'
  }
};