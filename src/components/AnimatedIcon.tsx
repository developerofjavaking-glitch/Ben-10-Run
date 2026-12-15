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

import benWebp from '../assets/webp/ben.webp';
import diamondheadWebp from '../assets/webp/diamondhead.webp';
import fourarmsWebp from '../assets/webp/fourarms.webp';
import headstartWebp from '../assets/webp/headstart.webp';
import heatblastWebp from '../assets/webp/heatblast.webp';
import jetpackWebp from '../assets/webp/jetpack.webp';
import magnetWebp from '../assets/webp/magnet.webp';
import missionWebp from '../assets/webp/mission.webp';
import multiplierWebp from '../assets/webp/multiplier.webp';
import omnitrixWebp from '../assets/webp/omnitrix.webp';
import orbWebp from '../assets/webp/orb.webp';
import shieldWebp from '../assets/webp/shield.webp';
import shopWebp from '../assets/webp/shop.webp';
import smashWebp from '../assets/webp/smash.webp';
import speedWebp from '../assets/webp/speed.webp';
import trophyWebp from '../assets/webp/trophy.webp';
import xlr8Webp from '../assets/webp/xlr8.webp';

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

export const ANIMATED_MEDIA: Record<AnimatedIconName, { webp: string; gif: string }> = {
  ben: { webp: benWebp, gif: benGif },
  diamondhead: { webp: diamondheadWebp, gif: diamondheadGif },
  fourarms: { webp: fourarmsWebp, gif: fourarmsGif },
  headstart: { webp: headstartWebp, gif: headstartGif },
  heatblast: { webp: heatblastWebp, gif: heatblastGif },
  jetpack: { webp: jetpackWebp, gif: jetpackGif },
  magnet: { webp: magnetWebp, gif: magnetGif },
  mission: { webp: missionWebp, gif: missionGif },
  multiplier: { webp: multiplierWebp, gif: multiplierGif },
  omnitrix: { webp: omnitrixWebp, gif: omnitrixGif },
  orb: { webp: orbWebp, gif: orbGif },
  shield: { webp: shieldWebp, gif: shieldGif },
  shop: { webp: shopWebp, gif: shopGif },
  smash: { webp: smashWebp, gif: smashGif },
  speed: { webp: speedWebp, gif: speedGif },
  trophy: { webp: trophyWebp, gif: trophyGif },
  xlr8: { webp: xlr8Webp, gif: xlr8Gif },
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
    <picture className="contents">
      <source srcSet={media.webp} type="image/webp" />
      <img
        src={media.gif}
        alt={alt}
        referrerPolicy="no-referrer"
        loading={lazy ? 'lazy' : undefined}
        decoding="async"
        className={className}
      />
    </picture>
  );
}
