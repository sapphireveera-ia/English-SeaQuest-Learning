import React, { useState, useRef } from 'react';
import {
  Award,
  Printer,
  Download,
  Image as ImageIcon,
  X,
  Star,
  Edit2,
  Check,
  Sparkles,
} from 'lucide-react';
import confetti from 'canvas-confetti';
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';
import { Pip } from './Pip';
import { BRAND, THEME_COLORS, OCEAN_GAMES } from '../config/brand';
import { soundManager } from '../utils/audio';

interface CertificateModalProps {
  isOpen: boolean;
  onClose: () => void;
  playerName: string;
  totalStars: number;
  totalPoints: number;
  packageTitle?: string;
  gameStars?: Record<number, number>;
  onOpenStudentModal?: () => void;
}

export const CertificateModal: React.FC<CertificateModalProps> = ({
  isOpen,
  onClose,
  playerName,
  totalStars,
  totalPoints,
  packageTitle,
  gameStars = {},
  onOpenStudentModal,
}) => {
  const [recipientName, setRecipientName] = useState(playerName || 'Penyelam Cilik');
  const [isEditingName, setIsEditingName] = useState(false);
  const [teacherName, setTeacherName] = useState('Guru Bahasa Inggris');
  const [isExporting, setIsExporting] = useState(false);

  const certRef = useRef<HTMLDivElement>(null);

  if (!isOpen) return null;

  const todayStr = new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(new Date());

  // Dynamic Pip message based on stars
  let pipMessage = 'Kamu sudah berani menyelam! Yuk jelajahi lagi!';
  if (totalStars >= 20) {
    pipMessage = 'Luar biasa! Kamu Kapten English yang hebat!';
  } else if (totalStars >= 12) {
    pipMessage = 'Hebat! Teruslah berpetualang dan belajar ya!';
  }

  // Trigger celebration confetti
  const triggerConfetti = () => {
    confetti({
      particleCount: 70,
      spread: 70,
      origin: { y: 0.6 },
      colors: ['#8ECDF5', '#9BE8E4', '#FFE9A8', '#FF9FA8', '#FFFFFF'],
    });
  };

  // 1. Export as PDF (A4 Landscape)
  const handleExportPDF = async () => {
    if (!certRef.current) return;
    setIsExporting(true);
    soundManager.playClick();

    try {
      const canvas = await html2canvas(certRef.current, {
        scale: 2,
        useCORS: true,
        backgroundColor: '#FFFFFF',
      });

      const imgData = canvas.toDataURL('image/png');
      // A4 landscape: 297mm x 210mm
      const pdf = new jsPDF({
        orientation: 'landscape',
        unit: 'mm',
        format: 'a4',
      });

      pdf.addImage(imgData, 'PNG', 10, 10, 277, 190);
      const safeName = recipientName.replace(/[^a-zA-Z0-9]/g, '_');
      pdf.save(`Sertifikat_SeaQuest_${safeName}.pdf`);
      triggerConfetti();
    } catch (err) {
      console.error('Failed to export PDF:', err);
      alert('Gagal mengekspor PDF, coba gunakan tombol Cetak.');
    } finally {
      setIsExporting(false);
    }
  };

  // 2. Export as PNG Image
  const handleExportPNG = async () => {
    if (!certRef.current) return;
    setIsExporting(true);
    soundManager.playClick();

    try {
      const canvas = await html2canvas(certRef.current, {
        scale: 2,
        useCORS: true,
        backgroundColor: '#FFFFFF',
      });

      const imgData = canvas.toDataURL('image/png');
      const downloadAnchor = document.createElement('a');
      downloadAnchor.setAttribute('href', imgData);
      const safeName = recipientName.replace(/[^a-zA-Z0-9]/g, '_');
      downloadAnchor.setAttribute('download', `Sertifikat_SeaQuest_${safeName}.png`);
      document.body.appendChild(downloadAnchor);
      downloadAnchor.click();
      downloadAnchor.remove();
      triggerConfetti();
    } catch (err) {
      console.error('Failed to export PNG:', err);
    } finally {
      setIsExporting(false);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/60 backdrop-blur-xs overflow-y-auto">
      <div className="relative w-full max-w-4xl bg-white rounded-3xl border-4 border-[#9BE8E4] shadow-2xl p-4 sm:p-6 my-6 text-[#1F4E6B] animate-in fade-in zoom-in duration-200 flex flex-col max-h-[92vh]">
        {/* Top Modal Controls */}
        <div className="flex items-center justify-between pb-3 border-b border-sky-100 shrink-0">
          <div className="flex items-center gap-2">
            <span className="text-xl">📜</span>
            <span className="font-extrabold text-sm text-[#1F4E6B]">
              Sertifikat Prestasi SeaQuest English
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handlePrint}
              className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-[#1F4E6B] rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <Printer size={14} />
              <span className="hidden sm:inline">Cetak</span>
            </button>
            <button
              type="button"
              onClick={handleExportPNG}
              disabled={isExporting}
              className="px-3 py-1.5 bg-sky-50 hover:bg-sky-100 text-[#1F4E6B] border border-sky-200 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <ImageIcon size={14} />
              <span className="hidden sm:inline">Simpan PNG</span>
            </button>
            <button
              type="button"
              onClick={handleExportPDF}
              disabled={isExporting}
              className="px-3.5 py-1.5 bg-[#6FD3CF] hover:bg-[#52C5C1] text-white rounded-xl text-xs font-black flex items-center gap-1.5 shadow-xs transition-colors cursor-pointer"
            >
              <Download size={14} />
              <span>{isExporting ? 'Mengekspor...' : 'Unduh PDF'}</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-500 flex items-center justify-center transition-colors cursor-pointer"
            >
              <X size={16} />
            </button>
          </div>
        </div>

        {/* Certificate Printable Canvas Container */}
        <div className="overflow-y-auto py-3 px-1 flex-1 flex justify-center items-center">
          <div
            ref={certRef}
            className="w-full max-w-[850px] bg-gradient-to-b from-[#EBF7FF] via-white to-[#E6F7FF] rounded-3xl border-8 border-[#9BE8E4] p-6 sm:p-8 relative shadow-inner overflow-hidden text-center"
            style={{ minHeight: '520px' }}
          >
            {/* Wavy Ocean Border Accent */}
            <div className="absolute top-0 left-0 right-0 h-4 bg-gradient-to-r from-[#8ECDF5] via-[#9BE8E4] to-[#BFE6FF]" />
            <div className="absolute bottom-0 left-0 right-0 h-4 bg-gradient-to-r from-[#8ECDF5] via-[#9BE8E4] to-[#BFE6FF]" />

            {/* Corner Marine Elements */}
            <span className="absolute top-5 left-5 text-2xl select-none opacity-80">🐚</span>
            <span className="absolute top-5 right-5 text-2xl select-none opacity-80">⭐</span>
            <span className="absolute bottom-5 left-5 text-2xl select-none opacity-80">🪸</span>
            <span className="absolute bottom-5 right-5 text-2xl select-none opacity-80">🫧</span>

            {/* Header Brand */}
            <div className="flex items-center justify-center gap-2 mb-1">
              <span className="text-xl">🌊</span>
              <span className="text-xs sm:text-sm font-black tracking-widest text-[#1F4E6B] uppercase">
                {BRAND.APP_NAME} &bull; {BRAND.TAGLINE}
              </span>
              <span className="text-xl">🌊</span>
            </div>

            <h2 className="text-2xl sm:text-4xl font-black text-[#1F4E6B] tracking-tight mb-1">
              SERTIFIKAT PRESTASI
            </h2>
            <p className="text-xs sm:text-sm font-bold text-[#4A7694] mb-4 uppercase tracking-wider">
              PENJELAJAH BAHASA INGGRIS SD KELAS 3 BERSAMA PIP
            </p>

            {/* Recipient Name Box */}
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-widest mb-1">
              Diberikan dengan bangga kepada:
            </p>
            <div className="inline-flex items-center justify-center gap-2 mb-3">
              {isEditingName ? (
                <div className="flex items-center gap-1">
                  <input
                    type="text"
                    value={recipientName}
                    onChange={(e) => setRecipientName(e.target.value)}
                    className="text-2xl sm:text-3xl font-black text-[#1F4E6B] border-b-2 border-[#6FD3CF] bg-transparent text-center focus:outline-hidden px-2"
                    autoFocus
                  />
                  <button
                    type="button"
                    onClick={() => setIsEditingName(false)}
                    className="p-1 bg-[#6FD3CF] text-white rounded-lg cursor-pointer"
                  >
                    <Check size={16} />
                  </button>
                </div>
              ) : (
                <div
                  onClick={() => setIsEditingName(true)}
                  className="group cursor-pointer flex items-center gap-2 border-b-2 border-dashed border-[#9BE8E4] pb-1 px-4 hover:border-[#6FD3CF]"
                  title="Klik untuk mengubah nama murid"
                >
                  <span className="text-2xl sm:text-4xl font-black text-[#1F4E6B]">
                    {recipientName}
                  </span>
                  <Edit2 size={16} className="text-slate-400 group-hover:text-[#6FD3CF]" />
                </div>
              )}
            </div>

            {/* Achievement Paragraph */}
            <p className="text-xs sm:text-sm text-slate-700 max-w-xl mx-auto leading-relaxed mb-4 font-medium">
              Telah berhasil menyelesaikan 8 zona petualangan bawah laut pada materi{' '}
              <strong className="text-[#1F4E6B]">&quot;{packageTitle || 'Bahasa Inggris SD'}&quot;</strong>{' '}
              dengan penuh semangat dan keberanian!
            </p>

            {/* Pip Mascot with Speech & Trophy */}
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-4">
              <Pip mood="cheering" size="sm" showSpeechBubble={false} />
              <div className="bg-white/90 backdrop-blur-xs border-2 border-[#9BE8E4] px-4 py-2 rounded-2xl shadow-xs text-xs font-black text-[#1F4E6B] max-w-md">
                <span>💬 Pip berkata: &quot;{pipMessage}&quot;</span>
              </div>
            </div>

            {/* Score & Stars Display */}
            <div className="flex items-center justify-center gap-6 sm:gap-10 mb-4 bg-white/90 border border-sky-200 rounded-2xl py-2.5 px-6 shadow-xs max-w-md mx-auto">
              <div className="text-center">
                <div className="flex items-center justify-center gap-1 text-amber-500 font-black text-xl sm:text-2xl">
                  <Star size={22} className="fill-amber-400 text-amber-500" />
                  <span>{totalStars} / 24</span>
                </div>
                <span className="text-[10px] font-bold text-slate-500">Bintang Laut</span>
              </div>

              <div className="h-8 w-px bg-slate-200" />

              <div className="text-center">
                <div className="flex items-center justify-center gap-1 text-indigo-700 font-black text-xl sm:text-2xl">
                  <span className="text-xl">🦪</span>
                  <span>{totalPoints}</span>
                </div>
                <span className="text-[10px] font-bold text-slate-500">Total Mutiara</span>
              </div>
            </div>

            {/* Mini Table of 8 Ocean Games */}
            <div className="grid grid-cols-4 sm:grid-cols-8 gap-1.5 max-w-2xl mx-auto mb-6">
              {OCEAN_GAMES.map((g) => {
                const s = gameStars[g.id] || 0;
                return (
                  <div
                    key={g.id}
                    className="p-1.5 bg-white/80 rounded-xl border border-sky-100 text-center"
                  >
                    <span className="text-base select-none">{g.icon}</span>
                    <span className="block text-[9px] font-extrabold text-[#1F4E6B] truncate">
                      {g.shortName}
                    </span>
                    <div className="flex justify-center text-[10px] text-amber-500">
                      {'⭐'.repeat(Math.max(1, s))}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Signature & Date Footer */}
            <div className="flex items-end justify-between px-6 pt-2 border-t border-sky-200/80 text-xs">
              <div className="text-left">
                <span className="text-[11px] text-slate-400 block">Tanggal:</span>
                <span className="font-bold text-slate-700">{todayStr}</span>
              </div>

              <div className="text-center">
                <span className="text-2xl select-none">🦪 ⭐ 🐧</span>
                <span className="block text-[10px] font-bold text-[#6FD3CF]">SeaQuest English Certified</span>
              </div>

              <div className="text-right">
                <span className="text-[11px] text-slate-400 block">Tanda Tangan Guru:</span>
                <input
                  type="text"
                  value={teacherName}
                  onChange={(e) => setTeacherName(e.target.value)}
                  className="font-bold text-slate-700 border-b border-dashed border-slate-300 bg-transparent text-right text-xs focus:outline-hidden"
                  placeholder="Nama Guru"
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
