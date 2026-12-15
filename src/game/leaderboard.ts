import { HeroForm } from './characterModels';
import { safeGetItem, safeSetItem } from './storage';

export type LeaderboardMode = 'standard' | 'daily';

export interface LeaderboardEntry {
  id: string;
  playerName: string;
  score: number;
  distance: number;
  hero: HeroForm;
  date: string;
  mode?: LeaderboardMode;
  challengeDate?: string;
}

export interface LeaderboardFilterOptions {
  mode?: LeaderboardMode;
  challengeDate?: string;
}

export interface LeaderboardProvider {
  submit: (entry: Omit<LeaderboardEntry, 'id'>) => Promise<void>;
  top: (limit: number, options?: LeaderboardFilterOptions) => Promise<LeaderboardEntry[]>;
}

const LOCAL_LEADERBOARD_KEY = 'ben10run_leaderboard_v1';
const MAX_LEADERBOARD_ENTRIES = 20;
const MAX_PLAYER_NAME_LENGTH = 32;
const MAX_SAFE_STAT = 100_000_000;
const LEADERBOARD_LOCK_NAME = 'ben10run_leaderboard_lock_v2';
const ENVELOPE_VERSION = 2;
const INTEGRITY_SALT = 'bellwood-line10-lb-v2';

const VALID_HEROES = new Set<HeroForm>([
  'ben',
  'xlr8',
  'diamondhead',
  'heatblast',
  'fourarms',
  'stinkfly',
  'ghostfreak',
  'upgrade',
  'wildmutt',
]);

interface SignedLeaderboardEnvelope {
  v: number;
  entries: LeaderboardEntry[];
  sig: string;
}

function sanitizePlayerName(raw: unknown): string {
  if (typeof raw !== 'string') return 'Bellwood Runner';
  // Strip ASCII control characters and collapse whitespace
  const cleaned = raw.replace(/[\u0000-\u001f\u007f]/g, '').replace(/\s+/g, ' ').trim();
  if (!cleaned) return 'Bellwood Runner';
  return cleaned.slice(0, MAX_PLAYER_NAME_LENGTH);
}

function sanitizeDate(raw: unknown): string {
  if (typeof raw === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(raw)) {
    return raw;
  }
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function sanitizeLeaderboardEntry(
  raw: unknown,
  fallbackId?: string
): LeaderboardEntry | null {
  if (!raw || typeof raw !== 'object') return null;
  const candidate = raw as Record<string, unknown>;

  if (
    typeof candidate.score !== 'number' ||
    !Number.isFinite(candidate.score) ||
    candidate.score < 0
  ) {
    return null;
  }
  if (
    typeof candidate.distance !== 'number' ||
    !Number.isFinite(candidate.distance) ||
    candidate.distance < 0
  ) {
    return null;
  }
  if (typeof candidate.hero !== 'string' || !VALID_HEROES.has(candidate.hero as HeroForm)) {
    return null;
  }

  const id =
    typeof candidate.id === 'string' && candidate.id.trim().length > 0
      ? candidate.id.trim().slice(0, 64)
      : fallbackId;
  if (!id) return null;

  const mode: LeaderboardMode | undefined =
    candidate.mode === 'daily'
      ? 'daily'
      : candidate.mode === 'standard'
        ? 'standard'
        : undefined;
  const challengeDate =
    mode === 'daily' &&
    typeof candidate.challengeDate === 'string' &&
    /^\d{4}-\d{2}-\d{2}$/.test(candidate.challengeDate)
      ? candidate.challengeDate
      : undefined;

  const clean: LeaderboardEntry = {
    id,
    playerName: sanitizePlayerName(candidate.playerName),
    score: Math.min(MAX_SAFE_STAT, Math.floor(candidate.score)),
    distance: Math.min(MAX_SAFE_STAT, Math.floor(candidate.distance)),
    hero: candidate.hero as HeroForm,
    date: sanitizeDate(candidate.date),
  };
  if (mode) clean.mode = mode;
  if (challengeDate) clean.challengeDate = challengeDate;
  return clean;
}

/**
 * Dual-lane deterministic checksum over serialized entries.
 * NOTE: Client-side localStorage cannot enforce true cryptographic security against
 * a user who inspects source code; this signature provides tamper-evidence and
 * corruption detection against casual edits. Authoritative anti-cheat requires a backend.
 */
function computeIntegritySignature(entries: readonly LeaderboardEntry[]): string {
  const payload = `${INTEGRITY_SALT}:${JSON.stringify(entries)}`;
  let h1 = 0x811c9dc5;
  let h2 = 0x9e3779b9;
  for (let i = 0; i < payload.length; i++) {
    const ch = payload.charCodeAt(i);
    h1 ^= ch;
    h1 = Math.imul(h1, 0x01000193) >>> 0;
    h2 ^= (ch + i) & 0xff;
    h2 = Math.imul(h2 ^ (h2 >>> 13), 0x85ebca6b) >>> 0;
  }
  return `${h1.toString(16).padStart(8, '0')}${h2.toString(16).padStart(8, '0')}`;
}

function createEntryId(): string {
  if (typeof globalThis.crypto?.randomUUID === 'function') {
    return globalThis.crypto.randomUUID();
  }
  return `${Date.now()}-${Math.floor(Math.random() * 1_000_000)}`;
}

function sortAndTrimEntries(entries: LeaderboardEntry[]): LeaderboardEntry[] {
  const deduped = new Map<string, LeaderboardEntry>();
  for (const item of entries) {
    if (!deduped.has(item.id)) {
      deduped.set(item.id, item);
    }
  }
  return Array.from(deduped.values())
    .sort((a, b) => {
      if (b.score !== a.score) return b.score - a.score;
      if (b.distance !== a.distance) return b.distance - a.distance;
      return b.date.localeCompare(a.date);
    })
    .slice(0, MAX_LEADERBOARD_ENTRIES);
}

// TODO: Optional remote backend — swap LocalLeaderboardProvider for a Firebase Firestore
// or Supabase provider when user accounts / global leaderboards are configured.
// Example:
//   export class FirestoreLeaderboardProvider implements LeaderboardProvider { ... }
//   export class SupabaseLeaderboardProvider implements LeaderboardProvider { ... }

export class LocalLeaderboardProvider implements LeaderboardProvider {
  private writeQueue: Promise<void> = Promise.resolve();

  private readVerifiedEntries(): LeaderboardEntry[] {
    try {
      const raw = safeGetItem(LOCAL_LEADERBOARD_KEY);
      if (!raw) return [];
      const parsed: unknown = JSON.parse(raw);

      // Migrate legacy v1 plain array format cleanly
      if (Array.isArray(parsed)) {
        const migrated: LeaderboardEntry[] = [];
        for (let i = 0; i < parsed.length; i++) {
          const item = sanitizeLeaderboardEntry(parsed[i], `legacy-${i}`);
          if (item) migrated.push(item);
        }
        return sortAndTrimEntries(migrated);
      }

      if (!parsed || typeof parsed !== 'object') return [];
      const env = parsed as Partial<SignedLeaderboardEnvelope>;
      if (env.v !== ENVELOPE_VERSION || !Array.isArray(env.entries) || typeof env.sig !== 'string') {
        return [];
      }

      const sanitized: LeaderboardEntry[] = [];
      for (const rawItem of env.entries) {
        const clean = sanitizeLeaderboardEntry(rawItem);
        if (!clean) {
          // Reject tampered or schema-invalid entry lists
          return [];
        }
        sanitized.push(clean);
      }

      if (computeIntegritySignature(sanitized) !== env.sig) {
        return [];
      }

      return sortAndTrimEntries(sanitized);
    } catch {
      return [];
    }
  }

  private writeSignedEntries(entries: LeaderboardEntry[]): void {
    const sorted = sortAndTrimEntries(entries);
    const envelope: SignedLeaderboardEnvelope = {
      v: ENVELOPE_VERSION,
      entries: sorted,
      sig: computeIntegritySignature(sorted),
    };
    safeSetItem(LOCAL_LEADERBOARD_KEY, JSON.stringify(envelope));
  }

  private withCrossTabLock(fn: () => Promise<void> | void): Promise<void> {
    const runTask = async () => {
      const locksApi = typeof navigator !== 'undefined' ? navigator.locks : undefined;
      if (locksApi && typeof locksApi.request === 'function') {
        await locksApi.request(LEADERBOARD_LOCK_NAME, async () => {
          await fn();
        });
      } else {
        await fn();
      }
    };

    const nextOp = this.writeQueue.then(runTask, runTask);
    this.writeQueue = nextOp.catch(() => {});
    return nextOp;
  }

  public async submit(entry: Omit<LeaderboardEntry, 'id'>): Promise<void> {
    const newEntry = sanitizeLeaderboardEntry(
      { ...entry, id: createEntryId() },
      undefined
    );
    if (!newEntry) return;

    await this.withCrossTabLock(() => {
      // Re-read inside the serialized lock so concurrent submissions merge cleanly
      const existing = this.readVerifiedEntries();
      this.writeSignedEntries([...existing, newEntry]);
    });
  }

  public async top(limit: number, options?: LeaderboardFilterOptions): Promise<LeaderboardEntry[]> {
    const safeLimit =
      typeof limit === 'number' && Number.isFinite(limit) ? Math.max(1, Math.floor(limit)) : 10;
    let entries = this.readVerifiedEntries();
    if (options?.mode === 'daily') {
      entries = entries.filter(
        (e) =>
          e.mode === 'daily' &&
          (!options.challengeDate || (e.challengeDate ?? e.date) === options.challengeDate)
      );
    } else if (options?.mode === 'standard') {
      entries = entries.filter((e) => e.mode !== 'daily');
    }
    return entries.slice(0, safeLimit);
  }
}

export const defaultLeaderboardProvider: LeaderboardProvider = new LocalLeaderboardProvider();
