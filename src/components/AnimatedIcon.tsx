import badgeGif from '../assets/gif/badge.gif';
import benGif from '../assets/gif/ben.gif';
import diamondheadGif from '../assets/gif/diamondhead.gif';
import fourarmsGif from '../assets/gif/fourarms.gif';
import giftGif from '../assets/gif/gift.gif';
import headstartGif from '../assets/gif/headstart.gif';
import heatblastGif from '../assets/gif/heatblast.gif';
import jetpackGif from '../assets/gif/jetpack.gif';
import jumpShoesGif from '../assets/gif/jump_shoes.gif';
import lockGif from '../assets/gif/lock.gif';
import magnetGif from '../assets/gif/magnet.gif';
import missionGif from '../assets/gif/mission.gif';
import multiplierGif from '../assets/gif/multiplier.gif';
import omnitrixGif from '../assets/gif/omnitrix.gif';
import orbGif from '../assets/gif/orb.gif';
import settingsGif from '../assets/gif/settings.gif';
import shieldGif from '../assets/gif/shield.gif';
import shopGif from '../assets/gif/shop.gif';
import smashGif from '../assets/gif/smash.gif';
import sparkleGif from '../assets/gif/sparkle.gif';
import speedGif from '../assets/gif/speed.gif';
import surgeGif from '../assets/gif/surge.gif';
import trophyGif from '../assets/gif/trophy.gif';
import xlr8Gif from '../assets/gif/xlr8.gif';

export type AnimatedIconName =
  | 'badge'
  | 'ben'
  | 'diamondhead'
  | 'fourarms'
  | 'gift'
  | 'headstart'
  | 'heatblast'
  | 'jetpack'
  | 'jump_shoes'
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
  | 'trophy'
  | 'xlr8';

export const ANIMATED_MEDIA: Record<AnimatedIconName, { gif: string }> = {
  badge: { gif: badgeGif },
  ben: { gif: benGif },
  diamondhead: { gif: diamondheadGif },
  fourarms: { gif: fourarmsGif },
  gift: { gif: giftGif },
  headstart: { gif: headstartGif },
  heatblast: { gif: heatblastGif },
  jetpack: { gif: jetpackGif },
  jump_shoes: { gif: jumpShoesGif },
  lock: { gif: lockGif },
  magnet: { gif: magnetGif },
  mission: { gif: missionGif },
  multiplier: { gif: multiplierGif },
  omnitrix: { gif: omnitrixGif },
  orb: { gif: orbGif },
  settings: { gif: settingsGif },
  shield: { gif: shieldGif },
  shop: { gif: shopGif },
  smash: { gif: smashGif },
  sparkle: { gif: sparkleGif },
  speed: { gif: speedGif },
  surge: { gif: surgeGif },
  trophy: { gif: trophyGif },
  xlr8: { gif: xlr8Gif },
};

interface AnimatedIconProps {
  name: AnimatedIconName;
  alt: string;
  className?: string;
  lazy?: boolean;
}

export function AnimatedIcon({
  name,
  alt,
  className = '',
  lazy = true,
}: AnimatedIconProps) {
  const media = ANIMATED_MEDIA[name];
  return (
    <img
      src={media.gif}
      alt={alt}
      referrerPolicy="no-referrer"
      loading={lazy ? 'lazy' : undefined}
      decoding="async"
      className={className}
    />
  );
}
