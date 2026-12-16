import { useId } from 'react';
import hoverboardGif from '../assets/gif/hoverboard.gif';
import jetpackGif from '../assets/gif/jetpack.gif';
import jumpShoesGif from '../assets/gif/jump_shoes.gif';
import laserBlasterGif from '../assets/gif/laser_blaster.gif';
import magnetGif from '../assets/gif/magnet.gif';
import multiplierGif from '../assets/gif/multiplier.gif';
import shieldGif from '../assets/gif/shield.gif';
import timeSlowGif from '../assets/gif/time_slow.gif';

export type AnimatedIconName =
  | 'badge'
  | 'ben'
  | 'diamondhead'
  | 'fourarms'
  | 'gift'
  | 'headstart'
  | 'heatblast'
  | 'hoverboard'
  | 'jetpack'
  | 'jump_shoes'
  | 'laser_blaster'
  | 'lock'
  | 'magnet'
  | 'mission'
  | 'multiplier'
  | 'omnitrix'
  | 'orb'
  | 'settings'
  | 'shield'
  | 'shop'
  | 'smash'
  | 'sparkle'
  | 'speed'
  | 'surge'
  | 'time_slow'
  | 'trophy'
  | 'xlr8';

const GIF_ICONS: Partial<Record<AnimatedIconName, string>> = {
  jetpack: jetpackGif,
  jump_shoes: jumpShoesGif,
  magnet: magnetGif,
  multiplier: multiplierGif,
  shield: shieldGif,
  time_slow: timeSlowGif,
  hoverboard: hoverboardGif,
  laser_blaster: laserBlasterGif,
};

interface AnimatedIconProps {
  name: AnimatedIconName;
  alt: string;
  className?: string;
  lazy?: boolean;
  preferGif?: boolean;
}

export function AnimatedIcon({
  name,
  alt,
  className = '',
  lazy = false,
  preferGif = false,
}: AnimatedIconProps) {
  const gifSrc = preferGif ? GIF_ICONS[name] : undefined;
  const uid = useId().replace(/:/g, '');
  const g1 = `${uid}-a`;
  const g2 = `${uid}-b`;
  const g3 = `${uid}-c`;
  const ariaProps = alt
    ? ({ role: 'img', 'aria-label': alt } as const)
    : ({ 'aria-hidden': true } as const);

  if (gifSrc) {
    return (
      <img
        src={gifSrc}
        alt={alt}
        loading={lazy ? 'lazy' : 'eager'}
        decoding="async"
        draggable={false}
        className={className}
        {...(!alt ? { 'aria-hidden': true } : {})}
      />
    );
  }

  switch (name) {
    case 'omnitrix':
      return (
        <svg viewBox="0 0 96 96" className={className} {...ariaProps}>
          <defs>
            <linearGradient id={g1} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#e2e8f0" />
              <stop offset="48%" stopColor="#475569" />
              <stop offset="100%" stopColor="#090d16" />
            </linearGradient>
            <radialGradient id={g2} cx="50%" cy="44%" r="54%">
              <stop offset="0%" stopColor="#ffffff" />
              <stop offset="28%" stopColor="#d9ff66" />
              <stop offset="65%" stopColor="#39e600" />
              <stop offset="100%" stopColor="#14532d" />
            </radialGradient>
          </defs>
          <polygon
            points="32,7 64,7 89,32 89,64 64,89 32,89 7,64 7,32"
            fill={`url(#${g1})`}
            stroke="#65ff2e"
            strokeWidth="2.8"
            strokeLinejoin="round"
          />
          <polygon
            points="34,12 62,12 84,34 84,62 62,84 34,84 12,62 12,34"
            fill="#060b12"
            stroke="#334155"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <g className="icon-spin-slow">
            <circle cx="48" cy="48" r="32" fill="none" stroke="#22d3ee" strokeOpacity="0.45" strokeWidth="2" strokeDasharray="6 7" />
          </g>
          <circle cx="48" cy="48" r="27" fill={`url(#${g2})`} className="icon-pulse-glow" />
          <polygon points="27,27 69,27 48,48" fill="#050a11" />
          <polygon points="27,69 69,69 48,48" fill="#050a11" />
          <polygon points="26,29 46,48 26,67 19,58 19,38" fill="#b7ff4d" stroke="#050a11" strokeWidth="2.5" strokeLinejoin="round" />
          <polygon points="70,29 50,48 70,67 77,58 77,38" fill="#b7ff4d" stroke="#050a11" strokeWidth="2.5" strokeLinejoin="round" />
          <path d="M23 48 H40 M56 48 H73" stroke="#ecfccb" strokeOpacity="0.75" strokeWidth="1.6" strokeLinecap="round" />
          <polygon points="48,43 53,48 48,53 43,48" fill="#050a11" stroke="#84ff4d" strokeWidth="1.4" />
          <circle cx="48" cy="11" r="3.2" fill="#84ff4d" />
          <circle cx="48" cy="85" r="3.2" fill="#84ff4d" />
          <circle cx="11" cy="48" r="3.2" fill="#84ff4d" />
          <circle cx="85" cy="48" r="3.2" fill="#84ff4d" />
          <path d="M28 30 A24 24 0 0 1 65 27" fill="none" stroke="#ffffff" strokeOpacity="0.52" strokeWidth="2.8" strokeLinecap="round" />
        </svg>
      );

    case 'orb':
      return (
        <svg viewBox="0 0 96 96" className={className} {...ariaProps}>
          <defs>
            <linearGradient id={g1} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#fef08a" />
              <stop offset="50%" stopColor="#f59e0b" />
              <stop offset="100%" stopColor="#92400e" />
            </linearGradient>
            <radialGradient id={g2} cx="50%" cy="45%" r="55%">
              <stop offset="0%" stopColor="#eaff96" />
              <stop offset="55%" stopColor="#39e600" />
              <stop offset="100%" stopColor="#14532d" />
            </radialGradient>
          </defs>
          <circle cx="48" cy="48" r="42" fill={`url(#${g1})`} stroke="#451a03" strokeWidth="3.5" />
          <circle cx="48" cy="48" r="34" fill="#07120c" stroke="#fde047" strokeWidth="2.5" />
          <circle cx="48" cy="48" r="29" fill={`url(#${g2})`} className="icon-pulse-glow" />
          <polygon points="28,28 68,28 48,48" fill="#07120c" />
          <polygon points="28,68 68,68 48,48" fill="#07120c" />
          <polygon points="27,31 46,48 27,65 21,56 21,40" fill="#a3ff33" />
          <polygon points="69,31 50,48 69,65 75,56 75,40" fill="#a3ff33" />
          <path d="M22 25 A32 32 0 0 1 66 20" fill="none" stroke="#ffffff" strokeOpacity="0.6" strokeWidth="3.5" strokeLinecap="round" />
        </svg>
      );

    case 'ben':
      return (
        <svg viewBox="0 0 96 96" className={className} {...ariaProps}>
          <defs>
            <radialGradient id={g1} cx="50%" cy="42%" r="58%">
              <stop offset="0%" stopColor="#164e2e" />
              <stop offset="100%" stopColor="#060f0a" />
            </radialGradient>
            <linearGradient id={g2} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#f8d2b4" />
              <stop offset="100%" stopColor="#dfa47d" />
            </linearGradient>
          </defs>
          <circle cx="48" cy="48" r="44" fill={`url(#${g1})`} stroke="#4ade80" strokeWidth="3.8" />
          <circle cx="48" cy="48" r="39" fill="none" stroke="#84ff4d" strokeOpacity="0.22" strokeWidth="1.5" />
          {/* Cyber Hero Jacket */}
          <path d="M18 85 C22 66, 74 66, 78 85 Z" fill="#16a34a" stroke="#052e16" strokeWidth="2.5" />
          <rect x="42" y="68" width="12" height="17" fill="#f8fafc" />
          <rect x="46" y="68" width="4" height="17" fill="#090d16" />
          {/* Head & Jaw */}
          <path d="M28 40 C28 24, 68 24, 68 40 L66 56 C65 66, 56 71, 48 71 C40 71, 31 66, 30 56 Z" fill={`url(#${g2})`} stroke="#8d5534" strokeWidth="2.4" />
          {/* Dynamic Spiky Anime Hair */}
          <path d="M22 44 C19 21, 35 10, 50 13 C64 9, 77 20, 74 44 L68 35 L58 27 L48 35 L38 27 L28 36 Z" fill="#5c361e" stroke="#2c170b" strokeWidth="2.4" strokeLinejoin="round" />
          <path d="M36 16 L46 24 L54 14 L64 23" fill="none" stroke="#7c4a2b" strokeWidth="2" strokeLinecap="round" />
          {/* Expressive Brows & Emerald Eyes */}
          <path d="M32 41 Q38 37 44 41 M52 41 Q58 37 64 41" fill="none" stroke="#2c170b" strokeWidth="3" strokeLinecap="round" />
          <ellipse cx="38" cy="48" rx="5.2" ry="5.6" fill="#ffffff" stroke="#0f172a" strokeWidth="1.8" />
          <ellipse cx="58" cy="48" rx="5.2" ry="5.6" fill="#ffffff" stroke="#0f172a" strokeWidth="1.8" />
          <circle cx="38.5" cy="48.5" r="3" fill="#16a34a" />
          <circle cx="57.5" cy="48.5" r="3" fill="#16a34a" />
          <circle cx="39.8" cy="47" r="1.2" fill="#ffffff" />
          <circle cx="58.8" cy="47" r="1.2" fill="#ffffff" />
          {/* Confident Grin */}
          <path d="M39 59 Q48 66 58 58" fill="none" stroke="#5b2d1b" strokeWidth="2.8" strokeLinecap="round" />
          <path d="M42 60 Q48 64 54 60 Z" fill="#ffffff" />
          {/* Mini Omnitrix Collar Glow */}
          <circle cx="71" cy="75" r="6" fill="#070c14" stroke="#84ff4d" strokeWidth="2" />
          <circle cx="71" cy="75" r="2.6" fill="#84ff4d" />
        </svg>
      );

    case 'xlr8':
      return (
        <svg viewBox="0 0 96 96" className={className} {...ariaProps}>
          <defs>
            <radialGradient id={g1} cx="50%" cy="45%" r="55%">
              <stop offset="0%" stopColor="#0f3459" />
              <stop offset="100%" stopColor="#040b14" />
            </radialGradient>
            <linearGradient id={g2} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#bae6fd" />
              <stop offset="50%" stopColor="#0284c7" />
              <stop offset="100%" stopColor="#082f49" />
            </linearGradient>
          </defs>
          <circle cx="48" cy="48" r="44" fill={`url(#${g1})`} stroke="#38bdf8" strokeWidth="3.8" />
          <path d="M10 34 H28 M7 48 H22 M12 62 H26" stroke="#38bdf8" strokeOpacity="0.65" strokeWidth="3" strokeLinecap="round" />
          <path d="M26 84 L34 62 L62 62 L70 84 Z" fill="#0f172a" stroke="#38bdf8" strokeWidth="2.5" />
          <path d="M22 60 C20 34, 34 14, 58 10 C69 9, 78 15, 76 26 C74 42, 66 58, 52 68 L34 68 Z" fill="#09111e" stroke="#1e293b" strokeWidth="3" />
          <path d="M38 18 Q58 11 71 17" fill="none" stroke="#38bdf8" strokeWidth="3.2" strokeLinecap="round" />
          <path d="M32 34 L72 30 C71 42, 63 50, 48 52 L32 48 Z" fill={`url(#${g2})`} stroke="#e0f2fe" strokeWidth="2" />
          <polygon points="40,39 64,37 58,44 38,44" fill="#f0f9ff" />
          <circle cx="48" cy="76" r="6.5" fill="#070c14" stroke="#65ff2e" strokeWidth="2" />
          <polygon points="44,72 52,72 48,76 52,80 44,80 48,76" fill="#65ff2e" />
        </svg>
      );

    case 'diamondhead':
      return (
        <svg viewBox="0 0 96 96" className={className} {...ariaProps}>
          <defs>
            <radialGradient id={g1} cx="50%" cy="45%" r="55%">
              <stop offset="0%" stopColor="#0e4a45" />
              <stop offset="100%" stopColor="#041212" />
            </radialGradient>
          </defs>
          <circle cx="48" cy="48" r="44" fill={`url(#${g1})`} stroke="#2dd4bf" strokeWidth="3.8" />
          <polygon points="14,76 22,42 34,68" fill="#14b8a6" stroke="#06201f" strokeWidth="2.5" strokeLinejoin="round" />
          <polygon points="82,76 74,42 62,68" fill="#0d9488" stroke="#06201f" strokeWidth="2.5" strokeLinejoin="round" />
          <polygon points="48,10 70,32 62,73 34,73 26,32" fill="#2dd4bf" stroke="#06201f" strokeWidth="3" strokeLinejoin="round" />
          <polygon points="48,10 70,32 62,73 48,73" fill="#0d9488" opacity="0.65" />
          <polygon points="48,12 58,34 48,60 38,34" fill="#ccfbf1" />
          <polygon points="32,40 43,43 39,49 32,46" fill="#65ff2e" stroke="#06201f" strokeWidth="1.5" />
          <polygon points="64,40 53,43 57,49 64,46" fill="#65ff2e" stroke="#06201f" strokeWidth="1.5" />
          <path d="M40 61 L48 65 L56 61" fill="none" stroke="#06201f" strokeWidth="2.5" strokeLinecap="round" />
        </svg>
      );

    case 'heatblast':
      return (
        <svg viewBox="0 0 96 96" className={className} {...ariaProps}>
          <defs>
            <radialGradient id={g1} cx="50%" cy="50%" r="55%">
              <stop offset="0%" stopColor="#5c1a06" />
              <stop offset="100%" stopColor="#140603" />
            </radialGradient>
            <linearGradient id={g2} x1="0" y1="1" x2="0" y2="0">
              <stop offset="0%" stopColor="#dc2626" />
              <stop offset="55%" stopColor="#f97316" />
              <stop offset="100%" stopColor="#fef08a" />
            </linearGradient>
          </defs>
          <circle cx="48" cy="48" r="44" fill={`url(#${g1})`} stroke="#f97316" strokeWidth="3.8" />
          <path d="M22 48 Q16 24 34 16 Q36 28 44 10 Q56 18 62 12 Q64 28 74 26 Q78 40 72 52 Z" fill={`url(#${g2})`} stroke="#7c2d12" strokeWidth="2" strokeLinejoin="round" className="icon-pulse-glow" />
          <path d="M32 44 Q34 26 48 18 Q60 28 62 44 Z" fill="#fef08a" />
          <polygon points="26,40 70,40 64,76 48,84 32,76" fill="#2b1109" stroke="#7c2d12" strokeWidth="2.5" strokeLinejoin="round" />
          <path d="M48 40 L48 56 M34 52 L42 62 M62 52 L54 62" stroke="#f97316" strokeWidth="2.5" strokeLinecap="round" />
          <polygon points="30,49 44,54 34,60" fill="#fef08a" stroke="#f97316" strokeWidth="1.5" />
          <polygon points="66,49 52,54 62,60" fill="#fef08a" stroke="#f97316" strokeWidth="1.5" />
          <path d="M38 69 L44 72 L52 72 L58 69" fill="none" stroke="#fde047" strokeWidth="3" strokeLinecap="round" />
        </svg>
      );

    case 'fourarms':
      return (
        <svg viewBox="0 0 96 96" className={className} {...ariaProps}>
          <defs>
            <radialGradient id={g1} cx="50%" cy="45%" r="55%">
              <stop offset="0%" stopColor="#580b0b" />
              <stop offset="100%" stopColor="#140404" />
            </radialGradient>
          </defs>
          <circle cx="48" cy="48" r="44" fill={`url(#${g1})`} stroke="#ef4444" strokeWidth="3.8" />
          <path d="M42 22 C38 8, 56 6, 58 18 C56 22, 52 24, 48 24 Z" fill="#0f172a" stroke="#020617" strokeWidth="2" />
          <path d="M24 34 C24 20, 72 20, 72 34 L69 70 C67 78, 58 82, 48 82 C38 82, 29 78, 27 70 Z" fill="#dc2626" stroke="#450a0a" strokeWidth="3" />
          <polygon points="43,23 53,23 51,44 45,44" fill="#090d16" />
          <polygon points="45,69 51,69 50,82 46,82" fill="#090d16" />
          <path d="M28 38 L44 42 M68 38 L52 42" stroke="#450a0a" strokeWidth="3.5" strokeLinecap="round" />
          <ellipse cx="36" cy="44" rx="5.2" ry="3.6" fill="#fde047" stroke="#450a0a" strokeWidth="1.5" />
          <ellipse cx="60" cy="44" rx="5.2" ry="3.6" fill="#fde047" stroke="#450a0a" strokeWidth="1.5" />
          <ellipse cx="37" cy="54" rx="4.2" ry="3" fill="#fde047" stroke="#450a0a" strokeWidth="1.5" />
          <ellipse cx="59" cy="54" rx="4.2" ry="3" fill="#fde047" stroke="#450a0a" strokeWidth="1.5" />
          <path d="M36 65 Q48 70 60 65" fill="none" stroke="#450a0a" strokeWidth="3" strokeLinecap="round" />
        </svg>
      );

    case 'surge':
      return (
        <svg viewBox="0 0 96 96" className={className} {...ariaProps}>
          <defs>
            <linearGradient id={g1} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#fef08a" />
              <stop offset="50%" stopColor="#84ff4d" />
              <stop offset="100%" stopColor="#16a34a" />
            </linearGradient>
          </defs>
          <circle cx="48" cy="48" r="42" fill="#071a11" stroke="#84ff4d" strokeWidth="3.5" />
          <circle cx="48" cy="48" r="34" fill="none" stroke="#39e600" strokeOpacity="0.35" strokeWidth="2.5" strokeDasharray="8 6" className="icon-spin-slow" />
          <polygon points="54,14 26,52 46,52 40,82 70,42 50,42" fill={`url(#${g1})`} stroke="#052e16" strokeWidth="3" strokeLinejoin="round" className="icon-pulse-glow" />
        </svg>
      );

    case 'jetpack':
      return (
        <svg viewBox="0 0 96 96" className={className} {...ariaProps}>
          <defs>
            <linearGradient id={g1} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#e2e8f0" />
              <stop offset="100%" stopColor="#475569" />
            </linearGradient>
            <linearGradient id={g2} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#fef08a" />
              <stop offset="60%" stopColor="#f97316" />
              <stop offset="100%" stopColor="#ef4444" />
            </linearGradient>
          </defs>
          <circle cx="48" cy="48" r="42" fill="#0a1624" stroke="#38bdf8" strokeWidth="3.5" />
          <g className="icon-hover-bob">
            <rect x="26" y="22" width="16" height="38" rx="7" fill={`url(#${g1})`} stroke="#0f172a" strokeWidth="2.5" />
            <rect x="54" y="22" width="16" height="38" rx="7" fill={`url(#${g1})`} stroke="#0f172a" strokeWidth="2.5" />
            <rect x="38" y="30" width="20" height="18" rx="4" fill="#0f172a" stroke="#38bdf8" strokeWidth="2" />
            <circle cx="48" cy="39" r="5" fill="#65ff2e" />
            <path d="M29 60 L34 80 L39 60 Z" fill={`url(#${g2})`} />
            <path d="M57 60 L62 80 L67 60 Z" fill={`url(#${g2})`} />
          </g>
        </svg>
      );

    case 'magnet':
      return (
        <svg viewBox="0 0 96 96" className={className} {...ariaProps}>
          <defs>
            <linearGradient id={g1} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#ef4444" />
              <stop offset="100%" stopColor="#991b1b" />
            </linearGradient>
          </defs>
          <circle cx="48" cy="48" r="42" fill="#130d24" stroke="#c084fc" strokeWidth="3.5" />
          <path d="M26 26 V50 C26 64, 70 64, 70 50 V26 H57 V49 C57 55, 39 55, 39 49 V26 Z" fill={`url(#${g1})`} stroke="#0f172a" strokeWidth="2.5" strokeLinejoin="round" />
          <rect x="26" y="22" width="13" height="10" rx="2" fill="#e2e8f0" stroke="#0f172a" strokeWidth="2" />
          <rect x="57" y="22" width="13" height="10" rx="2" fill="#e2e8f0" stroke="#0f172a" strokeWidth="2" />
          <path d="M34 15 Q48 8 62 15" fill="none" stroke="#38bdf8" strokeWidth="2.8" strokeLinecap="round" className="icon-pulse-glow" />
        </svg>
      );

    case 'shield':
      return (
        <svg viewBox="0 0 96 96" className={className} {...ariaProps}>
          <defs>
            <linearGradient id={g1} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#99f6e4" />
              <stop offset="55%" stopColor="#14b8a6" />
              <stop offset="100%" stopColor="#0f766e" />
            </linearGradient>
          </defs>
          <circle cx="48" cy="48" r="42" fill="#061d1c" stroke="#2dd4bf" strokeWidth="3.5" />
          <path d="M48 16 L76 27 V48 C76 66, 62 77, 48 82 C34 77, 20 66, 20 48 V27 Z" fill={`url(#${g1})`} stroke="#042f2e" strokeWidth="3" strokeLinejoin="round" className="icon-pulse-glow" />
          <path d="M48 25 L66 32 V48 C66 60, 56 68, 48 72 C40 68, 30 60, 30 48 V32 Z" fill="#042f2e" fillOpacity="0.45" />
          <polygon points="39,38 57,38 48,48 57,58 39,58 48,48" fill="#ccfbf1" />
        </svg>
      );

    case 'multiplier':
      return (
        <svg viewBox="0 0 96 96" className={className} {...ariaProps}>
          <defs>
            <linearGradient id={g1} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#fef08a" />
              <stop offset="100%" stopColor="#d97706" />
            </linearGradient>
          </defs>
          <circle cx="48" cy="48" r="42" fill="#1c1204" stroke="#facc15" strokeWidth="3.5" />
          <polygon points="48,14 58,34 80,37 64,53 68,75 48,64 28,75 32,53 16,37 38,34" fill={`url(#${g1})`} fillOpacity="0.24" stroke="#fde047" strokeWidth="2.5" strokeLinejoin="round" />
          <text x="48" y="59" textAnchor="middle" fontFamily="Chakra Petch, sans-serif" fontWeight="900" fontSize="32" fill={`url(#${g1})`} stroke="#451a03" strokeWidth="2" paintOrder="stroke">
            2X
          </text>
        </svg>
      );

    case 'jump_shoes':
      return (
        <svg viewBox="0 0 96 96" className={className} {...ariaProps}>
          <defs>
            <linearGradient id={g1} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#a3ff33" />
              <stop offset="100%" stopColor="#16a34a" />
            </linearGradient>
          </defs>
          <circle cx="48" cy="48" r="42" fill="#071a11" stroke="#a3ff33" strokeWidth="3.5" />
          <g className="icon-hover-bob">
            <path d="M24 54 L32 30 H52 L58 44 L74 48 C78 50, 78 58, 72 60 H26 C22 60, 22 56, 24 54 Z" fill={`url(#${g1})`} stroke="#052e16" strokeWidth="2.8" strokeLinejoin="round" />
            <rect x="24" y="60" width="50" height="7" rx="3.5" fill="#38bdf8" stroke="#082f49" strokeWidth="2" />
            <path d="M32 72 L42 68 L52 72 L62 68" fill="none" stroke="#a3ff33" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M22 36 L14 28 M24 44 L14 40" stroke="#84ff4d" strokeWidth="2.6" strokeLinecap="round" />
          </g>
        </svg>
      );

    case 'time_slow':
      return (
        <svg viewBox="0 0 96 96" className={className} {...ariaProps}>
          <defs>
            <linearGradient id={g1} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#a5b4fc" />
              <stop offset="55%" stopColor="#6366f1" />
              <stop offset="100%" stopColor="#312e81" />
            </linearGradient>
          </defs>
          <circle cx="48" cy="48" r="42" fill="#0c1026" stroke="#818cf8" strokeWidth="3.5" />
          <circle cx="48" cy="48" r="32" fill="none" stroke="#38bdf8" strokeOpacity="0.4" strokeWidth="2.2" strokeDasharray="5 6" className="icon-spin-slow" />
          <circle cx="48" cy="48" r="24" fill={`url(#${g1})`} stroke="#0f172a" strokeWidth="2.5" />
          <circle cx="48" cy="48" r="18" fill="#090d1e" stroke="#38bdf8" strokeWidth="2" />
          <path d="M48 34 V48 L59 54" fill="none" stroke="#38bdf8" strokeWidth="3.6" strokeLinecap="round" strokeLinejoin="round" className="icon-pulse-glow" />
          <circle cx="48" cy="48" r="3.2" fill="#e0f2fe" />
          <rect x="42" y="12" width="12" height="7" rx="2.5" fill="#818cf8" stroke="#0f172a" strokeWidth="1.8" />
        </svg>
      );

    case 'hoverboard':
      return (
        <svg viewBox="0 0 96 96" className={className} {...ariaProps}>
          <defs>
            <linearGradient id={g1} x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#22d3ee" />
              <stop offset="50%" stopColor="#65ff2e" />
              <stop offset="100%" stopColor="#16a34a" />
            </linearGradient>
          </defs>
          <circle cx="48" cy="48" r="42" fill="#07181d" stroke="#22d3ee" strokeWidth="3.5" />
          <g className="icon-hover-bob">
            <path d="M18 52 L32 40 H74 L82 47 L68 58 H22 Z" fill={`url(#${g1})`} stroke="#052e16" strokeWidth="2.8" strokeLinejoin="round" />
            <ellipse cx="48" cy="49" rx="14" ry="4.5" fill="#07120c" stroke="#84ff4d" strokeWidth="1.8" />
            <ellipse cx="32" cy="65" rx="9" ry="4" fill="#22d3ee" className="icon-pulse-glow" />
            <ellipse cx="64" cy="65" rx="9" ry="4" fill="#65ff2e" className="icon-pulse-glow" />
            <path d="M16 46 H26 M12 53 H20" stroke="#38bdf8" strokeWidth="2.5" strokeLinecap="round" />
          </g>
        </svg>
      );

    case 'laser_blaster':
      return (
        <svg viewBox="0 0 96 96" className={className} {...ariaProps}>
          <defs>
            <linearGradient id={g1} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#fda4af" />
              <stop offset="55%" stopColor="#f43f5e" />
              <stop offset="100%" stopColor="#9f1239" />
            </linearGradient>
          </defs>
          <circle cx="48" cy="48" r="42" fill="#210912" stroke="#f43f5e" strokeWidth="3.5" />
          <path d="M22 44 H58 L64 36 H74 V54 H64 L58 48 H44 L38 70 H26 L31 52 H22 Z" fill={`url(#${g1})`} stroke="#0f172a" strokeWidth="2.6" strokeLinejoin="round" />
          <rect x="44" y="39" width="14" height="6" rx="2" fill="#facc15" />
          <polygon points="75,45 88,40 82,45 88,50" fill="#fef08a" className="icon-pulse-glow" />
          <circle cx="34" cy="45" r="3.5" fill="#38bdf8" />
        </svg>
      );

    case 'headstart':
      return (
        <svg viewBox="0 0 96 96" className={className} {...ariaProps}>
          <defs>
            <linearGradient id={g1} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#38bdf8" />
              <stop offset="100%" stopColor="#0284c7" />
            </linearGradient>
          </defs>
          <circle cx="48" cy="48" r="42" fill="#071828" stroke="#38bdf8" strokeWidth="3.5" />
          <g className="icon-hover-bob">
            <path d="M68 24 C54 24, 42 32, 34 46 L50 62 C64 54, 72 42, 68 24 Z" fill={`url(#${g1})`} stroke="#e0f2fe" strokeWidth="2.5" strokeLinejoin="round" />
            <circle cx="53" cy="41" r="6" fill="#071828" stroke="#84ff4d" strokeWidth="2.5" />
            <path d="M34 46 L22 48 L30 58 Z M50 62 L48 74 L38 66 Z" fill="#16a34a" stroke="#052e16" strokeWidth="2" strokeLinejoin="round" />
            <path d="M32 60 L18 76 L28 64 L22 72 Z" fill="#facc15" stroke="#f97316" strokeWidth="3" strokeLinecap="round" />
          </g>
        </svg>
      );

    case 'smash':
      return (
        <svg viewBox="0 0 96 96" className={className} {...ariaProps}>
          <defs>
            <linearGradient id={g1} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#f87171" />
              <stop offset="100%" stopColor="#b91c1c" />
            </linearGradient>
          </defs>
          <circle cx="48" cy="48" r="42" fill="#230709" stroke="#ef4444" strokeWidth="3.5" />
          <polygon points="48,13 57,30 76,24 67,43 84,54 65,61 70,79 51,70 40,84 35,66 16,66 28,50 15,35 34,34" fill="#facc15" fillOpacity="0.22" stroke="#facc15" strokeWidth="2" strokeLinejoin="round" />
          <path d="M30 42 C30 34, 66 34, 66 42 L64 62 C64 68, 56 72, 48 72 C40 72, 32 68, 32 62 Z" fill={`url(#${g1})`} stroke="#450a0a" strokeWidth="3" />
          <line x1="39" y1="36" x2="39" y2="50" stroke="#450a0a" strokeWidth="2.5" />
          <line x1="48" y1="35" x2="48" y2="50" stroke="#450a0a" strokeWidth="2.5" />
          <line x1="57" y1="36" x2="57" y2="50" stroke="#450a0a" strokeWidth="2.5" />
        </svg>
      );

    case 'speed':
      return (
        <svg viewBox="0 0 96 96" className={className} {...ariaProps}>
          <circle cx="48" cy="48" r="42" fill="#071928" stroke="#38bdf8" strokeWidth="3.5" />
          <polygon points="20,28 38,48 20,68 32,68 50,48 32,28" fill="#38bdf8" />
          <polygon points="46,28 64,48 46,68 58,68 76,48 58,28" fill="#84ff4d" className="icon-pulse-glow" />
        </svg>
      );

    case 'sparkle':
      return (
        <svg viewBox="0 0 96 96" className={className} {...ariaProps}>
          <circle cx="48" cy="48" r="42" fill="#18122b" stroke="#fde047" strokeWidth="3.5" />
          <path d="M48 16 L55 41 L80 48 L55 55 L48 80 L41 55 L16 48 L41 41 Z" fill="#fde047" stroke="#b45309" strokeWidth="2.5" strokeLinejoin="round" className="icon-pulse-glow" />
          <circle cx="71" cy="25" r="4.5" fill="#84ff4d" />
          <circle cx="25" cy="71" r="4.5" fill="#38bdf8" />
        </svg>
      );

    case 'mission':
      return (
        <svg viewBox="0 0 96 96" className={className} {...ariaProps}>
          <circle cx="48" cy="48" r="42" fill="#081a24" stroke="#38bdf8" strokeWidth="3.5" />
          <rect x="26" y="22" width="44" height="54" rx="8" fill="#0f2537" stroke="#38bdf8" strokeWidth="2.8" />
          <rect x="37" y="16" width="22" height="10" rx="4" fill="#84ff4d" stroke="#052e16" strokeWidth="2" />
          <path d="M34 40 L39 45 L47 36" fill="none" stroke="#84ff4d" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
          <line x1="51" y1="41" x2="62" y2="41" stroke="#bae6fd" strokeWidth="3" strokeLinecap="round" />
          <path d="M34 55 L39 60 L47 51" fill="none" stroke="#84ff4d" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
          <line x1="51" y1="56" x2="62" y2="56" stroke="#bae6fd" strokeWidth="3" strokeLinecap="round" />
        </svg>
      );

    case 'trophy':
      return (
        <svg viewBox="0 0 96 96" className={className} {...ariaProps}>
          <defs>
            <linearGradient id={g1} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#fef08a" />
              <stop offset="55%" stopColor="#f59e0b" />
              <stop offset="100%" stopColor="#b45309" />
            </linearGradient>
          </defs>
          <circle cx="48" cy="48" r="42" fill="#1b1406" stroke="#facc15" strokeWidth="3.5" />
          <path d="M30 26 H66 V42 C66 53, 58 60, 48 60 C38 60, 30 53, 30 42 Z" fill={`url(#${g1})`} stroke="#451a03" strokeWidth="2.8" strokeLinejoin="round" />
          <path d="M30 30 H20 C19 42, 24 48, 32 48 M66 30 H76 C77 42, 72 48, 64 48" fill="none" stroke="#fde047" strokeWidth="3.2" strokeLinecap="round" />
          <rect x="44" y="60" width="8" height="10" fill={`url(#${g1})`} />
          <rect x="34" y="70" width="28" height="8" rx="3" fill="#d97706" stroke="#451a03" strokeWidth="2" />
          <polygon points="48,33 50.5,39 57,39.5 52,43.5 53.5,50 48,46.5 42.5,50 44,43.5 39,39.5 45.5,39" fill="#fffbeb" />
        </svg>
      );

    case 'badge':
      return (
        <svg viewBox="0 0 96 96" className={className} {...ariaProps}>
          <defs>
            <linearGradient id={g1} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#fde047" />
              <stop offset="100%" stopColor="#d97706" />
            </linearGradient>
          </defs>
          <circle cx="48" cy="48" r="42" fill="#101828" stroke="#fbbf24" strokeWidth="3.5" />
          <polygon points="34,54 26,78 40,70 48,78" fill="#16a34a" stroke="#052e16" strokeWidth="2" strokeLinejoin="round" />
          <polygon points="62,54 70,78 56,70 48,78" fill="#22c55e" stroke="#052e16" strokeWidth="2" strokeLinejoin="round" />
          <circle cx="48" cy="40" r="21" fill={`url(#${g1})`} stroke="#451a03" strokeWidth="3" />
          <circle cx="48" cy="40" r="14" fill="#07120c" />
          <polygon points="41,32 55,32 48,40 55,48 41,48 48,40" fill="#84ff4d" />
        </svg>
      );

    case 'gift':
      return (
        <svg viewBox="0 0 96 96" className={className} {...ariaProps}>
          <circle cx="48" cy="48" r="42" fill="#1a122e" stroke="#a855f7" strokeWidth="3.5" />
          <g className="icon-hover-bob">
            <rect x="24" y="42" width="48" height="32" rx="6" fill="#7e22ce" stroke="#1e1b4b" strokeWidth="2.8" />
            <rect x="20" y="32" width="56" height="12" rx="4" fill="#a855f7" stroke="#1e1b4b" strokeWidth="2.8" />
            <rect x="44" y="32" width="8" height="42" fill="#facc15" />
            <path d="M48 32 C34 18, 26 26, 36 32 M48 32 C62 18, 70 26, 60 32" fill="none" stroke="#fde047" strokeWidth="4" strokeLinecap="round" />
          </g>
        </svg>
      );

    case 'lock':
      return (
        <svg viewBox="0 0 96 96" className={className} {...ariaProps}>
          <circle cx="48" cy="48" r="42" fill="#101827" stroke="#64748b" strokeWidth="3.5" />
          <path d="M34 42 V32 C34 23, 62 23, 62 32 V42" fill="none" stroke="#cbd5e1" strokeWidth="6" strokeLinecap="round" />
          <rect x="26" y="42" width="44" height="32" rx="8" fill="#334155" stroke="#0f172a" strokeWidth="3" />
          <circle cx="48" cy="56" r="5" fill="#facc15" />
          <rect x="46" y="59" width="4" height="8" rx="2" fill="#facc15" />
        </svg>
      );

    case 'settings':
      return (
        <svg viewBox="0 0 96 96" className={className} {...ariaProps}>
          <circle cx="48" cy="48" r="42" fill="#0d1722" stroke="#64748b" strokeWidth="3.5" />
          <g className="icon-spin-slow">
            <path
              d="M48 18 L53 25 L62 23 L63 32 L72 34 L69 43 L76 48 L69 53 L72 62 L63 64 L62 73 L53 71 L48 78 L43 71 L34 73 L33 64 L24 62 L27 53 L20 48 L27 43 L24 34 L33 32 L34 23 L43 25 Z"
              fill="#94a3b8"
              stroke="#0f172a"
              strokeWidth="2.5"
              strokeLinejoin="round"
            />
          </g>
          <circle cx="48" cy="48" r="14" fill="#090d16" stroke="#39e600" strokeWidth="3" />
          <circle cx="48" cy="48" r="6" fill="#84ff4d" />
        </svg>
      );

    case 'shop':
      return (
        <svg viewBox="0 0 96 96" className={className} {...ariaProps}>
          <defs>
            <linearGradient id={g1} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#84ff4d" />
              <stop offset="100%" stopColor="#16a34a" />
            </linearGradient>
          </defs>
          <circle cx="48" cy="48" r="42" fill="#081b12" stroke="#39e600" strokeWidth="3.5" />
          <path d="M22 36 L28 22 H68 L74 36 Z" fill={`url(#${g1})`} stroke="#052e16" strokeWidth="2.5" strokeLinejoin="round" />
          <rect x="26" y="38" width="44" height="34" rx="5" fill="#0f2419" stroke="#4ade80" strokeWidth="2.5" />
          <rect x="36" y="48" width="24" height="16" rx="4" fill="#07120c" stroke="#84ff4d" strokeWidth="2" />
          <polygon points="43,52 53,52 48,56 53,60 43,60 48,56" fill="#84ff4d" />
        </svg>
      );
  }
}
