import React, { useState, useEffect } from 'react';
import { McqQuestion } from '../../types/gamePackage';
import { Pip } from '../Pip';
import { AudioButton } from '../AudioButton';
import { soundManager } from '../../utils/audio';
import confetti from 'canvas-confetti';
import { ArrowRight, CheckCircle2, Info } from 'lucide-react';

interface Game1QuizProps {
  questions: McqQuestion[];
  onComplete: (score: number, correctCount: number) => void;
  onUpdateScore: (deltaScore: number) => void;
}

const FALLBACK_QUIZ_Q: McqQuestion = {
  id: 'mcq_fallback',
  prompt: 'Apa arti dari kata "swim"?',
  emoji: '🏊',
  options: ['Berenang', 'Berlari', 'Melompat'],
  answerIndex: 0,
  explanationId: '"Swim" artinya adalah berenang.',
  audioText: 'swim',
};

export const Game1Quiz: React.FC<Game1QuizProps> = ({
  questions,
  onComplete,
  onUpdateScore,
}) => {
  const safeQuestions = Array.isArray(questions) && questions.length > 0 ? questions : [FALLBACK_QUIZ_Q];
  const [shuffledQuestions, setShuffledQuestions] = useState<McqQuestion[]>(() => safeQuestions.slice(0, 10));
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [isAnswered, setIsAnswered] = useState(false);
  const [correctCount, setCorrectCount] = useState(0);
  const [totalScore, setTotalScore] = useState(0);

  // Shuffle questions order on mount/start
  useEffect(() => {
    const list = safeQuestions.slice(0, 10);
    setShuffledQuestions(list);
    setCurrentIndex(0);
    setSelectedOption(null);
    setIsAnswered(false);
  }, [questions]);

  const currentQ = shuffledQuestions[currentIndex] || safeQuestions[0] || FALLBACK_QUIZ_Q;
  const questionText = currentQ.prompt || (currentQ as any).question || 'Choose the correct answer:';
  const correctIdx = typeof currentQ.answerIndex === 'number' ? currentQ.answerIndex : (currentQ as any).correctIndex ?? 0;
  const explanationText = currentQ.explanationId || (currentQ as any).explanation || 'Jawaban ini tepat sesuai materi!';
  const audioText = currentQ.audioText || questionText;

  const handleSelectOption = (index: number) => {
    if (isAnswered) return;
    setSelectedOption(index);
    setIsAnswered(true);

    const isCorrect = index === correctIdx;
    if (isCorrect) {
      soundManager.playCorrect();
      confetti({ particleCount: 50, spread: 60, origin: { y: 0.6 } });
      onUpdateScore(10);
      setTotalScore((prev) => prev + 10);
      setCorrectCount((prev) => prev + 1);
    } else {
      soundManager.playEncourage();
    }
  };

  const handleNext = () => {
    soundManager.playClick();
    if (currentIndex + 1 < shuffledQuestions.length) {
      setCurrentIndex((prev) => prev + 1);
      setSelectedOption(null);
      setIsAnswered(false);
    } else {
      onComplete(totalScore, correctCount);
    }
  };

  const optionBgColors = [
    'hover:bg-amber-50 border-amber-300 text-amber-950',
    'hover:bg-sky-50 border-sky-300 text-sky-950',
    'hover:bg-emerald-50 border-emerald-300 text-emerald-950',
  ];

  return (
    <div className="flex flex-col items-center max-w-2xl mx-auto">
      {/* Question Card */}
      <div className="w-full bg-linear-to-b from-sky-50 to-white rounded-3xl border-2 border-sky-100 p-6 sm:p-8 text-center shadow-xs mb-6">
        <div className="text-6xl sm:text-7xl mb-4 select-none animate-float-gentle">
          {currentQ.emoji || '🦉'}
        </div>

        <h3 className="text-xl sm:text-2xl font-black text-slate-800 mb-3">
          {questionText}
        </h3>

        <div className="flex justify-center">
          <AudioButton
            textToSpeak={audioText}
            label="Dengarkan Suara"
            variant="secondary"
            size="md"
          />
        </div>
      </div>

      {/* 3 Large Option Buttons */}
      <div className="w-full flex flex-col gap-3.5 mb-6">
        {(Array.isArray(currentQ?.options) && currentQ.options.length >= 2 ? currentQ.options : ['A', 'B', 'C']).map((option, idx) => {
          let stateStyle = 'bg-white shadow-xs';
          let icon = null;

          if (isAnswered) {
            if (idx === correctIdx) {
              stateStyle = 'bg-emerald-100 border-emerald-500 text-emerald-950 ring-2 ring-emerald-400';
              icon = <CheckCircle2 className="text-emerald-600 shrink-0" size={24} />;
            } else if (selectedOption === idx) {
              stateStyle = 'bg-amber-100 border-amber-400 text-amber-950';
            } else {
              stateStyle = 'bg-slate-50 opacity-60';
            }
          }

          return (
            <button
              key={idx}
              type="button"
              disabled={isAnswered}
              onClick={() => handleSelectOption(idx)}
              className={`w-full min-h-[58px] px-6 py-3.5 rounded-2xl border-3 font-bold text-base sm:text-lg flex items-center justify-between text-left transition-all cursor-pointer btn-bouncy ${optionBgColors[idx % 3]} ${stateStyle}`}
            >
              <div className="flex items-center gap-3">
                <span className="w-8 h-8 rounded-xl bg-slate-100 border border-slate-300 flex items-center justify-center text-xs font-black text-slate-700 shrink-0">
                  {String.fromCharCode(65 + idx)}
                </span>
                <span>{option}</span>
              </div>
              {icon}
            </button>
          );
        })}
      </div>

      {/* Answer Feedback / Explanation */}
      {isAnswered && (
        <div className="w-full bg-amber-50/90 border-2 border-amber-300 rounded-2xl p-4 sm:p-5 mb-4 animate-in fade-in duration-200">
          <div className="flex items-start gap-3">
            <Pip
              size="sm"
              mood={selectedOption === correctIdx ? 'cheering' : 'thinking'}
              showSpeechBubble={false}
            />
            <div className="flex-1">
              <div className="text-xs font-bold text-[#1F4E6B] uppercase tracking-wider mb-1 flex items-center gap-1.5">
                <Info size={14} />
                <span>
                  {selectedOption === correctIdx ? 'Hebat Sekali! 🌊🦪' : 'Penjelasan Pip:'}
                </span>
              </div>
              <p className="text-sm font-semibold text-slate-800">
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
