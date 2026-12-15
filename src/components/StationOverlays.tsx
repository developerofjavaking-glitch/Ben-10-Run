import { Check, Lock, Settings, Sparkles, Volume2, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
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
import { HeroForm } from '../game/characterModels';
import {
  BOOSTER_CATALOG,
  BoosterKind,
  DailyMission,
  getPowerUpDuration,
  HERO_CATALOG,
  MAX_UPGRADE_LEVEL,
  PowerUpUpgradeKind,
  ProgressionState,
  UPGRADE_COSTS,
} from '../game/progression';
import { ControlMode, GameSettings, GraphicsQuality } from '../game/settings';
import { PWAInstallButton } from './PwaStatus';

export type ShopTab = 'heroes' | 'upgrades' | 'boosters';

const HERO_GIFS: Record<HeroForm, string> = {
  ben: benGif,
  xlr8: xlr8Gif,
  diamondhead: diamondheadGif,
  heatblast: heatblastGif,
  fourarms: fourarmsGif,
};

const UPGRADE_META: Record<
  PowerUpUpgradeKind,
  { name: string; desc: string; gif: string; accent: string }
> = {
  jetpack: {
    name: 'Omnitrix Jetpack',
    desc: 'Extends sky flight & skyway orb streaks.',
    gif: jetpackGif,
    accent: '#4ade80',
  },
  magnet: {
    name: 'Orb Magnet',
    desc: 'Extends wide-lane automatic orb pull duration.',
    gif: magnetGif,
    accent: '#38bdf8',
  },
  multiplier: {
    name: '2X Score Core',
    desc: 'Extends double-score multiplier window.',
    gif: multiplierGif,
    accent: '#facc15',
  },
  shield: {
    name: 'Omni-Shield',
    desc: 'Extends crash-blocking forcefield timer.',
    gif: shieldGif,
    accent: '#2dd4bf',
  },
};

const BOOSTER_GIFS: Record<BoosterKind, string> = {
  headstart: headstartGif,
  startShield: shieldGif,
};

const MISSION_GIFS: Record<DailyMission['id'], string> = {
  distance: speedGif,
  orbs: orbGif,
  powerups: omnitrixGif,
  highscore: trophyGif,
  revives: shieldGif,
  smashes: smashGif,
  xlr8_run: xlr8Gif,
  heatblast_orbs: heatblastGif,
  no_slide_300: headstartGif,
  near_misses: speedGif,
  combos: multiplierGif,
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
}

export function ShopModal({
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
}: ShopModalProps) {
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          key="shop-modal-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          className="absolute inset-0 z-30 flex items-center justify-center bg-black/75 p-3 sm:p-5"
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 14 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 10 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-2xl max-h-[90dvh] flex flex-col rounded-2xl bg-[#0a131c] border border-white/15 shadow-2xl overflow-hidden"
          >
            {/* Shop Header */}
            <div className="flex items-center justify-between gap-3 px-4 sm:px-6 py-4 border-b border-white/10 bg-[#081018]">
              <div className="flex items-center gap-3 min-w-0">
                <img
                  src={shopGif}
                  alt="Station Shop"
                  referrerPolicy="no-referrer"
                  loading="lazy"
                  decoding="async"
                  className="w-10 h-10 shrink-0 object-contain"
                />
                <div className="min-w-0">
                  <h2 className="font-display text-lg sm:text-xl font-bold text-white truncate">
                    Bellwood Station Shop
                  </h2>
                  <p className="text-xs text-slate-400 truncate">
                    Unlock alien runners, upgrade gear &amp; arm boosters
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <div className="inline-flex items-center gap-1.5 rounded-xl bg-[#102418] border border-[#39e600]/40 px-3 py-1.5 min-h-[40px]">
                  <img
                    src={orbGif}
                    alt="Orb Coins"
                    referrerPolicy="no-referrer"
                  loading="lazy"
                  decoding="async"
                    className="w-5 h-5 object-contain"
                  />
                  <span className="font-mono-num text-sm sm:text-base font-bold text-[#84ff4d]">
                    {progression.coins.toLocaleString()}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close shop"
                  className="inline-flex items-center justify-center min-w-[44px] min-h-[44px] rounded-xl bg-[#132230] hover:bg-[#1b3044] border border-white/12 text-slate-200 cursor-pointer transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Category Tabs */}
            <div className="grid grid-cols-3 gap-2 px-4 sm:px-6 py-3 bg-[#081018]/70 border-b border-white/10">
              {(
                [
                  { id: 'heroes', label: 'Heroes', gif: omnitrixGif },
                  { id: 'upgrades', label: 'Upgrades', gif: speedGif },
                  { id: 'boosters', label: 'Boosters', gif: headstartGif },
                ] as const
              ).map((tab) => {
                const selected = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => onTabChange(tab.id)}
                    className={`inline-flex items-center justify-center gap-2 min-h-[44px] px-3 py-2 rounded-xl border text-xs sm:text-sm font-display font-bold transition-colors cursor-pointer ${
                      selected
                        ? 'bg-[#132d1c] border-[#39e600]/80 text-[#84ff4d]'
                        : 'bg-[#0d1824] hover:bg-[#152536] border-white/10 text-slate-300'
                    }`}
                  >
                    <img
                      src={tab.gif}
                      alt=""
                      referrerPolicy="no-referrer"
                  loading="lazy"
                  decoding="async"
                      className="w-5 h-5 object-contain shrink-0"
                    />
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </div>

            {/* Scrollable Shop Body */}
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
                      onClick={() => onPreviewHero(hero.id)}
                      className={`flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-2xl border p-3.5 sm:p-4 transition-colors cursor-pointer ${
                        equipped
                          ? 'bg-[#102519] border-[#39e600]/70'
                          : previewing
                            ? 'bg-[#111f2d] border-sky-400/55'
                            : 'bg-[#081018] hover:bg-[#0e1925] border-white/10'
                      }`}
                    >
                      <div className="flex items-start sm:items-center gap-3.5 min-w-0">
                        <div
                          className="w-14 h-14 shrink-0 rounded-xl bg-[#0c1620] border flex items-center justify-center p-1.5"
                          style={{ borderColor: `${hero.accent}66` }}
                        >
                          <img
                            src={HERO_GIFS[hero.id]}
                            alt={hero.name}
                            referrerPolicy="no-referrer"
                  loading="lazy"
                  decoding="async"
                            className="w-full h-full object-contain"
                          />
                        </div>
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <h3
                              className="font-display text-base sm:text-lg font-bold"
                              style={{ color: hero.accent }}
                            >
                              {hero.name}
                            </h3>
                            {equipped && (
                              <span className="inline-flex items-center gap-1 rounded-md bg-[#39e600]/20 border border-[#39e600]/50 px-2 py-0.5 text-[11px] font-bold text-[#84ff4d]">
                                <Check className="w-3 h-3" /> Equipped
                              </span>
                            )}
                            {!unlocked && (
                              <span className="inline-flex items-center gap-1 rounded-md bg-slate-800 border border-white/10 px-2 py-0.5 text-[11px] font-semibold text-slate-300">
                                <Lock className="w-3 h-3" /> Locked
                              </span>
                            )}
                          </div>
                          <div className="text-xs font-semibold text-slate-200 mt-0.5">
                            {hero.perk}
                          </div>
                          <p className="text-xs text-slate-400 mt-0.5 leading-relaxed">
                            {hero.abilityDetail}
                          </p>
                        </div>
                      </div>

                      <div
                        className="flex items-center justify-end gap-2 shrink-0"
                        onClick={(e) => e.stopPropagation()}
                      >
                        {!unlocked && (
                          <button
                            type="button"
                            onClick={() => onPreviewHero(hero.id)}
                            className="min-h-[44px] px-3 py-2 rounded-xl bg-[#132230] hover:bg-[#1a2e42] border border-white/12 text-xs font-semibold text-slate-200 cursor-pointer"
                          >
                            Preview 3D
                          </button>
                        )}
                        <button
                          type="button"
                          disabled={!unlocked && !canAfford}
                          onClick={() => onBuyOrEquipHero(hero.id)}
                          className={`inline-flex items-center justify-center gap-1.5 min-h-[44px] min-w-[116px] px-4 py-2 rounded-xl font-display font-bold text-sm transition-transform active:scale-95 ${
                            equipped
                              ? 'bg-[#193824] border border-[#39e600]/60 text-[#84ff4d] cursor-default'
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
                              <span>Active</span>
                            </>
                          ) : unlocked ? (
                            <span>Equip</span>
                          ) : (
                            <>
                              <img
                                src={orbGif}
                                alt=""
                                referrerPolicy="no-referrer"
                  loading="lazy"
                  decoding="async"
                                className="w-4 h-4 object-contain"
                              />
                              <span className="font-mono-num">Unlock {hero.price}</span>
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                  );
                })}

              {activeTab === 'upgrades' &&
                (['jetpack', 'magnet', 'multiplier', 'shield'] as const).map((kind) => {
                  const meta = UPGRADE_META[kind];
                  const level = progression.upgrades[kind];
                  const maxed = level >= MAX_UPGRADE_LEVEL;
                  const cost = maxed ? 0 : UPGRADE_COSTS[level];
                  const canAfford = !maxed && progression.coins >= cost;
                  const currentSec = getPowerUpDuration(kind, level);
                  const nextSec = maxed ? currentSec : getPowerUpDuration(kind, level + 1);

                  return (
                    <div
                      key={kind}
                      className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-2xl bg-[#081018] border border-white/10 p-3.5 sm:p-4"
                    >
                      <div className="flex items-start sm:items-center gap-3.5 min-w-0 flex-1">
                        <div
                          className="w-14 h-14 shrink-0 rounded-xl bg-[#0c1620] border flex items-center justify-center p-2"
                          style={{ borderColor: `${meta.accent}55` }}
                        >
                          <img
                            src={meta.gif}
                            alt={meta.name}
                            referrerPolicy="no-referrer"
                  loading="lazy"
                  decoding="async"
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
                                    idx < level ? meta.accent : 'rgba(148, 163, 184, 0.2)',
                                }}
                              />
                            ))}
                          </div>
                          <div className="mt-1.5 text-[11px] font-mono-num text-slate-300">
                            {maxed
                              ? `Max Duration: ${currentSec.toFixed(1)}s`
                              : `Duration: ${currentSec.toFixed(1)}s -> ${nextSec.toFixed(1)}s`}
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
                            <img
                              src={orbGif}
                              alt=""
                              referrerPolicy="no-referrer"
                  loading="lazy"
                  decoding="async"
                              className="w-4 h-4 object-contain"
                            />
                            <span className="font-mono-num">Upgrade {cost}</span>
                          </>
                        )}
                      </button>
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
                      className={`flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-2xl border p-3.5 sm:p-4 ${
                        armed
                          ? 'bg-[#12261c] border-[#39e600]/65'
                          : 'bg-[#081018] border-white/10'
                      }`}
                    >
                      <div className="flex items-start sm:items-center gap-3.5 min-w-0">
                        <div
                          className="w-14 h-14 shrink-0 rounded-xl bg-[#0c1620] border flex items-center justify-center p-2"
                          style={{ borderColor: `${meta.accent}55` }}
                        >
                          <img
                            src={BOOSTER_GIFS[kind]}
                            alt={meta.name}
                            referrerPolicy="no-referrer"
                  loading="lazy"
                  decoding="async"
                            className="w-full h-full object-contain"
                          />
                        </div>
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <h3
                              className="font-display text-base font-bold"
                              style={{ color: meta.accent }}
                            >
                              {meta.name}
                            </h3>
                            <span className="font-mono-num text-xs font-bold text-slate-200 rounded-md bg-slate-800 px-2 py-0.5">
                              Owned: {owned}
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
                                : 'bg-[#132230] hover:bg-[#1a2f43] border-white/15 text-slate-200'
                            }`}
                          >
                            {armed ? 'Armed ✓' : 'Arm Run'}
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
                          <img
                            src={orbGif}
                            alt=""
                            referrerPolicy="no-referrer"
                  loading="lazy"
                  decoding="async"
                            className="w-4 h-4 object-contain"
                          />
                          <span className="font-mono-num">Buy {meta.price}</span>
                        </button>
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
}

interface MissionsModalProps {
  open: boolean;
  onClose: () => void;
  progression: ProgressionState;
  onClaimMission: (missionId: DailyMission['id']) => void;
}

export function MissionsModal({
  open,
  onClose,
  progression,
  onClaimMission,
}: MissionsModalProps) {
  const completedCount = progression.missions.filter((m) => m.progress >= m.target).length;

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          key="missions-modal-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          className="absolute inset-0 z-30 flex items-center justify-center bg-black/75 p-3 sm:p-5"
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 14 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 10 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-xl max-h-[90dvh] flex flex-col rounded-2xl bg-[#0a131c] border border-white/15 shadow-2xl overflow-hidden"
          >
            {/* Header */}
            <div className="flex items-center justify-between gap-3 px-4 sm:px-6 py-4 border-b border-white/10 bg-[#081018]">
              <div className="flex items-center gap-3 min-w-0">
                <img
                  src={missionGif}
                  alt="Daily Missions"
                  referrerPolicy="no-referrer"
                  loading="lazy"
                  decoding="async"
                  className="w-10 h-10 shrink-0 object-contain"
                />
                <div className="min-w-0">
                  <h2 className="font-display text-lg sm:text-xl font-bold text-white truncate">
                    Daily Missions
                  </h2>
                  <p className="text-xs text-slate-400 truncate">
                    {completedCount}/{progression.missions.length} completed today · Resets at midnight
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <div className="inline-flex items-center gap-1.5 rounded-xl bg-[#102418] border border-[#39e600]/40 px-3 py-1.5 min-h-[40px]">
                  <img
                    src={orbGif}
                    alt="Orb Coins"
                    referrerPolicy="no-referrer"
                  loading="lazy"
                  decoding="async"
                    className="w-5 h-5 object-contain"
                  />
                  <span className="font-mono-num text-sm sm:text-base font-bold text-[#84ff4d]">
                    {progression.coins.toLocaleString()}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close daily missions"
                  className="inline-flex items-center justify-center min-w-[44px] min-h-[44px] rounded-xl bg-[#132230] hover:bg-[#1b3044] border border-white/12 text-slate-200 cursor-pointer transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Missions List */}
            <div className="flex-1 overflow-y-auto touch-pan-y p-4 sm:p-6 space-y-3">
              {progression.missions.map((mission) => {
                const done = mission.progress >= mission.target;
                const pct = Math.max(0, Math.min(100, (mission.progress / mission.target) * 100));

                return (
                  <div
                    key={mission.id}
                    className={`flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-2xl border p-4 ${
                      mission.claimed
                        ? 'bg-[#0b1914] border-[#39e600]/30 opacity-80'
                        : done
                          ? 'bg-[#12261c] border-[#39e600]/75'
                          : 'bg-[#081018] border-white/10'
                    }`}
                  >
                    <div className="flex items-start gap-3 flex-1 min-w-0">
                      <div className="w-12 h-12 shrink-0 rounded-xl bg-[#0d1824] border border-white/10 flex items-center justify-center p-2">
                        <img
                          src={MISSION_GIFS[mission.id]}
                          alt=""
                          referrerPolicy="no-referrer"
                  loading="lazy"
                  decoding="async"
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
                        <span className="inline-flex items-center gap-1.5 min-h-[44px] px-4 py-2 rounded-xl bg-[#132d1e] border border-[#39e600]/40 text-xs font-display font-bold text-[#84ff4d]">
                          <Check className="w-4 h-4" />
                          <span>Claimed</span>
                        </span>
                      ) : done ? (
                        <button
                          type="button"
                          onClick={() => onClaimMission(mission.id)}
                          className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-4 py-2 rounded-xl bg-[#39e600] hover:bg-[#52ff1a] active:scale-95 text-[#07110a] font-display font-bold text-sm cursor-pointer animate-cta-glow"
                        >
                          <Sparkles className="w-4 h-4" />
                          <span>Claim +{mission.reward}</span>
                        </button>
                      ) : (
                        <div className="inline-flex items-center gap-1.5 min-h-[44px] px-3.5 py-2 rounded-xl bg-[#0d1824] border border-white/10 text-xs font-mono-num font-bold text-amber-300">
                          <img
                            src={orbGif}
                            alt=""
                            referrerPolicy="no-referrer"
                  loading="lazy"
                  decoding="async"
                            className="w-4 h-4 object-contain"
                          />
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
}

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

export function LoadoutDrawer({
  open,
  onClose,
  progression,
  previewForm,
  onPreviewOrSelectHero,
  onBuyOrEquipHero,
  onToggleArmBooster,
  onOpenShop,
}: LoadoutDrawerProps) {
  const previewCatalog = HERO_CATALOG.find((h) => h.id === previewForm) ?? HERO_CATALOG[0];
  const isUnlocked = progression.unlockedHeroes.includes(previewForm);
  const isEquipped = progression.equippedHero === previewForm;

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          key="loadout-drawer-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          onClick={onClose}
          className="absolute inset-0 z-30 flex items-end justify-center bg-black/55"
        >
          <motion.div
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
            drag="y"
            dragConstraints={{ top: 0, bottom: 260 }}
            dragElastic={{ top: 0, bottom: 0.3 }}
            onDragEnd={(_, info) => {
              if (info.offset.y > 70 || info.velocity.y > 300) {
                onClose();
              }
            }}
            onClick={(e) => e.stopPropagation()}
            data-no-swipe
            className="w-full max-w-2xl rounded-t-3xl bg-[#0a131c] border-t border-x border-white/15 px-4 pt-3 pb-[max(1.25rem,env(safe-area-inset-bottom,1rem))] shadow-2xl touch-pan-y"
          >
            {/* Drag Handle & Header */}
            <div className="mx-auto w-12 h-1.5 rounded-full bg-slate-600/80 mb-3" />
            <div className="flex items-center justify-between gap-2 mb-3">
              <div>
                <h2 className="font-display text-base sm:text-lg font-bold text-white">
                  Hero &amp; Pre-Run Loadout
                </h2>
                <p className="text-[11px] text-slate-400">
                  Swap alien runner or arm single-run boosters
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close loadout drawer"
                className="inline-flex items-center justify-center min-w-[44px] min-h-[44px] rounded-xl bg-[#132230] hover:bg-[#1b3044] border border-white/12 text-slate-200 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Active Hero Preview Banner */}
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-[#081018] border border-white/12 px-3.5 py-2.5">
              <div className="flex items-center gap-2.5 min-w-0">
                <img
                  src={HERO_GIFS[previewCatalog.id]}
                  alt={previewCatalog.name}
                  referrerPolicy="no-referrer"
                  loading="lazy"
                  decoding="async"
                  className="w-9 h-9 shrink-0 object-contain"
                />
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span
                      className="font-display text-sm sm:text-base font-bold truncate"
                      style={{ color: previewCatalog.accent }}
                    >
                      {previewCatalog.name}
                    </span>
                    {isEquipped ? (
                      <span className="inline-flex items-center gap-1 rounded bg-[#39e600]/20 border border-[#39e600]/45 px-1.5 py-0.5 text-[10px] font-bold text-[#84ff4d]">
                        <Check className="w-2.5 h-2.5" /> Equipped
                      </span>
                    ) : !isUnlocked ? (
                      <span className="inline-flex items-center gap-1 rounded bg-slate-800 border border-white/12 px-1.5 py-0.5 text-[10px] font-semibold text-amber-300">
                        <Lock className="w-2.5 h-2.5" /> {previewCatalog.price} Orbs
                      </span>
                    ) : null}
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
                  <img src={orbGif} alt="" referrerPolicy="no-referrer" className="w-4 h-4 object-contain" />
                  <span>
                    {progression.coins >= previewCatalog.price
                      ? `Unlock ${previewCatalog.price}`
                      : `Need ${previewCatalog.price - progression.coins} More`}
                  </span>
                </button>
              )}
            </div>

            {/* 5-Hero Selector Strip */}
            <div className="mt-3 flex items-center gap-2 overflow-x-auto pb-1">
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
                            ? 'bg-[#081018] hover:bg-[#132230] text-slate-200 border-white/14'
                            : 'bg-[#081018] hover:bg-[#111c28] text-slate-400 border-white/10'
                    }`}
                  >
                    <img
                      src={HERO_GIFS[hero.id]}
                      alt={hero.name}
                      referrerPolicy="no-referrer"
                  loading="lazy"
                  decoding="async"
                      className={`w-7 h-7 shrink-0 object-contain ${!unlocked ? 'opacity-65' : ''}`}
                    />
                    <div className="text-left leading-tight">
                      <div className="text-xs font-bold">{hero.shortName}</div>
                      <div
                        className={`text-[10px] font-mono-num ${
                          equipped ? 'text-[#84ff4d]' : unlocked ? 'text-slate-400' : 'text-amber-300'
                        }`}
                      >
                        {equipped ? 'Equipped' : unlocked ? 'Ready' : `${hero.price} Orbs`}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Pre-Run Booster Gear Toggles */}
            <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-2">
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
                        ? 'bg-[#132b1d] border-[#39e600]/80 text-white'
                        : 'bg-[#081018] hover:bg-[#12202e] border-white/12 text-slate-300'
                    }`}
                  >
                    <span className="inline-flex items-center gap-2 min-w-0">
                      <img
                        src={BOOSTER_GIFS[kind]}
                        alt={meta.name}
                        referrerPolicy="no-referrer"
                  loading="lazy"
                  decoding="async"
                        className="w-5 h-5 object-contain shrink-0"
                      />
                      <span className="font-semibold truncate">{meta.name}</span>
                    </span>
                    <span
                      className={`font-mono-num text-[11px] font-bold px-2 py-0.5 rounded shrink-0 ${
                        armed
                          ? 'bg-[#39e600] text-[#07110a]'
                          : owned > 0
                            ? 'bg-slate-800 text-slate-200'
                            : 'bg-amber-400/15 text-amber-300'
                      }`}
                    >
                      {armed ? 'ARMED' : owned > 0 ? `x${owned}` : `Buy ${meta.price}`}
                    </span>
                  </button>
                );
              })}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

interface SettingsModalProps {
  open: boolean;
  onClose: () => void;
  settings: GameSettings;
  onUpdateSettings: (next: GameSettings) => void;
}

export function SettingsModal({
  open,
  onClose,
  settings,
  onUpdateSettings,
}: SettingsModalProps) {
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          key="settings-modal-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          onClick={onClose}
          className="absolute inset-0 z-30 flex items-center justify-center bg-black/75 p-3 sm:p-5"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 14 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 10 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => e.stopPropagation()}
            data-no-swipe
            className="w-full max-w-md max-h-[90dvh] overflow-y-auto touch-pan-y rounded-2xl bg-[#0a131c] border border-white/15 shadow-2xl overflow-hidden"
          >
            <div className="flex items-center justify-between gap-3 px-5 py-4 border-b border-white/10 bg-[#081018]">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-[#132230] border border-white/12 flex items-center justify-center text-[#84ff4d]">
                  <Settings className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="font-display text-lg font-bold text-white">Station Settings</h2>
                  <p className="text-xs text-slate-400">Audio, graphics &amp; touch controls</p>
                </div>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close settings"
                className="inline-flex items-center justify-center min-w-[44px] min-h-[44px] rounded-xl bg-[#132230] hover:bg-[#1b3044] border border-white/12 text-slate-200 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-5 space-y-5">
              {/* Music & SFX Sliders */}
              <div className="space-y-3">
                <label className="block">
                  <div className="flex items-center justify-between text-xs font-semibold text-slate-200 mb-1.5">
                    <span className="inline-flex items-center gap-1.5">
                      <Volume2 className="w-4 h-4 text-[#84ff4d]" />
                      <span>Music Volume</span>
                    </span>
                    <span className="font-mono-num text-[#84ff4d]">
                      {Math.round(settings.musicVolume * 100)}%
                    </span>
                  </div>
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
                    className="w-full h-10 accent-[#39e600] cursor-pointer"
                  />
                </label>

                <label className="block">
                  <div className="flex items-center justify-between text-xs font-semibold text-slate-200 mb-1.5">
                    <span className="inline-flex items-center gap-1.5">
                      <Volume2 className="w-4 h-4 text-sky-400" />
                      <span>SFX Volume</span>
                    </span>
                    <span className="font-mono-num text-sky-300">
                      {Math.round(settings.sfxVolume * 100)}%
                    </span>
                  </div>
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
                    className="w-full h-10 accent-[#38bdf8] cursor-pointer"
                  />
                </label>
              </div>

              {/* Graphics Quality */}
              <div>
                <div className="text-xs font-semibold text-slate-200 mb-2">Graphics Quality</div>
                <div className="grid grid-cols-2 gap-2">
                  {(
                    [
                      { id: 'high', label: 'High', hint: 'Shadows + Sharp DPR' },
                      { id: 'low', label: 'Low', hint: 'Battery Saver · 1x DPR' },
                    ] as { id: GraphicsQuality; label: string; hint: string }[]
                  ).map((opt) => {
                    const active = settings.quality === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => onUpdateSettings({ ...settings, quality: opt.id })}
                        className={`min-h-[48px] px-3 py-2 rounded-xl border text-left transition-colors cursor-pointer ${
                          active
                            ? 'bg-[#122a1c] border-[#39e600]/80 text-white'
                            : 'bg-[#081018] hover:bg-[#132230] border-white/12 text-slate-300'
                        }`}
                      >
                        <div className="font-display text-sm font-bold">{opt.label}</div>
                        <div className="text-[10px] text-slate-400">{opt.hint}</div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Control Mode */}
              <div>
                <div className="text-xs font-semibold text-slate-200 mb-2">Touch Controls</div>
                <div className="grid grid-cols-3 gap-2">
                  {(
                    [
                      { id: 'both', label: 'Swipe + Arrows' },
                      { id: 'arrows', label: 'Arrows Only' },
                      { id: 'swipe', label: 'Swipe Only' },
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
                            : 'bg-[#081018] hover:bg-[#132230] border-white/12 text-slate-300'
                        }`}
                      >
                        {opt.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <PWAInstallButton />
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
