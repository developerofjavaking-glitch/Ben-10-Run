import { Calendar, Check, Eye, Hand, Smartphone, Volume2, X } from 'lucide-react';
import { AnimatePresence, motion, useDragControls } from 'motion/react';
import { memo, useEffect, useMemo, useRef, useState } from 'react';
import bossShowdownArt from '../assets/images/boss_showdown_art_1797412870419.jpg';
import heroKeyArt from '../assets/images/hero_key_art_1797412866528.jpg';
import powerupSurgeArt from '../assets/images/powerup_surge_art_1797412868969.jpg';
import stationLobbyArt from '../assets/images/station_lobby_art_1797412867803.jpg';
import { HeroForm } from '../game/characterModels';
import { defaultLeaderboardProvider, LeaderboardEntry } from '../game/leaderboard';
import {
  AchievementId,
  BOOSTER_CATALOG,
  BoosterKind,
  COSMETIC_CATALOG,
  CosmeticCategory,
  CosmeticId,
  DailyMission,
  getAchievementList,
  getPowerUpDuration,
  getTodayDateKey,
  getWelcomeBonusStatus,
  HERO_CATALOG,
  MAX_UPGRADE_LEVEL,
  PowerUpUpgradeKind,
  ProgressionState,
  UPGRADE_COSTS,
  UPGRADE_TREE_PERKS,
  WELCOME_BONUS_REWARDS,
} from '../game/progression';
import {
  ButtonScale,
  ControlMode,
  GameSettings,
  GraphicsQuality,
  OneHandMode,
} from '../game/settings';
import { AnimatedIcon, AnimatedIconName } from './AnimatedIcon';
import { PWAInstallButton } from './PwaStatus';
import {
  CONTROLS_DIAGRAM_SVG,
  CosmeticsPaletteSvg,
  DailyChallengeSvg,
  HeroAvatarIcon,
  STATION_SIGN_SVG,
  TRAIN_LIVERY_SVGS,
  WAVE_DIAGRAM_SVG,
} from './SvgIcons';
import { useAccessibleModal } from './useAccessibleModal';

export type ShopTab = 'heroes' | 'upgrades' | 'boosters' | 'cosmetics';

const COSMETIC_ICONS: Partial<Record<CosmeticId, AnimatedIconName>> = {
  skin_classic: 'omnitrix',
  skin_galvan_silver: 'xlr8',
  skin_albedo_crimson: 'fourarms',
  skin_plumber_gold: 'badge',
  trail_omni_green: 'orb',
  trail_plasma_blue: 'speed',
  trail_hellfire_orange: 'heatblast',
  trail_void_violet: 'sparkle',
};

const HERO_MAP = new Map(HERO_CATALOG.map((h) => [h.id, h]));

const UPGRADE_META: Record<
  PowerUpUpgradeKind,
  { name: string; desc: string; icon: AnimatedIconName; accent: string }
> = {
  jetpack: {
    name: 'Omnitrix Jetpack',
    desc: 'Extends sky flight & skyway orb streaks.',
    icon: 'jetpack',
    accent: '#4ade80',
  },
  magnet: {
    name: 'Orb Magnet',
    desc: 'Extends wide-lane automatic orb pull duration.',
    icon: 'magnet',
    accent: '#38bdf8',
  },
  multiplier: {
    name: '2X Score Core',
    desc: 'Extends double-score multiplier window.',
    icon: 'multiplier',
    accent: '#facc15',
  },
  shield: {
    name: 'Omni-Shield',
    desc: 'Extends crash-blocking forcefield timer.',
    icon: 'shield',
    accent: '#2dd4bf',
  },
  jump_shoes: {
    name: 'Omni Jump Shoes',
    desc: 'Extends Double-Jump & Super-Leap sneaker duration.',
    icon: 'jump_shoes',
    accent: '#a3ff33',
  },
  time_slow: {
    name: 'Chrono-Watch',
    desc: 'Slows track & hazard speed while keeping lane dodges crisp.',
    icon: 'time_slow',
    accent: '#818cf8',
  },
  hoverboard: {
    name: 'Galvan Hoverboard',
    desc: 'Glides over open track pits, boosts speed, and absorbs 1 crash.',
    icon: 'hoverboard',
    accent: '#22d3ee',
  },
  laser_blaster: {
    name: 'Plumber Blaster',
    desc: 'Twin plasma cannons auto-zap obstacles ahead in your lane.',
    icon: 'laser_blaster',
    accent: '#f43f5e',
  },
};

const BOOSTER_ICONS: Record<BoosterKind, AnimatedIconName> = {
  headstart: 'headstart',
  startShield: 'shield',
};

const MISSION_ICONS: Record<DailyMission['id'], AnimatedIconName> = {
  distance: 'speed',
  orbs: 'orb',
  powerups: 'omnitrix',
  highscore: 'trophy',
  revives: 'shield',
  smashes: 'smash',
  xlr8_run: 'xlr8',
  heatblast_orbs: 'heatblast',
  no_slide_300: 'headstart',
  near_misses: 'speed',
  combos: 'multiplier',
};

const ACHIEVEMENT_ICONS: Record<
  AchievementId,
  { icon: AnimatedIconName; accent: string }
> = {
  first_run: { icon: 'ben', accent: '#4ade80' },
  runner_500: { icon: 'jump_shoes', accent: '#a3ff33' },
  runner_1500: { icon: 'xlr8', accent: '#38bdf8' },
  orbs_100: { icon: 'orb', accent: '#84ff4d' },
  orbs_1000: { icon: 'magnet', accent: '#38bdf8' },
  score_10k: { icon: 'trophy', accent: '#facc15' },
  smash_25: { icon: 'smash', accent: '#2dd4bf' },
  close_20: { icon: 'speed', accent: '#fbbf24' },
  combo_25: { icon: 'multiplier', accent: '#facc15' },
  heroes_3: { icon: 'omnitrix', accent: '#39e600' },
  heroes_all: { icon: 'fourarms', accent: '#ef4444' },
  boss_1: { icon: 'surge', accent: '#c084fc' },
};

interface ShopModalProps {
  open: boolean;
  activeTab: ShopTab;
  onTabChange: (tab: ShopTab) => void;
  onClose: () => void;
  progression: ProgressionState;
  previewForm: HeroForm;
  onPreviewHero: (hero: HeroForm) => void;
  onBuyOrEquipHero: (hero: HeroForm) => void;
  onUpgradePowerUp: (kind: PowerUpUpgradeKind) => void;
  onBuyBooster: (kind: BoosterKind) => void;
  onToggleArmBooster: (kind: BoosterKind) => void;
  onBuyOrEquipCosmetic: (id: CosmeticId) => void;
}

export const ShopModal = memo(function ShopModal({
  open,
  activeTab,
  onTabChange,
  onClose,
  progression,
  previewForm,
  onPreviewHero,
  onBuyOrEquipHero,
  onUpgradePowerUp,
  onBuyBooster,
  onToggleArmBooster,
  onBuyOrEquipCosmetic,
}: ShopModalProps) {
  const panelRef = useRef<HTMLDivElement | null>(null);
  useAccessibleModal(open, panelRef, onClose);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          key="shop-modal-backdrop"
          data-no-swipe
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          className="absolute inset-0 z-30 flex items-center justify-center bg-black/80 p-3 sm:p-5"
          onClick={onClose}
        >
          <motion.div
            ref={panelRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby="shop-modal-title"
            tabIndex={-1}
            initial={{ opacity: 0, scale: 0.95, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 8 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => e.stopPropagation()}
            data-no-swipe
            className="w-full max-w-2xl max-h-[90dvh] flex flex-col rounded-2xl bg-[#09121b] border border-white/15 shadow-2xl overflow-hidden"
          >
            {/* Header */}
            <div className="flex items-center justify-between gap-2 sm:gap-3 px-3.5 sm:px-6 py-3 sm:py-4 border-b border-white/10 bg-[#070e16] shrink-0">
              <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
                <AnimatedIcon
                  name="shop"
                  alt="Station Shop"
                  lazy
                  className="w-8 h-8 sm:w-10 sm:h-10 shrink-0 object-contain"
                />
                <div className="min-w-0">
                  <h2
                    id="shop-modal-title"
                    className="font-display text-base sm:text-xl font-bold text-white truncate"
                  >
                    Bellwood Station Armory
                  </h2>
                  <p className="text-[11px] sm:text-xs text-slate-400 truncate">
                    Unlock alien runners · Upgrade core gear · Arm boosters
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
                <div className="inline-flex items-center gap-1.5 rounded-xl bg-[#0e2016] border border-[#39e600]/45 px-2.5 sm:px-3 py-1.5 min-h-[42px]">
                  <AnimatedIcon name="orb" alt="Orb Coins" lazy className="w-4 h-4 sm:w-5 sm:h-5 object-contain shrink-0" />
                  <span className="font-mono-num text-xs sm:text-base font-bold text-[#84ff4d]">
                    {progression.coins.toLocaleString()}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close shop"
                  className="inline-flex items-center justify-center min-w-[44px] min-h-[44px] rounded-xl bg-[#111e2b] hover:bg-[#192b3d] border border-white/12 text-slate-200 cursor-pointer transition-colors shrink-0"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Category Tabs */}
            <div className="grid grid-cols-4 gap-1.5 sm:gap-2 px-3.5 sm:px-6 py-2.5 sm:py-3 bg-[#070e16]/80 border-b border-white/10 shrink-0">
              {(
                [
                  { id: 'heroes', label: 'Heroes', icon: 'omnitrix' as AnimatedIconName },
                  { id: 'upgrades', label: 'Upgrades', icon: 'speed' as AnimatedIconName },
                  { id: 'boosters', label: 'Boosters', icon: 'headstart' as AnimatedIconName },
                  { id: 'cosmetics', label: 'Styles', icon: null },
                ] as const
              ).map((tab) => {
                const selected = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => onTabChange(tab.id)}
                    className={`inline-flex items-center justify-center gap-1 sm:gap-2 min-h-[44px] px-1.5 sm:px-3 py-2 rounded-xl border text-[11px] sm:text-sm font-display font-bold transition-colors cursor-pointer whitespace-nowrap ${
                      selected
                        ? 'bg-[#122b1b] border-[#39e600]/80 text-[#84ff4d]'
                        : 'bg-[#0b1622] hover:bg-[#132232] border-white/10 text-slate-300'
                    }`}
                  >
                    {tab.icon ? (
                      <AnimatedIcon
                        name={tab.icon}
                        alt=""
                        lazy
                        className="w-4 h-4 sm:w-5 sm:h-5 object-contain shrink-0"
                      />
                    ) : (
                      <CosmeticsPaletteSvg className="w-4 h-4 sm:w-5 sm:h-5 shrink-0" />
                    )}
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </div>

            {/* Scrollable Body */}
            <div className="flex-1 overflow-y-auto touch-pan-y p-4 sm:p-6 space-y-3">
              {activeTab === 'heroes' &&
                HERO_CATALOG.map((hero) => {
                  const unlocked = progression.unlockedHeroes.includes(hero.id);
                  const equipped = progression.equippedHero === hero.id;
                  const previewing = previewForm === hero.id;
                  const canAfford = progression.coins >= hero.price;

                  return (
                    <div
                      key={hero.id}
                      className={`flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl border p-3.5 sm:p-4 transition-colors ${
                        equipped
                          ? 'bg-[#0f2317] border-[#39e600]/70'
                          : previewing
                            ? 'bg-[#101e2c] border-sky-400/60'
                            : 'bg-[#070e16] border-white/10'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => onPreviewHero(hero.id)}
                        className="flex items-start sm:items-center gap-3.5 min-w-0 flex-1 text-left cursor-pointer rounded-lg focus-visible:outline-2"
                      >
                        <div
                          className="w-14 h-14 shrink-0 rounded-xl bg-[#0c1621] border flex items-center justify-center p-1.5"
                          style={{ borderColor: `${hero.accent}66` }}
                        >
                          <HeroAvatarIcon
                            form={hero.id}
                            alt={hero.name}
                            lazy
                            className="w-full h-full object-contain"
                          />
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                            <h3
                              className="font-display text-base sm:text-lg font-bold"
                              style={{ color: hero.accent }}
                            >
                              {hero.name}
                            </h3>
                            <span className="text-[11px] font-display font-bold uppercase tracking-wider text-slate-400">
                              {equipped ? (
                                <span className="text-[#84ff4d]">· Active</span>
                              ) : unlocked ? (
                                <span>· Unlocked</span>
                              ) : (
                                <span className="inline-flex items-center gap-1 text-amber-300">
                                  · <AnimatedIcon name="lock" alt="" lazy className="w-3.5 h-3.5 inline-block object-contain" /> {hero.price} Orbs
                                </span>
                              )}
                            </span>
                          </div>
                          <div className="text-xs font-semibold text-slate-200 mt-0.5">
                            {hero.perk}
                          </div>
                          <p className="text-xs text-slate-400 mt-0.5 leading-relaxed">
                            {hero.abilityDetail}
                          </p>
                        </div>
                      </button>

                      <div className="flex items-center justify-end gap-2 shrink-0">
                        {!previewing && (
                          <button
                            type="button"
                            onClick={() => onPreviewHero(hero.id)}
                            className="min-h-[44px] px-3 py-2 rounded-xl bg-[#111e2b] hover:bg-[#192b3d] border border-white/12 text-xs font-semibold text-slate-200 cursor-pointer"
                          >
                            Preview 3D
                          </button>
                        )}
                        <button
                          type="button"
                          disabled={equipped || (!unlocked && !canAfford)}
                          onClick={() => onBuyOrEquipHero(hero.id)}
                          className={`inline-flex items-center justify-center gap-1.5 min-h-[44px] min-w-[116px] px-4 py-2 rounded-xl font-display font-bold text-sm transition-transform active:scale-95 ${
                            equipped
                              ? 'bg-[#173623] border border-[#39e600]/60 text-[#84ff4d] cursor-default'
                              : unlocked
                                ? 'bg-[#39e600] hover:bg-[#52ff1a] text-[#07110a] cursor-pointer'
                                : canAfford
                                  ? 'bg-amber-400 hover:bg-amber-300 text-slate-950 cursor-pointer'
                                  : 'bg-slate-800/80 border border-white/10 text-slate-400 cursor-not-allowed opacity-70'
                          }`}
                        >
                          {equipped ? (
                            <>
                              <Check className="w-4 h-4" />
                              <span>Equipped</span>
                            </>
                          ) : unlocked ? (
                            <span>Equip</span>
                          ) : (
                            <>
                              <AnimatedIcon name="orb" alt="" lazy className="w-4 h-4 object-contain" />
                              <span className="font-mono-num">Unlock {hero.price}</span>
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                  );
                })}

              {activeTab === 'upgrades' &&
                ([
                  'jetpack',
                  'jump_shoes',
                  'magnet',
                  'multiplier',
                  'shield',
                  'time_slow',
                  'hoverboard',
                  'laser_blaster',
                ] as const).map((kind) => {
                  const meta = UPGRADE_META[kind];
                  const level = progression.upgrades[kind];
                  const maxed = level >= MAX_UPGRADE_LEVEL;
                  const cost = maxed ? 0 : UPGRADE_COSTS[level];
                  const canAfford = !maxed && progression.coins >= cost;
                  const currentSec = getPowerUpDuration(kind, level);
                  const nextSec = maxed ? currentSec : getPowerUpDuration(kind, level + 1);
                  const tree = UPGRADE_TREE_PERKS[kind].tiers;
                  const nextTierInfo = maxed ? tree[MAX_UPGRADE_LEVEL - 1] : tree[level];

                  return (
                    <div
                      key={kind}
                      className="rounded-xl bg-[#070e16] border border-white/10 p-3.5 sm:p-4 space-y-2.5"
                    >
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div className="flex items-start sm:items-center gap-3.5 min-w-0 flex-1">
                          <div
                            className="w-14 h-14 shrink-0 rounded-xl bg-[#0c1621] border flex items-center justify-center p-1"
                            style={{ borderColor: `${meta.accent}55` }}
                          >
                            <AnimatedIcon
                              name={meta.icon}
                              alt={meta.name}
                              lazy
                              preferGif
                              className="w-full h-full object-contain"
                            />
                          </div>
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center justify-between gap-2">
                              <h3
                                className="font-display text-base font-bold truncate"
                                style={{ color: meta.accent }}
                              >
                                {meta.name}
                              </h3>
                              <span className="font-mono-num text-xs font-bold text-slate-300 shrink-0">
                                Lv.{level}/{MAX_UPGRADE_LEVEL}
                              </span>
                            </div>
                            <p className="text-xs text-slate-400 mt-0.5">{meta.desc}</p>
                            <div className="mt-2 flex items-center gap-1.5">
                              {Array.from({ length: MAX_UPGRADE_LEVEL }).map((_, idx) => (
                                <div
                                  key={idx}
                                  className="h-2 flex-1 rounded-full transition-colors"
                                  style={{
                                    backgroundColor:
                                      idx < level ? meta.accent : 'rgba(148, 163, 184, 0.18)',
                                  }}
                                />
                              ))}
                            </div>
                            <div className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] font-mono-num text-slate-300">
                              <span>
                                {maxed
                                  ? `Max Duration · ${currentSec.toFixed(1)}s`
                                  : `Duration · ${currentSec.toFixed(1)}s → ${nextSec.toFixed(1)}s`}
                              </span>
                              <span className="text-slate-500">·</span>
                              <span className="font-sans text-slate-300">
                                {maxed ? 'Mastery:' : `Next Lv.${nextTierInfo.tier}:`}{' '}
                                <strong style={{ color: meta.accent }}>{nextTierInfo.title}</strong>
                              </span>
                            </div>
                          </div>
                        </div>

                        <button
                          type="button"
                          disabled={maxed || !canAfford}
                          onClick={() => onUpgradePowerUp(kind)}
                          className={`inline-flex items-center justify-center gap-1.5 min-h-[44px] min-w-[122px] px-4 py-2 rounded-xl font-display font-bold text-sm shrink-0 transition-transform active:scale-95 ${
                            maxed
                              ? 'bg-[#142d1f] border border-[#39e600]/50 text-[#84ff4d] cursor-default'
                              : canAfford
                                ? 'bg-[#39e600] hover:bg-[#52ff1a] text-[#07110a] cursor-pointer'
                                : 'bg-slate-800/80 border border-white/10 text-slate-400 cursor-not-allowed opacity-70'
                          }`}
                        >
                          {maxed ? (
                            <>
                              <Check className="w-4 h-4" />
                              <span>Maxed</span>
                            </>
                          ) : (
                            <>
                              <AnimatedIcon name="orb" alt="" lazy className="w-4 h-4 object-contain" />
                              <span className="font-mono-num">Upgrade {cost}</span>
                            </>
                          )}
                        </button>
                      </div>

                      {/* Lv 1-5 Upgrade Perk Tree */}
                      <div className="grid grid-cols-1 sm:grid-cols-5 gap-1.5 pt-1 border-t border-white/8">
                        {tree.map((node) => {
                          const unlockedTier = level >= node.tier;
                          const isNextTier = !maxed && level + 1 === node.tier;
                          return (
                            <div
                              key={node.tier}
                              className={`rounded-lg border px-2 py-1.5 text-[10px] leading-snug ${
                                unlockedTier
                                  ? 'bg-[#0f2317] border-[#39e600]/45 text-slate-100'
                                  : isNextTier
                                    ? 'bg-[#0e1b29] border-sky-400/50 text-slate-200'
                                    : 'bg-[#050b11] border-white/8 text-slate-500'
                              }`}
                            >
                              <div className="flex items-center justify-between gap-1 font-display font-bold">
                                <span style={{ color: unlockedTier || isNextTier ? meta.accent : undefined }}>
                                  Lv.{node.tier}
                                </span>
                                {unlockedTier && <Check className="w-3 h-3 text-[#84ff4d]" />}
                              </div>
                              <div className="font-semibold truncate mt-0.5">{node.title}</div>
                              <div className="text-[9px] opacity-85 line-clamp-2">{node.effect}</div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}

              {activeTab === 'boosters' &&
                (['headstart', 'startShield'] as const).map((kind) => {
                  const meta = BOOSTER_CATALOG[kind];
                  const owned = progression.boosters[kind];
                  const armed = progression.armedBoosters[kind];
                  const canAfford = progression.coins >= meta.price;

                  return (
                    <div
                      key={kind}
                      className={`flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl border p-3.5 sm:p-4 ${
                        armed ? 'bg-[#102419] border-[#39e600]/65' : 'bg-[#070e16] border-white/10'
                      }`}
                    >
                      <div className="flex items-start sm:items-center gap-3.5 min-w-0">
                        <div
                          className="w-14 h-14 shrink-0 rounded-xl bg-[#0c1621] border flex items-center justify-center p-2"
                          style={{ borderColor: `${meta.accent}55` }}
                        >
                          <AnimatedIcon
                            name={BOOSTER_ICONS[kind]}
                            alt={meta.name}
                            lazy
                            className="w-full h-full object-contain"
                          />
                        </div>
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-baseline gap-2">
                            <h3
                              className="font-display text-base font-bold"
                              style={{ color: meta.accent }}
                            >
                              {meta.name}
                            </h3>
                            <span className="font-mono-num text-xs font-semibold text-slate-300">
                              · Owned {owned}
                            </span>
                          </div>
                          <p className="text-xs text-slate-400 mt-1">{meta.desc}</p>
                        </div>
                      </div>

                      <div className="flex items-center justify-end gap-2 shrink-0">
                        {owned > 0 && (
                          <button
                            type="button"
                            onClick={() => onToggleArmBooster(kind)}
                            className={`min-h-[44px] px-3.5 py-2 rounded-xl border text-xs font-display font-bold cursor-pointer transition-colors ${
                              armed
                                ? 'bg-[#39e600] border-[#84ff4d] text-[#07110a]'
                                : 'bg-[#111e2b] hover:bg-[#192b3d] border-white/15 text-slate-200'
                            }`}
                          >
                            {armed ? (
                              <span className="inline-flex items-center gap-1">
                                <Check className="w-3.5 h-3.5" />
                                <span>Armed</span>
                              </span>
                            ) : (
                              'Arm Run'
                            )}
                          </button>
                        )}
                        <button
                          type="button"
                          disabled={!canAfford}
                          onClick={() => onBuyBooster(kind)}
                          className={`inline-flex items-center justify-center gap-1.5 min-h-[44px] min-w-[110px] px-4 py-2 rounded-xl font-display font-bold text-sm transition-transform active:scale-95 ${
                            canAfford
                              ? 'bg-amber-400 hover:bg-amber-300 text-slate-950 cursor-pointer'
                              : 'bg-slate-800/80 border border-white/10 text-slate-400 cursor-not-allowed opacity-70'
                          }`}
                        >
                          <AnimatedIcon name="orb" alt="" lazy className="w-4 h-4 object-contain" />
                          <span className="font-mono-num">Buy {meta.price}</span>
                        </button>
                      </div>
                    </div>
                  );
                })}

              {activeTab === 'cosmetics' &&
                (
                  [
                    { category: 'skin', title: 'Omnitrix Suit Skins' },
                    { category: 'trail', title: 'Sprint Particle Trails' },
                    { category: 'trainTheme', title: 'Express Train Liveries' },
                  ] as { category: CosmeticCategory; title: string }[]
                ).map((group) => {
                  const items = COSMETIC_CATALOG.filter((c) => c.category === group.category);
                  return (
                    <div key={group.category} className="space-y-2">
                      <h3 className="font-display text-xs uppercase tracking-wider text-slate-400 px-1">
                        {group.title}
                      </h3>
                      {items.map((item) => {
                        const unlocked = progression.unlockedCosmetics.includes(item.id);
                        const equipped =
                          (item.category === 'skin' &&
                            progression.equippedCosmetics.skin === item.id) ||
                          (item.category === 'trail' &&
                            progression.equippedCosmetics.trail === item.id) ||
                          (item.category === 'trainTheme' &&
                            progression.equippedCosmetics.trainTheme === item.id);
                        const canAfford = progression.coins >= item.price;

                        return (
                          <div
                            key={item.id}
                            className={`flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl border p-3.5 ${
                              equipped
                                ? 'bg-[#0f2317] border-[#39e600]/70'
                                : 'bg-[#070e16] border-white/10'
                            }`}
                          >
                            <div className="flex items-center gap-3 min-w-0">
                              <div
                                className="w-12 h-12 rounded-xl border border-white/15 shrink-0 flex items-center justify-center p-1 overflow-hidden"
                                style={{
                                  background: `radial-gradient(circle at 35% 35%, ${item.swatchHex}55, #081018 82%)`,
                                  boxShadow: `0 0 16px ${item.swatchHex}38`,
                                }}
                              >
                                {TRAIN_LIVERY_SVGS[item.id] ? (
                                  <img
                                    src={TRAIN_LIVERY_SVGS[item.id]}
                                    alt={item.name}
                                    loading="lazy"
                                    decoding="async"
                                    className="w-full h-full object-contain"
                                  />
                                ) : COSMETIC_ICONS[item.id] ? (
                                  <AnimatedIcon
                                    name={COSMETIC_ICONS[item.id]!}
                                    alt={item.name}
                                    lazy
                                    className="w-8 h-8 object-contain"
                                  />
                                ) : (
                                  <CosmeticsPaletteSvg className="w-7 h-7" />
                                )}
                              </div>
                              <div className="min-w-0">
                                <div className="flex items-baseline gap-2">
                                  <span
                                    className="font-display text-sm sm:text-base font-bold truncate"
                                    style={{ color: item.swatchHex }}
                                  >
                                    {item.name}
                                  </span>
                                  <span className="text-[11px] font-display font-bold uppercase text-slate-400">
                                    {equipped ? (
                                      '· Equipped'
                                    ) : unlocked ? (
                                      '· Owned'
                                    ) : (
                                      <span className="inline-flex items-center gap-1 text-amber-300">
                                        · <AnimatedIcon name="lock" alt="" lazy className="w-3 h-3 inline-block object-contain" /> {item.price} Orbs
                                      </span>
                                    )}
                                  </span>
                                </div>
                                <p className="text-xs text-slate-400 mt-0.5">{item.desc}</p>
                              </div>
                            </div>

                            <button
                              type="button"
                              disabled={equipped || (!unlocked && !canAfford)}
                              onClick={() => onBuyOrEquipCosmetic(item.id)}
                              className={`inline-flex items-center justify-center gap-1.5 min-h-[44px] min-w-[116px] px-4 py-2 rounded-xl font-display font-bold text-sm shrink-0 transition-transform active:scale-95 ${
                                equipped
                                  ? 'bg-[#173623] border border-[#39e600]/60 text-[#84ff4d] cursor-default'
                                  : unlocked
                                    ? 'bg-[#39e600] hover:bg-[#52ff1a] text-[#07110a] cursor-pointer'
                                    : canAfford
                                      ? 'bg-amber-400 hover:bg-amber-300 text-slate-950 cursor-pointer'
                                      : 'bg-slate-800/80 border border-white/10 text-slate-400 cursor-not-allowed opacity-70'
                              }`}
                            >
                              {equipped ? (
                                <>
                                  <Check className="w-4 h-4" />
                                  <span>Equipped</span>
                                </>
                              ) : unlocked ? (
                                <span>Equip</span>
                              ) : (
                                <>
                                  <AnimatedIcon
                                    name="orb"
                                    alt=""
                                    lazy
                                    className="w-4 h-4 object-contain"
                                  />
                                  <span className="font-mono-num">Unlock {item.price}</span>
                                </>
                              )}
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  );
                })}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
});

interface MissionsModalProps {
  open: boolean;
  onClose: () => void;
  progression: ProgressionState;
  onClaimMission: (missionId: DailyMission['id']) => void;
}

export const MissionsModal = memo(function MissionsModal({
  open,
  onClose,
  progression,
  onClaimMission,
}: MissionsModalProps) {
  const panelRef = useRef<HTMLDivElement | null>(null);
  useAccessibleModal(open, panelRef, onClose);
  const completedCount = progression.missions.filter((m) => m.progress >= m.target).length;

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          key="missions-modal-backdrop"
          data-no-swipe
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          className="absolute inset-0 z-30 flex items-center justify-center bg-black/80 p-3 sm:p-5"
          onClick={onClose}
        >
          <motion.div
            ref={panelRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby="missions-modal-title"
            tabIndex={-1}
            initial={{ opacity: 0, scale: 0.95, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 8 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => e.stopPropagation()}
            data-no-swipe
            className="w-full max-w-xl max-h-[90dvh] flex flex-col rounded-2xl bg-[#09121b] border border-white/15 shadow-2xl overflow-hidden"
          >
            <div className="flex items-center justify-between gap-2 sm:gap-3 px-3.5 sm:px-6 py-3 sm:py-4 border-b border-white/10 bg-[#070e16] shrink-0">
              <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
                <AnimatedIcon
                  name="mission"
                  alt="Daily Missions"
                  lazy
                  className="w-8 h-8 sm:w-10 sm:h-10 shrink-0 object-contain"
                />
                <div className="min-w-0">
                  <h2
                    id="missions-modal-title"
                    className="font-display text-base sm:text-xl font-bold text-white truncate"
                  >
                    Daily Missions
                  </h2>
                  <p className="text-[11px] sm:text-xs text-slate-400 truncate">
                    {completedCount}/{progression.missions.length} completed today · Resets at midnight
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
                <div className="inline-flex items-center gap-1.5 rounded-xl bg-[#0e2016] border border-[#39e600]/45 px-2.5 sm:px-3 py-1.5 min-h-[42px]">
                  <AnimatedIcon name="orb" alt="Orb Coins" lazy className="w-4 h-4 sm:w-5 sm:h-5 object-contain shrink-0" />
                  <span className="font-mono-num text-xs sm:text-base font-bold text-[#84ff4d]">
                    {progression.coins.toLocaleString()}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close daily missions"
                  className="inline-flex items-center justify-center min-w-[44px] min-h-[44px] rounded-xl bg-[#111e2b] hover:bg-[#192b3d] border border-white/12 text-slate-200 cursor-pointer transition-colors shrink-0"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto touch-pan-y p-4 sm:p-6 space-y-3">
              {progression.missions.map((mission) => {
                const done = mission.progress >= mission.target;
                const pct = Math.max(0, Math.min(100, (mission.progress / mission.target) * 100));

                return (
                  <div
                    key={mission.id}
                    className={`flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl border p-4 ${
                      mission.claimed
                        ? 'bg-[#0a1712] border-[#39e600]/25 opacity-75'
                        : done
                          ? 'bg-[#102419] border-[#39e600]/75'
                          : 'bg-[#070e16] border-white/10'
                    }`}
                  >
                    <div className="flex items-start gap-3 flex-1 min-w-0">
                      <div className="w-12 h-12 shrink-0 rounded-xl bg-[#0c1621] border border-white/10 flex items-center justify-center p-2">
                        <AnimatedIcon
                          name={MISSION_ICONS[mission.id]}
                          alt=""
                          lazy
                          className="w-full h-full object-contain"
                        />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-2">
                          <h3 className="font-display text-base font-bold text-white truncate">
                            {mission.title}
                          </h3>
                          <span className="font-mono-num text-xs font-bold text-slate-300 shrink-0">
                            {Math.min(mission.progress, mission.target).toLocaleString()} /{' '}
                            {mission.target.toLocaleString()}
                          </span>
                        </div>
                        <p className="text-xs text-slate-400 mt-0.5">{mission.desc}</p>
                        <div className="mt-2.5 h-2 w-full rounded-full bg-slate-800 overflow-hidden">
                          <div
                            className="h-full rounded-full transition-[width] duration-300"
                            style={{
                              width: `${pct}%`,
                              backgroundColor: done ? '#39e600' : '#38bdf8',
                            }}
                          />
                        </div>
                      </div>
                    </div>

                    <div className="flex justify-end shrink-0">
                      {mission.claimed ? (
                        <span className="inline-flex items-center gap-1.5 min-h-[44px] px-4 py-2 text-xs font-display font-bold text-[#84ff4d]">
                          <Check className="w-4 h-4" />
                          <span>Claimed</span>
                        </span>
                      ) : done ? (
                        <button
                          type="button"
                          onClick={() => onClaimMission(mission.id)}
                          className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-4 py-2 rounded-xl bg-[#39e600] hover:bg-[#52ff1a] active:scale-95 text-[#07110a] font-display font-bold text-sm cursor-pointer animate-cta-glow"
                        >
                          <AnimatedIcon name="sparkle" alt="" lazy className="w-4 h-4 object-contain" />
                          <span>Claim +{mission.reward}</span>
                        </button>
                      ) : (
                        <div className="inline-flex items-center gap-1.5 min-h-[44px] px-3 py-2 text-xs font-mono-num font-bold text-amber-300">
                          <AnimatedIcon name="orb" alt="" lazy className="w-4 h-4 object-contain" />
                          <span>+{mission.reward}</span>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
});

interface LoadoutDrawerProps {
  open: boolean;
  onClose: () => void;
  progression: ProgressionState;
  previewForm: HeroForm;
  onPreviewOrSelectHero: (hero: HeroForm) => void;
  onBuyOrEquipHero: (hero: HeroForm) => void;
  onToggleArmBooster: (kind: BoosterKind) => void;
  onOpenShop: (tab: ShopTab) => void;
}

export const LoadoutDrawer = memo(function LoadoutDrawer({
  open,
  onClose,
  progression,
  previewForm,
  onPreviewOrSelectHero,
  onBuyOrEquipHero,
  onToggleArmBooster,
  onOpenShop,
}: LoadoutDrawerProps) {
  const panelRef = useRef<HTMLDivElement | null>(null);
  const dragControls = useDragControls();
  useAccessibleModal(open, panelRef, onClose);
  const previewCatalog = HERO_CATALOG.find((h) => h.id === previewForm) ?? HERO_CATALOG[0];
  const isUnlocked = progression.unlockedHeroes.includes(previewForm);
  const isEquipped = progression.equippedHero === previewForm;

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          key="loadout-drawer-backdrop"
          data-no-swipe
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          onClick={onClose}
          className="absolute inset-0 z-30 flex items-end justify-center bg-black/60"
        >
          <motion.div
            ref={panelRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby="loadout-drawer-title"
            tabIndex={-1}
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
            drag="y"
            dragControls={dragControls}
            dragListener={false}
            dragConstraints={{ top: 0, bottom: 280 }}
            dragElastic={{ top: 0, bottom: 0.3 }}
            onDragEnd={(_, info) => {
              if (info.offset.y > 70 || info.velocity.y > 300) {
                onClose();
              }
            }}
            onClick={(e) => e.stopPropagation()}
            data-no-swipe
            className="w-full max-w-2xl max-h-[85dvh] flex flex-col rounded-t-3xl bg-[#09121b] border-t border-x border-white/15 shadow-2xl overflow-hidden"
          >
            {/* Dedicated Drag Handle + Header */}
            <div
              onPointerDown={(e) => dragControls.start(e)}
              className="px-4 pt-3 pb-2 border-b border-white/10 bg-[#070e16] cursor-grab active:cursor-grabbing shrink-0"
            >
              <div className="mx-auto w-12 h-1.5 rounded-full bg-slate-600/80 mb-2.5" />
              <div className="flex items-center justify-between gap-2">
                <div>
                  <h2
                    id="loadout-drawer-title"
                    className="font-display text-base sm:text-lg font-bold text-white"
                  >
                    Hero &amp; Pre-Run Loadout
                  </h2>
                  <p className="text-[11px] text-slate-400">
                    Swap alien runner · Arm single-run boosters
                  </p>
                </div>
                <button
                  type="button"
                  onPointerDown={(e) => e.stopPropagation()}
                  onClick={onClose}
                  aria-label="Close loadout drawer"
                  className="inline-flex items-center justify-center min-w-[44px] min-h-[44px] rounded-xl bg-[#111e2b] hover:bg-[#192b3d] border border-white/12 text-slate-200 cursor-pointer shrink-0"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Scrollable Body (Safe on short/landscape screens) */}
            <div className="flex-1 overflow-y-auto touch-pan-y px-4 pt-3 pb-[max(1.25rem,env(safe-area-inset-bottom,1rem))] space-y-3">
              {/* Active Hero Preview Info */}
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-[#070e16] border border-white/12 px-3.5 py-2.5">
                <div className="flex items-center gap-2.5 min-w-0">
                  <HeroAvatarIcon
                    form={previewCatalog.id}
                    alt={previewCatalog.name}
                    lazy
                    className="w-9 h-9 shrink-0 object-contain"
                  />
                  <div className="min-w-0">
                    <div className="flex items-baseline gap-2">
                      <span
                        className="font-display text-sm sm:text-base font-bold truncate"
                        style={{ color: previewCatalog.accent }}
                      >
                        {previewCatalog.name}
                      </span>
                      <span className="text-[11px] font-display font-bold uppercase tracking-wider">
                        {isEquipped ? (
                          <span className="text-[#84ff4d]">· Equipped</span>
                        ) : !isUnlocked ? (
                          <span className="text-amber-300">· {previewCatalog.price} Orbs</span>
                        ) : null}
                      </span>
                    </div>
                    <div className="text-[11px] text-slate-300 truncate">{previewCatalog.perk}</div>
                  </div>
                </div>

                {!isUnlocked && (
                  <button
                    type="button"
                    disabled={progression.coins < previewCatalog.price}
                    onClick={() => onBuyOrEquipHero(previewCatalog.id)}
                    className={`inline-flex items-center gap-1.5 min-h-[44px] px-3.5 py-2 rounded-xl font-display font-bold text-xs transition-transform active:scale-95 ${
                      progression.coins >= previewCatalog.price
                        ? 'bg-amber-400 hover:bg-amber-300 text-slate-950 cursor-pointer'
                        : 'bg-slate-800 text-slate-400 border border-white/10 cursor-not-allowed'
                    }`}
                  >
                    <AnimatedIcon name="orb" alt="" lazy className="w-4 h-4 object-contain" />
                    <span>
                      {progression.coins >= previewCatalog.price
                        ? `Unlock ${previewCatalog.price}`
                        : `Need ${previewCatalog.price - progression.coins} More`}
                    </span>
                  </button>
                )}
              </div>

              {/* Hero Stats Mini-Bars */}
              <div className="grid grid-cols-4 gap-2.5 px-1">
                {(
                  [
                    { label: 'Speed', val: previewCatalog.stats.speed },
                    { label: 'Magnet', val: previewCatalog.stats.magnet },
                    { label: 'Shield', val: previewCatalog.stats.shield },
                    { label: 'Special', val: previewCatalog.stats.special },
                  ] as const
                ).map((stat) => (
                  <div key={stat.label} className="min-w-0">
                    <div className="flex items-center justify-between text-[10px] font-semibold text-slate-300 mb-1">
                      <span className="truncate">{stat.label}</span>
                      <span className="font-mono-num text-slate-400">{stat.val}/5</span>
                    </div>
                    <div className="grid grid-cols-5 gap-0.5">
                      {[1, 2, 3, 4, 5].map((seg) => (
                        <div
                          key={seg}
                          className="h-1.5 rounded-full"
                          style={{
                            backgroundColor:
                              seg <= stat.val ? previewCatalog.accent : 'rgba(148,163,184,0.2)',
                          }}
                        />
                      ))}
                    </div>
                  </div>
                ))}
              </div>

              {/* 9-Hero Selector Strip */}
              <div className="flex items-center gap-2 overflow-x-auto pb-1">
                {HERO_CATALOG.map((hero) => {
                  const unlocked = progression.unlockedHeroes.includes(hero.id);
                  const equipped = progression.equippedHero === hero.id;
                  const active = previewForm === hero.id;
                  return (
                    <button
                      key={hero.id}
                      type="button"
                      onClick={() => onPreviewOrSelectHero(hero.id)}
                      className={`inline-flex items-center gap-2 px-3 py-2 min-h-[48px] rounded-xl border text-xs font-semibold transition-all active:scale-95 cursor-pointer whitespace-nowrap shrink-0 ${
                        equipped
                          ? 'bg-[#102619] text-white border-[#39e600]/80'
                          : active
                            ? 'bg-[#102030] text-white border-sky-400/75'
                            : unlocked
                              ? 'bg-[#070e16] hover:bg-[#12202e] text-slate-200 border-white/14'
                              : 'bg-[#070e16] hover:bg-[#111c28] text-slate-400 border-white/10'
                      }`}
                    >
                      <span className="relative shrink-0">
                        <HeroAvatarIcon
                          form={hero.id}
                          alt={hero.name}
                          lazy
                          className={`w-7 h-7 object-contain ${!unlocked ? 'opacity-65' : ''}`}
                        />
                        {!unlocked && (
                          <AnimatedIcon
                            name="lock"
                            alt="Locked"
                            lazy
                            className="absolute -bottom-0.5 -right-0.5 w-3.5 h-3.5 object-contain drop-shadow"
                          />
                        )}
                      </span>
                      <div className="text-left leading-tight">
                        <div className="text-xs font-bold">{hero.shortName}</div>
                        <div
                          className={`text-[10px] font-mono-num ${
                            equipped ? 'text-[#84ff4d]' : unlocked ? 'text-slate-400' : 'text-amber-300'
                          }`}
                        >
                          {equipped ? 'Active' : unlocked ? 'Ready' : `${hero.price} Orbs`}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Pre-Run Booster Gear Toggles */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {(['headstart', 'startShield'] as const).map((kind) => {
                  const meta = BOOSTER_CATALOG[kind];
                  const owned = progression.boosters[kind];
                  const armed = progression.armedBoosters[kind];
                  return (
                    <button
                      key={kind}
                      type="button"
                      onClick={() =>
                        owned > 0 ? onToggleArmBooster(kind) : onOpenShop('boosters')
                      }
                      className={`flex items-center justify-between gap-2 min-h-[46px] px-3 py-2 rounded-xl border text-xs transition-all active:scale-[0.99] cursor-pointer ${
                        armed
                          ? 'bg-[#122a1c] border-[#39e600]/80 text-white'
                          : 'bg-[#070e16] hover:bg-[#12202e] border-white/12 text-slate-300'
                      }`}
                    >
                      <span className="inline-flex items-center gap-2 min-w-0">
                        <AnimatedIcon
                          name={BOOSTER_ICONS[kind]}
                          alt={meta.name}
                          lazy
                          className="w-5 h-5 object-contain shrink-0"
                        />
                        <span className="font-semibold truncate">{meta.name}</span>
                      </span>
                      <span
                        className={`font-mono-num text-[11px] font-bold shrink-0 ${
                          armed ? 'text-[#84ff4d]' : owned > 0 ? 'text-slate-300' : 'text-amber-300'
                        }`}
                      >
                        {armed ? (
                          <span className="inline-flex items-center gap-1">
                            <Check className="w-3 h-3" />
                            <span>ARMED</span>
                          </span>
                        ) : owned > 0 ? (
                          `x${owned}`
                        ) : (
                          `Buy ${meta.price}`
                        )}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
});

interface SettingsModalProps {
  open: boolean;
  onClose: () => void;
  settings: GameSettings;
  bootAntialias?: boolean;
  onUpdateSettings: (next: GameSettings) => void;
}

export const SettingsModal = memo(function SettingsModal({
  open,
  onClose,
  settings,
  bootAntialias,
  onUpdateSettings,
}: SettingsModalProps) {
  const panelRef = useRef<HTMLDivElement | null>(null);
  useAccessibleModal(open, panelRef, onClose);
  const desiredAntialias = settings.quality !== 'low';
  const showReloadNote =
    bootAntialias !== undefined && desiredAntialias !== bootAntialias;
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          key="settings-modal-backdrop"
          data-no-swipe
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          onClick={onClose}
          className="absolute inset-0 z-30 flex items-center justify-center bg-black/80 p-3 sm:p-5"
        >
          <motion.div
            ref={panelRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby="settings-modal-title"
            tabIndex={-1}
            initial={{ opacity: 0, scale: 0.95, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 8 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => e.stopPropagation()}
            data-no-swipe
            className="w-full max-w-md max-h-[90dvh] flex flex-col rounded-2xl bg-[#09121b] border border-white/15 shadow-2xl overflow-hidden"
          >
            <div className="flex items-center justify-between gap-3 px-4 sm:px-5 py-3.5 sm:py-4 border-b border-white/10 bg-[#070e16] shrink-0">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-9 h-9 shrink-0 rounded-xl bg-[#111e2b] border border-white/12 flex items-center justify-center">
                  <AnimatedIcon name="settings" alt="" lazy className="w-7 h-7 object-contain" />
                </div>
                <div className="min-w-0">
                  <h2 id="settings-modal-title" className="font-display text-lg font-bold text-white truncate">
                    Station Settings
                  </h2>
                  <p className="text-xs text-slate-400 truncate">Audio · Graphics · Reachability</p>
                </div>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close settings"
                className="inline-flex items-center justify-center min-w-[44px] min-h-[44px] rounded-xl bg-[#111e2b] hover:bg-[#192b3d] border border-white/12 text-slate-200 cursor-pointer shrink-0"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto touch-pan-y p-4 sm:p-5 space-y-5">
              {/* Music & SFX Sliders */}
              <div className="space-y-4">
                <label className="block">
                  <div className="flex items-center justify-between text-xs font-semibold text-slate-200 mb-2">
                    <span className="inline-flex items-center gap-1.5">
                      <Volume2 className="w-4 h-4 text-[#84ff4d]" />
                      <span>Music Volume</span>
                    </span>
                    <span className="font-mono-num text-[#84ff4d]">
                      {Math.round(settings.musicVolume * 100)}%
                    </span>
                  </div>
                  <div className="py-1.5">
                    <input
                      type="range"
                      min={0}
                      max={100}
                      value={Math.round(settings.musicVolume * 100)}
                      onChange={(e) =>
                        onUpdateSettings({
                          ...settings,
                          musicVolume: Number(e.target.value) / 100,
                        })
                      }
                      className="omni-slider"
                    />
                  </div>
                </label>

                <label className="block">
                  <div className="flex items-center justify-between text-xs font-semibold text-slate-200 mb-2">
                    <span className="inline-flex items-center gap-1.5">
                      <Volume2 className="w-4 h-4 text-sky-400" />
                      <span>SFX Volume</span>
                    </span>
                    <span className="font-mono-num text-sky-300">
                      {Math.round(settings.sfxVolume * 100)}%
                    </span>
                  </div>
                  <div className="py-1.5">
                    <input
                      type="range"
                      min={0}
                      max={100}
                      value={Math.round(settings.sfxVolume * 100)}
                      onChange={(e) =>
                        onUpdateSettings({
                          ...settings,
                          sfxVolume: Number(e.target.value) / 100,
                        })
                      }
                      className="omni-slider omni-slider-sky"
                    />
                  </div>
                </label>
              </div>

              {/* Graphics Quality */}
              <div>
                <div className="text-xs font-semibold text-slate-200 mb-2">Graphics Quality</div>
                <div className="grid grid-cols-3 gap-2">
                  {(
                    [
                      { id: 'auto', label: 'Auto', hint: 'Adapts <45 FPS' },
                      { id: 'high', label: 'High', hint: 'Shadows + Sharp DPR' },
                      { id: 'low', label: 'Low', hint: 'Fast · 1x DPR' },
                    ] as { id: GraphicsQuality; label: string; hint: string }[]
                  ).map((opt) => {
                    const active = settings.quality === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => onUpdateSettings({ ...settings, quality: opt.id })}
                        className={`min-h-[48px] px-2.5 py-2 rounded-xl border text-left transition-colors cursor-pointer ${
                          active
                            ? 'bg-[#122a1c] border-[#39e600]/80 text-white'
                            : 'bg-[#070e16] hover:bg-[#12202e] border-white/12 text-slate-300'
                        }`}
                      >
                        <div className="font-display text-sm font-bold">{opt.label}</div>
                        <div className="text-[10px] text-slate-400">{opt.hint}</div>
                      </button>
                    );
                  })}
                </div>
                {showReloadNote && (
                  <div className="mt-2 flex items-center justify-between gap-2 rounded-xl bg-[#070e16] border border-amber-400/40 px-3 py-2 text-[11px] text-amber-200">
                    <span>
                      Shadows, DPR &amp; particles updated live. Reload to toggle antialiasing.
                    </span>
                    <button
                      type="button"
                      onClick={() => window.location.reload()}
                      className="shrink-0 min-h-[36px] px-2.5 rounded-lg bg-amber-400 text-slate-950 font-display font-bold cursor-pointer"
                    >
                      Reload
                    </button>
                  </div>
                )}
              </div>

              {/* Control Mode */}
              <div>
                <div className="text-xs font-semibold text-slate-200 mb-2">Touch Controls</div>
                <div className="grid grid-cols-3 gap-2">
                  {(
                    [
                      { id: 'swipe', label: 'Swipe Only' },
                      { id: 'arrows', label: 'Arrows Only' },
                      { id: 'both', label: 'Arrows + Swipe' },
                    ] as { id: ControlMode; label: string }[]
                  ).map((opt) => {
                    const active = settings.controlMode === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => onUpdateSettings({ ...settings, controlMode: opt.id })}
                        className={`min-h-[46px] px-2.5 py-2 rounded-xl border text-xs font-display font-bold text-center transition-colors cursor-pointer ${
                          active
                            ? 'bg-[#122a1c] border-[#39e600]/80 text-[#84ff4d]'
                            : 'bg-[#070e16] hover:bg-[#12202e] border-white/12 text-slate-300'
                        }`}
                      >
                        {opt.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* One-Hand Mode */}
              <div>
                <div className="flex flex-wrap items-center justify-between gap-1 text-xs font-semibold text-slate-200 mb-2">
                  <span className="inline-flex items-center gap-1.5">
                    <Hand className="w-3.5 h-3.5 text-sky-400" />
                    <span>One-Hand Button Layout</span>
                  </span>
                  {settings.controlMode === 'swipe' && (
                    <span className="text-[11px] font-normal text-amber-300/90">
                      Buttons hidden in Swipe Only
                    </span>
                  )}
                </div>
                <div className="grid grid-cols-3 gap-2">
                  {(
                    [
                      { id: 'off', label: 'Split' },
                      { id: 'left', label: 'Left Thumb' },
                      { id: 'right', label: 'Right Thumb' },
                    ] as { id: OneHandMode; label: string }[]
                  ).map((opt) => {
                    const active = settings.oneHandMode === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => onUpdateSettings({ ...settings, oneHandMode: opt.id })}
                        className={`min-h-[44px] px-2.5 py-2 rounded-xl border text-xs font-display font-bold text-center transition-colors cursor-pointer ${
                          active
                            ? 'bg-[#122a1c] border-[#39e600]/80 text-[#84ff4d]'
                            : 'bg-[#070e16] hover:bg-[#12202e] border-white/12 text-slate-300'
                        }`}
                      >
                        {opt.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Swipe Sensitivity & Input Buffer Tuning */}
              <div className="space-y-4">
                <label className="block">
                  <div className="flex items-center justify-between text-xs font-semibold text-slate-200 mb-2">
                    <span>Swipe Sensitivity</span>
                    <span className="font-mono-num text-[#84ff4d]">
                      {settings.swipeSensitivity.toFixed(2)}x
                    </span>
                  </div>
                  <div className="py-1">
                    <input
                      type="range"
                      min={60}
                      max={160}
                      step={5}
                      value={Math.round(settings.swipeSensitivity * 100)}
                      onChange={(e) =>
                        onUpdateSettings({
                          ...settings,
                          swipeSensitivity: Number(e.target.value) / 100,
                        })
                      }
                      className="omni-slider"
                    />
                  </div>
                </label>

                <label className="block">
                  <div className="flex items-center justify-between text-xs font-semibold text-slate-200 mb-2">
                    <span>Jump / Slide Input Buffer</span>
                    <span className="font-mono-num text-sky-300">
                      {settings.inputBufferMs} ms
                    </span>
                  </div>
                  <div className="py-1">
                    <input
                      type="range"
                      min={80}
                      max={260}
                      step={10}
                      value={settings.inputBufferMs}
                      onChange={(e) =>
                        onUpdateSettings({
                          ...settings,
                          inputBufferMs: Number(e.target.value),
                        })
                      }
                      className="omni-slider omni-slider-sky"
                    />
                  </div>
                </label>
              </div>

              {/* On-Screen Button Size */}
              <div>
                <div className="text-xs font-semibold text-slate-200 mb-2">
                  On-Screen Button Size
                </div>
                <div className="grid grid-cols-3 gap-2">
                  {(
                    [
                      { id: 'compact', label: 'Compact' },
                      { id: 'normal', label: 'Normal' },
                      { id: 'large', label: 'Large' },
                    ] as { id: ButtonScale; label: string }[]
                  ).map((opt) => {
                    const active = settings.buttonScale === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => onUpdateSettings({ ...settings, buttonScale: opt.id })}
                        className={`min-h-[44px] px-2.5 py-2 rounded-xl border text-xs font-display font-bold text-center transition-colors cursor-pointer ${
                          active
                            ? 'bg-[#122a1c] border-[#39e600]/80 text-[#84ff4d]'
                            : 'bg-[#070e16] hover:bg-[#12202e] border-white/12 text-slate-300'
                        }`}
                      >
                        {opt.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Haptic Feedback Switch */}
              <div className="flex items-center justify-between gap-3 rounded-xl bg-[#070e16] border border-white/12 px-3.5 py-3">
                <div className="flex items-center gap-2.5 min-w-0">
                  <Smartphone className="w-4 h-4 text-[#84ff4d] shrink-0" />
                  <div className="min-w-0">
                    <div className="text-xs font-semibold text-slate-100">Haptic Vibration</div>
                    <div className="text-[11px] text-slate-400 truncate">
                      Mobile pulse on orbs, smashes &amp; crashes
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={settings.hapticsEnabled}
                  aria-label="Toggle haptic vibration"
                  onClick={() =>
                    onUpdateSettings({ ...settings, hapticsEnabled: !settings.hapticsEnabled })
                  }
                  className={`min-w-[60px] min-h-[44px] px-3 rounded-xl border font-display text-xs font-bold transition-colors cursor-pointer shrink-0 ${
                    settings.hapticsEnabled
                      ? 'bg-[#39e600] border-[#84ff4d] text-[#07110a]'
                      : 'bg-[#111e2b] border-white/15 text-slate-300'
                  }`}
                >
                  {settings.hapticsEnabled ? 'ON' : 'OFF'}
                </button>
              </div>

              {/* Colorblind-Friendly Palette */}
              <div className="flex items-center justify-between gap-3 rounded-xl bg-[#070e16] border border-white/12 px-3.5 py-3">
                <div className="flex items-center gap-2.5 min-w-0">
                  <Eye className="w-4 h-4 text-sky-400 shrink-0" />
                  <div className="min-w-0">
                    <div className="text-xs font-semibold text-slate-100">
                      Colorblind-Friendly Mode
                    </div>
                    <div className="text-[11px] text-slate-400 truncate">
                      High-contrast Blue/Orange hazards &amp; shapes
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={settings.colorblindMode}
                  aria-label="Toggle colorblind-friendly mode"
                  onClick={() =>
                    onUpdateSettings({ ...settings, colorblindMode: !settings.colorblindMode })
                  }
                  className={`min-w-[60px] min-h-[44px] px-3 rounded-xl border font-display text-xs font-bold transition-colors cursor-pointer shrink-0 ${
                    settings.colorblindMode
                      ? 'bg-sky-500 border-sky-300 text-slate-950'
                      : 'bg-[#111e2b] border-white/15 text-slate-300'
                  }`}
                >
                  {settings.colorblindMode ? 'ON' : 'OFF'}
                </button>
              </div>

              <details className="rounded-xl bg-[#070e16] border border-white/12 px-3.5 py-2.5 group">
                <summary className="flex items-center justify-between gap-2 text-xs font-display font-bold text-slate-100 cursor-pointer list-none select-none min-h-[32px]">
                  <span className="inline-flex items-center gap-2">
                    <img
                      src={STATION_SIGN_SVG}
                      alt=""
                      aria-hidden="true"
                      loading="lazy"
                      decoding="async"
                      className="h-4 w-auto rounded object-contain"
                    />
                    <span>Controls &amp; HUD Guide</span>
                  </span>
                  <span className="text-[11px] font-normal text-slate-400 group-open:hidden">
                    View diagram
                  </span>
                  <span className="text-[11px] font-normal text-[#84ff4d] hidden group-open:inline">
                    Hide
                  </span>
                </summary>
                <div className="mt-2.5 space-y-2.5">
                  <img
                    src={CONTROLS_DIAGRAM_SVG}
                    alt="Controls, swipe lanes, and HUD layout diagram"
                    loading="lazy"
                    decoding="async"
                    referrerPolicy="no-referrer"
                    className="w-full h-auto rounded-lg border border-white/10 bg-[#050a10]"
                  />
                  <div className="grid grid-cols-2 gap-2">
                    <figure className="rounded-lg overflow-hidden border border-white/10 bg-[#050a10]">
                      <img
                        src={heroKeyArt}
                        alt="Bellwood Express sprint key art"
                        loading="lazy"
                        decoding="async"
                        referrerPolicy="no-referrer"
                        className="w-full aspect-video object-cover"
                      />
                    </figure>
                    <figure className="rounded-lg overflow-hidden border border-white/10 bg-[#050a10]">
                      <img
                        src={stationLobbyArt}
                        alt="Bellwood Central Station lobby art"
                        loading="lazy"
                        decoding="async"
                        referrerPolicy="no-referrer"
                        className="w-full aspect-video object-cover"
                      />
                    </figure>
                    <figure className="rounded-lg overflow-hidden border border-white/10 bg-[#050a10]">
                      <img
                        src={powerupSurgeArt}
                        alt="Omnitrix Surge alien form key art"
                        loading="lazy"
                        decoding="async"
                        referrerPolicy="no-referrer"
                        className="w-full aspect-video object-cover"
                      />
                    </figure>
                    <figure className="rounded-lg overflow-hidden border border-white/10 bg-[#050a10]">
                      <img
                        src={bossShowdownArt}
                        alt="Boss encounter showdown key art"
                        loading="lazy"
                        decoding="async"
                        referrerPolicy="no-referrer"
                        className="w-full aspect-video object-cover"
                      />
                    </figure>
                  </div>
                </div>
              </details>

              <PWAInstallButton />
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
});

interface AchievementsModalProps {
  open: boolean;
  onClose: () => void;
  progression: ProgressionState;
  onClaimAchievement: (id: AchievementId) => void;
}

export const AchievementsModal = memo(function AchievementsModal({
  open,
  onClose,
  progression,
  onClaimAchievement,
}: AchievementsModalProps) {
  const panelRef = useRef<HTMLDivElement | null>(null);
  useAccessibleModal(open, panelRef, onClose);
  const items = useMemo(
    () => (open ? getAchievementList(progression) : []),
    [open, progression]
  );
  const completedCount = useMemo(
    () => items.filter((a) => a.completed).length,
    [items]
  );
  const claimableCount = useMemo(
    () => items.filter((a) => a.completed && !a.claimed).length,
    [items]
  );
  const overallPct = items.length > 0 ? Math.round((completedCount / items.length) * 100) : 0;

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          key="achievements-modal-backdrop"
          data-no-swipe
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          className="absolute inset-0 z-30 flex items-center justify-center bg-black/80 p-3 sm:p-5"
          onClick={onClose}
        >
          <motion.div
            ref={panelRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby="achievements-modal-title"
            tabIndex={-1}
            initial={{ opacity: 0, scale: 0.95, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 8 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => e.stopPropagation()}
            data-no-swipe
            className="w-full max-w-xl max-h-[90dvh] flex flex-col rounded-2xl bg-[#09121b] border border-white/15 shadow-2xl overflow-hidden"
          >
            <div className="flex flex-col gap-2.5 px-3.5 sm:px-6 py-3 sm:py-4 border-b border-white/10 bg-[#070e16] shrink-0">
              <div className="flex items-center justify-between gap-2 sm:gap-3">
                <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
                  <motion.div
                    animate={
                      claimableCount > 0
                        ? {
                            scale: [1, 1.07, 1],
                            boxShadow: [
                              '0 0 0px rgba(250, 204, 21, 0.15)',
                              '0 0 18px rgba(250, 204, 21, 0.5)',
                              '0 0 0px rgba(250, 204, 21, 0.15)',
                            ],
                          }
                        : { scale: [1, 1.03, 1] }
                    }
                    transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
                    className="w-10 h-10 sm:w-11 sm:h-11 shrink-0 rounded-xl bg-[#111e2b] border border-amber-400/50 flex items-center justify-center"
                  >
                    <AnimatedIcon
                      name="badge"
                      alt=""
                      lazy={false}
                      className="w-7 h-7 sm:w-8 sm:h-8 object-contain"
                    />
                  </motion.div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <h2
                        id="achievements-modal-title"
                        className="font-display text-base sm:text-xl font-bold text-white truncate"
                      >
                        Station Badges
                      </h2>
                      {claimableCount > 0 && (
                        <motion.span
                          initial={{ scale: 0.8, opacity: 0 }}
                          animate={{ scale: [1, 1.06, 1], opacity: 1 }}
                          transition={{
                            opacity: { duration: 0.2 },
                            scale: { duration: 1.6, repeat: Infinity, ease: 'easeInOut' },
                          }}
                          className="shrink-0 rounded-md bg-[#39e600]/20 border border-[#39e600]/65 px-1.5 py-0.5 text-[10px] font-display font-bold text-[#84ff4d] uppercase tracking-wide"
                        >
                          {claimableCount} Ready
                        </motion.span>
                      )}
                    </div>
                    <p className="text-[11px] sm:text-xs text-slate-400 truncate">
                      {completedCount}/{items.length} unlocked · Permanent career rewards
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
                  <div className="inline-flex items-center gap-1.5 rounded-xl bg-[#0e2016] border border-[#39e600]/45 px-2.5 py-1.5 min-h-[42px]">
                    <AnimatedIcon
                      name="orb"
                      alt="Orb Coins"
                      lazy={false}
                      className="w-4 h-4 object-contain shrink-0"
                    />
                    <span className="font-mono-num text-xs sm:text-sm font-bold text-[#84ff4d]">
                      {progression.coins.toLocaleString()}
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={onClose}
                    aria-label="Close achievements"
                    className="inline-flex items-center justify-center min-w-[44px] min-h-[44px] rounded-xl bg-[#111e2b] hover:bg-[#192b3d] border border-white/12 text-slate-200 cursor-pointer transition-colors shrink-0"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
              </div>

              {/* Overall Career Badge Completion Bar */}
              <div className="h-1.5 w-full rounded-full bg-slate-800/90 overflow-hidden">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${overallPct}%` }}
                  transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
                  className="h-full rounded-full bg-gradient-to-r from-[#39e600] via-[#84ff4d] to-amber-400"
                />
              </div>
            </div>

            <div className="flex-1 overflow-y-auto touch-pan-y p-4 sm:p-6 space-y-2.5">
              {items.map((ach, idx) => {
                const pct = Math.max(0, Math.min(100, (ach.progress / ach.target) * 100));
                const visual = ACHIEVEMENT_ICONS[ach.id];
                const readyToClaim = ach.completed && !ach.claimed;

                return (
                  <motion.div
                    key={ach.id}
                    layout
                    initial={{ opacity: 0, y: 12, scale: 0.97 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    transition={{
                      duration: 0.24,
                      delay: Math.min(idx * 0.035, 0.35),
                      ease: [0.16, 1, 0.3, 1],
                    }}
                    whileHover={{ y: -1 }}
                    className={`relative flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl border p-3.5 transition-colors overflow-hidden ${
                      ach.claimed
                        ? 'bg-[#0a1712] border-[#39e600]/25 opacity-80'
                        : readyToClaim
                          ? 'bg-[#102419] border-[#39e600]/80 shadow-[0_0_22px_rgba(57,230,0,0.14)]'
                          : 'bg-[#070e16] border-white/10 hover:border-white/20'
                    }`}
                  >
                    <div className="flex items-start gap-3 flex-1 min-w-0">
                      <motion.div
                        animate={
                          readyToClaim
                            ? {
                                scale: [1, 1.07, 1],
                                boxShadow: [
                                  `0 0 0px ${visual.accent}22`,
                                  `0 0 16px ${visual.accent}66`,
                                  `0 0 0px ${visual.accent}22`,
                                ],
                              }
                            : undefined
                        }
                        transition={
                          readyToClaim
                            ? { duration: 1.8, repeat: Infinity, ease: 'easeInOut' }
                            : undefined
                        }
                        className="relative w-12 h-12 shrink-0 rounded-xl bg-[#0c1621] border flex items-center justify-center p-1.5"
                        style={{
                          borderColor: readyToClaim
                            ? '#39e600'
                            : ach.claimed
                              ? 'rgba(57, 230, 0, 0.35)'
                              : `${visual.accent}45`,
                        }}
                      >
                        <AnimatedIcon
                          name={visual.icon}
                          alt={ach.title}
                          lazy={false}
                          className="w-full h-full object-contain"
                        />
                        {ach.claimed && (
                          <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-[#39e600] text-[#07110a] flex items-center justify-center shadow">
                            <Check className="w-2.5 h-2.5 stroke-[3]" />
                          </span>
                        )}
                      </motion.div>

                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-2">
                          <h3
                            className="font-display text-sm sm:text-base font-bold truncate"
                            style={{ color: readyToClaim ? '#84ff4d' : '#ffffff' }}
                          >
                            {ach.title}
                          </h3>
                          <span className="font-mono-num text-xs font-bold text-slate-300 shrink-0">
                            {Math.min(ach.progress, ach.target).toLocaleString()} /{' '}
                            {ach.target.toLocaleString()}
                          </span>
                        </div>
                        <p className="text-xs text-slate-400 mt-0.5">{ach.desc}</p>
                        <div className="mt-2 h-1.5 w-full rounded-full bg-slate-800 overflow-hidden">
                          <motion.div
                            initial={{ width: 0 }}
                            animate={{ width: `${pct}%` }}
                            transition={{
                              duration: 0.48,
                              delay: Math.min(idx * 0.035, 0.35) + 0.08,
                              ease: [0.16, 1, 0.3, 1],
                            }}
                            className="h-full rounded-full"
                            style={{
                              backgroundColor: ach.completed ? '#39e600' : visual.accent,
                            }}
                          />
                        </div>
                      </div>
                    </div>

                    <div className="flex justify-end shrink-0">
                      {ach.claimed ? (
                        <motion.span
                          initial={{ scale: 0.85, opacity: 0 }}
                          animate={{ scale: 1, opacity: 1 }}
                          transition={{ duration: 0.2 }}
                          className="inline-flex items-center gap-1 min-h-[44px] px-3.5 py-2 text-xs font-display font-bold text-[#84ff4d]"
                        >
                          <Check className="w-4 h-4" />
                          <span>Claimed</span>
                        </motion.span>
                      ) : ach.completed ? (
                        <motion.button
                          type="button"
                          whileHover={{ scale: 1.03 }}
                          whileTap={{ scale: 0.94 }}
                          onClick={() => onClaimAchievement(ach.id)}
                          className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-4 py-2 rounded-xl bg-[#39e600] hover:bg-[#52ff1a] text-[#07110a] font-display font-bold text-sm cursor-pointer animate-cta-glow"
                        >
                          <AnimatedIcon
                            name="sparkle"
                            alt=""
                            lazy={false}
                            className="w-4 h-4 object-contain"
                          />
                          <span>Claim +{ach.reward}</span>
                        </motion.button>
                      ) : (
                        <div className="inline-flex items-center gap-1.5 min-h-[44px] px-3 py-2 text-xs font-mono-num font-bold text-amber-300">
                          <AnimatedIcon
                            name="orb"
                            alt=""
                            lazy={false}
                            className="w-4 h-4 object-contain"
                          />
                          <span>+{ach.reward}</span>
                        </div>
                      )}
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
});

interface WelcomeBonusModalProps {
  open: boolean;
  onClose: () => void;
  progression: ProgressionState;
  onClaimWelcomeBonus: () => void;
}

export const WelcomeBonusModal = memo(function WelcomeBonusModal({
  open,
  onClose,
  progression,
  onClaimWelcomeBonus,
}: WelcomeBonusModalProps) {
  const panelRef = useRef<HTMLDivElement | null>(null);
  useAccessibleModal(open, panelRef, onClose);
  const status = useMemo(() => getWelcomeBonusStatus(progression), [progression]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          key="welcome-modal-backdrop"
          data-no-swipe
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          className="absolute inset-0 z-30 flex items-center justify-center bg-black/80 p-3 sm:p-5"
          onClick={onClose}
        >
          <motion.div
            ref={panelRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby="welcome-modal-title"
            tabIndex={-1}
            initial={{ opacity: 0, scale: 0.95, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 8 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => e.stopPropagation()}
            data-no-swipe
            className="w-full max-w-lg max-h-[90dvh] flex flex-col rounded-2xl bg-[#09121b] border border-[#39e600]/35 shadow-2xl overflow-hidden"
          >
            <div className="flex items-center justify-between gap-3 px-4 sm:px-6 py-3.5 sm:py-4 border-b border-white/10 bg-[#070e16] shrink-0">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-10 h-10 shrink-0 rounded-xl bg-[#102419] border border-[#39e600]/45 flex items-center justify-center">
                  <AnimatedIcon name="gift" alt="" lazy className="w-7 h-7 object-contain" />
                </div>
                <div className="min-w-0">
                  <h2
                    id="welcome-modal-title"
                    className="font-display text-base sm:text-xl font-bold text-white truncate"
                  >
                    7-Day Season Welcome Pack
                  </h2>
                  <p className="text-[11px] sm:text-xs text-slate-400 truncate">
                    {status.claimedDays}/7 Cadet Supply Drops Claimed
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close welcome bonus"
                className="inline-flex items-center justify-center min-w-[44px] min-h-[44px] rounded-xl bg-[#111e2b] hover:bg-[#192b3d] border border-white/12 text-slate-200 cursor-pointer shrink-0"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto touch-pan-y p-4 sm:p-5 space-y-3">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {WELCOME_BONUS_REWARDS.map((item) => {
                  const claimed = item.day <= status.claimedDays;
                  const isToday = !status.completed && status.canClaimToday && item.day === status.nextDay;
                  return (
                    <div
                      key={item.day}
                      className={`rounded-xl border p-3 flex flex-col justify-between gap-2 ${
                        item.day === 7 ? 'col-span-2' : ''
                      } ${
                        claimed
                          ? 'bg-[#0a1712] border-[#39e600]/35 opacity-80'
                          : isToday
                            ? 'bg-[#122b1b] border-[#39e600]'
                            : 'bg-[#070e16] border-white/10'
                      }`}
                    >
                      <div className="flex items-center justify-between text-[11px] font-display font-bold">
                        <span className={isToday ? 'text-[#84ff4d]' : 'text-slate-300'}>
                          Day {item.day}
                        </span>
                        {claimed && <Check className="w-3.5 h-3.5 text-[#84ff4d]" />}
                      </div>
                      <div className="text-xs font-bold text-white leading-tight">{item.title}</div>
                      <div className="text-[11px] font-mono-num text-[#84ff4d] font-bold">
                        +{item.coins} Orbs
                        {item.booster && item.boosterCount
                          ? ` + ${item.boosterCount}x ${
                              item.booster === 'headstart' ? 'Headstart' : 'Shield'
                            }`
                          : ''}
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="pt-1">
                {status.completed ? (
                  <div className="rounded-xl bg-[#102419] border border-[#39e600]/45 px-4 py-3 text-center text-xs font-display font-bold text-[#84ff4d]">
                    All 7 Season Welcome Drops Claimed!
                  </div>
                ) : status.canClaimToday && status.reward ? (
                  <button
                    type="button"
                    onClick={onClaimWelcomeBonus}
                    className="w-full min-h-[48px] inline-flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-[#39e600] hover:bg-[#52ff1a] active:scale-[0.98] text-[#07110a] font-display font-bold text-sm sm:text-base cursor-pointer animate-cta-glow"
                  >
                    <AnimatedIcon name="gift" alt="" lazy className="w-5 h-5 object-contain" />
                    <span>
                      Claim Day {status.nextDay}: +{status.reward.coins} Orbs
                      {status.reward.boosterCount
                        ? ` & ${status.reward.boosterCount}x Booster`
                        : ''}
                    </span>
                  </button>
                ) : (
                  <div className="rounded-xl bg-[#070e16] border border-white/10 px-4 py-3 text-center text-xs text-slate-300">
                    Next Welcome Supply Drop unlocks tomorrow!
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
});

interface BestRunsModalProps {
  open: boolean;
  onClose: () => void;
  progression: ProgressionState;
}

export const BestRunsModal = memo(function BestRunsModal({
  open,
  onClose,
  progression,
}: BestRunsModalProps) {
  const panelRef = useRef<HTMLDivElement | null>(null);
  useAccessibleModal(open, panelRef, onClose);
  const [modeTab, setModeTab] = useState<'standard' | 'daily'>('standard');
  const [dailyEntries, setDailyEntries] = useState<LeaderboardEntry[]>([]);
  const [standardEntries, setStandardEntries] = useState<LeaderboardEntry[]>([]);
  const todayKey = getTodayDateKey();

  useEffect(() => {
    if (!open) return;
    let active = true;
    void Promise.all([
      defaultLeaderboardProvider.top(10, { mode: 'standard' }),
      defaultLeaderboardProvider.top(10, { mode: 'daily', challengeDate: todayKey }),
    ])
      .then(([std, daily]) => {
        if (!active) return;
        setStandardEntries(std);
        setDailyEntries(daily);
      })
      .catch(() => {
        if (!active) return;
        setStandardEntries([]);
        setDailyEntries([]);
      });
    return () => {
      active = false;
    };
  }, [open, todayKey, progression.bestRuns]);

  const rows =
    modeTab === 'daily'
      ? dailyEntries.map((e) => ({
          id: e.id,
          score: e.score,
          distance: e.distance,
          hero: e.hero,
          date: e.challengeDate ?? e.date,
          coins: null as number | null,
        }))
      : standardEntries.length > 0
        ? standardEntries.map((e) => ({
            id: e.id,
            score: e.score,
            distance: e.distance,
            hero: e.hero,
            date: e.date,
            coins: null as number | null,
          }))
        : progression.bestRuns
            .filter((r) => r.mode !== 'daily')
            .map((r) => ({
              id: r.id,
              score: r.score,
              distance: r.distance,
              hero: r.hero,
              date: r.date,
              coins: r.coins,
            }));

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          key="bestruns-modal-backdrop"
          data-no-swipe
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          className="absolute inset-0 z-30 flex items-center justify-center bg-black/80 p-3 sm:p-5"
          onClick={onClose}
        >
          <motion.div
            ref={panelRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby="bestruns-modal-title"
            tabIndex={-1}
            initial={{ opacity: 0, scale: 0.95, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 8 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => e.stopPropagation()}
            data-no-swipe
            className="w-full max-w-lg max-h-[90dvh] flex flex-col rounded-2xl bg-[#09121b] border border-white/15 shadow-2xl overflow-hidden"
          >
            <div className="flex items-center justify-between gap-2 sm:gap-3 px-3.5 sm:px-6 py-3 sm:py-4 border-b border-white/10 bg-[#070e16] shrink-0">
              <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
                <div className="w-9 h-9 sm:w-10 sm:h-10 shrink-0 rounded-xl bg-[#111e2b] border border-amber-400/40 flex items-center justify-center">
                  {modeTab === 'daily' ? (
                    <DailyChallengeSvg className="w-6 h-6 sm:w-7 sm:h-7" />
                  ) : (
                    <AnimatedIcon
                      name="trophy"
                      alt=""
                      lazy
                      className="w-7 h-7 sm:w-8 sm:h-8 object-contain"
                    />
                  )}
                </div>
                <div className="min-w-0">
                  <h2
                    id="bestruns-modal-title"
                    className="font-display text-base sm:text-xl font-bold text-white truncate"
                  >
                    {modeTab === 'daily' ? `Daily Track · ${todayKey}` : 'Station Hall of Fame'}
                  </h2>
                  <p className="text-[11px] sm:text-xs text-slate-400 truncate">
                    {modeTab === 'daily'
                      ? 'Seeded daily wave leaderboard'
                      : 'Local Bellwood Express best runs'}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label="Close best runs"
                className="inline-flex items-center justify-center min-w-[44px] min-h-[44px] rounded-xl bg-[#111e2b] hover:bg-[#192b3d] border border-white/12 text-slate-200 cursor-pointer transition-colors shrink-0"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2 px-4 sm:px-6 py-2.5 bg-[#070e16]/80 border-b border-white/10 shrink-0">
              <button
                type="button"
                onClick={() => setModeTab('standard')}
                className={`inline-flex items-center justify-center gap-1.5 min-h-[42px] px-3 py-1.5 rounded-xl border text-xs font-display font-bold cursor-pointer ${
                  modeTab === 'standard'
                    ? 'bg-[#122b1b] border-[#39e600]/80 text-[#84ff4d]'
                    : 'bg-[#0b1622] border-white/10 text-slate-300'
                }`}
              >
                <AnimatedIcon name="trophy" alt="" lazy className="w-4 h-4 object-contain" />
                <span>All Runs</span>
              </button>
              <button
                type="button"
                onClick={() => setModeTab('daily')}
                className={`inline-flex items-center justify-center gap-1.5 min-h-[42px] px-3 py-1.5 rounded-xl border text-xs font-display font-bold cursor-pointer ${
                  modeTab === 'daily'
                    ? 'bg-[#0f2536] border-sky-400/80 text-sky-300'
                    : 'bg-[#0b1622] border-white/10 text-slate-300'
                }`}
              >
                <Calendar className="w-3.5 h-3.5" />
                <span>Daily Challenge</span>
              </button>
            </div>

            <div className="flex-1 overflow-y-auto touch-pan-y p-4 sm:p-6 space-y-2.5">
              {rows.length === 0 ? (
                <div className="rounded-xl bg-[#070e16] border border-white/10 p-6 text-center text-sm text-slate-400">
                  {modeTab === 'daily'
                    ? `No runs recorded on today's Daily Seed (${todayKey}) yet!`
                    : 'Board the Express and complete a run to set your first record!'}
                </div>
              ) : (
                rows.map((run, index) => {
                  const heroMeta = HERO_MAP.get(run.hero) ?? HERO_CATALOG[0];
                  return (
                    <div
                      key={run.id}
                      className={`flex items-center justify-between gap-3 rounded-xl border p-3.5 ${
                        index === 0
                          ? 'bg-[#142217] border-amber-400/60'
                          : 'bg-[#070e16] border-white/10'
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <span
                          className={`w-8 h-8 rounded-lg flex items-center justify-center font-display text-sm font-bold shrink-0 ${
                            index === 0
                              ? 'bg-amber-400 text-slate-950'
                              : 'bg-[#111e2b] text-slate-200'
                          }`}
                        >
                          #{index + 1}
                        </span>
                        <HeroAvatarIcon
                          form={heroMeta.id}
                          alt={heroMeta.name}
                          lazy
                          className="w-9 h-9 shrink-0 object-contain"
                        />
                        <div className="min-w-0">
                          <div className="font-mono-num text-base font-bold text-white truncate">
                            {run.score.toLocaleString()} pts
                          </div>
                          <div className="text-xs text-slate-400 truncate">
                            <span style={{ color: heroMeta.accent }} className="font-semibold">
                              {heroMeta.shortName}
                            </span>
                            {' · '}
                            <span className="font-mono-num">{run.distance.toLocaleString()}m</span>
                            {run.date ? ` · ${run.date}` : ''}
                          </div>
                        </div>
                      </div>

                      {run.coins !== null && (
                        <div className="inline-flex items-center gap-1 text-xs font-mono-num font-bold text-[#84ff4d] shrink-0">
                          <AnimatedIcon name="orb" alt="" lazy className="w-3.5 h-3.5 object-contain" />
                          <span>+{run.coins}</span>
                        </div>
                      )}
                    </div>
                  );
                })
              )}

              <details className="rounded-xl bg-[#070e16] border border-white/12 px-3.5 py-2.5 group">
                <summary className="flex items-center justify-between gap-2 text-xs font-display font-bold text-slate-100 cursor-pointer list-none select-none min-h-[32px]">
                  <span className="inline-flex items-center gap-2">
                    <img
                      src={STATION_SIGN_SVG}
                      alt=""
                      aria-hidden="true"
                      loading="lazy"
                      decoding="async"
                      className="h-4 w-auto rounded object-contain"
                    />
                    <span>Track Wave Patterns (P0–P13)</span>
                  </span>
                  <span className="text-[11px] font-normal text-slate-400 group-open:hidden">
                    View guide
                  </span>
                  <span className="text-[11px] font-normal text-sky-300 hidden group-open:inline">
                    Hide
                  </span>
                </summary>
                <div className="mt-2.5">
                  <img
                    src={WAVE_DIAGRAM_SVG}
                    alt="Bellwood Express deterministic wave patterns P0 to P13"
                    loading="lazy"
                    decoding="async"
                    className="w-full h-auto rounded-lg border border-white/10 bg-[#050a10]"
                  />
                </div>
              </details>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
});
