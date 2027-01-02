// tables_v649.mjs — v6.49 (docs/SCOPE_TY2027_REFRESH_V633_V634.md; the 2027 tax figures): the published tables the suites' own models need,
// TYPED HERE from their documents, never read from the app, and the rule that picks one for a year (DT-2, revised) — written from the scope.
//
//   2026: IRS Rev. Proc. 2025-32; IRS Notice 2025-67; SSA (wage base); CMS, 2026 Medicare Parts A & B Premiums and Deductibles.
//   2027: IRS Rev. Proc. 2026-35 (§3.01 Tables 1 and 3, §3.03, §3.11, §3.15); IRS Notice 2026-66; SSA ($192,300); CMS, 2027 Medicare Parts A
//         & B Premiums and Deductibles (17 Nov 2026) == SSA POMS HI 01101.020 §B — every figure read at the source on 2026-12-07.
//
// A year reads its own table when the build holds one, the newest held table before it indexed forward from that table's year, and the
// oldest table deflated before every held one. Through v6.48 only 2026 is held; from v6.49, 2026 and 2027. The §1(f)(3) family indexes at
// C-CPI-U (i − 0.25 point), the IRMAA tiers, surcharges and the wage base at CPI-U (i); IRMAA's top tier is frozen through 2027 and indexed
// after from the later of 2027 and its table's year (BBA-2018 §53114). `i` is the plan's inflation, which the caller reads from the scenario
// table (units_v630.mjs `planInflation`).
//
// A suite asks `holds2027(VER)` per leg; V649_TAGS is an array, so the registration tool widens it each release. No tag (null or undefined)
// is the current leg — the convention of the suites that run only the build under test (t7, t8, t13, t15, t17, t18: `app_testable.mjs` or
// `dom_bundle.cjs`) — and from v6.49 the current build holds 2027.
export const V649_TAGS = ["v649", "v650", "v651", "v652", "v653", "v654", "v655", "v656", "v657", "v658", "v659", "v660", "v661", "v662", "v663", "v664", "v665", "v666", "v667", "v668", "v669", "v670", "v671", "v672", "v673", "v674", "v675", "v676"];
export const holds2027 = VER => VER == null || V649_TAGS.includes(VER);
export const TOP_FROZEN = 2027;

export const IRMAA_T = {
  2026: { SGL: [109000, 137000, 171000, 205000, 500000, Infinity], MFJ: [218000, 274000, 342000, 410000, 750000, Infinity],
          SUR: [0, 1150, 2880, 4620, 6360, 6940] },
  // SUR = (Part B add-on + Part D) × 12, to $10 — B add-ons 83.70 / 209.40 / 335.00 / 460.60 / 502.40 (totals less the $209.40 standard
  // premium), Part D 15.40 / 39.70 / 64.00 / 88.30 / 96.40. The same rule gives 2026's row from CMS's 2026 monthlies (t99 A-5).
  2027: { SGL: [112000, 141000, 177000, 212000, 500000, Infinity], MFJ: [224000, 282000, 354000, 424000, 750000, Infinity],
          SUR: [0, 1190, 2990, 4790, 6590, 7190] },
};
const RATES = [0.10, 0.12, 0.22, 0.24, 0.32, 0.35, 0.37];
const br = tops => [...tops, Infinity].map((u, k) => [RATES[k], u]);
export const FED_T = {
  2026: { STD: { S: 16100, M: 32200 }, SR: { S: 2050, M: 1650 },
          BR: { S: br([12400, 50400, 105700, 201775, 256225, 640600]), M: br([24800, 100800, 211400, 403550, 512450, 768700]) },
          LT: { S: [[0, 49450], [0.15, 545500], [0.20, Infinity]], M: [[0, 98900], [0.15, 613700], [0.20, Infinity]] },
          AMT_EX: { S: 90100, M: 140200 }, AMT_PH: { S: 500000, M: 1000000 }, AMT28: 244500, QCD: 111000, L402G: 24500 },
  2027: { STD: { S: 16600, M: 33200 }, SR: { S: 2100, M: 1700 },
          BR: { S: br([12800, 52025, 109125, 208325, 264550, 661375]), M: br([25600, 104050, 218250, 416650, 529100, 793650]) },
          LT: { S: [[0, 51050], [0.15, 563200], [0.20, Infinity]], M: [[0, 102100], [0.15, 633600], [0.20, Infinity]] },
          AMT_EX: { S: 93000, M: 144700 }, AMT_PH: { S: 515950, M: 1031900 }, AMT28: 252500, QCD: 114000, L402G: 25500 },
};
export const WAGE_T = { 2026: 184500, 2027: 192300 };

// The table year a calendar (or premium, or coverage) year reads on a build.
export const tableYearOn = (VER, yr) => holds2027(VER) && yr >= 2027 ? 2027 : 2026;

// IRMAA: thresholds and per-person surcharges in the premium year's own dollars, and the tier (≤ for tiers 1–4, ≥ at the top).
export function irmaaModel(VER, i) {
  const ty = py => tableYearOn(VER, py);
  const thr = (single, k, py) => {
    const u = (single ? IRMAA_T[ty(py)].SGL : IRMAA_T[ty(py)].MFJ)[k];
    if (!Number.isFinite(u)) return u;
    const exp = k === 4 ? Math.max(0, py - Math.max(TOP_FROZEN, ty(py))) : py - ty(py);
    return u * Math.pow(1 + i, exp);
  };
  const tier = (magi, single, py) => { for (let k = 0; k < 6; k++) { const t = thr(single, k, py); if (k === 4 ? magi < t : magi <= t) return k; } return 5; };
  const sur = (k, py) => IRMAA_T[ty(py)].SUR[k] * Math.pow(1 + i, py - ty(py));
  return { ty, thr, tier, sur };
}

// The federal §1(f)(3) family for a tax year: the table's figure × (1 + i − 0.25 pt)^(yr − its year). Deductions rounded to the dollar, as the
// IRS tables are (and as the engines do); bracket and LTCG tops unrounded, as the engines index them.
export function fedModel(VER, i) {
  const ty = yr => tableYearOn(VER, yr);
  const ix = yr => Math.pow(1 + i - 0.0025, yr - ty(yr));
  const T = yr => FED_T[ty(yr)];
  const st = single => single ? "S" : "M";
  return {
    ty, ix,
    std: (single, yr) => Math.round(T(yr).STD[st(single)] * ix(yr)),
    extra: (single, yr) => Math.round(T(yr).SR[st(single)] * ix(yr)),
    brackets: (single, yr) => T(yr).BR[st(single)].map(([r, u]) => [r, u === Infinity ? u : u * ix(yr)]),
    ltcg: (single, yr) => T(yr).LT[st(single)].map(([r, u]) => [r, u === Infinity ? u : u * ix(yr)]),
    qcd: yr => T(yr).QCD * ix(yr),
  };
}
export const wageBaseOn = (VER, yr, i) => WAGE_T[tableYearOn(VER, yr)] * Math.pow(1 + i, yr - tableYearOn(VER, yr));
