import React, { useState } from 'react';
import {
  X,
  BookOpen,
  Clock,
  Tv,
  Mic,
  Gamepad2,
  CheckCircle,
  HelpCircle,
  Sparkles,
  Award,
  Users,
} from 'lucide-react';

interface HelpModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const HelpModal: React.FC<HelpModalProps> = ({ isOpen, onClose }) => {
  const [activeTab, setActiveTab] = useState<'flow' | 'screen' | 'mic' | 'games'>('flow');

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-fadeIn">
      <div className="bg-white rounded-3xl max-w-2xl w-full p-6 shadow-2xl border-4 border-indigo-100 max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-slate-100 shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-[#8ECDF5] to-[#9BE8E4] border border-[#6FD3CF] text-[#1F4E6B] flex items-center justify-center text-2xl shadow-xs">
              🐧
            </div>
            <div>
              <h2 className="text-xl font-bold text-[#1F4E6B]">Panduan Guru SeaQuest English</h2>
              <p className="text-xs text-[#4A7694] font-medium">
                Petunjuk praktis mengajar sesi 60 menit, tips proyektor, dan mikrofon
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

        {/* Tab Navigation */}
        <div className="flex gap-2 pt-4 pb-2 border-b border-slate-100 shrink-0 overflow-x-auto">
          <button
            type="button"
            onClick={() => setActiveTab('flow')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer whitespace-nowrap ${
              activeTab === 'flow'
                ? 'bg-indigo-600 text-white shadow-xs'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            <Clock className="w-4 h-4" /> Alur Sesi 60 Menit
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('screen')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer whitespace-nowrap ${
              activeTab === 'screen'
                ? 'bg-indigo-600 text-white shadow-xs'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            <Tv className="w-4 h-4" /> Tablet & Proyektor
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('mic')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer whitespace-nowrap ${
              activeTab === 'mic'
                ? 'bg-indigo-600 text-white shadow-xs'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            <Mic className="w-4 h-4" /> Tips Mikrofon & Chrome
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('games')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer whitespace-nowrap ${
              activeTab === 'games'
                ? 'bg-indigo-600 text-white shadow-xs'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            <Gamepad2 className="w-4 h-4" /> 8 Jenis Game
          </button>
        </div>

        {/* Tab Contents (Scrollable) */}
        <div className="py-4 overflow-y-auto space-y-4 flex-1 text-sm text-slate-700 leading-relaxed pr-1">
          {activeTab === 'flow' && (
            <div className="space-y-4 animate-fadeIn">
              <div className="bg-amber-50 border-2 border-amber-200 rounded-2xl p-4">
                <h3 className="font-bold text-amber-950 flex items-center gap-2 mb-2">
                  <Sparkles className="w-4 h-4 text-amber-600" />
                  Rancangan Struktur Sesi 60 Menit Ideal:
                </h3>
                <div className="space-y-2.5 text-xs text-amber-900">
                  <div className="flex gap-3 items-start bg-white p-2.5 rounded-xl border border-amber-200">
                    <span className="font-mono font-bold text-amber-700 shrink-0">00 - 05 mnt</span>
                    <div>
                      <strong className="block text-slate-800">Sapaan & Ice Breaking</strong>
                      Sapa murid bersama Pip si penguin penjelajah, dengarkan audio perkenalan, dan pilih nama murid/tim.
                    </div>
                  </div>

                  <div className="flex gap-3 items-start bg-white p-2.5 rounded-xl border border-amber-200">
                    <span className="font-mono font-bold text-amber-700 shrink-0">05 - 45 mnt</span>
                    <div>
                      <strong className="block text-slate-800">Petualangan 8 Stasiun Game</strong>
                      Mainkan berurutan Game 1 sampai 8 (rata-rata 5 menit per stasiun, timer panduan ada di pojok atas).
                    </div>
                  </div>

                  <div className="flex gap-3 items-start bg-white p-2.5 rounded-xl border border-amber-200">
                    <span className="font-mono font-bold text-amber-700 shrink-0">45 - 55 mnt</span>
                    <div>
                      <strong className="block text-slate-800">Mode Tim / Remedial Seru</strong>
                      Bagi kelas jadi 2-4 tim hewan laut lucu, mainkan stasiun favorit atau yang skornya masih 1 bintang.
                    </div>
                  </div>

                  <div className="flex gap-3 items-start bg-white p-2.5 rounded-xl border border-amber-200">
                    <span className="font-mono font-bold text-amber-700 shrink-0">55 - 60 mnt</span>
                    <div>
                      <strong className="block text-slate-800">Apresiasi & Sertifikat Pip</strong>
                      Buka sertifikat akhir, rayakan bintang murid dengan confetti, dan cetak / screenshot untuk dikirim ke orang tua!
                    </div>
                  </div>
                </div>
              </div>

              <div className="bg-sky-50 border border-sky-200 rounded-2xl p-4 text-xs text-sky-900">
                <strong className="text-sky-950 block mb-1 font-bold">💡 Tips Mengajar Lebih dari 1 Murid:</strong>
                Gunakan tombol <strong>&quot;👥 Ganti Peserta / Sesi Baru&quot;</strong> di bilah atas atau di peta. Setiap peserta baru otomatis memulai dari awal (Stasiun 1, 0 Bintang, 0 Mutiara). Anda juga bisa memilih murid yang tersimpan untuk memulai ulang dari 0 atau melanjutkan petualangan mereka!
              </div>
            </div>
          )}

          {activeTab === 'screen' && (
            <div className="space-y-4 animate-fadeIn">
              <div className="bg-emerald-50 border-2 border-emerald-200 rounded-2xl p-4">
                <h3 className="font-bold text-emerald-950 flex items-center gap-2 mb-2">
                  <Tv className="w-4 h-4 text-emerald-600" />
                  Penggunaan Proyektor & Smart TV di Kelas
                </h3>
                <ul className="list-disc pl-5 space-y-2 text-xs text-emerald-900">
                  <li>
                    <strong>Tampilan Besar & Terbaca:</strong> Semua font menggunakan Baloo 2 dan Fredoka dengan ukuran besar dan kontras ramah mata anak.
                  </li>
                  <li>
                    <strong>Mode Kelas / Tim:</strong> Tekan tombol tim di navbar untuk menampilkan papan skor kelas (Tim Singa, Lumba, Harimau, Panda). Anak-anak bisa maju satu per satu ke depan layar!
                  </li>
                  <li>
                    <strong>Shortcut Audio Cepat:</strong> Klik tombol speaker 🔊 kapan saja untuk memutar pengucapan native speaker aksen US berulang kali.
                  </li>
                </ul>
              </div>

              <div className="bg-purple-50 border-2 border-purple-200 rounded-2xl p-4">
                <h3 className="font-bold text-purple-950 flex items-center gap-2 mb-2">
                  <Gamepad2 className="w-4 h-4 text-purple-600" />
                  Penggunaan di Tablet (iPad / Android Tablet)
                </h3>
                <ul className="list-disc pl-5 space-y-2 text-xs text-purple-900">
                  <li>
                    Semua tombol dirancang dengan tinggi minimal 56px dan jarak yang lega sehingga sangat ramah jari kecil anak usia 8-9 tahun.
                  </li>
                  <li>
                    Pada game susun huruf dan kalimat kereta, anak cukup mengetuk tombol pilihan (tap-to-place) tanpa perlu seret-tarik yang rumit.
                  </li>
                </ul>
              </div>
            </div>
          )}

          {activeTab === 'mic' && (
            <div className="space-y-4 animate-fadeIn">
              <div className="bg-amber-50 border-2 border-amber-200 rounded-2xl p-4">
                <h3 className="font-bold text-amber-950 flex items-center gap-2 mb-2">
                  <Mic className="w-4 h-4 text-amber-600" />
                  Pengaturan Mikrofon untuk Game 3 (Suara Emas)
                </h3>
                <p className="text-xs text-amber-900 mb-3 leading-relaxed">
                  Web Speech Recognition berjalan paling sempurna di browser <strong>Google Chrome</strong> (desktop laptop atau Android).
                </p>
                <div className="space-y-2 text-xs text-amber-900">
                  <div className="bg-white p-3 rounded-xl border border-amber-200">
                    <strong>1. Muncul jendela izin mikrofon?</strong>
                    <p className="mt-1">Pilih <em>"Izinkan" (Allow)</em> saat pertama kali browser meminta akses mikrofon.</p>
                  </div>
                  <div className="bg-white p-3 rounded-xl border border-amber-200">
                    <strong>2. Izin tidak sengaja terblokir?</strong>
                    <p className="mt-1">Klik ikon gembok 🔒 atau slider di sebelah kiri kolom URL browser, lalu ubah <em>Mikrofon</em> menjadi <em>Izinkan</em>, kemudian refresh halaman.</p>
                  </div>
                  <div className="bg-white p-3 rounded-xl border border-amber-200">
                    <strong>3. Mode Cadangan: "Guru yang Menilai"</strong>
                    <p className="mt-1">Jika mikrofon perangkat sedang rusak atau browser tidak mendukung, Anda tidak perlu khawatir! Tekan tombol <strong>"Guru yang Menilai"</strong> di Game 3, lalu klik tombol besar <strong>✅ Benar</strong> atau <strong>🔁 Coba Lagi</strong> untuk menilai pengucapan murid secara langsung bersama guru.</p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'games' && (
            <div className="space-y-3 animate-fadeIn">
              <p className="text-xs text-slate-500 font-medium">
                Setiap Paket Game yang dibuat AI memuat tepat 8 stasiun game (masing-masing 10 soal = total 80 soal):
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
                <div className="p-3 rounded-2xl bg-sky-50 border border-sky-200">
                  <div className="font-bold text-sky-950 flex items-center gap-1.5 mb-1">
                    <span>1. 🐧 Pip Quiz</span>
                  </div>
                  <p className="text-sky-800">Pilihan ganda interaktif 3 opsi dengan ilustrasi dan penjelasan ramah.</p>
                </div>

                <div className="p-3 rounded-2xl bg-indigo-50 border border-indigo-200">
                  <div className="font-bold text-indigo-950 flex items-center gap-1.5 mb-1">
                    <span>2. 🐚 Kerang Ajaib</span>
                  </div>
                  <p className="text-indigo-800">Memory match 10 pasang kartu kerang kosakata dengan suara otomatis saat dibuka.</p>
                </div>

                <div className="p-3 rounded-2xl bg-amber-50 border border-amber-200">
                  <div className="font-bold text-amber-950 flex items-center gap-1.5 mb-1">
                    <span>3. 🐋 Nyanyian Paus</span>
                  </div>
                  <p className="text-amber-800">Latihan berbicara bahasa Inggris dengan panduan cara baca dan deteksi suara.</p>
                </div>

                <div className="p-3 rounded-2xl bg-rose-50 border border-rose-200">
                  <div className="font-bold text-rose-950 flex items-center gap-1.5 mb-1">
                    <span>4. 🫧 Gelembung Huruf</span>
                  </div>
                  <p className="text-rose-800">Menyusun gelembung huruf mengapung menjadi kata bahasa Inggris yang tepat.</p>
                </div>

                <div className="p-3 rounded-2xl bg-emerald-50 border border-emerald-200">
                  <div className="font-bold text-emerald-950 flex items-center gap-1.5 mb-1">
                    <span>5. ⛵ Kapal Kata</span>
                  </div>
                  <p className="text-emerald-800">Menyusun balok kata menjadi kalimat yang tepat sesuai pola tata bahasa.</p>
                </div>

                <div className="p-3 rounded-2xl bg-teal-50 border border-teal-200">
                  <div className="font-bold text-teal-950 flex items-center gap-1.5 mb-1">
                    <span>6. 📡 Sonar Pip</span>
                  </div>
                  <p className="text-teal-800">Latihan mendengarkan audio frekuensi native speaker dan menebak maknanya.</p>
                </div>

                <div className="p-3 rounded-2xl bg-fuchsia-50 border border-fuchsia-200">
                  <div className="font-bold text-fuchsia-950 flex items-center gap-1.5 mb-1">
                    <span>7. 🧰 Peti Harta Karun</span>
                  </div>
                  <p className="text-fuchsia-800">Mengisi kata yang hilang pada kalimat rumpang untuk membuka peti mutiara.</p>
                </div>

                <div className="p-3 rounded-2xl bg-amber-50 border border-amber-200">
                  <div className="font-bold text-amber-950 flex items-center gap-1.5 mb-1">
                    <span>8. 🔍 Penyelam Detektif</span>
                  </div>
                  <p className="text-amber-800">Mendeteksi tata bahasa bawah air: apakah sudah benar atau ada yang janggal.</p>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="pt-4 border-t border-slate-100 flex justify-end shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="px-6 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-sm font-bold shadow-xs active:scale-95 transition-all cursor-pointer"
          >
            Siap Mengajar!
          </button>
        </div>
      </div>
    </div>
  );
};
