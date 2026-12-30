import React, { useState } from 'react';
import {
  X,
  UserPlus,
  RotateCcw,
  Check,
  Trash2,
  Star,
  Users,
  ArrowRight,
  Play,
  Sparkles,
  RefreshCw,
} from 'lucide-react';
import { StudentProfile, GameMode } from '../types/game';
import { soundManager } from '../utils/audio';
import { Pip } from './Pip';

interface StudentModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentStudentName: string;
  savedStudents: StudentProfile[];
  onStartNewStudent: (name: string, mode: GameMode) => void;
  onSwitchStudent: (student: StudentProfile, startFresh?: boolean) => void;
  onResetCurrentStudent: () => void;
  onDeleteStudent: (id: string) => void;
  currentMode: GameMode;
  packageTitle?: string;
}

export const StudentModal: React.FC<StudentModalProps> = ({
  isOpen,
  onClose,
  currentStudentName,
  savedStudents,
  onStartNewStudent,
  onSwitchStudent,
  onResetCurrentStudent,
  onDeleteStudent,
  currentMode,
  packageTitle,
}) => {
  const [newStudentName, setNewStudentName] = useState('');
  const [selectedMode, setSelectedMode] = useState<GameMode>(currentMode);
  const [showConfirmReset, setShowConfirmReset] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  if (!isOpen) return null;

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(null);
      onClose();
    }, 1200);
  };

  const handleAddNewStudent = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newStudentName.trim();
    if (!trimmed) return;
    soundManager.playVictory();
    onStartNewStudent(trimmed, selectedMode);
    setNewStudentName('');
    showToast(`🎉 Sesi baru untuk "${trimmed}" siap dimulai dari awal (Stasiun 1, 0 Bintang)!`);
  };

  const handleResetCurrent = () => {
    soundManager.playClick();
    onResetCurrentStudent();
    setShowConfirmReset(false);
    showToast(`🔄 Sesi "${currentStudentName}" telah di-reset ke awal (0 Bintang)!`);
  };

  const handleSwitchFresh = (student: StudentProfile) => {
    soundManager.playVictory();
    onSwitchStudent(student, true);
    showToast(`🔄 Sesi "${student.name}" dimulai dari awal (Stasiun 1, 0 Bintang)!`);
  };

  const handleSwitchResume = (student: StudentProfile) => {
    soundManager.playClick();
    onSwitchStudent(student, false);
    showToast(`📂 Melanjutkan petualangan "${student.name}"!`);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/60 backdrop-blur-xs overflow-y-auto animate-in fade-in duration-200">
      <div className="relative w-full max-w-xl bg-white rounded-3xl border-3 border-[#9BE8E4] shadow-2xl p-5 sm:p-7 my-6 text-[#1F4E6B] animate-in zoom-in-95 duration-200">
        {/* Floating Toast Notification */}
        {toastMessage && (
          <div className="absolute top-4 left-1/2 -translate-x-1/2 z-20 bg-emerald-600 text-white font-black text-xs sm:text-sm px-4 py-2.5 rounded-2xl shadow-xl flex items-center gap-2 animate-bounce">
            <span>✨</span>
            <span>{toastMessage}</span>
          </div>
        )}

        {/* Close Button */}
        <button
          type="button"
          onClick={onClose}
          className="absolute top-4 right-4 p-2.5 rounded-full bg-sky-50 hover:bg-sky-100 text-[#1F4E6B] border border-sky-200 transition-colors cursor-pointer"
          title="Tutup"
        >
          <X size={18} />
        </button>

        {/* Header with Pip Mascot */}
        <div className="flex items-center gap-3.5 mb-5 pb-3 border-b border-sky-100">
          <Pip size="sm" mood="cheering" className="shrink-0" showSpeechBubble={false} />
          <div>
            <div className="inline-flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wider text-[#4A7694] bg-[#BFE6FF]/60 px-2.5 py-0.5 rounded-full mb-1">
              <span>👥 Kelola Peserta & Sesi Les</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-black text-[#1F4E6B] leading-tight">
              Ganti Peserta / Ulang Sesi
            </h2>
            <p className="text-xs text-[#4A7694] font-medium mt-0.5">
              Peserta aktif saat ini: <strong className="text-[#1F4E6B] bg-[#FFE9A8] px-2 py-0.5 rounded-lg font-black">{currentStudentName}</strong>
            </p>
          </div>
        </div>

        {/* SECTION 1: START NEW STUDENT SESSION FROM THE BEGINNING */}
        <div className="bg-gradient-to-br from-[#EBF7FF] to-[#F0FAFF] border-2 border-[#9BE8E4] rounded-2xl p-4 sm:p-5 mb-4 shadow-xs">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2 text-[#1F4E6B] font-black text-sm">
              <UserPlus size={18} className="text-[#6FD3CF]" />
              <span>Ganti Peserta Baru (Mulai dari Stasiun 1):</span>
            </div>
            <span className="text-[10px] bg-[#C9F2DD] text-emerald-800 font-extrabold px-2 py-0.5 rounded-full">
              ✨ 0 Bintang Baru
            </span>
          </div>
          <p className="text-xs text-[#4A7694] font-medium mb-3">
            Bila ada murid berikutnya yang akan main, masukkan namanya di sini agar semua stasiun dan skor dimulai segar dari awal.
          </p>

          <form onSubmit={handleAddNewStudent} className="flex flex-col gap-3">
            <div className="relative">
              <input
                type="text"
                value={newStudentName}
                onChange={(e) => setNewStudentName(e.target.value)}
                placeholder="Ketik nama murid baru (misal: Siti, Kevin, Alika, Rayhan)..."
                required
                className="w-full min-h-[50px] px-4 pr-10 rounded-2xl border-2 border-[#8ECDF5] bg-white text-base font-bold text-[#1F4E6B] placeholder:text-slate-400 focus:outline-hidden focus:border-[#6FD3CF] focus:ring-3 focus:ring-[#9BE8E4]/30 transition-all shadow-inner"
              />
              <span className="absolute right-3.5 top-1/2 -translate-y-1/2 text-lg">
                🎒
              </span>
            </div>

            {/* Mode selection for new student */}
            <div className="flex flex-wrap items-center gap-2 text-xs font-bold text-[#1F4E6B]">
              <span className="text-[11px] text-[#4A7694]">Mode Sesi:</span>
              <button
                type="button"
                onClick={() => setSelectedMode('session60')}
                className={`px-3 py-1.5 rounded-xl border transition-all cursor-pointer ${
                  selectedMode === 'session60'
                    ? 'bg-[#FFE9A8] border-[#E5C358] text-[#1F4E6B] font-black shadow-xs scale-102'
                    : 'bg-white border-sky-100 text-slate-600 hover:bg-sky-50'
                }`}
              >
                ⏱️ Sesi 60 Menit (Berurutan)
              </button>
              <button
                type="button"
                onClick={() => setSelectedMode('free')}
                className={`px-3 py-1.5 rounded-xl border transition-all cursor-pointer ${
                  selectedMode === 'free'
                    ? 'bg-[#C9F2DD] border-[#86E3B3] text-emerald-950 font-black shadow-xs scale-102'
                    : 'bg-white border-sky-100 text-slate-600 hover:bg-sky-50'
                }`}
              >
                🧭 Mode Bebas
              </button>
              <button
                type="button"
                onClick={() => setSelectedMode('team')}
                className={`px-3 py-1.5 rounded-xl border transition-all cursor-pointer ${
                  selectedMode === 'team'
                    ? 'bg-[#D9CCFF] border-[#B8A3FF] text-purple-950 font-black shadow-xs scale-102'
                    : 'bg-white border-sky-100 text-slate-600 hover:bg-sky-50'
                }`}
              >
                👥 Mode Tim
              </button>
            </div>

            <button
              type="submit"
              className="w-full min-h-[52px] mt-1 bg-gradient-to-r from-[#6FD3CF] to-[#9BE8E4] hover:from-[#52C5C1] hover:to-[#86DFDB] text-[#1F4E6B] font-black text-sm sm:text-base rounded-2xl border-2 border-[#52C5C1] shadow-md active:translate-y-0.5 cursor-pointer flex items-center justify-center gap-2 transition-transform hover:scale-[1.01]"
            >
              <span>🚀 Mulai Sesi Murid Baru dari Awal</span>
              <ArrowRight size={18} />
            </button>
          </form>
        </div>

        {/* SECTION 2: SAVED STUDENTS ROSTER (SWITCH PARTICIPANT) */}
        {savedStudents.length > 0 && (
          <div className="mb-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-black uppercase tracking-wider text-[#4A7694]">
                📋 Daftar Murid Tersimpan ({savedStudents.length}):
              </span>
              <span className="text-[11px] text-slate-400">
                Pilih murid untuk ganti giliran
              </span>
            </div>

            <div className="flex flex-col gap-2 max-h-48 overflow-y-auto pr-1">
              {savedStudents.map((st) => {
                const isCurrent = st.name.toLowerCase() === currentStudentName.toLowerCase();
                const studentTotalStars = Object.values(st.gameStars || {}).reduce(
                  (a, b) => a + b,
                  0
                );

                return (
                  <div
                    key={st.id}
                    className={`flex flex-col sm:flex-row sm:items-center justify-between p-3 rounded-2xl border-2 transition-all gap-2.5 ${
                      isCurrent
                        ? 'bg-[#BFE6FF]/40 border-[#6FD3CF] shadow-xs'
                        : 'bg-slate-50/80 hover:bg-sky-50/60 border-slate-200'
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <div className="w-9 h-9 rounded-xl bg-white border border-sky-200 flex items-center justify-center text-lg shadow-2xs shrink-0">
                        🎒
                      </div>
                      <div>
                        <div className="font-extrabold text-sm text-[#1F4E6B] flex items-center gap-2">
                          <span>{st.name}</span>
                          {isCurrent && (
                            <span className="text-[10px] bg-[#6FD3CF] text-white font-black px-2 py-0.5 rounded-full">
                              Aktif Sekarang
                            </span>
                          )}
                        </div>
                        <div className="text-[11px] text-[#4A7694] flex items-center gap-2 font-semibold">
                          <span className="flex items-center gap-1">
                            <Star size={12} className="fill-amber-400 text-amber-500" />
                            {studentTotalStars} / 24 Bintang
                          </span>
                          <span>·</span>
                          <span>{st.totalPoints || 0} 🦪 Mutiara</span>
                        </div>
                      </div>
                    </div>

                    {/* Action buttons for this student */}
                    <div className="flex items-center gap-1.5 shrink-0 justify-end">
                      {/* Option 1: Start fresh from beginning (0 stars) */}
                      <button
                        type="button"
                        onClick={() => handleSwitchFresh(st)}
                        title={`Mulai sesi baru dari awal untuk ${st.name} (0 Bintang)`}
                        className="inline-flex items-center gap-1 px-3 py-1.5 bg-[#C9F2DD] hover:bg-[#AEE9CA] text-emerald-950 font-black text-xs rounded-xl border border-[#86E3B3] shadow-2xs active:scale-95 cursor-pointer"
                      >
                        <RefreshCw size={12} />
                        <span>Mulai dari Awal</span>
                      </button>

                      {/* Option 2: Resume last saved progress */}
                      {!isCurrent && (
                        <button
                          type="button"
                          onClick={() => handleSwitchResume(st)}
                          title={`Lanjutkan progres tersimpan ${st.name}`}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 bg-white hover:bg-sky-50 text-[#1F4E6B] font-bold text-xs rounded-xl border border-sky-200 shadow-2xs active:scale-95 cursor-pointer"
                        >
                          <Play size={12} />
                          <span>Lanjutkan</span>
                        </button>
                      )}

                      {/* Delete student profile */}
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          if (confirm(`Hapus murid "${st.name}" dari daftar?`)) {
                            onDeleteStudent(st.id);
                          }
                        }}
                        title="Hapus murid ini"
                        className="p-1.5 text-slate-400 hover:text-rose-600 rounded-lg hover:bg-rose-50 cursor-pointer ml-0.5"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* SECTION 3: RESTART CURRENT PARTICIPANT SESSION FROM SCRATCH */}
        <div className="pt-3 border-t border-sky-100 flex flex-col gap-2">
          {!showConfirmReset ? (
            <button
              type="button"
              onClick={() => setShowConfirmReset(true)}
              className="w-full inline-flex items-center justify-center gap-2 text-xs font-black text-[#1F4E6B] hover:text-[#0E334B] bg-[#FFE9A8]/70 hover:bg-[#FFE9A8] border border-[#E5C358] py-2.5 px-4 rounded-2xl shadow-2xs transition-all cursor-pointer"
            >
              <RotateCcw size={15} />
              <span>
                🔁 Ulangi Sesi &quot;{currentStudentName}&quot; dari Awal (Reset ke 0 Bintang)
              </span>
            </button>
          ) : (
            <div className="bg-[#FFE2DB] border-2 border-[#FFAFA3] rounded-2xl p-3.5 flex flex-col sm:flex-row items-center justify-between gap-3 text-center sm:text-left">
              <div>
                <span className="text-xs font-black text-[#1F4E6B] block">
                  Ulangi sesi &quot;{currentStudentName}&quot; dari awal?
                </span>
                <span className="text-[11px] text-[#4A7694] font-medium">
                  Semua bintang dan mutiara sesi ini akan kembali ke 0.
                </span>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={handleResetCurrent}
                  className="px-4 py-2 bg-rose-500 hover:bg-rose-600 text-white font-black text-xs rounded-xl shadow-xs cursor-pointer active:scale-95"
                >
                  Ya, Ulangi dari Awal!
                </button>
                <button
                  type="button"
                  onClick={() => setShowConfirmReset(false)}
                  className="px-3 py-2 bg-white hover:bg-slate-100 text-slate-700 font-bold text-xs rounded-xl border border-slate-300 cursor-pointer"
                >
                  Batal
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
