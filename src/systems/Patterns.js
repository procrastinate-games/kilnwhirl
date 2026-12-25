import { MARK_COUNT } from '../core/Constants.js';

// Adjacent plates meet on the same lane. Bookend each route with a switch
// so even at these seams there are at most two of either lane in a row.
const routes = [];
for (let mask = 0; mask < 2 ** MARK_COUNT; mask++) {
  const lanes = Array.from({ length: MARK_COUNT }, (_, i) => (mask >> i) & 1);
  if (lanes[0] === lanes[1] || lanes.at(-2) === lanes.at(-1)) continue;
  if (lanes.some((lane, i) => lane === lanes[i - 1] && lane === lanes[i - 2])) continue;
  routes.push(lanes);
}

export function pattern(seed, firstLane, previous = []) {
  const choices = routes.filter(route => route[0] === firstLane &&
    route.some((lane, i) => lane !== previous[i]?.lane));
  const route = choices[Math.floor(seed / 2 ** 32 * choices.length)];
  return route.map((lane, i) => ({ lane, at: (i + 0.5) / MARK_COUNT, result: null }));
}
