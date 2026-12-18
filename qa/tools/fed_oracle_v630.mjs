// fed_oracle_v630.mjs — v6.30 (D-60; docs/SCOPE_D60_DOLLAR_UNITS_V630.md): an INDEPENDENT federal-income-tax computation for one Engine B
// row, written from the statutes, never from the app's code. It takes the row's income legs as INPUTS (pension, work, the taxable RMD, the
// conversion, the drawdown bridge's ordinary draw, other ordinary streams, qualified dividends, realized gains, benefits — as the t19
// ledger takes Engine D's draws) and computes, in the row's own year's dollars:
//   · taxable Social Security by 26 U.S.C. §86 (hand_86.mjs, the statute oracle) on the year's filing status;
//   · the standard deduction (§63(c)) and the age-65 extra (§63(f)) — Rev. Proc. 2025-32 (2026), Rev. Proc. 2026-35 (2027, v6.49) — rounded
//     to the dollar, as the IRS tables are;
//   · ordinary tax on the brackets and the LTCG stack (§1(h)) on the 0/15/20 bands, all indexed at §1(f)(3)'s chained CPI-U, modelled
//     as the plan's inflation less 0.25 points (CBO, 12 December 2024), from the year of the table used.
// Filing: joint through the first death year, Single after it (IRS Pub. 501); a Single survivor counts only their own age. Out of scope
// (the caller's household must not need them): the temporary OBBBA senior bonus (2025–2028), AMT, NIIT. Used by t40 and t42.
import { existsSync } from "fs";
const _here = new URL(".", import.meta.url);
const _o = [new URL("./hand_86.mjs", _here), new URL("../hand_86.mjs", _here)].find(u => existsSync(u));
const { statute86 } = await import(_o.href);

const BR = { M: [[0.10, 24800], [0.12, 100800], [0.22, 211400], [0.24, 403550], [0.32, 512450], [0.35, 768700], [0.37, Infinity]],
             S: [[0.10, 12400], [0.12, 50400], [0.22, 105700], [0.24, 201775], [0.32, 256225], [0.35, 640600], [0.37, Infinity]] };   // §2.01
const LT = { M: [[0, 98900], [0.15, 613700], [0.20, Infinity]], S: [[0, 49450], [0.15, 545500], [0.20, Infinity]] };                     // §2.03
const STD = { M: 32200, S: 16100 }, SR = { M: 1650, S: 2050 };                                                                           // §2.15
// v6.49: IRS Rev. Proc. 2026-35 (taxable years beginning in 2027), §3.01 Tables 1 and 3, §3.03, §3.15 — typed from the document.
const BR27 = { M: [[0.10, 25600], [0.12, 104050], [0.22, 218250], [0.24, 416650], [0.32, 529100], [0.35, 793650], [0.37, Infinity]],
               S: [[0.10, 12800], [0.12, 52025], [0.22, 109125], [0.24, 208325], [0.32, 264550], [0.35, 661375], [0.37, Infinity]] };
const LT27 = { M: [[0, 102100], [0.15, 633600], [0.20, Infinity]], S: [[0, 51050], [0.15, 563200], [0.20, Infinity]] };
const STD27 = { M: 33200, S: 16600 }, SR27 = { M: 1700, S: 2100 };

// i: the plan's inflation; tl: { dobA:{year}, dobB:{year}, lifeExpA, lifeExpB, single }; asOf: the 2026 table's base year (2026) — the year
// it was published for, NOT the plan's as-of date (v6.33, D-67: t96 §D passes 2026 for a plan dated 2027). newest (v6.49): the newest table
// the build under test holds — 2026 through v6.48, 2027 from v6.49 — passed by the CALLER per leg, never read from the app. With 2027, a
// row of 2027 or later uses the 2027 table indexed from 2027; an earlier row the 2026 table as before. Omitted, the oracle is v6.48's.
export function makeFedOracle(i, tl, asOf = 2026, newest = 2026) {
  if (newest !== 2026 && newest !== 2027) throw new Error(`makeFedOracle: no typed table for ${newest}`);
  const use27 = yr => newest === 2027 && yr >= 2027;
  const IX = yr => Math.pow(1 + i - 0.0025, yr - (use27(yr) ? 2027 : asOf));
  const BRy = yr => use27(yr) ? BR27 : BR, LTy = yr => use27(yr) ? LT27 : LT, STDy = yr => use27(yr) ? STD27 : STD, SRy = yr => use27(yr) ? SR27 : SR;
  const prog = (ti, tbl, yr) => { let t = 0, p = 0; for (const [r, u0] of tbl) { const u = u0 === Infinity ? Infinity : u0 * IX(yr); if (ti <= p) break; t += (Math.min(ti, u) - p) * r; p = u; } return t; };
  const d1 = tl.single ? Infinity : Math.min(tl.dobA.year + tl.lifeExpA, tl.dobB.year + tl.lifeExpB);
  const survA = tl.dobA.year + tl.lifeExpA >= tl.dobB.year + tl.lifeExpB;
  return (r) => {
    const single = !!tl.single || r.yr > d1, st = single ? "S" : "M";
    const other = r.pen_y + r.work_y + r.rmdTax_y + r.conv_y + r.ordDraw_y + (r.otherOrd_y || 0), pref = (r.div_y || 0) + (r.capGains_y || 0);
    const ssT = statute86(r.ssA_y + r.ssB_y, other + pref, !single);
    const n65 = tl.single ? (r.ageA >= 65 ? 1 : 0) : single ? ((survA ? r.ageA : r.ageB) >= 65 ? 1 : 0) : (r.ageA >= 65 ? 1 : 0) + (r.ageB >= 65 ? 1 : 0);
    const ded = Math.round(STDy(r.yr)[st] * IX(r.yr)) + n65 * Math.round(SRy(r.yr)[st] * IX(r.yr));
    const ord = other + ssT, tiO = Math.max(0, ord - ded), tiAll = Math.max(0, ord + pref - ded);
    const B_ = BRy(r.yr)[st], L_ = LTy(r.yr)[st];
    return { fed: prog(tiO, B_, r.yr), cg: prog(tiAll, L_, r.yr) - prog(tiO, L_, r.yr), magi: ord + pref, ssT, ded };
  };
}
