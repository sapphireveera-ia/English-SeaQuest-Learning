import React, { useState } from 'react';
import { X, ArrowRight, RotateCcw, Award, Star, Users } from 'lucide-react';
import { GameStationInfo } from '../../types/game';
import { Pip } from '../Pip';
import { soundManager } from '../../utils/audio';
import confetti from 'canvas-confetti';
import { BRAND } from '../../config/brand';

interface GameModalWrapperProps {
  station: GameStationInfo;
  currentQuestionIndex: number;
  totalQuestions: number;
  score: number;
  onExit: () => void;
  onRestart: () => void;
  onNextGame?: () => void;
  hasNextGame?: boolean;
  isCompleted: boolean;
  correctAnswersCount: number;
  onOpenStudentModal?: () => void;
  children: React.ReactNode;
}

export const GameModalWrapper: React.FC<GameModalWrapperProps> = ({
  station,
  currentQuestionIndex,
  totalQuestions,
  score,
  onExit,
  onRestart,
  onNextGame,
  hasNextGame = false,
  isCompleted,
  correctAnswersCount,
  onOpenStudentModal,
  children,
}) => {
  const [hasStarted, setHasStarted] = useState(false);

  // Calculate stars: 9-10 = 3 stars, 6-8 = 2 stars, <6 = 1 star
  const getStars = () => {
    if (correctAnswersCount >= 9) return 3;
    if (correctAnswersCount >= 6) return 2;
    return 1;
  };

  const stars = getStars();

  const handleStart = () => {
    soundManager.playClick();
    setHasStarted(true);
  };

  // Trigger celebration confetti on game completion
  React.useEffect(() => {
    if (isCompleted) {
      soundManager.playVictory();
      confetti({
        particleCount: 100,
        spread: 80,
        origin: { y: 0.5 },
      });
    }
  }, [isCompleted]);

  // Intro Screen
  if (!hasStarted) {
    return (
      <div className="max-w-3xl mx-auto my-6 px-4">
        <div className="bg-white/95 rounded-3xl border-3 border-[#9BE8E4] p-6 sm:p-8 shadow-xl text-center relative overflow-hidden">
          <div className="flex items-center justify-between mb-4">
            <span className="text-xs bg-[#BFE6FF] text-[#1F4E6B] font-extrabold px-3 py-1 rounded-full border border-[#8ECDF5]">
              Stasiun {station.id} · {station.worldFocus}
            </span>
            <div className="flex items-center gap-2">
              {onOpenStudentModal && (
                <button
                  type="button"
                  onClick={onOpenStudentModal}
                  title="Ganti peserta atau mulai sesi murid baru dari awal"
                  className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-sky-50 hover:bg-sky-100 text-[#1F4E6B] text-xs font-bold border border-sky-200 cursor-pointer"
                >
                  <Users size={14} />
                  <span>Ganti Murid</span>
                </button>
              )}
              <button
                type="button"
                onClick={onExit}
                className="p-2 rounded-full bg-slate-100 hover:bg-slate-200 text-[#1F4E6B] transition-colors cursor-pointer"
                title="Kembali ke Peta"
              >
                <X size={20} />
              </button>
            </div>
          </div>

          <div className="text-5xl sm:text-6xl mb-3 animate-float-gentle select-none">{station.icon}</div>
          <h2 className="text-2xl sm:text-3xl font-black text-[#1F4E6B] mb-2">
            {station.title}
          </h2>
          <p className="text-sm sm:text-base text-[#4A7694] font-medium max-w-lg mx-auto mb-6">
            {station.description}
          </p>

          {/* Pip mascot briefing */}
          <div className="bg-[#EBF7FF] border-2 border-[#9BE8E4] rounded-2xl p-4 sm:p-5 mb-6 text-left max-w-xl mx-auto flex items-start gap-4">
            <Pip size="sm" mood="cheering" className="shrink-0" showSpeechBubble={false} />
            <div>
              <div className="text-xs font-black uppercase text-[#1F4E6B] tracking-wider mb-1 flex items-center gap-1.5">
                <span>Petunjuk dari Pip:</span>
              </div>
              <p className="text-sm text-[#1F4E6B] font-bold mb-2">
                {station.instructions}
              </p>
              <div className="text-xs bg-white/95 border border-[#9BE8E4] rounded-xl px-3 py-2 text-[#1F4E6B] font-medium shadow-2xs">
                💡 {station.example}
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={handleStart}
            className="w-full sm:w-auto px-10 py-4 bg-gradient-to-r from-[#6FD3CF] to-[#9BE8E4] hover:from-[#52C5C1] hover:to-[#86DFDB] text-[#1F4E6B] font-black text-lg rounded-2xl border-2 border-[#52C5C1] shadow-lg active:translate-y-1 cursor-pointer transition-transform hover:scale-102"
          >
            🚀 Mulai Menyelam! (10 Soal)
          </button>
        </div>
      </div>
    );
  }

  // Completion Screen
  if (isCompleted) {
    return (
      <div className="max-w-2xl mx-auto my-6 px-4">
        <div className="bg-white/95 rounded-3xl border-3 border-[#9BE8E4] p-6 sm:p-8 shadow-2xl text-center relative overflow-hidden">
          <div className="w-16 h-16 rounded-full bg-[#FFE9A8] border-2 border-[#E5C358] flex items-center justify-center text-3xl mx-auto mb-3 shadow-xs">
            🏆
          </div>

          <h2 className="text-2xl sm:text-3xl font-black text-[#1F4E6B] mb-1">
            Luar Biasa, Berhasil!
          </h2>
          <p className="text-sm text-[#4A7694] font-medium mb-6">
            Kamu telah menyelesaikan Stasiun {station.id}: <strong>{station.title}</strong>
          </p>

          {/* Star Display */}
          <div className="flex items-center justify-center gap-3 mb-6">
            {[1, 2, 3].map((starIdx) => (
              <div
                key={starIdx}
                className={`transition-all duration-300 transform ${
                  starIdx <= stars ? 'scale-110' : 'opacity-30 grayscale'
                }`}
              >
                <span className="text-4xl sm:text-5xl">⭐</span>
              </div>
            ))}
          </div>

          {/* Score Box */}
          <div className="bg-[#EBF7FF] border-2 border-[#9BE8E4] rounded-2xl p-4 max-w-sm mx-auto mb-6 flex justify-around items-center">
            <div>
              <span className="text-xs font-bold text-[#4A7694] uppercase tracking-wider block">
                Jawaban Tepat
              </span>
              <span className="text-2xl sm:text-3xl font-black text-[#1F4E6B] font-mono">
                {correctAnswersCount} / {totalQuestions}
              </span>
            </div>
            <div className="w-px h-10 bg-[#9BE8E4]" />
            <div>
              <span className="text-xs font-bold text-[#4A7694] uppercase tracking-wider block">
                Mutiara Didapat
              </span>
              <span className="text-2xl sm:text-3xl font-black text-[#1F4E6B] font-mono flex items-center gap-1 justify-center">
                <span>+{score}</span>
                <span className="text-xl">🦪</span>
              </span>
            </div>
          </div>

          {/* Encouragement message from Pip */}
          <div className="mb-6 flex items-center justify-center">
            <Pip
              size="md"
              mood="cheering"
              message={
                stars === 3
                  ? 'Sempurna sekali! Kamu penyelam bahasa Inggris handal! 🌊🦪'
                  : stars === 2
                  ? 'Keren banget! Penyelamanmu berhasil mengumpulkan mutiara! 👍'
                  : 'Penyelaman yang seru! Terus berlatih agar makin pintar! 🐧'
              }
            />
          </div>

          {/* Navigation Actions */}
          <div className="flex flex-wrap items-center justify-center gap-3 pt-3 border-t border-sky-100">
            <button
              type="button"
              onClick={() => {
                soundManager.playClick();
                onRestart();
              }}
              className="inline-flex items-center gap-2 px-5 py-3 rounded-2xl bg-slate-100 hover:bg-slate-200 text-[#1F4E6B] font-bold text-sm cursor-pointer active:scale-95"
            >
              <RotateCcw size={16} />
              <span>Main Lagi</span>
            </button>

            {hasNextGame && onNextGame && (
              <button
                type="button"
                onClick={() => {
                  soundManager.playClick();
                  onNextGame();
                }}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-2xl bg-gradient-to-r from-[#6FD3CF] to-[#9BE8E4] hover:from-[#52C5C1] hover:to-[#86DFDB] text-[#1F4E6B] font-black text-sm border-2 border-[#52C5C1] shadow-md active:translate-y-0.5 cursor-pointer"
              >
                <span>Stasiun Berikutnya</span>
                <ArrowRight size={18} />
              </button>
            )}

            <button
              type="button"
              onClick={onExit}
              className="px-5 py-3 rounded-2xl bg-[#BFE6FF] hover:bg-[#8ECDF5] text-[#1F4E6B] font-extrabold text-sm border border-[#8ECDF5] shadow-xs active:translate-y-0.5 cursor-pointer"
            >
              Kembali ke Peta
            </button>

            {/* Direct Change Student Button for Next Student's Turn! */}
            {onOpenStudentModal && (
              <button
                type="button"
                onClick={() => {
                  soundManager.playClick();
                  onOpenStudentModal();
                }}
                title="Ganti giliran murid berikutnya dan mulai sesi baru dari awal"
                className="inline-flex items-center gap-1.5 px-4 py-3 rounded-2xl bg-[#FFE9A8] hover:bg-[#FFDF80] text-[#1F4E6B] font-black text-sm border-2 border-[#E5C358] shadow-xs cursor-pointer active:scale-95"
              >
                <Users size={16} />
                <span>👥 Ganti Murid Berikutnya (Sesi Baru)</span>
              </button>
            )}
          </div>
        </div>
      </div>
    );
  }

  // Active Play Frame
  const progressPercent = Math.round(((currentQuestionIndex + 1) / totalQuestions) * 100);

  return (
    <div className="max-w-4xl mx-auto my-4 px-3 sm:px-4">
      <div className="bg-white/95 rounded-3xl border-3 border-[#9BE8E4] shadow-xl overflow-hidden">
        {/* Header Bar */}
        <div className="bg-[#EBF7FF] px-4 sm:px-6 py-3 border-b border-sky-100 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <span className="text-2xl">{station.icon}</span>
            <div>
              <h3 className="font-extrabold text-[#1F4E6B] text-sm sm:text-base leading-tight">
                {station.title}
              </h3>
              <span className="text-xs text-[#4A7694] font-semibold">
                Soal {currentQuestionIndex + 1} dari {totalQuestions}
              </span>
            </div>
          </div>

          {/* Progress Bar, Score & Change Student Quick Action */}
          <div className="flex items-center gap-3 sm:gap-4">
            {/* Quick Switch Student Button inside game */}
            {onOpenStudentModal && (
              <button
                type="button"
                onClick={onOpenStudentModal}
                title="Ganti murid atau ulangi sesi dari awal"
                className="hidden xs:inline-flex items-center gap-1 px-2.5 py-1 rounded-xl bg-white hover:bg-sky-50 text-[#1F4E6B] font-bold text-xs border border-[#9BE8E4] shadow-2xs cursor-pointer"
              >
                <Users size={13} />
                <span className="text-[11px]">Ganti Murid</span>
              </button>
            )}

            <div className="hidden sm:flex flex-col items-end gap-1">
              <span className="text-[11px] font-bold text-[#1F4E6B]">
                Kemajuan: {progressPercent}%
              </span>
              <div className="w-24 sm:w-32 h-2.5 bg-sky-200 rounded-full overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-[#6FD3CF] to-[#9BE8E4] rounded-full transition-all duration-300"
                  style={{ width: `${progressPercent}%` }}
                />
              </div>
            </div>

            <div className="bg-white border border-[#9BE8E4] px-2.5 py-1 rounded-xl text-xs font-black text-[#1F4E6B] shadow-2xs flex items-center gap-1">
              <span>+{score}</span>
              <span>🦪</span>
            </div>

            <button
              type="button"
              onClick={onExit}
              title="Keluar ke Peta"
              className="p-1.5 rounded-xl hover:bg-sky-100 text-[#4A7694] hover:text-[#1F4E6B] cursor-pointer"
            >
              <X size={20} />
            </button>
          </div>
        </div>

        {/* Content Body */}
        <div className="p-4 sm:p-6 md:p-8">{children}</div>
      </div>
    </div>
  );
};
