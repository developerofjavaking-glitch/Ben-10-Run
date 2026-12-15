import { safeGetItem, safeSetItem } from './storage';

export type GraphicsQuality = 'auto' | 'high' | 'low';
export type ControlMode = 'both' | 'arrows' | 'swipe';
export type OneHandMode = 'off' | 'right' | 'left';

export interface GameSettings {
  musicVolume: number;
  sfxVolume: number;
  quality: GraphicsQuality;
  controlMode: ControlMode;
  oneHandMode: OneHandMode;
  colorblindMode: boolean;
}

const SETTINGS_KEY = 'ben10run_settings_v1';

export const DEFAULT_SETTINGS: GameSettings = {
  musicVolume: 0.42,
  sfxVolume: 0.78,
  quality: 'auto',
  controlMode: 'both',
  oneHandMode: 'off',
  colorblindMode: false,
};

function clampUnit(val: unknown, fallback: number): number {
  if (typeof val !== 'number' || Number.isNaN(val)) return fallback;
  return Math.max(0, Math.min(1, val));
}

export function loadSettings(): GameSettings {
  try {
    const raw = safeGetItem(SETTINGS_KEY);
    if (!raw) return { ...DEFAULT_SETTINGS };
    const parsed = JSON.parse(raw) as Partial<GameSettings>;
    const quality: GraphicsQuality =
      parsed.quality === 'high' || parsed.quality === 'low' || parsed.quality === 'auto'
        ? parsed.quality
        : 'auto';
    const controlMode: ControlMode =
      parsed.controlMode === 'arrows' || parsed.controlMode === 'swipe'
        ? parsed.controlMode
        : 'both';
    const oneHandMode: OneHandMode =
      parsed.oneHandMode === 'right' || parsed.oneHandMode === 'left'
        ? parsed.oneHandMode
        : 'off';
    const colorblindMode = Boolean(parsed.colorblindMode);
    return {
      musicVolume: clampUnit(parsed.musicVolume, DEFAULT_SETTINGS.musicVolume),
      sfxVolume: clampUnit(parsed.sfxVolume, DEFAULT_SETTINGS.sfxVolume),
      quality,
      controlMode,
      oneHandMode,
      colorblindMode,
    };
  } catch {
    return { ...DEFAULT_SETTINGS };
  }
}

export function saveSettings(settings: GameSettings): void {
  try {
    safeSetItem(SETTINGS_KEY, JSON.stringify(settings));
  } catch {
    // ignore serialization errors
  }
}
