import benGif from '../assets/gif/ben.gif';
import diamondheadGif from '../assets/gif/diamondhead.gif';
import fourarmsGif from '../assets/gif/fourarms.gif';
import headstartGif from '../assets/gif/headstart.gif';
import heatblastGif from '../assets/gif/heatblast.gif';
import jetpackGif from '../assets/gif/jetpack.gif';
import magnetGif from '../assets/gif/magnet.gif';
import missionGif from '../assets/gif/mission.gif';
import multiplierGif from '../assets/gif/multiplier.gif';
import omnitrixGif from '../assets/gif/omnitrix.gif';
import orbGif from '../assets/gif/orb.gif';
import shieldGif from '../assets/gif/shield.gif';
import shopGif from '../assets/gif/shop.gif';
import smashGif from '../assets/gif/smash.gif';
import speedGif from '../assets/gif/speed.gif';
import trophyGif from '../assets/gif/trophy.gif';
import xlr8Gif from '../assets/gif/xlr8.gif';

export type AnimatedIconName =
  | 'ben'
  | 'diamondhead'
  | 'fourarms'
  | 'headstart'
  | 'heatblast'
  | 'jetpack'
  | 'magnet'
  | 'mission'
  | 'multiplier'
  | 'omnitrix'
  | 'orb'
  | 'shield'
  | 'shop'
  | 'smash'
  | 'speed'
  | 'trophy'
  | 'xlr8';

export const ANIMATED_MEDIA: Record<AnimatedIconName, { gif: string }> = {
  ben: { gif: benGif },
  diamondhead: { gif: diamondheadGif },
  fourarms: { gif: fourarmsGif },
  headstart: { gif: headstartGif },
  heatblast: { gif: heatblastGif },
  jetpack: { gif: jetpackGif },
  magnet: { gif: magnetGif },
  mission: { gif: missionGif },
  multiplier: { gif: multiplierGif },
  omnitrix: { gif: omnitrixGif },
  orb: { gif: orbGif },
  shield: { gif: shieldGif },
  shop: { gif: shopGif },
  smash: { gif: smashGif },
  speed: { gif: speedGif },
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
