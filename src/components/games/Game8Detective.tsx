import React, { useState } from 'react';
import { DetectiveQuestion } from '../../types/game';
import { Pip } from '../Pip';
import { AudioButton } from '../AudioButton';
import { soundManager } from '../../utils/audio';
import confetti from 'canvas-confetti';
import { ThumbsUp, Search, CheckCircle2, ArrowRight } from 'lucide-react';

interface Game8DetectiveProps {
  questions: DetectiveQuestion[];
  onComplete: (score: number, correctCount: number) => void;
  onUpdateScore: (deltaScore: number) => void;
}

const FALLBACK_DETECTIVE_Q: DetectiveQuestion = {
  id: 'se_fallback',
  gameId: 8,
  worldId: 'where',
  emoji: '🔍',
  statement: 'I can swim.',
  isTrue: true,
  correctionOptions: ['I can swim.', 'I can swimming.'],
  correctionCorrectIndex: 0,
  explanation: 'Kalimat ini sudah benar dan tepat.',
};

export const Game8Detective: React.FC<Game8DetectiveProps> = ({
  questions,
  onComplete,
  onUpdateScore,
}) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const safeQuestions = Array.isArray(questions) && questions.length > 0 ? questions : [FALLBACK_DETECTIVE_Q];
  const currentQ = safeQuestions[currentIndex] || safeQuestions[0] || FALLBACK_DETECTIVE_Q;

  // Stage 1: Judged true or weird
  const [userJudgedTrue, setUserJudgedTrue] = useState<boolean | null>(null);
  // Stage 2: If sentence was weird, chosen correction option index
  const [selectedCorrection, setSelectedCorrection] = useState<number | null>(null);

  const [isAnswered, setIsAnswered] = useState(false);
  const [isFullyCorrect, setIsFullyCorrect] = useState(false);
  const [correctCount, setCorrectCount] = useState(0);
  const [totalScore, setTotalScore] = useState(0);

  const handleJudge = (isUserTrue: boolean) => {
    if (userJudgedTrue !== null) return;
    setUserJudgedTrue(isUserTrue);
    soundManager.playClick();

    if (currentQ.isTrue) {
      // The sentence is actually true!
      setIsAnswered(true);
      if (isUserTrue) {
        setIsFullyCorrect(true);
        soundManager.playCorrect();
        confetti({ particleCount: 50, spread: 60, origin: { y: 0.6 } });
        onUpdateScore(10);
        setTotalScore((prev) => prev + 10);
        setCorrectCount((prev) => prev + 1);
        soundManager.speakEnglish(currentQ.statement);
      } else {
        setIsFullyCorrect(false);
        soundManager.playEncourage();
      }
    } else {
      // The sentence is actually false/weird!
      if (!isUserTrue) {
        // Child correctly identified it's weird! Now ask to pick correct fix
        soundManager.playClick();
      } else {
        // Child thought it was true, but it's weird
        setIsAnswered(true);
        setIsFullyCorrect(false);
        soundManager.playEncourage();
      }
    }
  };

  const handleSelectCorrection = (correctionIdx: number) => {
    if (isAnswered) return;
    setSelectedCorrection(correctionIdx);
    setIsAnswered(true);

    const isFixCorrect = correctionIdx === (currentQ.correctionCorrectIndex ?? 0);
    if (isFixCorrect) {
      setIsFullyCorrect(true);
      soundManager.playCorrect();
      confetti({ particleCount: 50, spread: 60, origin: { y: 0.6 } });
      onUpdateScore(10);
      setTotalScore((prev) => prev + 10);
      setCorrectCount((prev) => prev + 1);
      if (currentQ.correctionOptions) {
        soundManager.speakEnglish(currentQ.correctionOptions[correctionIdx]);
      }
    } else {
      setIsFullyCorrect(false);
      soundManager.playEncourage();
    }
  };

  const handleNext = () => {
    soundManager.playClick();
    if (currentIndex + 1 < safeQuestions.length) {
      setCurrentIndex((prev) => prev + 1);
      setUserJudgedTrue(null);
      setSelectedCorrection(null);
      setIsAnswered(false);
      setIsFullyCorrect(false);
    } else {
      onComplete(totalScore, correctCount);
    }
  };

  return (
    <div className="flex flex-col items-center max-w-2xl mx-auto">
      {/* Detective Investigation Card */}
      <div className="w-full bg-linear-to-b from-amber-50/80 via-white to-amber-50/50 rounded-3xl border-3 border-amber-300 p-6 sm:p-8 text-center shadow-md mb-6">
        <div className="flex items-center justify-center gap-2 text-xs font-bold text-amber-900 uppercase tracking-widest mb-3">
          <span>🔍 Misi Detektif</span>
          <span>·</span>
          <span>Periksa Kalimat Ini:</span>
        </div>

        <div className="text-6xl sm:text-7xl mb-3 animate-float-gentle select-none">
          {currentQ.emoji}
        </div>

        {/* Statement to investigate */}
        <div className="bg-amber-100/70 border-2 border-amber-300 rounded-2xl p-4 sm:p-5 mb-4 inline-block w-full max-w-lg">
          <p className="text-2xl sm:text-3xl font-black text-slate-900">
            &ldquo;{currentQ.statement}&rdquo;
          </p>
        </div>

        {/* Audio helper */}
        <div className="flex justify-center">
          <AudioButton
            textToSpeak={currentQ.statement}
            label="Dengar Kalimat Ini"
            size="sm"
            variant="secondary"
          />
        </div>
      </div>

      {/* Stage 1: Benar or Ada yang aneh */}
      <div className="w-full mb-6">
        <div className="text-center text-xs font-bold text-slate-600 mb-3">
          Apakah susunan kalimat di atas sudah benar?
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          {/* Benar Button */}
          <button
            type="button"
            disabled={userJudgedTrue !== null}
            onClick={() => handleJudge(true)}
            className={`min-h-[58px] px-6 py-4 rounded-2xl border-3 font-black text-lg flex items-center justify-center gap-3 transition-all cursor-pointer btn-bouncy select-none ${
              userJudgedTrue === true
                ? 'bg-emerald-100 border-emerald-500 text-emerald-950 ring-2 ring-emerald-400'
                : 'bg-white hover:bg-emerald-50 border-emerald-400 text-emerald-900 shadow-md'
            }`}
          >
            <ThumbsUp size={24} className="text-emerald-600" />
            <span>👍 Sudah Benar!</span>
          </button>

          {/* Ada yang aneh Button */}
          <button
            type="button"
            disabled={userJudgedTrue !== null}
            onClick={() => handleJudge(false)}
            className={`min-h-[58px] px-6 py-4 rounded-2xl border-3 font-black text-lg flex items-center justify-center gap-3 transition-all cursor-pointer btn-bouncy select-none ${
              userJudgedTrue === false
                ? 'bg-amber-100 border-amber-500 text-amber-950 ring-2 ring-amber-400'
                : 'bg-white hover:bg-amber-50 border-amber-400 text-amber-900 shadow-md'
            }`}
          >
            <Search size={24} className="text-amber-600" />
            <span>🔎 Ada yang Aneh!</span>
          </button>
        </div>
      </div>

      {/* Stage 2: If child selected "Ada yang aneh" and sentence is indeed false, ask to pick fix */}
      {userJudgedTrue === false && !currentQ.isTrue && currentQ.correctionOptions && (
        <div className="w-full bg-amber-50 border-2 border-amber-300 rounded-2xl p-4 sm:p-5 mb-6 animate-in fade-in duration-200">
          <div className="text-xs font-bold text-amber-900 uppercase tracking-wider mb-2">
            🕵️ Tepat! Ada yang aneh. Mana perbaikan yang benar?
          </div>

          <div className="flex flex-col gap-2.5">
            {currentQ.correctionOptions.map((opt, optIdx) => {
              let btnStyle = 'bg-white hover:bg-amber-100 border-amber-300 text-slate-800';
              if (isAnswered) {
                if (optIdx === (currentQ.correctionCorrectIndex ?? 0)) {
                  btnStyle = 'bg-emerald-100 border-emerald-500 text-emerald-950 ring-2 ring-emerald-400';
                } else if (selectedCorrection === optIdx) {
                  btnStyle = 'bg-amber-100 border-amber-400 text-amber-900';
                } else {
                  btnStyle = 'bg-slate-50 opacity-50';
                }
              }

              return (
                <button
                  key={optIdx}
                  type="button"
                  disabled={isAnswered}
                  onClick={() => handleSelectCorrection(optIdx)}
                  className={`w-full min-h-[50px] px-5 py-3 rounded-xl border-2 font-bold text-left flex items-center justify-between cursor-pointer active:scale-98 transition-all ${btnStyle}`}
                >
                  <span className="text-base">{opt}</span>
                  {isAnswered && optIdx === (currentQ.correctionCorrectIndex ?? 0) && (
                    <CheckCircle2 size={20} className="text-emerald-600 shrink-0" />
                  )}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Feedback Card */}
      {isAnswered && (
        <div className="w-full bg-amber-50/90 border-2 border-amber-300 rounded-2xl p-4 sm:p-5 animate-in fade-in duration-200">
          <div className="flex items-start gap-3">
            <Pip
              size="sm"
              mood={isFullyCorrect ? 'cheering' : 'thinking'}
              showSpeechBubble={false}
            />
            <div className="flex-1">
              <div className="text-xs font-bold text-[#1F4E6B] uppercase tracking-wider mb-1 flex items-center gap-1.5">
                <CheckCircle2 size={16} className={isFullyCorrect ? 'text-emerald-600' : 'text-amber-600'} />
                <span>{isFullyCorrect ? 'Analisis Detektif Berhasil! 🌊🦪' : 'Catatan Penyelam Detektif Pip:'}</span>
              </div>
              <p className="text-sm font-semibold text-slate-800">
                {currentQ.explanation}
              </p>
            </div>
          </div>

          <div className="mt-4 flex justify-end">
            <button
              type="button"
              onClick={handleNext}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-2xl bg-amber-400 hover:bg-amber-300 text-amber-950 font-black text-sm border-2 border-amber-500 shadow-md active:translate-y-0.5 cursor-pointer"
            >
              <span>{currentIndex + 1 < questions.length ? 'Soal Berikutnya' : 'Lihat Hasil'}</span>
              <ArrowRight size={18} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
