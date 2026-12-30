import React, { useState, useEffect } from 'react';
import {
  X,
  Key,
  Volume2,
  RotateCcw,
  CheckCircle,
  ExternalLink,
  Sliders,
  Sparkles,
  Info,
  ShieldCheck,
} from 'lucide-react';
import { soundManager } from '../../utils/audio';
import { getSavedApiKey, saveCustomApiKey, GEMINI_MODEL } from '../../services/geminiService';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  onResetPackages?: () => void;
  onResetStudents?: () => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  isOpen,
  onClose,
  onResetPackages,
  onResetStudents,
}) => {
  const [apiKey, setApiKey] = useState('');
  const [showKey, setShowKey] = useState(false);
  const [savedSuccess, setSavedSuccess] = useState(false);
  const [soundRate, setSoundRate] = useState<number>(() => soundManager.getSpeechRate());
  const [soundEnabled, setSoundEnabled] = useState<boolean>(() => soundManager.isSoundEnabled());
  const [confirmReset, setConfirmReset] = useState<string | null>(null);
  const [reducedMotion, setReducedMotion] = useState<boolean>(() => {
    try {
      return localStorage.getItem('seaquest_reduced_motion') === 'true';
    } catch {
      return false;
    }
  });

  const handleToggleReducedMotion = () => {
    const next = !reducedMotion;
    setReducedMotion(next);
    try {
      localStorage.setItem('seaquest_reduced_motion', String(next));
      if (next) {
        document.documentElement.classList.add('reduced-motion');
      } else {
        document.documentElement.classList.remove('reduced-motion');
      }
    } catch {
      // ignore
    }
  };

  useEffect(() => {
    if (isOpen) {
      setApiKey(getSavedApiKey());
      setSoundRate(soundManager.getSpeechRate());
      setSoundEnabled(soundManager.isSoundEnabled());
      setSavedSuccess(false);
      setConfirmReset(null);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleSaveApiKey = () => {
    saveCustomApiKey(apiKey);
    setSavedSuccess(true);
    soundManager.playCorrect();
    setTimeout(() => setSavedSuccess(false), 3000);
  };

  const handleClearApiKey = () => {
    saveCustomApiKey('');
    setApiKey('');
    setSavedSuccess(true);
    soundManager.playClick();
    setTimeout(() => setSavedSuccess(false), 2000);
  };

  const handleRateChange = (newRate: number) => {
    setSoundRate(newRate);
    soundManager.setSpeechRate(newRate);
  };

  const handleTestVoice = () => {
    soundManager.speakEnglish(
      'Hello there! I am Pip, your penguin explorer friend. Let us dive and learn English together!',
      soundRate
    );
  };

  const handleToggleSound = () => {
    const next = soundManager.toggleSound();
    setSoundEnabled(next);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-fadeIn">
      <div className="bg-white rounded-3xl max-w-xl w-full p-6 shadow-2xl border-4 border-sky-100 max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-slate-100">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-sky-100 text-sky-700 flex items-center justify-center text-2xl shadow-xs">
              ⚙️
            </div>
            <div>
              <h2 className="text-xl font-bold text-slate-800">Pengaturan SeaQuest English</h2>
              <p className="text-xs text-slate-500 font-medium">
                Konfigurasi API AI, suara pengucapan, dan data aplikasi
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-10 h-10 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-500 flex items-center justify-center transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="py-5 space-y-6">
          {/* Section 1: Gemini AI API Key */}
          <div className="bg-amber-50/70 border-2 border-amber-200/80 rounded-2xl p-4">
            <div className="flex items-center justify-between mb-2">
              <label className="text-sm font-bold text-amber-950 flex items-center gap-2">
                <Key className="w-4 h-4 text-amber-700" />
                Gemini API Key (Opsional / Cadangan)
              </label>
              <span className="text-xs font-semibold bg-amber-200/70 text-amber-900 px-2.5 py-0.5 rounded-full">
                Model: {GEMINI_MODEL}
              </span>
            </div>

            <p className="text-xs text-amber-900/80 mb-3 leading-relaxed">
              Secara default, di lingkungan AI Studio app ini menggunakan API key bawaan server. Masukkan API key Gemini Anda sendiri jika ingin menggunakan kuota pribadi atau saat hosting mandiri.
            </p>

            <div className="flex gap-2">
              <div className="relative flex-1">
                <input
                  type={showKey ? 'text' : 'password'}
                  value={apiKey}
                  onChange={(e) => setApiKey(e.target.value)}
                  placeholder="AIzaSy..."
                  className="w-full px-3.5 py-2.5 bg-white border border-amber-300 rounded-xl text-sm font-mono text-slate-800 placeholder-slate-400 focus:outline-hidden focus:ring-2 focus:ring-amber-500 focus:border-amber-500"
                />
                <button
                  type="button"
                  onClick={() => setShowKey(!showKey)}
                  className="absolute right-2.5 top-2.5 text-xs text-amber-700 hover:text-amber-900 font-medium cursor-pointer"
                >
                  {showKey ? 'Sembunyikan' : 'Lihat'}
                </button>
              </div>
              <button
                type="button"
                onClick={handleSaveApiKey}
                className="px-4 py-2.5 bg-amber-500 hover:bg-amber-600 text-white rounded-xl text-sm font-bold shadow-xs active:scale-95 transition-all cursor-pointer shrink-0"
              >
                Simpan
              </button>
              {apiKey && (
                <button
                  type="button"
                  onClick={handleClearApiKey}
                  title="Hapus Key Kustom"
                  className="px-3 py-2.5 bg-white border border-amber-300 hover:bg-amber-100 text-amber-800 rounded-xl text-sm font-semibold transition-all cursor-pointer shrink-0"
                >
                  Hapus
                </button>
              )}
            </div>

            {savedSuccess && (
              <div className="mt-2 flex items-center gap-1.5 text-xs font-semibold text-emerald-700 animate-fadeIn">
                <CheckCircle className="w-4 h-4" /> Pengaturan API Key berhasil diperbarui!
              </div>
            )}

            <div className="mt-3 pt-3 border-t border-amber-200/60 flex items-center justify-between text-xs text-amber-800">
              <span className="flex items-center gap-1">
                <ShieldCheck className="w-3.5 h-3.5 text-amber-700" />
                Key tersimpan aman di browser Anda (localStorage).
              </span>
              <a
                href="https://aistudio.google.com/app/apikey"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 font-semibold text-sky-700 hover:underline"
              >
                Dapatkan Key Gratis <ExternalLink className="w-3 h-3" />
              </a>
            </div>
          </div>

          {/* Section 2: Audio & Pengucapan (TTS) */}
          <div className="bg-sky-50/70 border-2 border-sky-200/80 rounded-2xl p-4">
            <h3 className="text-sm font-bold text-sky-950 flex items-center gap-2 mb-2">
              <Volume2 className="w-4 h-4 text-sky-700" />
              Kecepatan Suara Pengucapan (Text-to-Speech)
            </h3>
            <p className="text-xs text-sky-900/80 mb-4">
              Untuk anak SD kelas 3, kecepatan lambat (sekitar 0.8x) sangat disarankan agar pelafalan bahasa Inggris terdengar jelas.
            </p>

            <div className="space-y-3">
              <div className="flex items-center justify-between text-xs font-bold text-slate-700">
                <span>0.6x (Sangat Lambat)</span>
                <span className="bg-sky-200/80 text-sky-900 px-3 py-0.5 rounded-full text-sm">
                  {soundRate.toFixed(1)}x {soundRate === 0.8 && '⭐ Ideal'}
                </span>
                <span>1.2x (Cepat)</span>
              </div>

              <input
                type="range"
                min="0.6"
                max="1.2"
                step="0.1"
                value={soundRate}
                onChange={(e) => handleRateChange(parseFloat(e.target.value))}
                className="w-full accent-sky-600 cursor-pointer"
              />

              <div className="flex items-center justify-between pt-2">
                <button
                  type="button"
                  onClick={handleTestVoice}
                  className="inline-flex items-center gap-2 px-4 py-2 bg-sky-600 hover:bg-sky-700 text-white rounded-xl text-xs font-bold shadow-xs active:scale-95 transition-all cursor-pointer"
                >
                  <Volume2 className="w-4 h-4" /> Uji Suara Pip 🐧
                </button>

                <button
                  type="button"
                  onClick={handleToggleSound}
                  className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold border transition-colors cursor-pointer ${
                    soundEnabled
                      ? 'bg-emerald-100 text-emerald-800 border-emerald-300'
                      : 'bg-rose-100 text-rose-800 border-rose-300'
                  }`}
                >
                  {soundEnabled ? '🔊 Efek Suara: Aktif' : '🔇 Efek Suara: Mute'}
                </button>
              </div>
            </div>
          </div>

          {/* Section 3: Tampilan & Aksesibilitas (Kurangi Animasi) */}
          <div className="bg-white border-2 border-sky-100 rounded-2xl p-4 flex items-center justify-between gap-4">
            <div>
              <h3 className="text-sm font-bold text-[#1F4E6B] flex items-center gap-2">
                <span>🌊</span> Kurangi Animasi (Reduce Motion)
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Matikan animasi mengapung dan gelembung latar belakang agar lebih ringan di tablet lama.
              </p>
            </div>
            <button
              type="button"
              onClick={handleToggleReducedMotion}
              className={`px-4 py-2 rounded-xl text-xs font-black border transition-all cursor-pointer shrink-0 ${
                reducedMotion
                  ? 'bg-[#FFE9A8] text-[#1F4E6B] border-[#E5C358]'
                  : 'bg-slate-100 text-slate-600 border-slate-200'
              }`}
            >
              {reducedMotion ? '✅ Animasi Dikurangi' : 'Animasi Normal'}
            </button>
          </div>

          {/* Section 4: Pengelolaan Data & Reset */}
          <div className="bg-slate-50 border-2 border-slate-200 rounded-2xl p-4">
            <h3 className="text-sm font-bold text-slate-800 flex items-center gap-2 mb-2">
              <RotateCcw className="w-4 h-4 text-slate-600" />
              Kelola Data Lokal
            </h3>
            <p className="text-xs text-slate-500 mb-3">
              Semua paket game yang Anda buat dan profil bintang murid tersimpan di browser komputer ini.
            </p>

            <div className="flex flex-wrap gap-2.5">
              {onResetStudents && (
                <button
                  type="button"
                  onClick={() => {
                    if (confirmReset === 'students') {
                      onResetStudents();
                      setConfirmReset(null);
                      soundManager.playCorrect();
                    } else {
                      setConfirmReset('students');
                    }
                  }}
                  className={`px-3 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                    confirmReset === 'students'
                      ? 'bg-rose-600 text-white animate-pulse'
                      : 'bg-white border border-slate-300 hover:bg-rose-50 text-slate-700 hover:text-rose-700'
                  }`}
                >
                  {confirmReset === 'students' ? '⚠️ Yakin Hapus Skor Murid?' : 'Reset Riwayat & Skor Murid'}
                </button>
              )}

              {onResetPackages && (
                <button
                  type="button"
                  onClick={() => {
                    if (confirmReset === 'packages') {
                      onResetPackages();
                      setConfirmReset(null);
                      soundManager.playCorrect();
                    } else {
                      setConfirmReset('packages');
                    }
                  }}
                  className={`px-3 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                    confirmReset === 'packages'
                      ? 'bg-rose-600 text-white animate-pulse'
                      : 'bg-white border border-slate-300 hover:bg-rose-50 text-slate-700 hover:text-rose-700'
                  }`}
                >
                  {confirmReset === 'packages' ? '⚠️ Yakin Pulihkan Paket Bawaan?' : 'Pulihkan Paket Contoh Bawaan'}
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="pt-4 border-t border-slate-100 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-6 py-2.5 bg-slate-800 hover:bg-slate-900 text-white rounded-xl text-sm font-bold shadow-xs active:scale-95 transition-all cursor-pointer"
          >
            Tutup
          </button>
        </div>
      </div>
    </div>
  );
};
