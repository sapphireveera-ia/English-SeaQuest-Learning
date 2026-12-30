export type WorldId = 'can' | 'doing' | 'where';

export type GameMode = 'session60' | 'free' | 'team';

export interface WorldInfo {
  id: WorldId;
  name: string;
  badge: string;
  themeColor: string;
  description: string;
}

export interface GameStationInfo {
  id: number;
  title: string;
  shortTitle: string;
  icon: string;
  worldFocus: string;
  description: string;
  instructions: string;
  example: string;
}

// GAME 1: Quiz (Pilihan Ganda)
export interface QuizQuestion {
  id: string;
  gameId: 1;
  worldId: WorldId;
  emoji: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  audioSpeak?: string;
}

// GAME 2: Memory Match Pair
export interface MemoryCardPair {
  id: string;
  worldId: WorldId;
  type: 'emoji-word' | 'word-meaning' | 'base-ing' | 'sentence-meaning';
  cardA: {
    text: string;
    emoji?: string;
    isEnglish: boolean;
  };
  cardB: {
    text: string;
    emoji?: string;
    isEnglish: boolean;
  };
  englishSpoken: string;
}

// GAME 3: Speaking
export interface SpeakingQuestion {
  id: string;
  gameId: 3;
  worldId: WorldId;
  emoji: string;
  targetText: string;
  pronunciationGuide: string;
  indonesianMeaning: string;
  explanation: string;
}

// GAME 4: Word Scramble
export interface WordScrambleQuestion {
  id: string;
  gameId: 4;
  worldId: WorldId;
  emoji: string;
  targetWord: string;
  indonesianMeaning: string;
  scrambledLetters: string[];
  explanation: string;
}

// GAME 5: Sentence Train
export interface SentenceTrainQuestion {
  id: string;
  gameId: 5;
  worldId: WorldId;
  emoji: string;
  scrambledWords: string[];
  validSentences: string[]; // Supports multiple valid combinations
  indonesianMeaning: string;
  explanation: string;
}

// GAME 6: Listening
export interface ListeningQuestion {
  id: string;
  gameId: 6;
  worldId: WorldId;
  spokenAudio: string;
  questionDisplay: string;
  options: {
    text: string;
    emoji?: string;
  }[];
  correctIndex: number;
  explanation: string;
}

// GAME 7: Fill in the Blank
export interface FillInBlankQuestion {
  id: string;
  gameId: 7;
  worldId: WorldId;
  emoji: string;
  sentenceBefore: string;
  sentenceAfter: string;
  options: string[];
  correctAnswer: string;
  indonesianMeaning: string;
  explanation: string;
  fullSentence: string;
}

// GAME 8: Detective Pip (Penyelam Detektif)
export interface DetectiveQuestion {
  id: string;
  gameId: 8;
  worldId: WorldId;
  emoji: string;
  statement: string;
  isTrue: boolean;
  correctionOptions?: string[]; // If false, provide 2 choices to fix
  correctionCorrectIndex?: number;
  explanation: string;
}

export interface Team {
  id: string;
  name: string;
  color: string;
  bgColor: string;
  borderColor: string;
  textColor: string;
  avatar: string;
  score: number;
}

export interface UserProgress {
  playerName: string;
  soundEnabled: boolean;
  gameStars: Record<number, number>; // gameId -> 0 to 3 stars
  gameScores: Record<number, number>; // gameId -> score
  totalPoints: number;
  completedGames: number[];
}

export interface StudentProfile {
  id: string;
  name: string;
  gameStars: Record<number, number>;
  gameScores: Record<number, number>;
  totalPoints: number;
  lastPlayedAt: string;
}
