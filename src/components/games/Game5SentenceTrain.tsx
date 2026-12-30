import React, { useState, useEffect } from 'react';
import { SentenceBuilderItem } from '../../types/gamePackage';
import { Pip } from '../Pip';
import { AudioButton } from '../AudioButton';
import { soundManager } from '../../utils/audio';
import confetti from 'canvas-confetti';
import { RotateCcw, ArrowRight, CheckCircle2 } from 'lucide-react';

interface Game5SentenceTrainProps {
  questions: SentenceBuilderItem[] | any[];
  onComplete: (score: number, correctCount: number) => void;
  onUpdateScore: (deltaScore: number) => void;
}

const FALLBACK_TRAIN_Q = {
  id: 'sb_fallback',
  words: ['I', 'can', 'swim'],
  scrambledWords: ['I', 'can', 'swim'],
  validSentences: ['I can swim'],
  indonesianMeaning: 'Saya bisa berenang.',
  explanation: 'Susunan yang tepat: "I can swim"',
  emoji: '⛵',
};

export const Game5SentenceTrain: React.FC<Game5SentenceTrainProps> = ({
  questions,
  onComplete,
  onUpdateScore,
}) => {
  const safeQuestions = Array.isArray(questions) && questions.length > 0 ? questions : [FALLBACK_TRAIN_Q];
  const [shuffledQuestions, setShuffledQuestions] = useState<any[]>(() => safeQuestions.slice(0, 10));
  const [currentIndex, setCurrentIndex] = useState(0);

  const getPoolWords = (q: any) => {
    const words: string[] = Array.isArray(q?.words) && q.words.length > 0
      ? q.words
      : (Array.isArray(q?.scrambledWords) && q.scrambledWords.length > 0 ? q.scrambledWords : ['I', 'can', 'swim']);
    let shuffled = [...words].sort(() => Math.random() - 0.5);
    if (shuffled.join(' ') === words.join(' ') && words.length > 1) {
      shuffled = shuffled.reverse();
    }
    return shuffled;
  };

  // Placed words on the train track: { word: string, poolIndex: number }
  const [placedWagons, setPlacedWagons] = useState<{ word: string; poolIndex: number }[]>([]);
  const [usedPoolIndices, setUsedPoolIndices] = useState<number[]>([]);
  const [poolWords, setPoolWords] = useState<string[]>(() => getPoolWords(safeQuestions[0]));
  const [isAnswered, setIsAnswered] = useState(false);
  const [isCorrect, setIsCorrect] = useState(false);
  const [correctCount, setCorrectCount] = useState(0);
  const [totalScore, setTotalScore] = useState(0);

  useEffect(() => {
    const list = safeQuestions.slice(0, 10);
    setShuffledQuestions(list);
    setCurrentIndex(0);
  }, [questions]);

  const currentQ = shuffledQuestions[currentIndex] || safeQuestions[0] || FALLBACK_TRAIN_Q;
  const meaningText = currentQ?.meaningId || currentQ?.indonesianMeaning || 'Susun kalimat berikut:';
  const rawWords: string[] = Array.isArray(currentQ?.words) && currentQ.words.length > 0
    ? currentQ.words
    : (Array.isArray(currentQ?.scrambledWords) && currentQ.scrambledWords.length > 0 ? currentQ.scrambledWords : ['I', 'can', 'swim']);
  const acceptedOrders: string[][] = currentQ?.acceptedOrders || (currentQ?.validSentences ? currentQ.validSentences.map((s: string) => s.split(' ')) : [rawWords]);
  const explanationText = currentQ?.explanationId || currentQ?.explanation || `Susunan yang benar: "${rawWords.join(' ')}"`;
  const primarySentence = rawWords.join(' ');

  useEffect(() => {
    if (currentQ) {
      setPoolWords(getPoolWords(currentQ));
      setPlacedWagons([]);
      setUsedPoolIndices([]);
      setIsAnswered(false);
      setIsCorrect(false);
    }
  }, [currentIndex, currentQ]);

  const totalWords = rawWords.length;
  const displayPoolWords = poolWords.length > 0 ? poolWords : rawWords;

  const handleTapPoolWagon = (word: string, poolIndex: number) => {
    if (isAnswered) return;
    if (usedPoolIndices.includes(poolIndex)) return;
    soundManager.playClick();

    const newPlaced = [...placedWagons, { word, poolIndex }];
    const newUsed = [...usedPoolIndices, poolIndex];

    setPlacedWagons(newPlaced);
    setUsedPoolIndices(newUsed);

    // If all words placed, check sentence validity
    if (newPlaced.length === totalWords) {
      const placedWords = newPlaced.map((w) => w.word);
      const placedString = placedWords.join(' ').toLowerCase().replace(/[.,?]/g, '').trim();

      const isValid = acceptedOrders.some((order) => {
        const orderString = order.join(' ').toLowerCase().replace(/[.,?]/g, '').trim();
        return placedString === orderString;
      }) || placedString === primarySentence.toLowerCase().replace(/[.,?]/g, '').trim();

      setIsAnswered(true);

      if (isValid) {
        setIsCorrect(true);
        soundManager.playCorrect();
        confetti({ particleCount: 50, spread: 60, origin: { y: 0.6 } });
        onUpdateScore(10);
        setTotalScore((prev) => prev + 10);
        setCorrectCount((prev) => prev + 1);
        soundManager.speakEnglish(primarySentence);
      } else {
        setIsCorrect(false);
        soundManager.playEncourage();
      }
    }
  };

  const handleRemovePlacedWagon = (placedIndex: number) => {
    if (isAnswered) return;
    soundManager.playClick();
    const wagonToRemove = placedWagons[placedIndex];
    setPlacedWagons((prev) => prev.filter((_, idx) => idx !== placedIndex));
    setUsedPoolIndices((prev) => prev.filter((idx) => idx !== wagonToRemove.poolIndex));
  };

  const handleResetWagons = () => {
    if (isAnswered) return;
    soundManager.playClick();
    setPlacedWagons([]);
    setUsedPoolIndices([]);
  };

  const handleNext = () => {
    soundManager.playClick();
    if (currentIndex + 1 < shuffledQuestions.length) {
      setCurrentIndex((prev) => prev + 1);
    } else {
      onComplete(totalScore, correctCount);
    }
  };

  return (
    <div className="flex flex-col items-center max-w-3xl mx-auto">
      {/* Target Meaning Header */}
      <div className="w-full bg-linear-to-b from-sky-50 to-white rounded-3xl border-2 border-sky-100 p-5 sm:p-7 text-center shadow-xs mb-6">
        <div className="text-5xl sm:text-6xl mb-2 animate-float-gentle select-none">
          {currentQ.emoji || '🚂'}
        </div>
        <div className="text-xs font-bold text-sky-700 uppercase tracking-widest mb-1">
          Arti Kalimat:
        </div>
        <h3 className="text-xl sm:text-2xl font-black text-slate-900 mb-3">
          &ldquo;{meaningText}&rdquo;
        </h3>

        {/* Listen Hint Button */}
        <div className="flex justify-center">
          <AudioButton
            textToSpeak={primarySentence}
            label="Dengar Contoh Kalimat"
            size="sm"
            variant="secondary"
          />
        </div>
      </div>

      {/* Railroad Track & Train Wagons */}
      <div className="w-full bg-slate-100/90 border-2 border-slate-200 rounded-3xl p-4 sm:p-6 mb-6 shadow-inner">
        <div className="flex items-center gap-2 mb-3">
          <span className="text-xl">🚂</span>
          <span className="text-xs font-bold text-slate-600 uppercase tracking-wider">
            Rel Kereta Kata (Sentuh gerbong untuk melepas):
          </span>
        </div>

        {/* Track Line */}
        <div className="relative pb-5">
          <div className="absolute bottom-2 left-0 right-0 h-2 bg-slate-400 rounded-full border-b-2 border-slate-600" />
          <div className="absolute bottom-4 left-0 right-0 flex justify-between px-2">
            {Array.from({ length: 16 }).map((_, i) => (
              <span key={i} className="w-1.5 h-3 bg-amber-800 rounded-xs" />
            ))}
          </div>

          {/* Locomotive + Placed Wagons Container */}
          <div className="relative z-10 flex flex-wrap items-center gap-2 sm:gap-3 min-h-[72px] pb-3">
            {/* Locomotive Engine */}
            <div className="h-14 sm:h-16 px-4 bg-gradient-to-b from-[#6FD3CF] to-[#52C5C1] border-2 border-[#39A09C] text-white rounded-2xl flex items-center justify-center font-black shadow-md select-none shrink-0">
              <span className="text-2xl mr-1">⛵</span>
              <span className="text-xs tracking-wider">PIP</span>
            </div>

            {/* Placed Word Wagons */}
            {placedWagons.map((wagon, idx) => (
              <button
                key={idx}
                type="button"
                disabled={isAnswered}
                onClick={() => handleRemovePlacedWagon(idx)}
                className={`h-14 sm:h-16 px-4 sm:px-5 rounded-2xl border-3 font-extrabold text-base sm:text-lg flex flex-col items-center justify-center transition-all cursor-pointer shadow-md select-none active:scale-95 ${
                  isAnswered
                    ? isCorrect
                      ? 'bg-emerald-100 border-emerald-500 text-emerald-950'
                      : 'bg-amber-100 border-amber-500 text-amber-950'
                    : 'bg-white hover:bg-sky-50 border-sky-400 text-sky-950'
                }`}
                title="Sentuh untuk melepaskan gerbong ini"
              >
                <span>{wagon.word}</span>
                <span className="text-[10px] text-slate-400 font-normal">gerbong {idx + 1}</span>
              </button>
            ))}

            {/* Empty Wagon Slots if remaining */}
            {Array.from({ length: Math.max(0, totalWords - placedWagons.length) }).map((_, slotIdx) => (
              <div
                key={slotIdx}
                className="h-14 sm:h-16 px-4 rounded-2xl border-2 border-dashed border-slate-300 text-slate-400 flex items-center justify-center text-xs font-semibold"
              >
                + Gerbong
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Available Word Wagon Choices */}
      <div className="w-full flex flex-col items-center mb-6">
        <div className="text-xs font-bold text-slate-600 mb-2">
          Sentuh kata di bawah untuk memasang ke gerbong kereta:
        </div>

        <div className="flex flex-wrap items-center justify-center gap-2.5 sm:gap-3.5">
          {displayPoolWords.map((word, idx) => {
            const isUsed = usedPoolIndices.includes(idx);
            const wagonColors = [
              'bg-amber-100 hover:bg-amber-200 border-amber-400 text-amber-950',
              'bg-sky-100 hover:bg-sky-200 border-sky-400 text-sky-950',
              'bg-emerald-100 hover:bg-emerald-200 border-emerald-400 text-emerald-950',
              'bg-purple-100 hover:bg-purple-200 border-purple-400 text-purple-950',
            ];
            const colorClass = wagonColors[idx % wagonColors.length];

            return (
              <button
                key={idx}
                type="button"
                disabled={isUsed || isAnswered}
                onClick={() => handleTapPoolWagon(word, idx)}
                className={`min-h-[52px] px-5 py-2.5 rounded-2xl border-3 font-black text-base sm:text-lg flex items-center justify-center transition-all cursor-pointer btn-bouncy select-none ${
                  isUsed
                    ? 'opacity-25 scale-90 border-dashed cursor-not-allowed'
                    : `${colorClass} shadow-md hover:scale-105`
                }`}
              >
                <span>{word}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Reset Button */}
      {!isAnswered && (
        <div className="mb-6">
          <button
            type="button"
            onClick={handleResetWagons}
            disabled={placedWagons.length === 0}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs cursor-pointer active:scale-95 disabled:opacity-40"
          >
            <RotateCcw size={14} />
            <span>Kosongkan Rel</span>
          </button>
        </div>
      )}

      {/* Answer Feedback Card */}
      {isAnswered && (
        <div className="w-full bg-amber-50/90 border-2 border-amber-300 rounded-2xl p-4 sm:p-5 animate-in fade-in duration-200">
          <div className="flex items-start gap-3">
            <Pip
              size="sm"
              mood={isCorrect ? 'cheering' : 'thinking'}
              showSpeechBubble={false}
            />
            <div className="flex-1">
              <div className="text-xs font-bold text-[#1F4E6B] uppercase tracking-wider mb-1 flex items-center gap-1.5">
                <CheckCircle2 size={16} className={isCorrect ? 'text-emerald-600' : 'text-amber-600'} />
                <span>{isCorrect ? 'Hebat, Kapal Kata Berlayar!' : 'Susunan yang Tepat:'}</span>
              </div>
              <p className="text-lg font-black text-slate-900">
                {primarySentence}
              </p>
              <p className="text-xs font-semibold text-slate-700 mt-1">
                {explanationText}
              </p>
            </div>
          </div>

          <div className="mt-4 flex justify-end">
            <button
              type="button"
              onClick={handleNext}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-2xl bg-amber-400 hover:bg-amber-300 text-amber-950 font-black text-sm border-2 border-amber-500 shadow-md active:translate-y-0.5 cursor-pointer"
            >
              <span>{currentIndex + 1 < shuffledQuestions.length ? 'Soal Berikutnya' : 'Lihat Hasil'}</span>
              <ArrowRight size={18} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
