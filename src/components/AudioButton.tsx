import React, { useState } from 'react';
import { Volume2 } from 'lucide-react';
import { soundManager } from '../utils/audio';

interface AudioButtonProps {
  textToSpeak: string;
  rate?: number;
  label?: string;
  size?: 'sm' | 'md' | 'lg';
  variant?: 'primary' | 'secondary' | 'ghost';
  className?: string;
  autoSpeakOnMount?: boolean;
}

export const AudioButton: React.FC<AudioButtonProps> = ({
  textToSpeak,
  rate = 0.8,
  label,
  size = 'md',
  variant = 'primary',
  className = '',
}) => {
  const [isPlaying, setIsPlaying] = useState(false);

  const handleClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (isPlaying) {
      soundManager.stopSpeaking();
      setIsPlaying(false);
      return;
    }

    setIsPlaying(true);
    soundManager.speakEnglish(textToSpeak, rate, () => {
      setIsPlaying(false);
    });
  };

  const sizeClasses = {
    sm: 'px-2.5 py-1.5 text-xs min-h-[38px]',
    md: 'px-4 py-2.5 text-sm min-h-[48px]',
    lg: 'px-5 py-3 text-base min-h-[56px]',
  };

  const iconSizes = {
    sm: 16,
    md: 20,
    lg: 24,
  };

  const variantClasses = {
    primary:
      'bg-amber-400 hover:bg-amber-300 text-amber-950 font-bold border-2 border-amber-500 shadow-md active:translate-y-0.5',
    secondary:
      'bg-sky-100 hover:bg-sky-200 text-sky-900 font-bold border-2 border-sky-300 shadow-xs active:translate-y-0.5',
    ghost:
      'bg-white/80 hover:bg-white text-slate-700 hover:text-amber-700 border border-slate-200 shadow-xs',
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      aria-label={`Dengarkan: ${textToSpeak}`}
      title="Dengarkan pengucapan bahasa Inggris"
      className={`inline-flex items-center justify-center gap-2 rounded-2xl transition-all cursor-pointer select-none active:scale-95 ${sizeClasses[size]} ${variantClasses[variant]} ${
        isPlaying ? 'ring-4 ring-amber-400 ring-offset-2 animate-pulse' : ''
      } ${className}`}
    >
      <Volume2
        size={iconSizes[size]}
        className={`shrink-0 transition-transform ${isPlaying ? 'scale-125 text-amber-900' : ''}`}
      />
      {label && <span className="whitespace-nowrap font-medium">{label}</span>}
      {isPlaying && (
        <span className="flex items-center gap-0.5 h-3">
          <span className="w-1 bg-amber-900 rounded-full h-2 animate-bounce" style={{ animationDelay: '0ms' }} />
          <span className="w-1 bg-amber-900 rounded-full h-3 animate-bounce" style={{ animationDelay: '150ms' }} />
          <span className="w-1 bg-amber-900 rounded-full h-2 animate-bounce" style={{ animationDelay: '300ms' }} />
        </span>
      )}
    </button>
  );
};
