import React, { useState } from 'react';
import { GameMode } from '../types/game';
import { Pip } from './Pip';
import { soundManager } from '../utils/audio';
import { Play, Sparkles, Clock, Map, Users } from 'lucide-react';
import { BRAND } from '../config/brand';

interface WelcomeScreenProps {
  onStart: (name: string, mode: GameMode) => void;
  defaultName: string;
}

export const WelcomeScreen: React.FC<WelcomeScreenProps> = ({
  onStart,
  defaultName,
}) => {
  const [name, setName] = useState(defaultName || 'Budi');
  const [selectedMode, setSelectedMode] = useState<GameMode>('session60');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    soundManager.playVictory();
    onStart(name.trim() || 'Penyelam Cilik', selectedMode);
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#BFE6FF] via-[#E6F7FF] to-[#D5F5F3] flex items-center justify-center p-4">
      {/* Decorative bubbles & fish in background */}
      <div className="fixed top-12 left-10 text-6xl opacity-35 select-none pointer-events-none animate-bubble-float">
        🫧
      </div>
      <div className="fixed top-24 right-16 text-6xl opacity-30 select-none pointer-events-none animate-bubble-float">
        🐟
      </div>
      <div className="fixed bottom-12 right-20 text-6xl opacity-35 select-none pointer-events-none animate-bubble-float">
        🫧
      </div>

      <div className="w-full max-w-xl bg-white/95 backdrop-blur-xs rounded-3xl border-4 border-[#9BE8E4] shadow-2xl p-6 sm:p-10 text-center relative z-10 animate-in fade-in zoom-in duration-300">
        {/* Mascot Centerpiece: Pip */}
        <div className="flex justify-center mb-4">
          <Pip
            size="hero"
            mood="cheering"
            message="Halo! Aku Pip si penguin penjelajah 🐧. Siap menyelam dan belajar English hari ini?"
          />
        </div>

        {/* Title */}
        <div className="inline-flex items-center gap-1.5 bg-[#BFE6FF] text-[#1F4E6B] border border-[#8ECDF5] px-3.5 py-1 rounded-full text-xs font-black uppercase tracking-wider mb-2">
          <Sparkles size={14} />
          <span>{BRAND.APP_SUBTITLE}</span>
        </div>

        <h1 className="text-3xl sm:text-4xl font-black text-[#1F4E6B] leading-tight mb-1">
          {BRAND.APP_NAME}
        </h1>
        <p className="text-sm font-bold text-[#4A7694] mb-6">
          {BRAND.TAGLINE}
        </p>

        {/* Player Form */}
        <form onSubmit={handleSubmit} className="space-y-5 text-left">
          <div>
            <label
              htmlFor="studentName"
              className="block text-xs font-extrabold text-[#1F4E6B] uppercase tracking-wider mb-1.5"
            >
              Nama Penyelam / Murid:
            </label>
            <input
              id="studentName"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Ketik namamu di sini..."
              className="w-full h-14 px-5 rounded-2xl bg-sky-50/70 border-2 border-[#9BE8E4] focus:border-[#6FD3CF] focus:bg-white text-lg font-bold text-[#1F4E6B] outline-hidden transition-all shadow-inner"
              maxLength={25}
              required
            />
          </div>

          {/* Mode Selection */}
          <div>
            <label className="block text-xs font-extrabold text-[#1F4E6B] uppercase tracking-wider mb-2">
              Pilih Mode Petualangan:
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              {/* Sesi 60 Menit */}
              <button
                type="button"
                onClick={() => setSelectedMode('session60')}
                className={`p-3 rounded-2xl border-2 text-center transition-all cursor-pointer flex flex-col items-center justify-center gap-1 ${
                  selectedMode === 'session60'
                    ? 'border-[#6FD3CF] bg-[#EBF7FF] shadow-xs ring-2 ring-[#9BE8E4]'
                    : 'border-slate-200 bg-white hover:border-sky-300'
                }`}
              >
                <Clock className="w-5 h-5 text-[#6FD3CF]" />
                <span className="text-xs font-extrabold text-[#1F4E6B]">Sesi 60 Mnt</span>
                <span className="text-[10px] text-slate-500 font-medium">Zona 1 - 8</span>
              </button>

              {/* Mode Bebas */}
              <button
                type="button"
                onClick={() => setSelectedMode('free')}
                className={`p-3 rounded-2xl border-2 text-center transition-all cursor-pointer flex flex-col items-center justify-center gap-1 ${
                  selectedMode === 'free'
                    ? 'border-[#8ECDF5] bg-[#EBF7FF] shadow-xs ring-2 ring-[#8ECDF5]'
                    : 'border-slate-200 bg-white hover:border-sky-300'
                }`}
              >
                <Map className="w-5 h-5 text-[#8ECDF5]" />
                <span className="text-xs font-extrabold text-[#1F4E6B]">Mode Bebas</span>
                <span className="text-[10px] text-slate-500 font-medium">Pilih Sendiri</span>
              </button>

              {/* Mode Tim */}
              <button
                type="button"
                onClick={() => setSelectedMode('team')}
                className={`p-3 rounded-2xl border-2 text-center transition-all cursor-pointer flex flex-col items-center justify-center gap-1 ${
                  selectedMode === 'team'
                    ? 'border-[#D9CCFF] bg-[#F4F0FF] shadow-xs ring-2 ring-[#D9CCFF]'
                    : 'border-slate-200 bg-white hover:border-purple-300'
                }`}
              >
                <Users className="w-5 h-5 text-[#987AE8]" />
                <span className="text-xs font-extrabold text-[#1F4E6B]">Mode Tim</span>
                <span className="text-[10px] text-slate-500 font-medium">2 - 4 Tim</span>
              </button>
            </div>
          </div>

          {/* Big Start Button */}
          <button
            type="submit"
            className="w-full h-16 rounded-2xl bg-[#6FD3CF] hover:bg-[#52C5C1] active:translate-y-1 text-white font-black text-xl shadow-lg shadow-[#6FD3CF]/30 transition-all cursor-pointer flex items-center justify-center gap-3 mt-4 btn-bouncy"
          >
            <Play className="fill-current w-6 h-6" />
            <span>Mulai Menyelam Sekarang!</span>
          </button>
        </form>
      </div>
    </div>
  );
};
