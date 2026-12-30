import React, { useState, useEffect } from 'react';
import { WordScrambleItem } from '../../types/gamePackage';
import { Pip } from '../Pip';
import { AudioButton } from '../AudioButton';
import { soundManager } from '../../utils/audio';
import confetti from 'canvas-confetti';
import { Delete, RotateCcw, ArrowRight, CheckCircle2 } from 'lucide-react';

interface Game4WordScrambleProps {
  questions: WordScrambleItem[] | any[];
  onComplete: (score: number, correctCount: number) => void;
  onUpdateScore: (deltaScore: number) => void;
}

function scrambleWordLetters(word: string): string[] {
  const letters = word.replace(/[^a-zA-Z]/g, '').toUpperCase().split('');
  if (letters.length <= 1) return letters;
  let scrambled = [...letters];
  let tries = 0;
  while (tries < 10 && scrambled.join('') === letters.join('')) {
    scrambled = scrambled.sort(() => Math.random() - 0.5);
    tries++;
  }
  return scrambled;
}

const FALLBACK_SCRAMBLE_Q = {
  id: 'scr_fallback',
  answer: 'SWIM',
  meaningId: 'Berenang',
  emoji: '🏊',
  targetWord: 'SWIM',
  indonesianMeaning: 'Berenang',
  scrambledLetters: ['W', 'S', 'M', 'I'],
  explanation: 'Kata yang benar adalah "SWIM".',
};

export const Game4WordScramble: React.FC<Game4WordScrambleProps> = ({
  questions,
  onComplete,
  onUpdateScore,
}) => {
  const safeQuestions = Array.isArray(questions) && questions.length > 0 ? questions : [FALLBACK_SCRAMBLE_Q];
  const [shuffledQuestions, setShuffledQuestions] = useState<any[]>(() => safeQuestions.slice(0, 10));
  const [currentIndex, setCurrentIndex] = useState(0);

  const getPoolForQuestion = (q: any) => {
    const raw = (q?.answer || q?.targetWord || 'SWIM').toUpperCase().trim();
    const clean = raw.replace(/[^a-zA-Z]/g, '') || 'SWIM';
    if (Array.isArray(q?.scrambledLetters) && q.scrambledLetters.length >= 2) {
      return [...q.scrambledLetters];
    }
    return scrambleWordLetters(clean);
  };

  // Placed letter objects: { letter: string, poolIndex: number }
  const [placedLetters, setPlacedLetters] = useState<
    { letter: string; poolIndex: number }[]
  >([]);
  const [usedPoolIndices, setUsedPoolIndices] = useState<number[]>([]);
  const [scrambledPool, setScrambledPool] = useState<string[]>(() =>
    getPoolForQuestion(safeQuestions[0])
  );
  const [isAnswered, setIsAnswered] = useState(false);
  const [isCorrect, setIsCorrect] = useState(false);
  const [correctCount, setCorrectCount] = useState(0);
  const [totalScore, setTotalScore] = useState(0);

  useEffect(() => {
    const list = safeQuestions.slice(0, 10);
    setShuffledQuestions(list);
    setCurrentIndex(0);
  }, [questions]);

  const currentQ = shuffledQuestions[currentIndex] || safeQuestions[0] || FALLBACK_SCRAMBLE_Q;
  const rawTarget = (currentQ?.answer || currentQ?.targetWord || 'SWIM').toUpperCase().trim();
  const targetWord = rawTarget.replace(/[^a-zA-Z]/g, '') || 'SWIM';
  const meaningText = currentQ?.meaningId || currentQ?.indonesianMeaning || 'Berenang';
  const explanationText = currentQ?.explanationId || currentQ?.explanation || `Ejaannya adalah ${targetWord}.`;

  // On question change, prepare scrambled letters
  useEffect(() => {
    if (currentQ) {
      const letters = getPoolForQuestion(currentQ);
      setScrambledPool(letters);
      setPlacedLetters([]);
      setUsedPoolIndices([]);
      setIsAnswered(false);
      setIsCorrect(false);
    }
  }, [currentIndex, currentQ]);

  const targetLen = targetWord.length;
  const effectivePool = scrambledPool.length > 0 ? scrambledPool : scrambleWordLetters(targetWord);

  const handleTapPoolLetter = (letter: string, poolIndex: number) => {
    if (isAnswered) return;
    if (usedPoolIndices.includes(poolIndex)) return;
    soundManager.playClick();

    const newPlaced = [...placedLetters, { letter, poolIndex }];
    const newUsed = [...usedPoolIndices, poolIndex];

    setPlacedLetters(newPlaced);
    setUsedPoolIndices(newUsed);

    // If word is completely filled, check it!
    if (newPlaced.length === targetLen) {
      const assembledWord = newPlaced.map((p) => p.letter).join('');
      setIsAnswered(true);

      if (assembledWord.toUpperCase() === targetWord.toUpperCase()) {
        setIsCorrect(true);
        soundManager.playCorrect();
        confetti({ particleCount: 50, spread: 60, origin: { y: 0.6 } });
        onUpdateScore(10);
        setTotalScore((prev) => prev + 10);
        setCorrectCount((prev) => prev + 1);
        soundManager.speakEnglish(targetWord);
      } else {
        setIsCorrect(false);
        soundManager.playEncourage();
      }
    }
  };

  const handleBackspace = () => {
    if (isAnswered || placedLetters.length === 0) return;
    soundManager.playClick();
    const lastItem = placedLetters[placedLetters.length - 1];
    setPlacedLetters((prev) => prev.slice(0, -1));
    setUsedPoolIndices((prev) => prev.filter((idx) => idx !== lastItem.poolIndex));
  };

  const handleResetLetters = () => {
    if (isAnswered) return;
    soundManager.playClick();
    setPlacedLetters([]);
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

  // Pastel balloon palette
  const balloonColors = [
    'bg-rose-100 hover:bg-rose-200 border-rose-300 text-rose-900',
    'bg-sky-100 hover:bg-sky-200 border-sky-300 text-sky-900',
    'bg-amber-100 hover:bg-amber-200 border-amber-300 text-amber-900',
    'bg-emerald-100 hover:bg-emerald-200 border-emerald-300 text-emerald-950',
    'bg-purple-100 hover:bg-purple-200 border-purple-300 text-purple-900',
  ];

  return (
    <div className="flex flex-col items-center max-w-2xl mx-auto">
      {/* Question Card */}
      <div className="w-full bg-linear-to-b from-sky-50 to-white rounded-3xl border-2 border-sky-100 p-5 sm:p-7 text-center shadow-xs mb-6">
        <div className="text-6xl sm:text-7xl mb-3 animate-float-gentle select-none">
          {currentQ.emoji || '🔤'}
        </div>
        <h3 className="text-xl sm:text-2xl font-black text-slate-800 mb-1">
          {meaningText}
        </h3>
        <p className="text-xs text-slate-500 font-semibold mb-3">
          Susun {targetLen} huruf untuk membentuk kata bahasa Inggris!
        </p>

        {/* Listen Hint Button */}
        <div className="flex justify-center">
          <AudioButton
            textToSpeak={targetWord}
            label="Petunjuk Suara Kata"
            size="sm"
            variant="secondary"
          />
        </div>
      </div>

      {/* Target Word Slots */}
      <div className="w-full flex items-center justify-center gap-2 sm:gap-3 mb-6 min-h-[64px] flex-wrap">
        {Array.from({ length: targetLen }).map((_, slotIdx) => {
          const placed = placedLetters[slotIdx];
          return (
            <div
              key={slotIdx}
              className={`w-12 h-14 sm:w-14 sm:h-16 rounded-2xl border-3 flex items-center justify-center font-black text-2xl sm:text-3xl transition-all shadow-inner ${
                placed
                  ? isAnswered
                    ? isCorrect
                      ? 'bg-emerald-100 border-emerald-500 text-emerald-950 scale-105'
                      : 'bg-amber-100 border-amber-500 text-amber-950'
                    : 'bg-white border-sky-400 text-sky-950 scale-102'
                  : 'bg-slate-100/80 border-dashed border-slate-300 text-slate-400'
              }`}
            >
              {placed ? placed.letter : ''}
            </div>
          );
        })}
      </div>

      {/* Scrambled Letter Balloon Buttons */}
      <div className="w-full flex flex-wrap items-center justify-center gap-2.5 sm:gap-3.5 mb-6">
        {effectivePool.map((letter, idx) => {
          const isUsed = usedPoolIndices.includes(idx);
          const colorClass = balloonColors[idx % balloonColors.length];

          return (
            <button
              key={idx}
              type="button"
              disabled={isUsed || isAnswered}
              onClick={() => handleTapPoolLetter(letter, idx)}
              className={`w-14 h-14 sm:w-16 sm:h-16 rounded-3xl border-3 font-black text-2xl sm:text-3xl flex items-center justify-center transition-all cursor-pointer btn-bouncy select-none ${
                isUsed
                  ? 'opacity-20 scale-90 border-dashed'
                  : `${colorClass} shadow-md hover:scale-105`
              }`}
            >
              {letter}
            </button>
          );
        })}
      </div>

      {/* Controls: Backspace & Reset */}
      {!isAnswered && (
        <div className="flex items-center gap-3 mb-6">
          <button
            type="button"
            onClick={handleBackspace}
            disabled={placedLetters.length === 0}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs cursor-pointer active:scale-95 disabled:opacity-40"
          >
            <Delete size={16} />
            <span>Hapus Huruf (⌫)</span>
          </button>
          <button
            type="button"
            onClick={handleResetLetters}
            disabled={placedLetters.length === 0}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs cursor-pointer active:scale-95 disabled:opacity-40"
          >
            <RotateCcw size={16} />
            <span>Ulangi Susunan</span>
          </button>
        </div>
      )}

      {/* Feedback Card */}
      {isAnswered && (
        <div className="w-full bg-amber-50/90 border-2 border-amber-300 rounded-2xl p-4 sm:p-5 animate-in fade-in duration-200">
          <div className="flex items-start gap-3">
            <Pip
              size="sm"
              mood={isCorrect ? 'cheering' : 'thinking'}
              showSpeechBubble={false}
            />
            <div className="flex-1">
              <div className="text-xs font-bold text-amber-900 uppercase tracking-wider mb-1 flex items-center gap-1.5">
                <CheckCircle2 size={16} className={isCorrect ? 'text-emerald-600' : 'text-amber-600'} />
                <span>{isCorrect ? 'Hebat, Kata Tersusun Benar!' : 'Kata yang Benar:'}</span>
              </div>
              <p className="text-base font-extrabold text-slate-900">
                {targetWord}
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
