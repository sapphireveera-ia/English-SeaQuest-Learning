// Unified Schema for Game Packages and Material Bank

export interface VocabularyItem {
  id: string;
  english: string;
  indonesian: string;
  pronunciationHintId: string; // e.g. "klaim" for climb
  emoji: string;
  category?: string;
  isAiGenerated?: boolean;
}

export interface SentencePattern {
  id: string;
  pattern: string; // e.g. "I can + [action]"
  example: string; // e.g. "I can swim."
  meaningId: string; // e.g. "Saya bisa berenang."
  isAiGenerated?: boolean;
}

export interface SampleSentence {
  id: string;
  english: string;
  meaningId: string;
  isAiGenerated?: boolean;
}

export interface DialogueItem {
  id: string;
  speakerA: string;
  speakerB: string;
  meaningId: string;
}

export interface MaterialBank {
  title: string;
  gradeLevel: string; // e.g. "Kelas 3 SD"
  difficulty: 'Mudah' | 'Sedang' | 'Menantang';
  explanationLanguage: string; // e.g. "Bahasa Indonesia"
  teacherNotes?: string;
  vocabulary: VocabularyItem[];
  sentencePatterns: SentencePattern[];
  sampleSentences: SampleSentence[];
  dialogues: DialogueItem[];
  grammarNotes: string[];
}

// GAME 1: MCQ (Pip Quiz)
export interface McqQuestion {
  id: string;
  prompt: string;
  emoji: string;
  options: string[]; // exactly 3 options
  answerIndex: number; // 0, 1, or 2
  explanationId: string;
  audioText?: string;
  sourceRef?: string;
}

// GAME 2: Memory Match
export interface MemoryPairItem {
  id: string;
  a: {
    kind: 'emoji' | 'text';
    value: string;
    subtext?: string;
  };
  b: {
    kind: 'emoji' | 'text';
    value: string;
    subtext?: string;
  };
  speakText?: string;
  sourceRef?: string;
}

// GAME 3: Speaking
export interface SpeakingQuestionItem {
  id: string;
  targetText: string;
  meaningId: string;
  pronunciationHintId: string;
  emoji: string;
  acceptedVariants: string[];
  explanationId?: string;
  sourceRef?: string;
}

// GAME 4: Word Scramble
export interface WordScrambleItem {
  id: string;
  answer: string; // Target English word e.g. "SWIM" or "WATCH TV"
  meaningId: string; // Indonesian meaning
  emoji: string;
  explanationId?: string;
  sourceRef?: string;
}

// GAME 5: Sentence Builder (Kereta Kata)
export interface SentenceBuilderItem {
  id: string;
  meaningId: string;
  words: string[]; // correct sequence e.g. ["I", "can", "swim"]
  acceptedOrders: string[][]; // alternative valid combinations
  distractorWords?: string[]; // optional max 1
  emoji?: string;
  explanationId?: string;
  sourceRef?: string;
}

// GAME 6: Listening (Telinga Super)
export interface ListeningQuestionItem {
  id: string;
  audioText: string; // spoken text
  promptDisplay?: string; // what the question says
  options: {
    emoji?: string;
    text?: string;
  }[]; // 3 to 4 options
  answerIndex: number;
  explanationId?: string;
  sourceRef?: string;
}

// GAME 7: Fill in the Blank (Lengkapi!)
export interface FillBlankItem {
  id: string;
  sentenceWithBlank: string; // e.g. "I can ___."
  options: string[]; // 2 to 3 choices
  answerIndex: number;
  meaningId: string;
  explanationId: string;
  emoji?: string;
  sourceRef?: string;
}

// GAME 8: Spot the Error (Penyelam Detektif)
export interface SpotErrorItem {
  id: string;
  sentence: string; // The sentence to check
  isCorrect: boolean;
  correctedSentence: string;
  fixOptions: string[]; // exactly 2 options
  fixCorrectIndex?: number;
  explanationId: string;
  emoji?: string;
  sourceRef?: string;
}

export interface GamePackageGames {
  mcq: McqQuestion[]; // 10
  memory: {
    pairs: MemoryPairItem[]; // 10 pairs (2 boards x 5 pairs)
  };
  speaking: SpeakingQuestionItem[]; // 10
  wordScramble: WordScrambleItem[]; // 10
  sentenceBuilder: SentenceBuilderItem[]; // 10
  listening: ListeningQuestionItem[]; // 10
  fillBlank: FillBlankItem[]; // 10
  spotError: SpotErrorItem[]; // 10
}

export interface GamePackage {
  id: string;
  title: string;
  gradeLevel: string;
  difficulty: 'Mudah' | 'Sedang' | 'Menantang';
  createdAt: string;
  updatedAt?: string;
  isBuiltIn?: boolean;
  materialBank: MaterialBank;
  games: GamePackageGames;
}

export type WizardStep = 1 | 2 | 3 | 4;

export interface AppSettings {
  customApiKey: string;
  speechRate: number;
  soundEnabled: boolean;
  defaultGradeLevel: string;
}
