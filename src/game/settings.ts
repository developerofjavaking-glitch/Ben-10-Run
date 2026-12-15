export type GraphicsQuality = 'high' | 'low';
export type ControlMode = 'both' | 'arrows' | 'swipe';

export interface GameSettings {
  musicVolume: number;
  sfxVolume: number;
  quality: GraphicsQuality;
  controlMode: ControlMode;
}

const SETTINGS_KEY = 'ben10run_settings_v1';

export const DEFAULT_SETTINGS: GameSettings = {
  musicVolume: 0.42,
  sfxVolume: 0.78,
  quality: 'high',
  controlMode: 'both',
};

function clampUnit(val: unknown, fallback: number): number {
  if (typeof val !== 'number' || Number.isNaN(val)) return fallback;
  return Math.max(0, Math.min(1, val));
}

export function loadSettings(): GameSettings {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (!raw) return { ...DEFAULT_SETTINGS };
    const parsed = JSON.parse(raw) as Partial<GameSettings>;
    const quality: GraphicsQuality = parsed.quality === 'low' ? 'low' : 'high';
    const controlMode: ControlMode =
      parsed.controlMode === 'arrows' || parsed.controlMode === 'swipe'
        ? parsed.controlMode
        : 'both';
    return {
      musicVolume: clampUnit(parsed.musicVolume, DEFAULT_SETTINGS.musicVolume),
      sfxVolume: clampUnit(parsed.sfxVolume, DEFAULT_SETTINGS.sfxVolume),
      quality,
      controlMode,
    };
  } catch {
    return { ...DEFAULT_SETTINGS };
  }
}

export function saveSettings(settings: GameSettings): void {
  try {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  } catch {
    // ignore storage errors
  }
}
