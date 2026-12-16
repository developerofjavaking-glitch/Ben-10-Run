import React from 'react';
import bossHexSvg from '../assets/svg/boss-hex.svg';
import bossKevin11Svg from '../assets/svg/boss-kevin11.svg';
import bossSentrySvg from '../assets/svg/boss-sentry.svg';
import bossVilgaxSvg from '../assets/svg/boss-vilgax.svg';
import cosmeticsPaletteSvg from '../assets/svg/cosmetics-palette.svg';
import controlsHudDiagramSvg from '../assets/svg/controls-hud-diagram.svg';
import galvanTrainSideSvg from '../assets/svg/galvan-train-side.svg';
import heroGhostfreakSvg from '../assets/svg/hero-ghostfreak.svg';
import heroStinkflySvg from '../assets/svg/hero-stinkfly.svg';
import heroUpgradeSvg from '../assets/svg/hero-upgrade.svg';
import heroWildmuttSvg from '../assets/svg/hero-wildmutt.svg';
import plumberTrainSideSvg from '../assets/svg/plumber-train-side.svg';
import rustTankerSideSvg from '../assets/svg/rust-tanker-side.svg';
import subwayStationSignSvg from '../assets/svg/subway-station-sign.svg';
import subwayTrainFrontSvg from '../assets/svg/subway-train-front.svg';
import subwayTrainSideSvg from '../assets/svg/subway-train-side.svg';
import wavePatternsDiagramSvg from '../assets/svg/wave-patterns-diagram.svg';
import zoneBellwoodSvg from '../assets/svg/zone-bellwood.svg';
import zoneNeonSvg from '../assets/svg/zone-neon.svg';
import zoneNightSvg from '../assets/svg/zone-night.svg';
import zoneStormSvg from '../assets/svg/zone-storm.svg';
import zoneSunsetSvg from '../assets/svg/zone-sunset.svg';
import { HeroForm } from '../game/characterModels';
import { CosmeticId } from '../game/progression';
import type { BossKind } from '../game/worldBuilder';
import { AnimatedIcon, AnimatedIconName } from './AnimatedIcon';

const GIF_HERO_FORMS = new Set<HeroForm>([
  'ben',
  'xlr8',
  'diamondhead',
  'heatblast',
  'fourarms',
]);

const SVG_HERO_FORMS: Partial<Record<HeroForm, string>> = {
  stinkfly: heroStinkflySvg,
  ghostfreak: heroGhostfreakSvg,
  upgrade: heroUpgradeSvg,
  wildmutt: heroWildmuttSvg,
};

export const BOSS_SVGS: Record<BossKind, string> = {
  sentry: bossSentrySvg,
  vilgax: bossVilgaxSvg,
  kevin11: bossKevin11Svg,
  hex: bossHexSvg,
};

export const ZONE_SVGS = [
  zoneBellwoodSvg,
  zoneNeonSvg,
  zoneSunsetSvg,
  zoneNightSvg,
  zoneStormSvg,
] as const;

export const TRAIN_LIVERY_SVGS: Partial<Record<CosmeticId, string>> = {
  train_standard: subwayTrainSideSvg,
  train_plumber_red: plumberTrainSideSvg,
  train_galvan_cobalt: galvanTrainSideSvg,
  train_gold_express: rustTankerSideSvg,
};

export const STATION_SIGN_SVG = subwayStationSignSvg;
export const TRAIN_FRONT_SVG = subwayTrainFrontSvg;
export const CONTROLS_DIAGRAM_SVG = controlsHudDiagramSvg;
export const WAVE_DIAGRAM_SVG = wavePatternsDiagramSvg;

export function HeroAvatarIcon({
  form,
  alt,
  className = 'w-9 h-9 object-contain',
  lazy = true,
}: {
  form: HeroForm;
  alt: string;
  className?: string;
  lazy?: boolean;
}) {
  if (GIF_HERO_FORMS.has(form)) {
    return (
      <AnimatedIcon
        name={form as AnimatedIconName}
        alt={alt}
        lazy={lazy}
        className={className}
      />
    );
  }
  const svgSrc = SVG_HERO_FORMS[form];
  if (svgSrc) {
    return (
      <img
        src={svgSrc}
        alt={alt}
        loading={lazy ? 'lazy' : 'eager'}
        decoding="async"
        referrerPolicy="no-referrer"
        className={className}
      />
    );
  }
  return <HeroPortraitSvg form={form} className={className} />;
}

export function DailyChallengeSvg({ className = 'w-5 h-5' }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
      <defs>
        <linearGradient id="dailyCalBody" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#122c4a" />
          <stop offset="100%" stopColor="#071322" />
        </linearGradient>
        <linearGradient id="dailyCalHdr" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#0284c7" />
          <stop offset="100%" stopColor="#22d3ee" />
        </linearGradient>
        <linearGradient id="dailyStar" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#fef08a" />
          <stop offset="100%" stopColor="#f59e0b" />
        </linearGradient>
      </defs>
      <rect x="8" y="12" width="48" height="44" rx="10" fill="url(#dailyCalBody)" stroke="#38bdf8" strokeWidth="3.2" />
      <rect x="8" y="12" width="48" height="14" rx="8" fill="url(#dailyCalHdr)" />
      <rect x="20" y="6" width="5" height="12" rx="2.5" fill="#e0f2fe" />
      <rect x="39" y="6" width="5" height="12" rx="2.5" fill="#e0f2fe" />
      <polygon
        points="32,29 35.8,37.2 44.5,38.4 38,44.2 39.8,52.5 32,48.2 24.2,52.5 26,44.2 19.5,38.4 28.2,37.2"
        fill="url(#dailyStar)"
        stroke="#451a03"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function CosmeticsPaletteSvg({ className = 'w-5 h-5' }: { className?: string }) {
  return (
    <img
      src={cosmeticsPaletteSvg}
      alt=""
      aria-hidden="true"
      loading="lazy"
      decoding="async"
      referrerPolicy="no-referrer"
      className={`${className} object-contain`}
    />
  );
}

export function MysteryBoxSvg({ className = 'w-5 h-5' }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
      <defs>
        <linearGradient id="mBoxFill" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#312e81" />
          <stop offset="100%" stopColor="#0f0a2c" />
        </linearGradient>
        <linearGradient id="mBoxRim" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#fef08a" />
          <stop offset="100%" stopColor="#f59e0b" />
        </linearGradient>
      </defs>
      <rect x="10" y="10" width="44" height="44" rx="10" fill="url(#mBoxFill)" stroke="url(#mBoxRim)" strokeWidth="3.5" />
      <rect x="14" y="14" width="36" height="36" rx="7" fill="none" stroke="#c084fc" strokeOpacity="0.4" strokeWidth="1.5" />
      <path
        d="M25 25 C25 19.5 29 16.5 33 16.5 C37 16.5 41 19.5 41 24 C41 28 36 30 33 32 C32 33 32 35 32 37"
        fill="none"
        stroke="#fef08a"
        strokeWidth="4.6"
        strokeLinecap="round"
      />
      <circle cx="32" cy="45" r="3.4" fill="#fef08a" />
    </svg>
  );
}

export function Ben10TitleLockup() {
  return (
    <svg
      viewBox="0 0 600 164"
      className="w-full max-w-[450px] h-auto drop-shadow-[0_14px_30px_rgba(0,0,0,0.85)]"
      role="img"
      aria-label="Ben 10 Run"
    >
      <defs>
        <radialGradient id="titleOmniBg" cx="50%" cy="46%" r="56%">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="28%" stopColor="#d9ff66" />
          <stop offset="68%" stopColor="#39e600" />
          <stop offset="100%" stopColor="#14532d" />
        </radialGradient>
        <linearGradient id="titleBezel" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#e2e8f0" />
          <stop offset="45%" stopColor="#475569" />
          <stop offset="100%" stopColor="#090f18" />
        </linearGradient>
        <linearGradient id="benGreen" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#f0ff99" />
          <stop offset="42%" stopColor="#65ff2e" />
          <stop offset="100%" stopColor="#15803d" />
        </linearGradient>
        <linearGradient id="steelText" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="52%" stopColor="#e2e8f0" />
          <stop offset="100%" stopColor="#94a3b8" />
        </linearGradient>
        <linearGradient id="speedSlash" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#65ff2e" />
          <stop offset="58%" stopColor="#22d3ee" />
          <stop offset="100%" stopColor="#22d3ee" stopOpacity="0" />
        </linearGradient>
        <linearGradient id="runBadgeBg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#0c2618" />
          <stop offset="100%" stopColor="#050b12" />
        </linearGradient>
      </defs>

      {/* Kinetic Speed Wing Wake Behind Crest */}
      <path
        d="M 10 56 H 42 M 4 82 H 34 M 14 108 H 44"
        stroke="url(#speedSlash)"
        strokeWidth="4"
        strokeLinecap="round"
        opacity="0.72"
      />

      {/* Redesigned Octagonal Kinetic Omnitrix Crest */}
      <g transform="translate(80, 82)">
        <polygon
          points="-26,-58 26,-58 58,-26 58,26 26,58 -26,58 -58,26 -58,-26"
          fill="url(#titleBezel)"
          stroke="#65ff2e"
          strokeWidth="3.2"
          strokeLinejoin="round"
        />
        <polygon
          points="-23,-51 23,-51 51,-23 51,23 23,51 -23,51 -51,23 -51,-23"
          fill="#060c13"
          stroke="#1e293b"
          strokeWidth="2.5"
          strokeLinejoin="round"
        />
        <circle r="44" fill="none" stroke="#22d3ee" strokeOpacity="0.45" strokeWidth="2" strokeDasharray="7 5" />
        <circle r="39" fill="url(#titleOmniBg)" />
        {/* Upper & lower obsidian plates */}
        <polygon points="-25,-28 25,-28 0,0" fill="#050a11" />
        <polygon points="-25,28 25,28 0,0" fill="#050a11" />
        {/* Razor beveled hourglass wings */}
        <polygon
          points="-25,-25 -2,0 -25,25 -34,15 -34,-15"
          fill="#b4ff39"
          stroke="#050a11"
          strokeWidth="3"
          strokeLinejoin="round"
        />
        <polygon
          points="25,-25 2,0 25,25 34,15 34,-15"
          fill="#b4ff39"
          stroke="#050a11"
          strokeWidth="3"
          strokeLinejoin="round"
        />
        <path d="M -29 0 H -8 M 8 0 H 29" stroke="#ecfccb" strokeOpacity="0.8" strokeWidth="1.8" strokeLinecap="round" />
        <polygon points="0,-6 6,0 0,6 -6,0" fill="#050a11" stroke="#84ff4d" strokeWidth="1.6" />
        {/* 4 directional calibration lock bolts */}
        <circle cx="0" cy="-50" r="4.2" fill="#84ff4d" stroke="#050a11" strokeWidth="1.5" />
        <circle cx="0" cy="50" r="4.2" fill="#84ff4d" stroke="#050a11" strokeWidth="1.5" />
        <circle cx="-50" cy="0" r="4.2" fill="#84ff4d" stroke="#050a11" strokeWidth="1.5" />
        <circle cx="50" cy="0" r="4.2" fill="#84ff4d" stroke="#050a11" strokeWidth="1.5" />
        {/* Glass reflection arc */}
        <path
          d="M -27 -22 A 34 34 0 0 1 22 -28"
          fill="none"
          stroke="#ffffff"
          strokeOpacity="0.56"
          strokeWidth="3.5"
          strokeLinecap="round"
        />
      </g>

      {/* Athletic Extruded Title Typography */}
      <text
        x="160"
        y="78"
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
        x="156"
        y="73"
        fontFamily="'Chakra Petch', sans-serif"
        fontWeight="700"
        fontStyle="italic"
        fontSize="62"
        letterSpacing="2"
        fill="url(#steelText)"
        stroke="#070c14"
        strokeWidth="7.5"
        paintOrder="stroke"
      >
        BEN
        <tspan fill="url(#benGreen)" dx="12">
          10
        </tspan>
      </text>

      {/* Tapered Subway Energy Rail Divider */}
      <polygon points="158,83 512,83 496,90 154,90" fill="url(#speedSlash)" />

      {/* Skewed Obsidian Velocity Plate for RUN + Forward Chevrons */}
      <polygon
        points="156,99 342,99 326,143 142,143"
        fill="url(#runBadgeBg)"
        stroke="#39e600"
        strokeOpacity="0.85"
        strokeWidth="2.5"
        strokeLinejoin="round"
      />
      <text
        x="170"
        y="136"
        fontFamily="'Chakra Petch', sans-serif"
        fontWeight="700"
        fontStyle="italic"
        fontSize="38"
        letterSpacing="8"
        fill="url(#benGreen)"
        stroke="#04080e"
        strokeWidth="4.5"
        paintOrder="stroke"
      >
        RUN
      </text>
      {/* Triple Velocity Chevrons */}
      <path
        d="M 346 108 L 362 121 L 346 134 M 364 108 L 380 121 L 364 134 M 382 108 L 398 121 L 382 134"
        fill="none"
        stroke="#65ff2e"
        strokeWidth="4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M 402 108 L 418 121 L 402 134"
        fill="none"
        stroke="#22d3ee"
        strokeWidth="4"
        strokeLinecap="round"
        strokeLinejoin="round"
        opacity="0.8"
      />
    </svg>
  );
}

export function OmnitrixEmblemSvg({ className = 'w-6 h-6' }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
      <defs>
        <radialGradient id="omniEmblemCore" cx="50%" cy="44%" r="56%">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="32%" stopColor="#c4ff4d" />
          <stop offset="70%" stopColor="#39e600" />
          <stop offset="100%" stopColor="#14532d" />
        </radialGradient>
        <linearGradient id="omniEmblemRim" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#e2e8f0" />
          <stop offset="50%" stopColor="#475569" />
          <stop offset="100%" stopColor="#090f18" />
        </linearGradient>
      </defs>
      <polygon
        points="21,4 43,4 60,21 60,43 43,60 21,60 4,43 4,21"
        fill="url(#omniEmblemRim)"
        stroke="#65ff2e"
        strokeWidth="2.5"
        strokeLinejoin="round"
      />
      <polygon
        points="22,8 42,8 56,22 56,42 42,56 22,56 8,42 8,22"
        fill="#060b12"
        stroke="#1e293b"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <circle cx="32" cy="32" r="21" fill="url(#omniEmblemCore)" />
      <polygon points="17,16 47,16 32,32" fill="#050a11" />
      <polygon points="17,48 47,48 32,32" fill="#050a11" />
      <polygon points="16,18 31,32 16,46 11,39 11,25" fill="#b4ff39" stroke="#050a11" strokeWidth="1.5" strokeLinejoin="round" />
      <polygon points="48,18 33,32 48,46 53,39 53,25" fill="#b4ff39" stroke="#050a11" strokeWidth="1.5" strokeLinejoin="round" />
      <polygon points="32,28.5 35.5,32 32,35.5 28.5,32" fill="#050a11" stroke="#84ff4d" strokeWidth="1" />
      <circle cx="32" cy="6.5" r="2.2" fill="#84ff4d" />
      <circle cx="32" cy="57.5" r="2.2" fill="#84ff4d" />
      <circle cx="6.5" cy="32" r="2.2" fill="#84ff4d" />
      <circle cx="57.5" cy="32" r="2.2" fill="#84ff4d" />
      <path d="M 17 18 A 17 17 0 0 1 43 16" fill="none" stroke="#ffffff" strokeOpacity="0.52" strokeWidth="2" strokeLinecap="round" />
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

  if (form === 'stinkfly') {
    return (
      <svg viewBox="0 0 96 96" className={className} aria-hidden="true">
        <defs>
          <radialGradient id="sfBg" cx="50%" cy="45%" r="55%">
            <stop offset="0%" stopColor="#1e3a16" />
            <stop offset="100%" stopColor="#071206" />
          </radialGradient>
        </defs>
        <circle cx="48" cy="48" r="45" fill="url(#sfBg)" stroke="#84cc16" strokeWidth="4" />
        {/* Translucent insect wings */}
        <ellipse cx="22" cy="44" rx="14" ry="8" transform="rotate(-24 22 44)" fill="#bef264" fillOpacity="0.4" stroke="#d9f99d" strokeWidth="2" />
        <ellipse cx="74" cy="44" rx="14" ry="8" transform="rotate(24 74 44)" fill="#bef264" fillOpacity="0.4" stroke="#d9f99d" strokeWidth="2" />
        {/* Lepidopterran head & snout */}
        <path d="M30 58 C26 36, 36 22, 48 22 C60 22, 70 36, 66 58 L56 76 L40 76 Z" fill="#65a30d" stroke="#1a2e05" strokeWidth="3" />
        {/* Side eyestalks (4 yellow-orange compound eyes) */}
        <line x1="34" y1="36" x2="20" y2="24" stroke="#365314" strokeWidth="4" strokeLinecap="round" />
        <line x1="62" y1="36" x2="76" y2="24" stroke="#365314" strokeWidth="4" strokeLinecap="round" />
        <circle cx="19" cy="23" r="6" fill="#facc15" stroke="#1a2e05" strokeWidth="2" />
        <circle cx="77" cy="23" r="6" fill="#facc15" stroke="#1a2e05" strokeWidth="2" />
        <circle cx="34" cy="42" r="5" fill="#fde047" stroke="#1a2e05" strokeWidth="2" />
        <circle cx="62" cy="42" r="5" fill="#fde047" stroke="#1a2e05" strokeWidth="2" />
        {/* Chest Omnitrix */}
        <circle cx="48" cy="64" r="7" fill="#070c14" stroke="#84ff4d" strokeWidth="2" />
        <polygon points="43,60 53,60 48,64 53,68 43,68 48,64" fill="#84ff4d" />
      </svg>
    );
  }

  if (form === 'ghostfreak') {
    return (
      <svg viewBox="0 0 96 96" className={className} aria-hidden="true">
        <defs>
          <radialGradient id="gfBg" cx="50%" cy="45%" r="55%">
            <stop offset="0%" stopColor="#2e104d" />
            <stop offset="100%" stopColor="#090414" />
          </radialGradient>
        </defs>
        <circle cx="48" cy="48" r="45" fill="url(#gfBg)" stroke="#c084fc" strokeWidth="4" />
        {/* Spectral shroud */}
        <path
          d="M24 78 C22 46, 28 18, 48 18 C68 18, 74 46, 72 78 L62 72 L54 80 L48 72 L42 80 L34 72 Z"
          fill="#d8b4fe"
          fillOpacity="0.88"
          stroke="#4c1d95"
          strokeWidth="3"
        />
        {/* Vertical dark seam track */}
        <path d="M48 22 C44 40, 52 54, 48 72" fill="none" stroke="#1e1b4b" strokeWidth="3.5" strokeLinecap="round" />
        {/* Single sliding magenta-violet cyclops eye */}
        <ellipse cx="53" cy="44" rx="8" ry="6" fill="#0f0720" />
        <circle cx="54" cy="44" r="4.2" fill="#e879f9" />
        <circle cx="55.5" cy="42.5" r="1.4" fill="#ffffff" />
      </svg>
    );
  }

  if (form === 'upgrade') {
    return (
      <svg viewBox="0 0 96 96" className={className} aria-hidden="true">
        <defs>
          <radialGradient id="ugBg" cx="50%" cy="45%" r="55%">
            <stop offset="0%" stopColor="#083344" />
            <stop offset="100%" stopColor="#030a12" />
          </radialGradient>
        </defs>
        <circle cx="48" cy="48" r="45" fill="url(#ugBg)" stroke="#22d3ee" strokeWidth="4" />
        {/* Galvanic Mechamorph black body with neon circuit trace */}
        <path
          d="M24 80 C24 58, 28 22, 48 22 C68 22, 72 58, 72 80 Z"
          fill="#060c14"
          stroke="#39e600"
          strokeWidth="3"
        />
        <path d="M32 76 L32 54 L40 46 M64 76 L64 54 L56 46 M48 22 L48 34" fill="none" stroke="#22d3ee" strokeWidth="2.5" strokeLinecap="round" />
        {/* Glowing green optical circuit ring */}
        <circle cx="48" cy="44" r="13" fill="none" stroke="#39e600" strokeWidth="4" />
        <circle cx="48" cy="44" r="5" fill="#a3ff33" />
      </svg>
    );
  }

  if (form === 'wildmutt') {
    return (
      <svg viewBox="0 0 96 96" className={className} aria-hidden="true">
        <defs>
          <radialGradient id="wmBg" cx="50%" cy="45%" r="55%">
            <stop offset="0%" stopColor="#451a03" />
            <stop offset="100%" stopColor="#140802" />
          </radialGradient>
        </defs>
        <circle cx="48" cy="48" r="45" fill="url(#wmBg)" stroke="#f59e0b" strokeWidth="4" />
        {/* Vulpimancer spiky orange mane */}
        <path
          d="M18 52 L24 24 L38 30 L48 16 L58 30 L72 24 L78 52 L70 72 L48 80 L26 72 Z"
          fill="#ea580c"
          stroke="#431407"
          strokeWidth="3"
          strokeLinejoin="round"
        />
        {/* Feral snout & gill slits (eyeless predator) */}
        <path d="M30 56 C30 46, 66 46, 66 56 L60 76 C56 80, 40 80, 36 76 Z" fill="#fb923c" stroke="#431407" strokeWidth="2.5" />
        {/* Sensory gill slits */}
        <path d="M24 44 L33 46 M23 51 L32 52 M72 44 L63 46 M73 51 L64 52" stroke="#431407" strokeWidth="3" strokeLinecap="round" />
        {/* Jaw fangs */}
        <path d="M35 66 Q48 73 61 66" fill="none" stroke="#431407" strokeWidth="3" strokeLinecap="round" />
        <polygon points="39,67 42,61 45,68" fill="#ffffff" />
        <polygon points="51,68 54,61 57,67" fill="#ffffff" />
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
