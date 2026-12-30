import React from 'react';
import { BRAND } from '../config/brand';

export type PipMood = 'happy' | 'cheering' | 'thinking' | 'oops' | 'diving' | 'sleeping';

export interface PipProps {
  mood?: PipMood;
  size?: 'sm' | 'md' | 'lg' | 'hero';
  message?: string;
  className?: string;
  showSpeechBubble?: boolean;
}

export const Pip: React.FC<PipProps> = ({
  mood = 'happy',
  size = 'md',
  message,
  className = '',
  showSpeechBubble = true,
}) => {
  const sizePx = {
    sm: 52,
    md: 90,
    lg: 135,
    hero: 190,
  }[size];

  return (
    <div className={`relative inline-flex flex-col items-center select-none ${className}`}>
      {/* Optional Ocean Speech Bubble */}
      {message && showSpeechBubble && (
        <div className="mb-2 px-3.5 py-1.5 bg-white/95 backdrop-blur-xs text-[#1F4E6B] text-xs sm:text-sm font-bold rounded-2xl shadow-md border-2 border-[#9BE8E4] relative animate-float-gentle max-w-xs text-center z-10">
          <span>{message}</span>
          {/* Bubble tail */}
          <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 w-0 h-0 border-x-6 border-x-transparent border-t-8 border-t-white" />
          <div className="absolute -bottom-2.5 left-1/2 -translate-x-1/2 w-0 h-0 border-x-7 border-x-transparent border-t-9 border-t-[#9BE8E4] -z-10" />
        </div>
      )}

      {/* Inline Scalable SVG Mascot: Pip the Penguin Explorer */}
      <div
        style={{ width: sizePx, height: sizePx }}
        className="relative transition-transform duration-300 animate-float-gentle flex items-center justify-center shrink-0"
      >
        <svg
          viewBox="0 0 200 200"
          width="100%"
          height="100%"
          className="drop-shadow-md overflow-visible"
        >
          <defs>
            {/* Body Gradient */}
            <linearGradient id="pipBodyGrad" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#6D91AF" />
              <stop offset="100%" stopColor="#4A6E8C" />
            </linearGradient>

            {/* Belly Soft White Gradient */}
            <linearGradient id="pipBellyGrad" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#FFFFFF" />
              <stop offset="100%" stopColor="#EDF6FB" />
            </linearGradient>

            {/* Coral Scarf Gradient */}
            <linearGradient id="pipScarfGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#FFA6AF" />
              <stop offset="100%" stopColor="#FF7E8C" />
            </linearGradient>

            {/* Goggles Glass Gradient */}
            <linearGradient id="pipGogglesGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#C2F5F2" />
              <stop offset="100%" stopColor="#6FD3CF" />
            </linearGradient>
          </defs>

          {/* Background Water Bubbles when diving or cheering */}
          {(mood === 'diving' || mood === 'cheering') && (
            <g className="animate-bubble-float opacity-70">
              <circle cx="35" cy="40" r="6" fill="#BFE6FF" opacity="0.6" />
              <circle cx="165" cy="50" r="8" fill="#9BE8E4" opacity="0.7" />
              <circle cx="175" cy="85" r="4" fill="#FFFFFF" opacity="0.8" />
              <circle cx="25" cy="95" r="5" fill="#BFE6FF" opacity="0.5" />
            </g>
          )}

          {/* Backpack (Explorer attribute) behind body */}
          <rect
            x="48"
            y="95"
            width="22"
            height="34"
            rx="8"
            fill="#D2996E"
            stroke="#9E6B43"
            strokeWidth="3"
            transform="rotate(-8 48 95)"
          />
          <rect
            x="49"
            y="99"
            width="18"
            height="8"
            rx="3"
            fill="#E5B288"
          />

          {/* Feet (Soft Orange, Rounded) */}
          {mood !== 'diving' ? (
            <g id="pipFeet">
              {/* Left Foot */}
              <ellipse
                cx="78"
                cy="176"
                rx="16"
                ry="9"
                fill="#FFA552"
                stroke="#E5822B"
                strokeWidth="2.5"
                transform="rotate(-5 78 176)"
              />
              {/* Right Foot */}
              <ellipse
                cx="122"
                cy="176"
                rx="16"
                ry="9"
                fill="#FFA552"
                stroke="#E5822B"
                strokeWidth="2.5"
                transform="rotate(5 122 176)"
              />
            </g>
          ) : (
            /* Swimming feet tucked */
            <g id="pipSwimmingFeet">
              <ellipse cx="82" cy="180" rx="14" ry="7" fill="#FFA552" transform="rotate(-20 82 180)" />
              <ellipse cx="118" cy="180" rx="14" ry="7" fill="#FFA552" transform="rotate(20 118 180)" />
            </g>
          )}

          {/* Main Body (Plump, friendly penguin silhouette) */}
          <ellipse
            cx="100"
            cy="116"
            rx="58"
            ry="64"
            fill="url(#pipBodyGrad)"
            stroke="#3D5A73"
            strokeWidth="4"
          />

          {/* White Belly */}
          <path
            d="M 66 112 C 66 84 82 72 100 72 C 118 72 134 84 134 112 C 134 146 122 168 100 168 C 78 168 66 146 66 112 Z"
            fill="url(#pipBellyGrad)"
            stroke="#D6E8F2"
            strokeWidth="2"
          />

          {/* Left Wing / Flipper */}
          {mood === 'cheering' ? (
            <path
              d="M 46 100 C 26 78 18 52 32 44 C 44 38 56 65 52 94 Z"
              fill="#527694"
              stroke="#3D5A73"
              strokeWidth="3.5"
            />
          ) : mood === 'thinking' ? (
            <path
              d="M 44 114 C 28 118 36 138 48 132 C 54 126 52 116 44 114 Z"
              fill="#527694"
              stroke="#3D5A73"
              strokeWidth="3.5"
            />
          ) : (
            <path
              d="M 45 106 C 26 118 20 138 30 148 C 40 156 50 140 52 120 Z"
              fill="#527694"
              stroke="#3D5A73"
              strokeWidth="3.5"
            />
          )}

          {/* Right Wing / Flipper */}
          {mood === 'cheering' ? (
            <path
              d="M 154 100 C 174 78 182 52 168 44 C 156 38 144 65 148 94 Z"
              fill="#527694"
              stroke="#3D5A73"
              strokeWidth="3.5"
            />
          ) : mood === 'thinking' ? (
            /* Wing touching chin in thought */
            <path
              d="M 150 110 C 158 92 130 92 118 98 C 118 106 138 122 150 110 Z"
              fill="#527694"
              stroke="#3D5A73"
              strokeWidth="3.5"
            />
          ) : mood === 'oops' ? (
            /* Wing scratching back of head */
            <path
              d="M 150 112 C 168 96 156 68 142 74 C 136 82 142 108 150 112 Z"
              fill="#527694"
              stroke="#3D5A73"
              strokeWidth="3.5"
            />
          ) : (
            <path
              d="M 155 106 C 174 118 180 138 170 148 C 160 156 150 140 148 120 Z"
              fill="#527694"
              stroke="#3D5A73"
              strokeWidth="3.5"
            />
          )}

          {/* Eyes & Eyeballs */}
          {mood === 'sleeping' ? (
            /* Peaceful closed curved eyes */
            <g id="pipSleepingEyes">
              <path d="M 74 98 Q 84 106 94 98" fill="none" stroke="#1F4E6B" strokeWidth="3.5" strokeLinecap="round" />
              <path d="M 106 98 Q 116 106 126 98" fill="none" stroke="#1F4E6B" strokeWidth="3.5" strokeLinecap="round" />
            </g>
          ) : mood === 'cheering' ? (
            /* Happy curved smiling eyes */
            <g id="pipCheeringEyes">
              <path d="M 72 100 Q 84 88 96 100" fill="none" stroke="#1F4E6B" strokeWidth="4" strokeLinecap="round" />
              <path d="M 104 100 Q 116 88 128 100" fill="none" stroke="#1F4E6B" strokeWidth="4" strokeLinecap="round" />
            </g>
          ) : mood === 'oops' ? (
            /* Wide curious slightly surprised eyes */
            <g id="pipOopsEyes">
              <circle cx="83" cy="94" r="10" fill="#1F4E6B" />
              <circle cx="81" cy="91" r="3.5" fill="#FFFFFF" />
              <circle cx="85" cy="96" r="1.5" fill="#FFFFFF" />

              <circle cx="117" cy="94" r="10" fill="#1F4E6B" />
              <circle cx="115" cy="91" r="3.5" fill="#FFFFFF" />
              <circle cx="119" cy="96" r="1.5" fill="#FFFFFF" />
            </g>
          ) : (
            /* Standard big sparkly happy eyes */
            <g id="pipSparkleEyes">
              {/* Left Eye */}
              <circle cx="83" cy="94" r="11" fill="#1F4E6B" />
              <circle cx="80" cy="90" r="4.5" fill="#FFFFFF" />
              <circle cx="86" cy="97" r="2" fill="#FFFFFF" />

              {/* Right Eye */}
              <circle cx="117" cy="94" r="11" fill="#1F4E6B" />
              <circle cx="114" cy="90" r="4.5" fill="#FFFFFF" />
              <circle cx="120" cy="97" r="2" fill="#FFFFFF" />
            </g>
          )}

          {/* Rosy Pastel Pink Cheeks */}
          <circle cx="68" cy="106" r="8" fill="#FFB7C5" opacity="0.65" />
          <circle cx="132" cy="106" r="8" fill="#FFB7C5" opacity="0.65" />

          {/* Beak (Soft Orange, gentle smile shape) */}
          <path
            d="M 88 102 C 88 102 100 97 112 102 C 114 112 100 120 88 102 Z"
            fill="#FF9238"
            stroke="#E5781E"
            strokeWidth="2.5"
          />

          {/* Explorer Attribute 1: Coral Scarf around neck */}
          <g id="pipCoralScarf">
            {/* Main scarf band */}
            <path
              d="M 64 122 C 78 128 122 128 136 122 C 138 128 134 135 128 136 C 104 140 80 138 68 135 C 64 133 62 127 64 122 Z"
              fill="url(#pipScarfGrad)"
              stroke="#D95C6B"
              strokeWidth="2.5"
            />
            {/* Scarf knot and trailing flutter */}
            <path
              d="M 112 128 C 116 132 120 148 116 154 C 112 150 108 136 112 128 Z"
              fill="#FF7E8C"
              stroke="#D95C6B"
              strokeWidth="2"
            />
            <circle cx="114" cy="130" r="5" fill="#FFA6AF" stroke="#D95C6B" strokeWidth="2" />
          </g>

          {/* Explorer Attribute 2: Goggles / Snorkel Mask pushed up on Forehead */}
          <g id="pipGoggles">
            {/* Elastic strap wrapping around head */}
            <path
              d="M 47 70 C 60 55 140 55 153 70"
              fill="none"
              stroke="#FF7E8C"
              strokeWidth="5"
              strokeLinecap="round"
            />
            {/* Left lens frame */}
            <ellipse
              cx="82"
              cy="60"
              rx="15"
              ry="11"
              fill="url(#pipGogglesGrad)"
              stroke="#395873"
              strokeWidth="3.5"
              transform="rotate(-5 82 60)"
            />
            {/* Left lens glare */}
            <path d="M 76 56 Q 84 53 88 56" fill="none" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" opacity="0.8" />

            {/* Right lens frame */}
            <ellipse
              cx="118"
              cy="60"
              rx="15"
              ry="11"
              fill="url(#pipGogglesGrad)"
              stroke="#395873"
              strokeWidth="3.5"
              transform="rotate(5 118 60)"
            />
            {/* Right lens glare */}
            <path d="M 112 56 Q 120 53 124 56" fill="none" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" opacity="0.8" />

            {/* Goggle bridge */}
            <rect x="94" y="58" width="12" height="4" rx="2" fill="#395873" />
          </g>

          {/* Cheering Accessory: Pearl or Trophy */}
          {mood === 'cheering' && (
            <g className="animate-bounce">
              <ellipse cx="100" cy="30" rx="12" ry="10" fill="#FFE9A8" stroke="#E6B800" strokeWidth="2.5" />
              <text x="100" y="34" textAnchor="middle" fontSize="11" fontWeight="bold" fill="#7A5C00">
                🦪
              </text>
            </g>
          )}

          {/* Thinking Bubbles */}
          {mood === 'thinking' && (
            <g className="animate-bubble-float">
              <circle cx="140" cy="45" r="4" fill="#9BE8E4" stroke="#6FD3CF" strokeWidth="1.5" />
              <circle cx="148" cy="35" r="7" fill="#BFE6FF" stroke="#8ECDF5" strokeWidth="2" />
              <circle cx="160" cy="22" r="11" fill="#FFFFFF" stroke="#9BE8E4" strokeWidth="2" />
              <text x="160" y="26" textAnchor="middle" fontSize="12">
                💡
              </text>
            </g>
          )}

          {/* Oops cute sweatdrop */}
          {mood === 'oops' && (
            <path
              d="M 145 70 C 145 64 152 56 152 56 C 152 56 159 64 159 70 C 159 74 156 77 152 77 C 148 77 145 74 145 70 Z"
              fill="#9BE8E4"
              stroke="#6FD3CF"
              strokeWidth="1.5"
              className="animate-pulse"
            />
          )}
        </svg>
      </div>
    </div>
  );
};

// Re-export as PipMascot as well for convenience
export const PipMascot = Pip;
