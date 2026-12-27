// aca_oracle.mjs — the marketplace premium credit, and the income limit's draw, written here from the law and from arithmetic; nothing is read from the app.
// v6.65 (D-93, D-94). Read by t128. Asserts nothing itself.
//   Poverty guidelines: HHS/ASPE, 48 contiguous states — 2025: $15,650 + $5,500 a person; 2026: $15,960 + $5,680. A coverage year uses the year before's; past
//   2026 they grow at the plan's inflation (CPI-U, 42 U.S.C. §9902(2)).
//   Applicable percentages: Rev. Proc. 2025-25 (coverage year 2026) and 2026-26 §3.01 (2027, held for later years); the enhanced scenario's from Rev. Proc. 2021-36.
//   The credit: 26 U.S.C. §36B(b)(2) — the benchmark premium less the applicable percentage of household income; none under 100% of the guideline and, under current
//   law, none over 400%. The household is the people on the return: from the year after a first death, one fewer.
const T26 = [[1.33, 2.10, 2.10], [1.5, 3.14, 4.19], [2, 4.19, 6.60], [2.5, 6.60, 8.44], [3, 8.44, 9.96], [4, 9.96, 9.96]];
const T27 = [[1.33, 2.15, 2.15], [1.5, 3.23, 4.30], [2, 4.30, 6.78], [2.5, 6.78, 8.66], [3, 8.66, 10.22], [4, 10.22, 10.22]];
const ENH = [[1.5, 0, 0], [2, 0, 2], [2.5, 2, 4], [3, 4, 6], [4, 6, 8.5]];
export function guideline(covYear, people, i) {
  const g = covYear - 1, [b, p, y] = g <= 2025 ? [15650, 5500, 2025] : [15960, 5680, 2026];
  return (b + p * (people - 1)) * (g > y ? (1 + i) ** (g - y) : 1);
}
export function credit(income, covYear, people, benchmark, i, enhanced = false) {
  const r = income / guideline(covYear, people, i); if (r < 1 || (!enhanced && r > 4)) return 0;
  let pct = 8.5, lo = 0; if (!(enhanced && r >= 4)) for (const [hi, a, b] of enhanced ? ENH : covYear >= 2027 ? T27 : T26) { if (r < hi || hi === 4) { pct = a + (b - a) * (r - lo) / (hi - lo); break; } lo = hi; }
  return Math.max(0, benchmark - pct / 100 * income);
}
// who is on the marketplace in a year: retired by their own year, and turning less than 65 in it; after the first death, the younger of the two
export function people65(yr, q) {
  const a = yr >= q.retA && yr - q.dobA < 65, b = !q.single && yr >= Math.max(q.retA, q.retB) && yr - q.dobB < 65;
  return q.single ? +a : yr >= q.death1 ? +(q.dobB > q.dobA ? b : a) : +a + +b;
}
// The year's facts: q = { premium, size, single, retA, retB, dobA, dobB, death1, asOf, i, cushion, enhanced }
export function year(yr, q) {
  const n = people65(yr, q); if (!n || !(q.premium > 0)) return null;
  const size = Math.max(1, (q.size || (q.single ? 1 : 2)) - (!q.single && yr > q.death1 ? 1 : 0)), t = yr - q.asOf, g = guideline(yr, size, q.i);
  const bench = 12 * q.premium * (1 + q.i + 0.02) ** t * (q.single ? 1 : n / 2), line = q.enhanced ? Infinity : 4 * g;
  return { n, size, g, bench, line, limit: Math.max(g, line - Math.max(5, q.cushion * (1 + q.i) ** t)), k: (1 + q.i) ** t, credit: x => credit(x, yr, size, bench, q.i, q.enhanced) };
}
// The held draw in closed form. The usual draw's pre-tax dollars (C), the after-tax dollars still there (N) whose sale adds `g` of gain a dollar, the Roth still there
// (R), and the counted income above the limit (over). x after-tax and y Roth dollars replace x + y pre-tax ones: x(1 − g) + y = over, as much of it after-tax as fits.
export function swap({ over, C, N, R, g }) {
  if (over <= 0) return { x: 0, y: 0 };
  let x = Math.min(N, over / (1 - g)); if (g > 0) x = Math.min(x, (C - over) / g);   // x + y ≤ C
  const y = over - x * (1 - g);
  return x < -1e-9 || y > R + 1e-9 || x + y > C + 1e-9 ? null : { x, y };
}
