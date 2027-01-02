// months_v669.mjs — v6.69 (D-103; docs/SCOPE_D103_CONTRIB_MONTHS.md, FD-1 (a)): how many months of planned contributions a plan still has to come, written once for the
// suites' own models. Through v6.68 every projection but the Monte Carlo counted whole years, the retirement year less the plan's; from v6.69 it counts the months from the
// plan's own (included) to the December before that year, and a yearly bonus by the share of its January–March quarter still to come. A helper, not a suite: it never reads
// the app. `t132` holds the rule itself, against the Monte Carlo's own contributions. An array of tags, so the registrar widens it each release.
export const countsMonths = VER => ["v669", "v670", "v671", "v672", "v673", "v674", "v675", "v676"].includes(VER);
export const contribMonths = (VER, toYr, asOfYr, asOfMo) => countsMonths(VER) ? Math.max(0, (toYr - asOfYr) * 12 - (asOfMo - 1)) : 12 * Math.max(0, toYr - asOfYr);
export const contribBonuses = (VER, toYr, asOfYr, asOfMo) => { const n = Math.max(0, toYr - asOfYr); return !countsMonths(VER) ? n : n > 0 ? n - 1 + Math.max(0, 4 - asOfMo) / 3 : 0; };
// a later-retiring spouse's year `yr`: twelve months, or from v6.69 the months left in the plan's own year
export const contribMonthsIn = (VER, yr, asOfYr, asOfMo) => yr < asOfYr ? 0 : countsMonths(VER) && yr === asOfYr ? 13 - asOfMo : 12;
// the example as it ships: dated April 2026, retiring January 2029, $2,500 and $350 a month pre-tax
export const exampleMonths = VER => contribMonths(VER, 2029, 2026, 4);   // 36 through v6.68, 33 from v6.69
