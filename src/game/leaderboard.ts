import { HeroForm } from './characterModels';
import { safeGetItem, safeSetItem } from './storage';

export interface LeaderboardEntry {
  id: string;
  playerName: string;
  score: number;
  distance: number;
  hero: HeroForm;
  date: string;
}

export interface LeaderboardProvider {
  submit: (entry: Omit<LeaderboardEntry, 'id'>) => Promise<void>;
  top: (limit: number) => Promise<LeaderboardEntry[]>;
}

const LOCAL_LEADERBOARD_KEY = 'ben10run_leaderboard_v1';

// TODO: Optional remote backend — swap LocalLeaderboardProvider for a Firebase Firestore
// or Supabase provider when user accounts / global leaderboards are configured.
// Example:
//   export class FirestoreLeaderboardProvider implements LeaderboardProvider { ... }
//   export class SupabaseLeaderboardProvider implements LeaderboardProvider { ... }

export class LocalLeaderboardProvider implements LeaderboardProvider {
  public async submit(entry: Omit<LeaderboardEntry, 'id'>): Promise<void> {
    const existing = await this.top(20);
    const next: LeaderboardEntry[] = [
      ...existing,
      {
        ...entry,
        id: `${Date.now()}-${Math.floor(Math.random() * 10000)}`,
      },
    ]
      .sort((a, b) => b.score - a.score)
      .slice(0, 20);

    safeSetItem(LOCAL_LEADERBOARD_KEY, JSON.stringify(next));
  }

  public async top(limit: number): Promise<LeaderboardEntry[]> {
    try {
      const raw = safeGetItem(LOCAL_LEADERBOARD_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw) as LeaderboardEntry[];
      if (!Array.isArray(parsed)) return [];
      return parsed
        .filter((item) => item && typeof item.score === 'number')
        .sort((a, b) => b.score - a.score)
        .slice(0, Math.max(1, limit));
    } catch {
      return [];
    }
  }
}

export const defaultLeaderboardProvider: LeaderboardProvider = new LocalLeaderboardProvider();
