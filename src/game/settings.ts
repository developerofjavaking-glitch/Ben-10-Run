import { safeGetItem, safeSetItem } from './storage';

export type GraphicsQuality = 'auto' | 'high' | 'low';
export type ControlMode = 'both' | 'arrows' | 'swipe';
export type OneHandMode = 'off' | 'right' | 'left';
export type ButtonScale = 'compact' | 'normal' | 'large';

export interface GameSettings {
  musicVolume: number;
  sfxVolume: number;
  quality: GraphicsQuality;
  controlMode: ControlMode;
  oneHandMode: OneHandMode;
  colorblindMode: boolean;
  hapticsEnabled: boolean;
  swipeSensitivity: number;
  inputBufferMs: number;
  buttonScale: ButtonScale;
}

const SETTINGS_KEY = 'ben10run_settings_v1';

export const DEFAULT_SETTINGS: GameSettings = {
  musicVolume: 0.42,
  sfxVolume: 0.78,
  quality: 'auto',
  controlMode: 'swipe',
  oneHandMode: 'off',
  colorblindMode: false,
  hapticsEnabled: true,
  swipeSensitivity: 1.0,
  inputBufferMs: 160,
  buttonScale: 'normal',
};

function clampRange(val: unknown, min: number, max: number, fallback: number): number {
  if (typeof val !== 'number' || Number.isNaN(val)) return fallback;
  return Math.max(min, Math.min(max, val));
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
      parsed.controlMode === 'both' ||
      parsed.controlMode === 'arrows' ||
      parsed.controlMode === 'swipe'
        ? parsed.controlMode
        : DEFAULT_SETTINGS.controlMode;
    const oneHandMode: OneHandMode =
      parsed.oneHandMode === 'right' || parsed.oneHandMode === 'left'
        ? parsed.oneHandMode
        : 'off';
    const buttonScale: ButtonScale =
      parsed.buttonScale === 'compact' || parsed.buttonScale === 'large'
        ? parsed.buttonScale
        : 'normal';
    const colorblindMode = Boolean(parsed.colorblindMode);
    const hapticsEnabled =
      typeof parsed.hapticsEnabled === 'boolean'
        ? parsed.hapticsEnabled
        : DEFAULT_SETTINGS.hapticsEnabled;
    return {
      musicVolume: clampRange(parsed.musicVolume, 0, 1, DEFAULT_SETTINGS.musicVolume),
      sfxVolume: clampRange(parsed.sfxVolume, 0, 1, DEFAULT_SETTINGS.sfxVolume),
      quality,
      controlMode,
      oneHandMode,
      colorblindMode,
      hapticsEnabled,
      swipeSensitivity: clampRange(
        parsed.swipeSensitivity,
        0.6,
        1.6,
        DEFAULT_SETTINGS.swipeSensitivity
      ),
      inputBufferMs: Math.round(
        clampRange(parsed.inputBufferMs, 80, 260, DEFAULT_SETTINGS.inputBufferMs)
      ),
      buttonScale,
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
