export const SIZE = 1080;
export const EPSILON_MS = 1e-7;
export const STORAGE_KEY = 'pg:kilnwhirl:';
export const START_LANE = 1;
export const MARK_COUNT = 6;
export const MAX_MULTIPLIER = 5;
export const HIT_POINTS = 100;
export const NOTICE_MS = { fire: 820, hit: 420, miss: 690 };
export const STREAKS = [5, 10, 25, 50, 75, 90];

const TIER_MS = 30_000;
const LAPS_PER_TIER = [4, 5, 6];
export const DURATION = TIER_MS * LAPS_PER_TIER.length;
export const PLATES = LAPS_PER_TIER.flatMap((count, tier) => {
  const ms = TIER_MS / count;
  return Array.from({ length: count }, (_, i) => ({
    tier: tier + 1,
    start: tier * TIER_MS + i * ms,
    ms,
  }));
});
