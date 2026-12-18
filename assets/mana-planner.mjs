import { choose } from './probability.mjs';

// Five disjoint groups. Each source provides at most one unit of mana;
// an A/B source can pay for either color, not both at the same time.
export function manaOutcome({ a, b, dual, other, needA, needB, generic }) {
  const total = a + b + dual + other;
  if (total < needA + needB + generic) return 'shortTotal';
  const shortageA = Math.max(0, needA - a);
  const shortageB = Math.max(0, needB - b);
  return shortageA + shortageB > dual ? 'shortColors' : 'ready';
}

export function manaOdds(input) {
  const { deck, seen, a, b, dual, other, needA, needB, generic } = input;
  const values = [deck, seen, a, b, dual, other, needA, needB, generic];
  if (!values.every(Number.isInteger) || values.some(n => n < 0) ||
      deck < 1 || deck > 500 || seen > Math.min(deck, 30) ||
      a + b + dual + other > deck || needA + needB + generic > 30) {
    throw new RangeError('Use whole numbers: library 1–500, cards seen up to 30 and no more than the library, source groups within the library, and cost up to 30.');
  }
  const remaining = deck - a - b - dual - other;
  const denominator = choose(deck, seen);
  const probabilities = { ready: 0, shortTotal: 0, shortColors: 0 };
  // Precompute combinations to avoid repeating arithmetic inside the loops.
  const tables = [a, b, dual, other, remaining].map(size =>
    Array.from({ length: seen + 1 }, (_, k) => choose(size, k)));
  for (let i = 0; i <= Math.min(a, seen); i++) {
    for (let j = 0; j <= Math.min(b, seen - i); j++) {
      for (let k = 0; k <= Math.min(dual, seen - i - j); k++) {
        for (let l = 0; l <= Math.min(other, seen - i - j - k); l++) {
          const m = seen - i - j - k - l;
          if (m > remaining) continue;
          const weight = tables[0][i] * tables[1][j] * tables[2][k] * tables[3][l] * tables[4][m] / denominator;
          const outcome = manaOutcome({a:i,b:j,dual:k,other:l,needA,needB,generic});
          probabilities[outcome] += weight;
        }
      }
    }
  }
  return probabilities;
}
