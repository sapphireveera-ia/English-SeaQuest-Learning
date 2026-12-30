import React, { useState } from 'react';
import { GameStationInfo, GameMode, WorldId } from '../types/game';
import { GAME_STATIONS } from '../data/questions';
import { Pip } from './Pip';
import { soundManager } from '../utils/audio';
import { Star, Award, Play, Filter, CheckCircle2, Compass } from 'lucide-react';
import { BRAND, THEME_COLORS } from '../config/brand';

interface AdventureMapProps {
  gameMode: GameMode;
  gameStars: Record<number, number>;
  gameScores: Record<number, number>;
  onSelectStation: (stationId: number) => void;
  onOpenCertificate: () => void;
  playerName: string;
  onChangePlayerName: (name: string) => void;
  onOpenStudentModal: () => void;
  onResetCurrentStudent?: () => void;
  packageTitle?: string;
  onBackToDashboard?: () => void;
}

const OCEAN_ZONES: { id: WorldId; name: string; icon: string; theme: string; desc: string }[] = [
  {
    id: 'can',
    name: 'Karang Ceria CAN',
    icon: '🏝️',
    theme: 'from-[#8ECDF5] to-[#6FD3CF]',
    desc: 'Latih kemampuan diri & hewan laut memakai can / can\'t!',
  },
  {
    id: 'doing',
    name: 'Palung Samudra DOING',
    icon: '🌊',
    theme: 'from-[#9BE8E4] to-[#8ECDF5]',
    desc: 'Latih kegiatan menyelam & aktivitas yang sedang dilakukan (-ing)!',
  },
  {
    id: 'where',
    name: 'Teluk Mutiara WHERE',
    icon: '🐚',
    theme: 'from-[#BFE6FF] to-[#D9CCFF]',
    desc: 'Jelajahi nama tempat, asal negara, dan posisi at / in!',
  },
];

export const AdventureMap: React.FC<AdventureMapProps> = ({
  gameMode,
  gameStars,
  gameScores,
  onSelectStation,
  onOpenCertificate,
  playerName,
  onChangePlayerName,
  onOpenStudentModal,
  onResetCurrentStudent,
  packageTitle,
  onBackToDashboard,
}) => {
  const [showConfirmMapReset, setShowConfirmMapReset] = useState(false);
  const [worldFilter, setWorldFilter] = useState<'all' | WorldId>('all');

  const handleStationClick = (stationId: number) => {
    soundManager.playClick();
    onSelectStation(stationId);
  };

  const totalPoints = Object.values(gameScores).reduce((acc, curr) => acc + curr, 0);

  // Find next uncompleted station in sequential session mode
  const nextSequentialStation =
    GAME_STATIONS.find((s) => !gameStars[s.id] || gameStars[s.id] === 0)?.id || 1;

  return (
    <div className="max-w-6xl mx-auto px-4 py-6">
      {/* Ocean Hero Welcome Banner */}
      <div className="bg-gradient-to-r from-[#8ECDF5] via-[#9BE8E4] to-[#BFE6FF] rounded-3xl p-6 sm:p-8 text-[#1F4E6B] shadow-lg mb-8 relative overflow-hidden border-2 border-white/60">
        {/* Soft decorative floating bubbles & ocean sparkles */}
        <div className="absolute top-2 right-12 text-4xl opacity-35 select-none pointer-events-none animate-bubble-float">
          🫧
        </div>
        <div className="absolute bottom-2 left-20 text-3xl opacity-30 select-none pointer-events-none animate-bubble-float">
          🫧
        </div>
        <div className="absolute top-6 right-1/3 text-2xl opacity-40 select-none pointer-events-none">
          ✨
        </div>
        <div className="absolute bottom-4 right-1/4 text-2xl opacity-40 select-none pointer-events-none">
          🐟
        </div>

        <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-4 text-center md:text-left">
            <Pip
              size="lg"
              mood="cheering"
              className="shrink-0 drop-shadow-md"
            />
            <div>
              <div className="inline-flex items-center gap-1.5 bg-white/70 backdrop-blur-xs px-3 py-1 rounded-full text-xs font-black text-[#1F4E6B] uppercase tracking-wider mb-2 border border-white/80">
                <span>🌊 {packageTitle || BRAND.APP_NAME}</span>
              </div>
              <h1 className="text-2xl sm:text-4xl font-black text-[#1F4E6B] drop-shadow-2xs leading-tight">
                Halo, {playerName || 'Penyelam Cilik'}! 🐧🌊
              </h1>
              <p className="text-xs sm:text-sm text-[#1F4E6B]/90 font-semibold max-w-xl mt-1 leading-relaxed">
                Ayo menyelam bersama Pip menaklukkan <strong>8 zona game seru</strong> dari materi <strong>&quot;{packageTitle || 'Bahasa Inggris SD'}&quot;</strong> dan kumpulkan 24 bintang laut ⭐ serta mutiara 🦪!
              </p>
            </div>
          </div>

          {/* Quick Action: Ganti Peserta, Ulang Sesi, & View Certificate */}
          <div className="flex flex-wrap items-center justify-center md:justify-end gap-2 shrink-0">
            <button
              type="button"
              onClick={onOpenStudentModal}
              title="Ganti peserta atau mulai sesi murid baru dari awal"
              className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-2xl bg-white hover:bg-sky-50 text-[#1F4E6B] font-black text-xs sm:text-sm border-2 border-[#9BE8E4] shadow-sm cursor-pointer active:translate-y-0.5 transition-transform hover:scale-102"
            >
              <span>👥 Ganti Peserta (Sesi Baru)</span>
            </button>

            {onResetCurrentStudent && (
              !showConfirmMapReset ? (
                <button
                  type="button"
                  onClick={() => setShowConfirmMapReset(true)}
                  title="Ulangi sesi murid saat ini dari stasiun 1 dengan 0 bintang"
                  className="inline-flex items-center gap-1.5 px-3 py-2.5 rounded-2xl bg-[#FFE2DB] hover:bg-[#FFD1C7] text-[#1F4E6B] font-bold text-xs sm:text-sm border border-[#FFAFA3] shadow-2xs cursor-pointer active:scale-95"
                >
                  <span>🔄 Ulangi dari Awal</span>
                </button>
              ) : (
                <div className="flex items-center gap-1.5 bg-white/95 border-2 border-rose-400 p-1.5 rounded-2xl shadow-md">
                  <span className="text-[11px] font-bold text-rose-800 px-1">Reset ke 0?</span>
                  <button
                    type="button"
                    onClick={() => {
                      soundManager.playClick();
                      onResetCurrentStudent();
                      setShowConfirmMapReset(false);
                    }}
                    className="px-2.5 py-1 bg-rose-500 hover:bg-rose-600 text-white font-black text-xs rounded-xl cursor-pointer"
                  >
                    Ya, Reset
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowConfirmMapReset(false)}
                    className="px-2 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-xl cursor-pointer"
                  >
                    Batal
                  </button>
                </div>
              )
            )}

            <button
              type="button"
              onClick={onOpenCertificate}
              className="inline-flex items-center gap-1.5 px-3.5 py-2.5 bg-[#FFE9A8] hover:bg-[#FFDF80] text-[#1F4E6B] font-black text-xs sm:text-sm rounded-2xl border-2 border-[#E5C358] shadow-sm cursor-pointer active:translate-y-0.5 transition-transform"
            >
              <Award size={16} />
              <span>Sertifikat</span>
            </button>
          </div>
        </div>
      </div>

      {/* 3 Ocean Zones Preview */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
        {OCEAN_ZONES.map((w) => (
          <div
            key={w.id}
            className="bg-white/90 backdrop-blur-xs rounded-2xl border-2 border-sky-100 p-4 shadow-xs flex items-center gap-3"
          >
            <div
              className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${w.theme} flex items-center justify-center text-2xl shadow-2xs shrink-0`}
            >
              {w.icon}
            </div>
            <div>
              <h3 className="font-extrabold text-sm text-[#1F4E6B] leading-tight">
                {w.name}
              </h3>
              <p className="text-[11px] text-slate-500 leading-snug mt-0.5">
                {w.desc}
              </p>
            </div>
          </div>
        ))}
      </div>

      {/* Mode Controls & Filter (for Mode Bebas) */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-6 bg-white rounded-2xl border border-sky-100 p-3.5 shadow-xs">
        <div className="flex items-center gap-2">
          <Compass size={18} className="text-[#6FD3CF]" />
          <span className="text-xs font-bold text-[#1F4E6B] uppercase tracking-wider">
            {gameMode === 'session60'
              ? 'Mode Sesi 60 Menit (Menyelam Berurutan Zona 1 sampai 8)'
              : gameMode === 'team'
              ? 'Mode Kelas / Tim (Turn-based Bersama Guru)'
              : 'Mode Bebas (Pilih Zona Game Sendiri)'}
          </span>
        </div>

        {/* Filter buttons if in Free Mode */}
        {gameMode === 'free' && (
          <div className="flex items-center gap-1.5 overflow-x-auto text-xs">
            <span className="text-slate-400 text-xs font-bold mr-1 flex items-center gap-1">
              <Filter size={12} /> Zona:
            </span>
            <button
              type="button"
              onClick={() => setWorldFilter('all')}
              className={`px-3 py-1 rounded-xl font-bold transition-colors cursor-pointer ${
                worldFilter === 'all'
                  ? 'bg-[#6FD3CF] text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              Semua Zona
            </button>
            <button
              type="button"
              onClick={() => setWorldFilter('can')}
              className={`px-3 py-1 rounded-xl font-bold transition-colors cursor-pointer ${
                worldFilter === 'can'
                  ? 'bg-[#8ECDF5] text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              🏝️ Karang CAN
            </button>
            <button
              type="button"
              onClick={() => setWorldFilter('doing')}
              className={`px-3 py-1 rounded-xl font-bold transition-colors cursor-pointer ${
                worldFilter === 'doing'
                  ? 'bg-[#9BE8E4] text-slate-800'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              🌊 Palung DOING
            </button>
            <button
              type="button"
              onClick={() => setWorldFilter('where')}
              className={`px-3 py-1 rounded-xl font-bold transition-colors cursor-pointer ${
                worldFilter === 'where'
                  ? 'bg-[#D9CCFF] text-slate-800'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              🐚 Teluk WHERE
            </button>
          </div>
        )}
      </div>

      {/* Sea Adventure Map: 8 Game Stations with dotted trail connection */}
      <div className="relative bg-gradient-to-b from-[#EBF7FF] via-white to-[#E6F7FF] rounded-3xl border-3 border-[#9BE8E4] p-4 sm:p-8 shadow-sm">
        {/* Subtle Map Background Pattern */}
        <div className="text-center mb-6">
          <span className="text-xs bg-[#BFE6FF] text-[#1F4E6B] border border-[#8ECDF5] font-extrabold px-3 py-1 rounded-full uppercase tracking-wider">
            🗺️ Peta Laut 8 Zona Game SeaQuest
          </span>
          <p className="text-xs text-slate-500 mt-1 font-semibold">
            Sentuh salah satu zona bawah laut untuk mulai menyelam dan bermain!
          </p>
        </div>

        {/* Stations Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
          {GAME_STATIONS.map((station) => {
            const stars = gameStars[station.id] || 0;
            const score = gameScores[station.id] || 0;
            const isCompleted = stars > 0;
            const isRecommendedNext =
              gameMode === 'session60' && station.id === nextSequentialStation;

            return (
              <div
                key={station.id}
                onClick={() => handleStationClick(station.id)}
                className={`relative bg-white rounded-3xl border-3 p-4 sm:p-5 transition-all cursor-pointer select-none card-game flex flex-col justify-between ${
                  isRecommendedNext
                    ? 'border-[#6FD3CF] ring-4 ring-[#9BE8E4] ring-offset-2 scale-102 shadow-lg bg-gradient-to-b from-white to-[#EBF7FF]'
                    : isCompleted
                    ? 'border-[#C9F2DD] hover:border-[#86E3B3] hover:scale-102'
                    : 'border-slate-200 hover:border-sky-300 hover:scale-102'
                }`}
              >
                {/* Station Number Badge */}
                <div className="flex items-center justify-between mb-3">
                  <span className="w-8 h-8 rounded-xl bg-[#BFE6FF] border border-[#8ECDF5] font-black text-[#1F4E6B] flex items-center justify-center text-xs">
                    #{station.id}
                  </span>

                  {isRecommendedNext && (
                    <span className="bg-[#FFE9A8] text-[#1F4E6B] text-[10px] font-black px-2.5 py-0.5 rounded-full border border-[#E5C358] animate-bounce flex items-center gap-1">
                      <span>🐧 SELAM</span>
                    </span>
                  )}

                  {isCompleted && (
                    <span className="flex items-center gap-1 text-[11px] text-emerald-700 font-bold bg-[#C9F2DD] px-2 py-0.5 rounded-full border border-[#86E3B3]">
                      <CheckCircle2 size={12} />
                      <span>Selesai</span>
                    </span>
                  )}
                </div>

                {/* Station Icon & Title */}
                <div className="text-center my-2">
                  <div className="text-4xl sm:text-5xl mb-2 animate-float-gentle select-none">
                    {station.icon}
                  </div>
                  <h4 className="font-extrabold text-base sm:text-lg text-[#1F4E6B] leading-tight">
                    {station.title}
                  </h4>
                  <p className="text-xs text-slate-500 font-medium line-clamp-2 mt-1">
                    {station.shortTitle}
                  </p>
                </div>

                {/* Stars and Score Box */}
                <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between">
                  {/* Stars 0-3 */}
                  <div className="flex items-center gap-0.5">
                    {[1, 2, 3].map((starNum) => (
                      <Star
                        key={starNum}
                        size={18}
                        className={
                          starNum <= stars
                            ? 'fill-amber-400 text-amber-500'
                            : 'text-slate-200'
                        }
                      />
                    ))}
                  </div>

                  {/* Play Button */}
                  <button
                    type="button"
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-sky-50 hover:bg-sky-100 text-[#1F4E6B] font-black text-xs border border-sky-200 active:scale-95 cursor-pointer"
                  >
                    <Play size={12} />
                    <span>Selam</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
