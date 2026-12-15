import React from 'react';
import { HeroForm } from '../game/characterModels';

export function Ben10TitleLockup() {
  return (
    <svg
      viewBox="0 0 560 150"
      className="w-full max-w-[440px] h-auto drop-shadow-[0_10px_28px_rgba(0,0,0,0.75)]"
      role="img"
      aria-label="Ben 10 Run"
    >
      <defs>
        <linearGradient id="benGreen" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#a3ff33" />
          <stop offset="55%" stopColor="#39e600" />
          <stop offset="100%" stopColor="#15803d" />
        </linearGradient>
        <linearGradient id="steelText" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="100%" stopColor="#cbd5e1" />
        </linearGradient>
      </defs>

      {/* Omnitrix Emblem Crest */}
      <g transform="translate(68, 75)">
        <circle r="50" fill="#090d16" stroke="#475569" strokeWidth="6" />
        <circle r="40" fill="#1e293b" />
        <circle r="34" fill="#39e600" />
        <polygon points="-22,-24 22,-24 0,0" fill="#090d16" />
        <polygon points="-22,24 22,24 0,0" fill="#090d16" />
        <polygon points="-20,-20 0,0 -20,20" fill="#a3ff33" stroke="#090d16" strokeWidth="3" />
        <polygon points="20,-20 0,0 20,20" fill="#a3ff33" stroke="#090d16" strokeWidth="3" />
      </g>

      {/* Bold Cartoon Athletic Title */}
      <text
        x="136"
        y="74"
        fontFamily="'Chakra Petch', sans-serif"
        fontWeight="700"
        fontStyle="italic"
        fontSize="60"
        letterSpacing="2"
        fill="url(#steelText)"
        stroke="#090d16"
        strokeWidth="6"
        paintOrder="stroke"
      >
        BEN
        <tspan fill="url(#benGreen)" dx="10">
          10
        </tspan>
      </text>

      <text
        x="140"
        y="124"
        fontFamily="'Chakra Petch', sans-serif"
        fontWeight="700"
        fontStyle="italic"
        fontSize="44"
        letterSpacing="8"
        fill="url(#benGreen)"
        stroke="#090d16"
        strokeWidth="5"
        paintOrder="stroke"
      >
        RUN
      </text>
    </svg>
  );
}

export function OmnitrixEmblemSvg({ className = 'w-6 h-6' }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
      <circle cx="32" cy="32" r="29" fill="#090d16" stroke="#64748b" strokeWidth="4" />
      <circle cx="32" cy="32" r="22" fill="#39e600" />
      <polygon points="15,15 49,15 32,32" fill="#090d16" />
      <polygon points="15,49 49,49 32,32" fill="#090d16" />
      <polygon points="16,17 32,32 16,47" fill="#a3ff33" />
      <polygon points="48,17 32,32 48,47" fill="#a3ff33" />
    </svg>
  );
}

export function HeroPortraitSvg({
  form,
  className = 'w-9 h-9',
}: {
  form: HeroForm;
  className?: string;
}) {
  if (form === 'xlr8') {
    return (
      <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
        <circle cx="32" cy="32" r="30" fill="#091526" stroke="#38bdf8" strokeWidth="3" />
        <path d="M16 42 L26 14 L50 22 L38 46 Z" fill="#0f172a" />
        <path d="M24 24 L46 26 L40 36 L22 34 Z" fill="#38bdf8" />
        <circle cx="32" cy="48" r="6" fill="#65ff2e" />
      </svg>
    );
  }
  if (form === 'diamondhead') {
    return (
      <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
        <circle cx="32" cy="32" r="30" fill="#082422" stroke="#2dd4bf" strokeWidth="3" />
        <polygon points="32,10 48,26 42,50 22,50 16,26" fill="#2dd4bf" stroke="#0f172a" strokeWidth="2.5" />
        <polygon points="32,10 40,26 32,38 24,26" fill="#99f6e4" />
        <polygon points="24,28 29,28 27,32" fill="#65ff2e" />
        <polygon points="35,28 40,28 37,32" fill="#65ff2e" />
      </svg>
    );
  }
  if (form === 'heatblast') {
    return (
      <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
        <circle cx="32" cy="32" r="30" fill="#2a1208" stroke="#f97316" strokeWidth="3" />
        <path d="M20 46 Q18 28 32 10 Q46 28 44 46 Z" fill="#f97316" />
        <path d="M24 44 Q24 30 32 18 Q40 30 40 44 Z" fill="#fde047" />
        <polygon points="24,30 30,32 25,35" fill="#fff7ed" />
        <polygon points="40,30 34,32 39,35" fill="#fff7ed" />
      </svg>
    );
  }
  if (form === 'fourarms') {
    return (
      <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
        <circle cx="32" cy="32" r="30" fill="#280b0e" stroke="#ef4444" strokeWidth="3" />
        <rect x="29" y="10" width="6" height="14" rx="2" fill="#0f172a" />
        <rect x="18" y="20" width="28" height="26" rx="8" fill="#dc2626" />
        <circle cx="25" cy="29" r="2.6" fill="#fde047" />
        <circle cx="39" cy="29" r="2.6" fill="#fde047" />
        <circle cx="25" cy="36" r="2.2" fill="#fde047" />
        <circle cx="39" cy="36" r="2.2" fill="#fde047" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
      <circle cx="32" cy="32" r="30" fill="#102418" stroke="#4ade80" strokeWidth="3" />
      <path d="M14 26 Q22 10 34 14 Q46 10 50 26 L46 28 Q32 22 18 28 Z" fill="#5c361e" />
      <rect x="19" y="24" width="26" height="24" rx="8" fill="#f3c6a5" />
      <circle cx="27" cy="34" r="3" fill="#16a34a" />
      <circle cx="37" cy="34" r="3" fill="#16a34a" />
      <path d="M26 42 Q32 46 38 41" fill="none" stroke="#5b2d1b" strokeWidth="2.5" strokeLinecap="round" />
    </svg>
  );
}
