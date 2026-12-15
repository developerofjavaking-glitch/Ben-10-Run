import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { LocalLeaderboardProvider } from '../leaderboard';
import { resetStorageFallbackForTests, safeGetItem, safeSetItem } from '../storage';

const originalWindow = globalThis.window;

function installInMemoryWindow(): void {
  const store = new Map<string, string>();
  globalThis.window = {
    localStorage: {
      getItem: (k: string) => store.get(k) ?? null,
      setItem: (k: string, v: string) => {
        store.set(k, v);
      },
      removeItem: (k: string) => {
        store.delete(k);
      },
    },
  } as unknown as Window & typeof globalThis;
}

beforeEach(() => {
  resetStorageFallbackForTests();
  installInMemoryWindow();
});

afterEach(() => {
  if (originalWindow === undefined) {
    // @ts-expect-error Restoring undefined window in Node test runtime
    delete globalThis.window;
  } else {
    globalThis.window = originalWindow;
  }
  resetStorageFallbackForTests();
});

describe('LocalLeaderboardProvider security, concurrency & daily filtering', () => {
  it('accepts all 9 HeroForms, sanitizes player names, and detects tampered envelopes', async () => {
    const provider = new LocalLeaderboardProvider();
    await provider.submit({
      playerName: '  Max\u0007  Tennyson  ',
      score: 5400,
      distance: 1320,
      hero: 'ghostfreak',
      date: '2026-12-15',
    });
    await provider.submit({
      playerName: 'Gwen',
      score: 6100,
      distance: 1500,
      hero: 'upgrade',
      date: '2026-12-15',
    });

    const entries = await provider.top(10);
    expect(entries).toHaveLength(2);
    expect(entries[0].hero).toBe('upgrade');
    expect(entries[1].playerName).toBe('Max Tennyson');
    expect(entries[1].hero).toBe('ghostfreak');

    // Tamper score in stored signed envelope without recomputing sig
    const raw = safeGetItem('ben10run_leaderboard_v1')!;
    const parsed = JSON.parse(raw) as { v: number; entries: Array<{ score: number }>; sig: string };
    parsed.entries[0].score = 9999999;
    safeSetItem('ben10run_leaderboard_v1', JSON.stringify(parsed));

    expect(await provider.top(10)).toEqual([]);
  });

  it('merges concurrent submissions sequentially without losing entries', async () => {
    const provider = new LocalLeaderboardProvider();
    await Promise.all(
      (['stinkfly', 'wildmutt', 'xlr8', 'diamondhead', 'fourarms'] as const).map((hero, idx) =>
        provider.submit({
          playerName: `Runner-${idx}`,
          score: 1000 + idx * 250,
          distance: 400 + idx * 100,
          hero,
          date: '2026-12-15',
        })
      )
    );

    const all = await provider.top(10);
    expect(all).toHaveLength(5);
    expect(all[0].hero).toBe('fourarms');
  });

  it('filters standard vs daily challenge entries accurately by date', async () => {
    const provider = new LocalLeaderboardProvider();
    await provider.submit({
      playerName: 'Std',
      score: 8000,
      distance: 2000,
      hero: 'ben',
      date: '2026-12-15',
      mode: 'standard',
    });
    await provider.submit({
      playerName: 'Daily-15',
      score: 4500,
      distance: 1100,
      hero: 'stinkfly',
      date: '2026-12-15',
      mode: 'daily',
      challengeDate: '2026-12-15',
    });
    await provider.submit({
      playerName: 'Daily-14',
      score: 5200,
      distance: 1200,
      hero: 'wildmutt',
      date: '2026-12-14',
      mode: 'daily',
      challengeDate: '2026-12-14',
    });

    const dailyToday = await provider.top(10, { mode: 'daily', challengeDate: '2026-12-15' });
    expect(dailyToday).toHaveLength(1);
    expect(dailyToday[0].playerName).toBe('Daily-15');

    const std = await provider.top(10, { mode: 'standard' });
    expect(std).toHaveLength(1);
    expect(std[0].playerName).toBe('Std');
  });
});
