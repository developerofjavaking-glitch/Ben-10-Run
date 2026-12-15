import React from 'react';
import { HeroForm } from '../game/characterModels';

export function Ben10TitleLockup() {
  return (
    <svg
      viewBox="0 0 580 156"
      className="w-full max-w-[440px] h-auto drop-shadow-[0_12px_28px_rgba(0,0,0,0.8)]"
      role="img"
      aria-label="Ben 10 Run"
    >
      <defs>
        <radialGradient id="titleOmniBg" cx="50%" cy="45%" r="55%">
          <stop offset="0%" stopColor="#d9ff66" />
          <stop offset="48%" stopColor="#39e600" />
          <stop offset="100%" stopColor="#14532d" />
        </radialGradient>
        <linearGradient id="titleBezel" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#94a3b8" />
          <stop offset="45%" stopColor="#334155" />
          <stop offset="100%" stopColor="#0f172a" />
        </linearGradient>
        <linearGradient id="benGreen" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#d9ff66" />
          <stop offset="45%" stopColor="#4ade80" />
          <stop offset="100%" stopColor="#15803d" />
        </linearGradient>
        <linearGradient id="steelText" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="52%" stopColor="#e2e8f0" />
          <stop offset="100%" stopColor="#94a3b8" />
        </linearGradient>
        <linearGradient id="speedSlash" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#39e600" />
          <stop offset="70%" stopColor="#a3ff33" />
          <stop offset="100%" stopColor="#39e600" stopOpacity="0" />
        </linearGradient>
      </defs>

      {/* Omnitrix Emblem Crest */}
      <g transform="translate(72, 78)">
        <circle r="56" fill="#060b12" stroke="url(#titleBezel)" strokeWidth="7" />
        <circle r="46" fill="#0f172a" stroke="#1e293b" strokeWidth="2.5" />
        <circle r="40" fill="url(#titleOmniBg)" />
        {/* Top & bottom hourglass cutouts */}
        <polygon points="-25,-28 25,-28 0,0" fill="#070c14" />
        <polygon points="-25,28 25,28 0,0" fill="#070c14" />
        {/* Beveled glowing side wings */}
        <polygon
          points="-24,-24 -2,0 -24,24 -32,14 -32,-14"
          fill="#a3ff33"
          stroke="#070c14"
          strokeWidth="3"
          strokeLinejoin="round"
        />
        <polygon
          points="24,-24 2,0 24,24 32,14 32,-14"
          fill="#a3ff33"
          stroke="#070c14"
          strokeWidth="3"
          strokeLinejoin="round"
        />
        {/* 4 directional calibration pins */}
        <circle cx="0" cy="-49" r="4.2" fill="#84ff4d" stroke="#060b12" strokeWidth="1.5" />
        <circle cx="0" cy="49" r="4.2" fill="#84ff4d" stroke="#060b12" strokeWidth="1.5" />
        <circle cx="-49" cy="0" r="4.2" fill="#84ff4d" stroke="#060b12" strokeWidth="1.5" />
        <circle cx="49" cy="0" r="4.2" fill="#84ff4d" stroke="#060b12" strokeWidth="1.5" />
        {/* Glass reflection arc */}
        <path
          d="M -28 -22 A 34 34 0 0 1 22 -28"
          fill="none"
          stroke="#ffffff"
          strokeOpacity="0.48"
          strokeWidth="3.5"
          strokeLinecap="round"
        />
      </g>

      {/* Extruded Depth Shadow + Bold Cartoon Athletic Title */}
      <text
        x="146"
        y="79"
        fontFamily="'Chakra Petch', sans-serif"
        fontWeight="700"
        fontStyle="italic"
        fontSize="62"
        letterSpacing="2"
        fill="#04080e"
      >
        BEN 10
      </text>
      <text
        x="142"
        y="74"
        fontFamily="'Chakra Petch', sans-serif"
        fontWeight="700"
        fontStyle="italic"
        fontSize="62"
        letterSpacing="2"
        fill="url(#steelText)"
        stroke="#070c14"
        strokeWidth="7"
        paintOrder="stroke"
      >
        BEN
        <tspan fill="url(#benGreen)" dx="12">
          10
        </tspan>
      </text>

      {/* Speed underline slash */}
      <polygon points="146,85 450,85 438,91 142,91" fill="url(#speedSlash)" />

      <text
        x="149"
        y="135"
        fontFamily="'Chakra Petch', sans-serif"
        fontWeight="700"
        fontStyle="italic"
        fontSize="44"
        letterSpacing="9"
        fill="#04080e"
      >
        RUN
      </text>
      <text
        x="145"
        y="131"
        fontFamily="'Chakra Petch', sans-serif"
        fontWeight="700"
        fontStyle="italic"
        fontSize="44"
        letterSpacing="9"
        fill="url(#benGreen)"
        stroke="#070c14"
        strokeWidth="6"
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
      <defs>
        <radialGradient id="omniEmblemCore" cx="50%" cy="45%" r="55%">
          <stop offset="0%" stopColor="#d9ff66" />
          <stop offset="55%" stopColor="#39e600" />
          <stop offset="100%" stopColor="#14532d" />
        </radialGradient>
        <linearGradient id="omniEmblemRim" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#94a3b8" />
          <stop offset="50%" stopColor="#334155" />
          <stop offset="100%" stopColor="#0f172a" />
        </linearGradient>
      </defs>
      <circle cx="32" cy="32" r="30" fill="#060b12" stroke="url(#omniEmblemRim)" strokeWidth="4" />
      <circle cx="32" cy="32" r="23" fill="url(#omniEmblemCore)" />
      <polygon points="16,15 48,15 32,32" fill="#070c14" />
      <polygon points="16,49 48,49 32,32" fill="#070c14" />
      <polygon points="15,17 31,32 15,47 11,40 11,24" fill="#a3ff33" stroke="#070c14" strokeWidth="1.5" strokeLinejoin="round" />
      <polygon points="49,17 33,32 49,47 53,40 53,24" fill="#a3ff33" stroke="#070c14" strokeWidth="1.5" strokeLinejoin="round" />
      <circle cx="32" cy="5.5" r="2.2" fill="#84ff4d" />
      <circle cx="32" cy="58.5" r="2.2" fill="#84ff4d" />
      <circle cx="5.5" cy="32" r="2.2" fill="#84ff4d" />
      <circle cx="58.5" cy="32" r="2.2" fill="#84ff4d" />
      <path d="M 16 17 A 18 18 0 0 1 44 15" fill="none" stroke="#ffffff" strokeOpacity="0.42" strokeWidth="2" strokeLinecap="round" />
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
      <svg viewBox="0 0 96 96" className={className} aria-hidden="true">
        <defs>
          <radialGradient id="xlr8Bg" cx="50%" cy="45%" r="55%">
            <stop offset="0%" stopColor="#0f2942" />
            <stop offset="100%" stopColor="#050b14" />
          </radialGradient>
          <linearGradient id="xlr8Visor" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#7dd3fc" />
            <stop offset="55%" stopColor="#0284c7" />
            <stop offset="100%" stopColor="#082f49" />
          </linearGradient>
        </defs>
        <circle cx="48" cy="48" r="45" fill="url(#xlr8Bg)" stroke="#38bdf8" strokeWidth="4" />
        {/* Speed streaks */}
        <path d="M12 36 H28 M8 48 H22 M14 60 H26" stroke="#38bdf8" strokeOpacity="0.45" strokeWidth="3" strokeLinecap="round" />
        {/* Neck / shoulder fin */}
        <path d="M26 84 L34 62 L62 62 L70 84 Z" fill="#0f172a" stroke="#38bdf8" strokeWidth="2.5" />
        {/* Sleek swept helmet */}
        <path
          d="M22 60 C20 34, 34 14, 58 10 C68 9, 78 15, 76 26 C74 42, 66 58, 52 68 L34 68 Z"
          fill="#0b1322"
          stroke="#1e293b"
          strokeWidth="3"
        />
        {/* Helmet highlight crest */}
        <path d="M40 18 Q58 12 70 18" fill="none" stroke="#38bdf8" strokeWidth="3" strokeLinecap="round" />
        {/* Blue visor shield */}
        <path
          d="M32 34 L72 30 C71 42, 63 50, 48 52 L32 48 Z"
          fill="url(#xlr8Visor)"
          stroke="#bae6fd"
          strokeWidth="2"
        />
        {/* Glowing cyan eye slit */}
        <polygon points="40,39 64,37 58,44 38,44" fill="#e0f2fe" />
        {/* Mini chest Omnitrix */}
        <circle cx="48" cy="76" r="7" fill="#070c14" stroke="#65ff2e" strokeWidth="2" />
        <polygon points="43,72 53,72 48,76 53,80 43,80 48,76" fill="#65ff2e" />
      </svg>
    );
  }

  if (form === 'diamondhead') {
    return (
      <svg viewBox="0 0 96 96" className={className} aria-hidden="true">
        <defs>
          <radialGradient id="dhBg" cx="50%" cy="45%" r="55%">
            <stop offset="0%" stopColor="#0d3b38" />
            <stop offset="100%" stopColor="#041212" />
          </radialGradient>
        </defs>
        <circle cx="48" cy="48" r="45" fill="url(#dhBg)" stroke="#2dd4bf" strokeWidth="4" />
        {/* Back shoulder crystal shards */}
        <polygon points="14,76 22,42 34,68" fill="#14b8a6" stroke="#06201f" strokeWidth="2.5" strokeLinejoin="round" />
        <polygon points="82,76 74,42 62,68" fill="#0d9488" stroke="#06201f" strokeWidth="2.5" strokeLinejoin="round" />
        {/* Faceted Petrosapien crystal head */}
        <polygon
          points="48,11 70,32 62,72 34,72 26,32"
          fill="#2dd4bf"
          stroke="#06201f"
          strokeWidth="3"
          strokeLinejoin="round"
        />
        {/* Shaded right facet */}
        <polygon points="48,11 70,32 62,72 48,72" fill="#0d9488" opacity="0.65" />
        {/* Bright center ridge facet */}
        <polygon points="48,13 58,34 48,60 38,34" fill="#99f6e4" />
        {/* Glowing emerald-lime alien eyes */}
        <polygon points="32,40 43,43 39,49 32,46" fill="#65ff2e" stroke="#06201f" strokeWidth="1.5" />
        <polygon points="64,40 53,43 57,49 64,46" fill="#65ff2e" stroke="#06201f" strokeWidth="1.5" />
        {/* Chin edge */}
        <path d="M40 60 L48 64 L56 60" fill="none" stroke="#06201f" strokeWidth="2.5" strokeLinecap="round" />
      </svg>
    );
  }

  if (form === 'heatblast') {
    return (
      <svg viewBox="0 0 96 96" className={className} aria-hidden="true">
        <defs>
          <radialGradient id="hbBg" cx="50%" cy="50%" r="55%">
            <stop offset="0%" stopColor="#451506" />
            <stop offset="100%" stopColor="#140603" />
          </radialGradient>
          <linearGradient id="hbFlame" x1="0" y1="1" x2="0" y2="0">
            <stop offset="0%" stopColor="#dc2626" />
            <stop offset="55%" stopColor="#f97316" />
            <stop offset="100%" stopColor="#fde047" />
          </linearGradient>
        </defs>
        <circle cx="48" cy="48" r="45" fill="url(#hbBg)" stroke="#f97316" strokeWidth="4" />
        {/* Roaring flame crown */}
        <path
          d="M22 48 Q16 24 34 16 Q36 28 44 10 Q56 18 62 12 Q64 28 74 26 Q78 40 72 52 Z"
          fill="url(#hbFlame)"
          stroke="#7c2d12"
          strokeWidth="2"
          strokeLinejoin="round"
        />
        <path d="M32 44 Q34 26 48 18 Q60 28 62 44 Z" fill="#fef08a" />
        {/* Cracked charcoal-rock skull */}
        <polygon
          points="26,40 70,40 64,76 48,84 32,76"
          fill="#2b1109"
          stroke="#7c2d12"
          strokeWidth="2.5"
          strokeLinejoin="round"
        />
        {/* Magma fissure cracks */}
        <path d="M48 40 L48 56 M34 52 L42 62 M62 52 L54 62" stroke="#f97316" strokeWidth="2.5" strokeLinecap="round" />
        {/* Fierce glowing eyes */}
        <polygon points="30,49 44,54 34,60" fill="#fef08a" stroke="#f97316" strokeWidth="1.5" />
        <polygon points="66,49 52,54 62,60" fill="#fef08a" stroke="#f97316" strokeWidth="1.5" />
        {/* Molten mouth */}
        <path d="M38 69 L44 72 L52 72 L58 69" fill="none" stroke="#fde047" strokeWidth="3" strokeLinecap="round" />
      </svg>
    );
  }

  if (form === 'fourarms') {
    return (
      <svg viewBox="0 0 96 96" className={className} aria-hidden="true">
        <defs>
          <radialGradient id="faBg" cx="50%" cy="45%" r="55%">
            <stop offset="0%" stopColor="#450a0a" />
            <stop offset="100%" stopColor="#140404" />
          </radialGradient>
        </defs>
        <circle cx="48" cy="48" r="45" fill="url(#faBg)" stroke="#ef4444" strokeWidth="4" />
        {/* Warrior black ponytail */}
        <path d="M42 22 C38 8, 56 6, 58 18 C56 22, 52 24, 48 24 Z" fill="#0f172a" stroke="#020617" strokeWidth="2" />
        {/* Broad Tetramand crimson head */}
        <path
          d="M24 34 C24 20, 72 20, 72 34 L69 70 C67 78, 58 82, 48 82 C38 82, 29 78, 27 70 Z"
          fill="#dc2626"
          stroke="#450a0a"
          strokeWidth="3"
        />
        {/* Characteristic black vertical war stripe */}
        <polygon points="43,23 53,23 51,44 45,44" fill="#090d16" />
        <polygon points="45,69 51,69 50,82 46,82" fill="#090d16" />
        {/* Heavy brow shadow */}
        <path d="M28 38 L44 42 M68 38 L52 42" stroke="#450a0a" strokeWidth="3.5" strokeLinecap="round" />
        {/* Four golden Tetramand eyes */}
        <ellipse cx="36" cy="44" rx="5.2" ry="3.6" fill="#fde047" stroke="#450a0a" strokeWidth="1.5" />
        <ellipse cx="60" cy="44" rx="5.2" ry="3.6" fill="#fde047" stroke="#450a0a" strokeWidth="1.5" />
        <ellipse cx="37" cy="54" rx="4.2" ry="3" fill="#fde047" stroke="#450a0a" strokeWidth="1.5" />
        <ellipse cx="59" cy="54" rx="4.2" ry="3" fill="#fde047" stroke="#450a0a" strokeWidth="1.5" />
        {/* Determined grin */}
        <path d="M36 65 Q48 70 60 65" fill="none" stroke="#450a0a" strokeWidth="3" strokeLinecap="round" />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 96 96" className={className} aria-hidden="true">
      <defs>
        <radialGradient id="benBg" cx="50%" cy="45%" r="55%">
          <stop offset="0%" stopColor="#143320" />
          <stop offset="100%" stopColor="#060f0a" />
        </radialGradient>
      </defs>
      <circle cx="48" cy="48" r="45" fill="url(#benBg)" stroke="#4ade80" strokeWidth="4" />
      {/* Jacket shoulders */}
      <path d="M20 84 C24 68, 72 68, 76 84 Z" fill="#16a34a" stroke="#052e16" strokeWidth="2.5" />
      <rect x="42" y="70" width="12" height="14" fill="#f8fafc" />
      <rect x="46" y="70" width="4" height="14" fill="#090d16" />
      {/* Head */}
      <rect x="27" y="28" width="42" height="42" rx="16" fill="#f3c6a5" stroke="#8d5534" strokeWidth="2.5" />
      {/* Tousled brown hair */}
      <path
        d="M21 40 C20 20, 34 11, 50 14 C64 11, 76 20, 75 40 L68 35 L58 29 L48 35 L38 29 L28 36 Z"
        fill="#5c361e"
        stroke="#361e10"
        strokeWidth="2.5"
        strokeLinejoin="round"
      />
      {/* Confident brows */}
      <path d="M32 42 Q37 39 43 42 M53 42 Q59 39 64 42" fill="none" stroke="#3b2110" strokeWidth="2.8" strokeLinecap="round" />
      {/* Expressive emerald eyes */}
      <ellipse cx="38" cy="49" rx="5.2" ry="5.8" fill="#ffffff" stroke="#1e293b" strokeWidth="1.8" />
      <ellipse cx="58" cy="49" rx="5.2" ry="5.8" fill="#ffffff" stroke="#1e293b" strokeWidth="1.8" />
      <circle cx="38.5" cy="49.5" r="3" fill="#16a34a" />
      <circle cx="57.5" cy="49.5" r="3" fill="#16a34a" />
      <circle cx="39.8" cy="47.8" r="1.1" fill="#ffffff" />
      <circle cx="58.8" cy="47.8" r="1.1" fill="#ffffff" />
      {/* Heroic smirk */}
      <path d="M39 61 Q48 67 58 60" fill="none" stroke="#5b2d1b" strokeWidth="2.8" strokeLinecap="round" />
    </svg>
  );
}
