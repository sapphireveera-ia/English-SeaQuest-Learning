import React from 'react';
import { Volume2, VolumeX, Award, Map, Users, Clock } from 'lucide-react';
import { GameMode, Team } from '../types/game';
import { BRAND } from '../config/brand';

interface NavbarProps {
  playerName: string;
  packageTitle?: string;
  soundEnabled: boolean;
  onToggleSound: () => void;
  activeGameId: number | null;
  onBackToMap: () => void;
  onOpenCertificate: () => void;
  onBackToDashboard?: () => void;
  gameMode: GameMode;
  onChangeMode: (mode: GameMode) => void;
  teams: Team[];
  activeTeamIndex: number;
  totalStars: number;
  totalPoints?: number;
  onOpenStudentModal: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  playerName,
  packageTitle,
  soundEnabled,
  onToggleSound,
  activeGameId,
  onBackToMap,
  onOpenCertificate,
  onBackToDashboard,
  gameMode,
  onChangeMode,
  teams,
  activeTeamIndex,
  totalStars,
  totalPoints = 0,
  onOpenStudentModal,
}) => {
  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-sky-100 shadow-xs px-4 lg:px-8 py-3">
      <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
        {/* Zone 1: Single Brand Wordmark with Pip */}
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onBackToMap}
            className="flex items-center gap-2.5 text-left group cursor-pointer focus-visible:outline-hidden"
          >
            <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-[#8ECDF5] to-[#9BE8E4] border-2 border-[#6FD3CF] flex items-center justify-center text-2xl shadow-xs group-hover:scale-105 transition-transform">
              🐧
            </div>
            <div>
              <div className="text-lg font-black text-[#1F4E6B] tracking-tight flex items-center gap-1.5 leading-none">
                {BRAND.APP_NAME}
                {packageTitle ? (
                  <span className="text-[11px] bg-[#BFE6FF] text-[#1F4E6B] font-extrabold px-2.5 py-0.5 rounded-full border border-[#8ECDF5] truncate max-w-44">
                    {packageTitle}
                  </span>
                ) : (
                  <span className="text-xs bg-[#BFE6FF] text-[#1F4E6B] font-bold px-2 py-0.5 rounded-full border border-[#8ECDF5]">
                    SD Kelas 3
                  </span>
                )}
              </div>
              <div className="text-xs text-slate-500 font-semibold mt-0.5 flex items-center gap-1">
                {gameMode === 'team' ? (
                  <span className="text-indigo-600 font-bold">
                    Giliran: {teams[activeTeamIndex]?.name || 'Tim 1'}
                  </span>
                ) : (
                  <span>
                    Penyelam: <strong className="text-[#1F4E6B]">{playerName || 'Penyelam Cilik'}</strong>
                  </span>
                )}
              </div>
            </div>
          </button>
        </div>

        {/* Zone 2: Navigation Links / Mode Selectors */}
        <nav className="hidden md:flex items-center gap-2 bg-slate-100 p-1 rounded-2xl border border-slate-200 text-xs font-bold">
          <button
            type="button"
            onClick={() => onChangeMode('session60')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl transition-all cursor-pointer ${
              gameMode === 'session60'
                ? 'bg-white text-[#1F4E6B] shadow-xs font-black'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Clock size={15} />
            <span>Sesi 60 Menit</span>
          </button>
          <button
            type="button"
            onClick={() => onChangeMode('free')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl transition-all cursor-pointer ${
              gameMode === 'free'
                ? 'bg-white text-emerald-700 shadow-xs font-black'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Map size={15} />
            <span>Mode Bebas</span>
          </button>
          <button
            type="button"
            onClick={() => onChangeMode('team')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl transition-all cursor-pointer ${
              gameMode === 'team'
                ? 'bg-white text-purple-700 shadow-xs font-black'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Users size={15} />
            <span>Mode Tim</span>
          </button>
        </nav>

        {/* Zone 3: Primary Actions (Mutiara, Bintang, Ganti Murid, Sound, Certificate) */}
        <div className="flex items-center gap-2 md:gap-2.5">
          {/* Ganti Murid / Sesi Baru Button */}
          <button
            type="button"
            onClick={onOpenStudentModal}
            title="Ganti Peserta / Mulai Sesi Murid Baru dari Awal"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-2xl bg-[#BFE6FF]/70 hover:bg-[#BFE6FF] text-[#1F4E6B] font-black border border-[#8ECDF5] shadow-xs active:scale-95 cursor-pointer text-xs"
          >
            <Users size={15} className="text-[#1F4E6B] shrink-0" />
            <span className="hidden xs:inline">Ganti Murid</span>
          </button>

          {/* Mutiara Counter */}
          <div
            className="flex items-center gap-1 bg-white border border-[#9BE8E4] px-2 sm:px-2.5 py-1.5 rounded-2xl shadow-2xs"
            title="Total Mutiara Terkumpul"
          >
            <span className="text-base select-none">🦪</span>
            <span className="font-black text-[#1F4E6B] text-xs sm:text-sm font-mono">
              {totalPoints}
            </span>
          </div>

          {/* Star Counter */}
          <div
            className="flex items-center gap-1 bg-amber-50 border border-amber-200 px-2 sm:px-2.5 py-1.5 rounded-2xl shadow-2xs"
            title="Total Bintang Laut Terkumpul"
          >
            <span className="text-base select-none">⭐</span>
            <span className="font-bold text-amber-900 text-xs sm:text-sm font-mono">
              {totalStars} / 24
            </span>
          </div>

          {/* Sound Mute/Unmute */}
          <button
            type="button"
            onClick={onToggleSound}
            aria-label={soundEnabled ? 'Matikan Suara' : 'Nyalakan Suara'}
            title={soundEnabled ? 'Suara Aktif' : 'Suara Mati'}
            className={`p-2 sm:p-2.5 rounded-2xl border transition-all cursor-pointer active:scale-95 ${
              soundEnabled
                ? 'bg-emerald-50 text-emerald-700 border-emerald-300 hover:bg-emerald-100'
                : 'bg-rose-50 text-rose-600 border-rose-300 hover:bg-rose-100'
            }`}
          >
            {soundEnabled ? <Volume2 size={18} /> : <VolumeX size={18} />}
          </button>

          {/* Certificate Button */}
          <button
            type="button"
            onClick={onOpenCertificate}
            title="Buka Sertifikat Petualangan"
            className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-2 rounded-2xl bg-[#FFE9A8] hover:bg-[#FFDF80] text-[#1F4E6B] font-black border-2 border-[#E5C358] shadow-xs active:translate-y-0.5 cursor-pointer text-xs md:text-sm"
          >
            <Award size={18} />
            <span>Sertifikat</span>
          </button>

          {/* Back to map button if in active game */}
          {activeGameId ? (
            <button
              type="button"
              onClick={onBackToMap}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-2xl bg-[#6FD3CF] hover:bg-[#52C5C1] text-white font-black border-2 border-[#52C5C1] shadow-xs active:translate-y-0.5 cursor-pointer text-xs md:text-sm"
            >
              <Map size={18} />
              <span className="hidden xs:inline">Peta</span>
            </button>
          ) : (
            onBackToDashboard && (
              <button
                type="button"
                onClick={onBackToDashboard}
                title="Kembali ke Menu Guru / Ganti Paket Game"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-2xl bg-white hover:bg-sky-50 text-[#1F4E6B] font-bold border border-sky-200 shadow-2xs active:scale-95 cursor-pointer text-xs"
              >
                <span>🏠</span>
                <span className="hidden sm:inline">Menu Guru</span>
              </button>
            )
          )}
        </div>
      </div>
    </header>
  );
};
