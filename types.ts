export enum GameCommandType {
  FEUER = 'Feuer',
  WASSER = 'Wasser',
  STURM = 'Sturm',
  EIS = 'Eis',
  POPCORN = 'Popcorn',
  KAUGUMMI = 'Kaugummi',
  FLAMINGO = 'Flamingo',
  CD_PLAYER = 'CD-Player'
}

export interface GameCommand {
  type: GameCommandType | string;
  label: string;
  color: string; // Tailwind color name
  icon: string; // Emoji
  description: string;
  isCustom?: boolean;
}

export enum GameState {
  IDLE = 'IDLE',
  PLAYING = 'PLAYING',
  WAITING = 'WAITING'
}

export enum GameTheme {
  SPACE = 'SPACE',
  JUNGLE = 'JUNGLE',
  OCEAN = 'OCEAN',
  MAGIC = 'MAGIC'
}

export enum VoicePersona {
  FRIENDLY = 'FRIENDLY',
  DRILL_SERGEANT = 'DRILL_SERGEANT',
  ROBOT = 'ROBOT',
  FAIRY = 'FAIRY'
}

export interface GameSettings {
  displayDuration: number;
  minInterval: number;
  maxInterval: number;
  theme: GameTheme;
  persona: VoicePersona;
}