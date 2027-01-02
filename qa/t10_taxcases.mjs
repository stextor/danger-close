// t10 — SECTION C / PHASE 2A: FEDERAL CORE, dollar-exact against Engine A (runRothStrategies).
// Build under audit: v5.10.2 (md5 7ddda3585abb9dc2c40fa4fbfc46967a).
// Constants verified against IRS Rev. Proc. 2025-32 (IR-2025-103), IRC §1411 (NIIT), IRC §86 (SS).
// The engine accumulates EXACT per-year tax and Math.round()s the reported total once (L3640),
// so expected values are Math.round(exact) — the engine's whole-dollar output must equal the
// hand figure rounded to whole dollars. See FlawsToFix-v5_10_2-Phase2A.md appendix for longhand.
//
// HARNESS (D-1): single-year isolation. retireYr=horizonYr=asOfYr=2026 => one loop pass, so a
// strategy's totTax == that year's total tax. Neutralized so totTax == the federal figure tested:
//   streams: one {monthly:0} stream => spouseBWorkTaper() suppressed AND $0 added
//   state 0, no work (no FICA), income below AMT exemption, no MAGI two years prior (no IRMAA),
//   tradInit 0 => conv 0 for every policy (read strategy "none").
import { existsSync } from "fs";
import { join, dirname } from "path";
import { fileURLToPath } from "url";
import { createRequire } from "module";
import { d30Want, d30Recorder, d30Tax } from "./d30_ref.mjs";
// SCOPE_STATE_SET_SELECTOR §7.6 stage 1: the [BY DECISION v5.59] pins read the ONE shared phrase matcher.
const _HERE = dirname(fileURLToPath(import.meta.url));
const _SETS_PATH = [join(_HERE, "tools", "state_sets.cjs"), join(_HERE, "state_sets.cjs")].find(existsSync);
if (!_SETS_PATH) { console.log("t10 total: 0 passed, 1 failed\n  \u2717 tools/state_sets.cjs not found"); process.exit(1); }
const NOTE_MATCHER = createRequire(import.meta.url)(_SETS_PATH).NOTE_MATCHER;
let seed = 1;
Math.random = () => (seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648;
const VER = process.argv[2] || "v5102";
const g = (await import(`./app_${VER}.mjs`)).__g;
// v6.57: the state hand figures below are 2026 law, so a v6.57+ leg is asserted on the frozen 2026 rows; the shipped rows are held by t120.
if (g.STATE_RULES) (await import("./state_rows_2026.mjs")).hold2026(g.STATE_RULES(), VER);
g.setPortfolio({ positions: [], stateCode: null,
  incomeStreams: [{ monthly: 0, tax: "ordinary", owner: "A", startYear: 2000, endYear: 9999 }] });

let pass = 0, fail = 0; const fails = [];
const EPS = 0.01;
const T = (name, got, exp) => { const ok = Math.abs(got - exp) < EPS;
  if (ok) pass++; else { fail++; fails.push(`  ✗ ${name}: got ${got}  exp ${exp}  Δ ${(got-exp).toFixed(4)}`); } };
const R = Math.round;
// v6.00 (D-22 option 3 — docs/SCOPE_D22_BRACKETS_V600.md): ten states are taxed on their own bracket schedules from v6.00. A §2E hand case
// written as (v5.99's single rate × base) keeps its BASE — the exclusion arithmetic it exists to pin is unchanged — and on a bracket leg
// its expectation is that base on the state's schedule. `SCH` computes it here, independently of the app, from schedules transcribed from
// the same primary sources as t64 §A (only the four states §2E prices are needed). `TB` labels the bracket figure, so a passing line never
// claims "0.055 x ..." while asserting something else. A version LIST, so register_tag extends it each release.
const STB_LEGS = ["v600", "v601", "v602", "v603", "v604", "v605", "v606", "v607", "v608", "v609", "v610", "v611", "v612", "v613", "v614", "v615", "v616", "v617", "v618", "v619", "v620", "v621", "v622", "v623", "v624", "v625", "v626", "v627", "v628", "v629", "v630", "v631", "v632", "v633", "v634", "v635", "v636", "v637", "v638", "v639", "v640", "v641", "v642", "v643", "v644", "v645", "v646", "v647", "v648", "v649", "v650", "v651", "v652", "v653", "v654", "v655", "v656", "v657", "v658", "v659", "v660", "v661", "v662", "v663", "v664", "v665", "v666", "v667", "v668", "v669", "v670", "v671", "v672", "v673", "v674", "v675", "v676"], STB = STB_LEGS.includes(VER);
const _STB = { MS: [0.04, [[10000, 0], [null, 0.04]], [[10000, 0], [null, 0.04]]],
  NJ: [0.055, [[20000, .014], [35000, .0175], [40000, .035], [75000, .05525], [500000, .0637], [1000000, .0897], [null, .1075]],
              [[20000, .014], [50000, .0175], [70000, .0245], [80000, .035], [150000, .05525], [500000, .0637], [1000000, .0897], [null, .1075]]],
  VA: [0.0575, [[3000, .02], [5000, .03], [17000, .05], [null, .0575]], [[3000, .02], [5000, .03], [17000, .05], [null, .0575]]],
  WI: [0.053, [[15110, .035], [51950, .044], [332720, .053], [null, .0765]], [[20150, .035], [69260, .044], [443630, .053], [null, .0765]]] };
const SCH = (code, flat, single = false) => { if (!STB) return flat; const [r0, sg, jt] = _STB[code], x = flat / r0; let t = 0, lo = 0;
  for (const [u, r] of (single ? sg : jt)) { const hi = u === null ? Infinity : u; if (x <= lo) break; t += (Math.min(x, hi) - lo) * r; lo = hi; } return t; };
const TV = (name, got, before, after) => T(STB ? `${name} [v6.00: the same base on the state's own brackets -> $${(+after).toFixed(2)}]` : name, got, STB ? after : before);
const TB = (name, got, code, flat, single = false) => D30L ? TD(name, got, code, flat) : TV(name, got, flat, SCH(code, flat, single));
// v6.01 (D-22 batch 2 — docs/SCOPE_D22_BRACKETS_V601.md): seventeen more states move to their own schedules. The §2E pins that price one of
// them at its v6.00 single rate keep their BASE (the exclusion arithmetic each exists to pin) and, on the v6.01 leg, expect that base on the
// state's schedule — computed here, independently of the app, from t65 §A's transcription. Maryland adds its 3.30 % county tax on the same base
// (no pin here reaches its $350,000 capital-gains test). `TB2` labels the schedule figure. A version LIST.
const STB2_LEGS = ["v601", "v602", "v603", "v604", "v605", "v606", "v607", "v608", "v609", "v610", "v611", "v612", "v613", "v614", "v615", "v616", "v617", "v618", "v619", "v620", "v621", "v622", "v623", "v624", "v625", "v626", "v627", "v628", "v629", "v630", "v631", "v632", "v633", "v634", "v635", "v636", "v637", "v638", "v639", "v640", "v641", "v642", "v643", "v644", "v645", "v646", "v647", "v648", "v649", "v650", "v651", "v652", "v653", "v654", "v655", "v656", "v657", "v658", "v659", "v660", "v661", "v662", "v663", "v664", "v665", "v666", "v667", "v668", "v669", "v670", "v671", "v672", "v673", "v674", "v675", "v676"], STB2 = STB2_LEGS.includes(VER);
const _STB2 = { AL: [0.045, [[500, .02], [3000, .04], [null, .05]], [[1000, .02], [6000, .04], [null, .05]]],
  DE: [0.055, [[2000, 0], [5000, .022], [10000, .039], [20000, .048], [25000, .052], [60000, .0555], [null, .066]], [[2000, 0], [5000, .022], [10000, .039], [20000, .048], [25000, .052], [60000, .0555], [null, .066]]],
  MD: [0.075, [[1000, .02], [2000, .03], [3000, .04], [100000, .0475], [125000, .05], [150000, .0525], [250000, .055], [500000, .0575], [1000000, .0625], [null, .065]],
              [[1000, .02], [2000, .03], [3000, .04], [150000, .0475], [175000, .05], [225000, .0525], [300000, .055], [600000, .0575], [1200000, .0625], [null, .065]], 0.033],
  ME: [0.0715, [[27400, .058], [64850, .0675], [1000000, .0715], [null, .0915]], [[54850, .058], [129750, .0675], [1500000, .0715], [null, .0915]]],
  MT: [0.0565, [[47500, .047], [null, .0565]], [[95000, .047], [null, .0565]]],
  NM: [0.049, [[5500, .015], [16500, .032], [33500, .043], [66500, .047], [210000, .049], [null, .059]], [[8000, .015], [25000, .032], [50000, .043], [100000, .047], [315000, .049], [null, .059]]],
  RI: [0.05, [[82050, .0375], [186450, .0475], [1000000, .0599], [null, .0899]], [[82050, .0375], [186450, .0475], [1000000, .0599], [null, .0899]]] };
const SCH2 = (code, flat, single = false) => { if (!STB2) return flat; const [r0, sg, jt, loc = 0] = _STB2[code], x = flat / r0; let t = 0, lo = 0;
  for (const [u, r] of (single ? sg : jt)) { const hi = u === null ? Infinity : u; if (x <= lo) break; t += (Math.min(x, hi) - lo) * r; lo = hi; } return t + loc * x; };
const TV2 = (name, got, before, after) => T(STB2 ? `${name} [v6.01: the same base on the state's own brackets -> $${(+after).toFixed(2)}]` : name, got, STB2 ? after : before);
const TB2 = (name, got, code, flat, single = false) => D30L ? TD(name, got, code, flat) : TV2(name, got, flat, SCH2(code, flat, single));
// v6.02 (D-30 batch 1 — docs/SCOPE_D30_DEDUCTIONS_V602.md, DD-14): the 27 progressive states take their standard deductions, exemptions and
// personal credits. A §2E pin that prices one of them keeps its BASE (flat / its old single rate — the exclusion arithmetic it exists to pin)
// and on a D-30 leg expects that base after the state's deductions and credits, computed by qa/d30_ref.mjs (independent of the app) from the
// calculator's own record of the pinned call: its federal-AGI measure, filing status and ages. If the calculator built a different base the
// expectation is NaN and the pin FAILS — its claim about the base is kept, not re-derived. `S` in §2E records every call; TB / TB2 read the
// last one, which is the call that produced `got` (an argument evaluated before the wrapper runs). A version LIST.
const D30_LEGS = ["v602", "v603", "v604", "v605", "v606", "v607", "v608", "v609", "v610", "v611", "v612", "v613", "v614", "v615", "v616", "v617", "v618", "v619", "v620", "v621", "v622", "v623", "v624", "v625", "v626", "v627", "v628", "v629", "v630", "v631", "v632", "v633", "v634", "v635", "v636", "v637", "v638", "v639", "v640", "v641", "v642", "v643", "v644", "v645", "v646", "v647", "v648", "v649", "v650", "v651", "v652", "v653", "v654", "v655", "v656", "v657", "v658", "v659", "v660", "v661", "v662", "v663", "v664", "v665", "v666", "v667", "v668", "v669", "v670", "v671", "v672", "v673", "v674", "v675", "v676"], D30L = D30_LEGS.includes(VER);
const D30REC = d30Recorder((a) => g.stateTaxAnnual(a));
const TD = (name, got, code, flat) => { const x = flat / (_STB[code] || _STB2[code])[0], w = d30Want(g.STATE_RULES(), code, x, D30REC.last);
  T(`${name} [v6.02: the same base, $${x.toFixed(2)}, after the state's deductions and credits -> $${(+w).toFixed(2)}]`, got, w); };
// The difference pins: each of the two calls keeps its own hand base; the expectation is the difference of the two after-deduction figures.
const D30B = (code, base) => d30Want(g.STATE_RULES(), code, base, D30REC.last);   // the call just made, at its hand base
const D30D = (name, code, f1, b1, f2, b2) => { const a = f1(), wa = D30B(code, b1), b = f2(), wb = D30B(code, b2);
  T(`${name} [v6.02: each call's base ($${b1.toLocaleString("en-US")} / $${b2.toLocaleString("en-US")}) after the state's deductions and credits -> $${(wa - wb).toFixed(2)}]`, a - b, wa - wb); };
// v6.03 (D-30 batch 2 — docs/SCOPE_D30_DEDUCTIONS_V603.md, DD-14): the flat-rate states take theirs too. A pin that prices one at its flat rate keeps
// its BASE (flat / rate — the arithmetic it exists to pin) and on a batch-2 leg expects that base after the state's deductions and credits, computed by
// qa/d30_ref.mjs (D30F, independent of the app) from the recorded call. `TF` labels the after-deduction figure. A version LIST.
const D30F_LEGS = ["v603", "v604", "v605", "v606", "v607", "v608", "v609", "v610", "v611", "v612", "v613", "v614", "v615", "v616", "v617", "v618", "v619", "v620", "v621", "v622", "v623", "v624", "v625", "v626", "v627", "v628", "v629", "v630", "v631", "v632", "v633", "v634", "v635", "v636", "v637", "v638", "v639", "v640", "v641", "v642", "v643", "v644", "v645", "v646", "v647", "v648", "v649", "v650", "v651", "v652", "v653", "v654", "v655", "v656", "v657", "v658", "v659", "v660", "v661", "v662", "v663", "v664", "v665", "v666", "v667", "v668", "v669", "v670", "v671", "v672", "v673", "v674", "v675", "v676"], D30FL = D30F_LEGS.includes(VER);
const TF = (name, got, code, rate, flat) => { if (!D30FL) return T(name, got, flat); const x = flat / rate, w = d30Want(g.STATE_RULES(), code, x, D30REC.last);
  T(`${name} [v6.03: the same base, $${x.toFixed(2)}, after the state's deductions and credits -> $${(+w).toFixed(2)}]`, got, w); };

// ── IRS-verified 2026 constants (independent copy from primary source, NOT from the app) ──
const STD = { S: 16100, M: 32200 }, SR = { S: 2050, M: 1650 };
const BR = {
  S: [[0.10,12400],[0.12,50400],[0.22,105700],[0.24,201775],[0.32,256225],[0.35,640600],[0.37,Infinity]],
  M: [[0.10,24800],[0.12,100800],[0.22,211400],[0.24,403550],[0.32,512450],[0.35,768700],[0.37,Infinity]] };
const LT = { S:[[0.0,49450],[0.15,545500],[0.20,Infinity]], M:[[0.0,98900],[0.15,613700],[0.20,Infinity]] };
const NIIT = { S: 200000, M: 250000 };
const SS_T1 = { S: 25000, M: 32000 }, SS_T2 = { S: 34000, M: 44000 };
const fedRef = (ti, st) => { if (ti<=0) return 0; let tax=0, prev=0; for (const [r,u] of BR[st]) { const s=Math.min(ti,u)-prev; if (s>0) tax+=s*r; prev=u; if (ti<=u) break; } return tax; };
const ltcgRef = (gg, ord, st) => { if (gg<=0) return 0; let tax=0, stk=ord, rem=gg; for (const [r,u] of LT[st]) { if (stk>=u) continue; const s=Math.min(rem,u-stk); if (s>0){tax+=s*r; rem-=s; stk+=s;} if (rem<=0) break; } return tax; };
const ssRef = (ss, other, st) => { const p=other+0.5*ss, t1=SS_T1[st], t2=SS_T2[st]; if (p<=t1) return 0; if (p<=t2) return Math.min(0.5*(p-t1),0.5*ss); return Math.min(0.85*ss, 0.5*Math.min(p-t1,t2-t1)+0.85*(p-t2)); };

console.log(`t10 — SECTION C 2A federal core (${VER})`);
// Longhand literal anchors: cumulative tax at each bracket top, hand-worked in the appendix.
for (const [ti,lit] of [[12400,1240],[50400,5800],[105700,17966],[201775,41024],[256225,58448],[640600,192979.25]])
  T(`ANCHOR SGL fedRef(${ti})=${lit}`, fedRef(ti,"S"), lit);
for (const [ti,lit] of [[24800,2480],[100800,11600],[211400,35932],[403550,82048],[512450,116896],[768700,206583.5]])
  T(`ANCHOR MFJ fedRef(${ti})=${lit}`, fedRef(ti,"M"), lit);

const baseSingle = (o={}) => ({ single:true, asOfYr:2026, retireYr:2026, horizonYr:2026, ladderEnd:2026, ladderEndA:2026, ladderEndB:2026,
  dobAYr:1966, dobBYr:1966, deathYr1:Infinity, survivor:"A", ssA:0, ssB:0, ssAYr:2040, ssAMo:1, ssBYr:2040, ssBMo:1,
  pen:0, stateRate:0, stateCode:null, convTaxFunding:"withhold", taxableGainFrac:0, acaPremium:0, acaSize:0, taxYieldPct:0, currentConv:0,
  tradInit:0, rothInit:0, tradInitA:0, tradInitB:0, rothInitA:0, rothInitB:0, taxableInit:0, ...o });
const baseMFJ = (o={}) => baseSingle({ single:false, dobBYr:1966, ...o });
const none = (P) => g.runRothStrategies(P).find(r=>r.key==="none").totTax;
const noneNiit = (P) => g.runRothStrategies(P).find(r=>r.key==="none").totNiit;
const noneIrmaa = (P) => g.runRothStrategies(P).find(r=>r.key==="none").totIrmaa;
const penFor = (T_, D) => (T_ + D) / 12;
const out = {};

// ═══ 1–2. Ordinary brackets, both statuses, every boundary ±$1 ═══
for (const [st, base, bounds] of [["S", baseSingle, [12400,50400,105700,201775,256225,640600]],
                                  ["M", baseMFJ,     [24800,100800,211400,403550,512450,768700]]])
  for (const b of bounds) for (const d of [-1,0,1]) { const ti=b+d;
    const got = none(base({ pen: penFor(ti, STD[st]) })); const exp = R(fedRef(ti, st));
    T(`${st} bracket ti=${ti}`, got, exp); out[`${st}_${ti}`]={got,exp}; }

// ═══ 3. Age-65 extra standard deduction ═══
{ const p1 = baseSingle({ dobAYr:1960, pen: penFor(40000, STD.S + SR.S) });
  T(`DED SGL age65 (ti40000)`, none(p1), R(fedRef(40000,"S"))); out.DED_S={got:none(p1),exp:R(fedRef(40000,"S"))};
  const p2 = baseMFJ({ dobAYr:1960, dobBYr:1960, pen: penFor(60000, STD.M + 2*SR.M) });
  T(`DED MFJ both age65 (ti60000)`, none(p2), R(fedRef(60000,"M"))); out.DED_M2={got:none(p2),exp:R(fedRef(60000,"M"))};
  const p3 = baseMFJ({ dobAYr:1960, dobBYr:1966, pen: penFor(60000, STD.M + SR.M) });
  T(`DED MFJ one age65 (ti60000)`, none(p3), R(fedRef(60000,"M"))); out.DED_M1={got:none(p3),exp:R(fedRef(60000,"M"))}; }

// ═══ 4. OBBBA: Engine A deliberately OMITS the $6K bonus (documented; D-3 cross-engine item) ═══
{ const p = baseSingle({ dobAYr:1960, pen: penFor(30000, STD.S + SR.S) }); // 65+, MAGI<75k => bonus would apply if modeled
  T(`OBBBA SGL: Engine A omits bonus (ti30000)`, none(p), R(fedRef(30000,"S"))); out.OBBBA={got:none(p),exp:R(fedRef(30000,"S"))}; }

// ═══ 5. LTCG stacking — 0%/15% straddle & fill, both statuses ═══
{ const mk = (st, base, ti, div) => { const taxableInit=1_000_000; const pct=(div/taxableInit)*100;
    return (st==="S"?baseSingle:baseMFJ)({ pen: penFor(ti, STD[st]), taxYieldPct: pct, taxableInit }); };
  for (const [st,ti,div,tag] of [["S",20000,30000,"0/15 straddle"],["S",20000,29450,"fills 0% exactly"],
                                 ["M",40000,70000,"0/15 straddle"],["M",40000,58900,"fills 0% exactly"]]) {
    const got = none(mk(st,null,ti,div)); const exp = R(fedRef(ti,st) + ltcgRef(div, ti, st));
    T(`LTCG ${st} ${tag}`, got, exp); out[`LTCG_${st}_${div}`]={got,exp}; } }

// ═══ 6. NIIT — MAGI borders + interior, both statuses ═══
{ const mk = (st, magi, div) => { const taxableInit=1_000_000; const pct=(div/taxableInit)*100;
    return (st==="S"?baseSingle:baseMFJ)({ pen: (magi-div)/12, taxYieldPct: pct, taxableInit }); };
  for (const [st,div,pts] of [["S",20000,[199999,200000,200001,200100,220000]],
                              ["M",30000,[249999,250000,250001,250100,300000]]])
    for (const m of pts) { const got = noneNiit(mk(st,m,div));
      const exp = R(0.038 * Math.min(div, Math.max(0, m - NIIT[st])));
      T(`NIIT ${st} magi=${m}`, got, exp); out[`NIIT_${st}_${m}`]={got,exp}; } }

// ═══ 7. SS taxability — tier borders (t1,t2) + interior with nonzero fed flow-through ═══
{ const mk = (st, ss, other) => (st==="S"?baseSingle:baseMFJ)({ ssA: ss/12, ssAYr:2020, ssAMo:1, pen: other/12 });
  const cases = {
    S: [[10000,18000,"tier0 interior fed>0"],[20000,15000,"t1 border"],[10000,25000,"tier1 interior fed>0"],
        [20000,24000,"t2 border"],[30000,40000,"tier2 interior fed>0"]],
    M: [[10000,25000,"tier0 interior fed>0"],[20000,22000,"t1 border"],[10000,32000,"tier1 interior fed>0"],
        [30000,29000,"t2 border"],[40000,50000,"tier2 interior fed>0"]] };
  for (const st of ["S","M"]) for (const [ss,other,tag] of cases[st]) {
    const taxSS = ssRef(ss, other, st); const grossOrd = other + taxSS;
    const taxableOrd = Math.max(0, grossOrd - STD[st]); const exp = R(fedRef(taxableOrd, st));
    const got = none(mk(st, ss, other));
    T(`SS ${st} ${tag} (ss${ss},oth${other})`, got, exp);
    out[`SS_${st}_${other}`]={got,exp,taxSS:+taxSS.toFixed(2),taxableOrd:+taxableOrd.toFixed(2)}; } }

// ═══════════════════════════════════════════════════════════════════════════════════════════
// PHASE 2B — IRMAA + indexation discipline (dollar-exact against Engine A / runRothStrategies).
// Constants verified vs CMS 2026 (published 2025-11-14, eff 2026-01-01): thresholds EXACT;
// per-person combined Part B+D surcharges are the app's disclosed "approximate annual" values
// (CMS-exact differ ≤$5; see FlawsToFix-v5_10_2-Phase2B.md appendix). SUR_R below = the app's
// constants, so these cases assert the ENGINE selects the right tier and multiplies by persons.
//
// HARNESS: IRMAA needs MAGI two years prior in-window, so a 3-year window (retireYr..retireYr+2)
// puts exactly ONE surcharge year at the end (only it has magiHist[yr-2]); totIrmaa == that year.
// At premium year 2028 (window 2026→2028) the inflator exponent (yr-2-asOfYr) is 0, so thresholds
// are the base CMS values — the clean place to test tier selection. Both spouses 65+ via dob 1958.
const pass2A = pass, fail2A = fail;
const SGL_R = [109000,137000,171000,205000,500000,Infinity];
const MFJ_R = [218000,274000,342000,410000,750000,Infinity];
const SUR_R = [0,1150,2880,4620,6360,6940];
// v5.78 (C-1): 42 U.S.C. §1395r(i)(3)(C)(i)(III) — tiers 1–4 are "not more than" their upper amount, the top tier is "at
// least" its own. Through v5.77 BOTH reference oracles in this file used `<=` at every tier, the engines' own rule, so an
// exact-top-threshold case compared the engine's C-1 against the oracle's C-1 and agreed. A LADDER — widen it each release.
const C1_FIXED = VER === "v578" || VER === "v579" || VER === "v580" || VER === "v581" || VER === "v582" || VER === "v583" || VER === "v584" || VER === "v585" || VER === "v586" || VER === "v587" || VER === "v588" || VER === "v589" || VER === "v590" || VER === "v591" || VER === "v593" || VER === "v594" || VER === "v595" || VER === "v596" || VER === "v597" || VER === "v598" || VER === "v599" || VER === "v600" || VER === "v601" || VER === "v602" || VER === "v603" || VER === "v604" || VER === "v605" || VER === "v606" || VER === "v607" || VER === "v608" || VER === "v609" || (VER === "v610" || (VER === "v611" || (VER === "v612" || (VER === "v613" || (VER === "v614" || (VER === "v615" || (VER === "v616" || (VER === "v617" || (VER === "v618" || (VER === "v619" || (VER === "v620" || (VER === "v621" || (VER === "v622" || (VER === "v623" || (VER === "v624" || (VER === "v625" || VER === "v626" || VER === "v627" || (VER === "v628" || (VER === "v629" || VER === "v630" || (VER === "v631" || VER === "v632" || VER === "v633" || VER === "v634" || VER === "v635" || VER === "v636" || VER === "v637" || VER === "v638" || VER === "v639" || VER === "v640" || VER === "v641" || VER === "v642" || VER === "v643" || VER === "v644" || VER === "v645" || VER === "v646" || VER === "v647" || (VER === "v648" || VER === "v649" || VER === "v650" || VER === "v651" || VER === "v652" || VER === "v653" || VER === "v654" || VER === "v655" || VER === "v656" || VER === "v657" || VER === "v658" || VER === "v659" || VER === "v660" || VER === "v661" || VER === "v662" || VER === "v663" || VER === "v664" || VER === "v665" || VER === "v666" || VER === "v667" || VER === "v668" || VER === "v669" || VER === "v670" || VER === "v671" || VER === "v672" || VER === "v673" || VER === "v674" || VER === "v675" || VER === "v676" || VER === "v652" || VER === "v653" || VER === "v654" || VER === "v655" || VER === "v656" || VER === "v657" || VER === "v658" || VER === "v659" || VER === "v660" || VER === "v661" || VER === "v662" || VER === "v663" || VER === "v664" || VER === "v665" || VER === "v666" || VER === "v667" || VER === "v668" || VER === "v669" || VER === "v670" || VER === "v671" || VER === "v672" || VER === "v673" || VER === "v674" || VER === "v675" || VER === "v676")))))))))))))))))))) || VER === "v604" || VER === "v605" || VER === "v606" || VER === "v607" || VER === "v608" || VER === "v609" || (VER === "v610" || (VER === "v611" || (VER === "v612" || (VER === "v613" || (VER === "v614" || (VER === "v615" || (VER === "v616" || (VER === "v617" || (VER === "v618" || (VER === "v619" || (VER === "v620" || (VER === "v621" || (VER === "v622" || (VER === "v623" || (VER === "v624" || (VER === "v625" || VER === "v626" || VER === "v627" || (VER === "v628" || (VER === "v629" || VER === "v630" || (VER === "v631" || VER === "v632" || VER === "v633" || VER === "v634" || VER === "v635" || VER === "v636" || VER === "v637" || VER === "v638" || VER === "v639" || VER === "v640" || VER === "v641" || VER === "v642" || VER === "v643" || VER === "v644" || VER === "v645" || VER === "v646" || VER === "v647" || (VER === "v648" || VER === "v649" || VER === "v650" || VER === "v651" || VER === "v652" || VER === "v653" || VER === "v654" || VER === "v655" || VER === "v656" || VER === "v657" || VER === "v658" || VER === "v659" || VER === "v660" || VER === "v661" || VER === "v662" || VER === "v663" || VER === "v664" || VER === "v665" || VER === "v666" || VER === "v667" || VER === "v668" || VER === "v669" || VER === "v670" || VER === "v671" || VER === "v672" || VER === "v673" || VER === "v674" || VER === "v675" || VER === "v676" || VER === "v652" || VER === "v653" || VER === "v654" || VER === "v655" || VER === "v656" || VER === "v657" || VER === "v658" || VER === "v659" || VER === "v660" || VER === "v661" || VER === "v662" || VER === "v663" || VER === "v664" || VER === "v665" || VER === "v666" || VER === "v667" || VER === "v668" || VER === "v669" || VER === "v670" || VER === "v671" || VER === "v672" || VER === "v673" || VER === "v674" || VER === "v675" || VER === "v676"))))))))))))))))))));
const tierR = (magi, ups) => { for (let i=0;i<ups.length;i++) if (i === ups.length - 2 ? magi < ups[i] : magi <= ups[i]) return i; return ups.length-1; };
const irmaaRef = (magi, single, persons) => SUR_R[tierR(magi, single?SGL_R:MFJ_R)] * persons;
// IRMAA isolation builder: 3-year window ending at `premiumYr`, both 65+ that year, MAGI = pen.
const irmaaP = (single, magi, premiumYr=2028, o={}) =>
  (single?baseSingle:baseMFJ)({ retireYr:premiumYr-2, horizonYr:premiumYr, asOfYr:Math.min(2026, premiumYr-2),   /* v6.70 (D-105): dated by its own first year — from v6.70 no year before the plan's date is projected */
    dobAYr:premiumYr-70, dobBYr:premiumYr-70, ladderEnd:premiumYr-3, pen:magi/12, ...o });

// ═══ 8. IRMAA tier borders ±$1, both statuses, PREMIUM-YEAR thresholds (premium year 2028) ═══
// REWRITTEN AT v5.14. These 30 cases previously compared MAGI against the BASE 2026 thresholds,
// which was valid only because the pre-fix engine indexed to the MAGI year — at premium year 2028
// that meant 2026, exponent 0. v5.14 indexes to the PREMIUM year (F-2B-1), so exponent 2 applies and
// every boundary moves up ~4%. Ten of these cases correctly failed on the first run after the fix.
//
// The reference below is an INDEPENDENT re-derivation of the CMS rule (premium-year indexing, plus
// the BBA-2018 top-tier freeze), written from the statute — not a copy of the engine's helper. The
// borders are taken at floor(threshold) so the ±$1 cliff test stays exact against a float boundary.
// v6.30 (D-60; docs/SCOPE_D60_DOLLAR_UNITS_V630.md): the tiers index with CPI-U (§1839(i)(5)) — modelled as the plan's inflation, Σ prob ×
// inflation over this module's SCENARIOS table (BASE weights), read through units_v630.mjs and never from the app's helper — and the
// surcharge, a premium, is billed in the premium year's dollars: the 2026 amount × (1+i)^(premium year − 2026) (DU-5). Through v6.29 the
// index was a flat 2% and the surcharge stayed in 2026 dollars; every earlier leg keeps exactly that.
const { isV630, planInflation, factor } = await import("./units_v630.mjs");
const U630 = isV630(VER);
const INF_R = U630 ? planInflation(g.SCENARIOS()) : 0.02;
const SURF = py => U630 ? factor(INF_R, py, 2026) : 1;
const IDX_R = 1 + INF_R, TOP_FROZEN_R = 2027, BASE_YR_R = 2026;
// v6.49 (the 2027 tax figures): a build that holds CMS's 2027 table reads it for premium years from 2027, indexed from 2027 — the typed
// tables and the rule in tables_v649.mjs, never the app's. `upper` names a 2026 threshold; its place in the row picks the year's figure.
const { holds2027, irmaaModel } = await import("./tables_v649.mjs");
const H27_R = holds2027(VER), IM_R = irmaaModel(VER, INF_R);
const thrRef = (upper, isTop, premiumYr) => !isFinite(upper) ? upper
  : H27_R ? IM_R.thr(SGL_R.includes(upper), SGL_R.includes(upper) ? SGL_R.indexOf(upper) : MFJ_R.indexOf(upper), premiumYr)
  : upper * Math.pow(IDX_R, isTop ? Math.max(0, premiumYr - TOP_FROZEN_R) : premiumYr - BASE_YR_R);
const surRef = (k, py) => H27_R ? IM_R.sur(k, py) : SUR_R[k] * SURF(py);   // per person, in the premium year's dollars
const tierRefY = (magi, ups, premiumYr) => {
  for (let i = 0; i < ups.length; i++) { const top = i === ups.length - 2, t = thrRef(ups[i], top, premiumYr);
    if (top ? magi < t : magi <= t) return i; }
  return ups.length - 1; };
const irmaaRefY = (magi, single, persons, premiumYr) =>
  R(surRef(tierRefY(magi, single ? SGL_R : MFJ_R, premiumYr), premiumYr) * persons);
const PY = 2028;
const CK_IR = (name, ok) => T(name, ok ? 1 : 0, 1);
for (const [st, single, ups, persons] of [["SGL",true,SGL_R,1],["MFJ",false,MFJ_R,2]])
  for (let i = 0; i < 5; i++) {
    const edge = Math.floor(thrRef(ups[i], i === ups.length - 2, PY));
    for (const d of [-1,0,1]) { const magi = edge + d;
      const got = noneIrmaa(irmaaP(single, magi, PY));
      // Exactly ON the top threshold (510,000 / 765,000 in 2028 — both exact in floating point): C-1's case.
      const onTop = i === 4 && magi === thrRef(ups[i], true, PY);
      const exp = onTop && !C1_FIXED ? R(surRef(4, PY) * persons) : irmaaRefY(magi, single, persons, PY);
      T(`IRMAA ${st} magi=${magi} (border, premiumYr ${PY})${onTop ? (C1_FIXED ? " — exactly the top threshold: TOP tier (C-1 fixed v5.78)" : " [KNOWN DEFECT 2026-09-25, C-1] exactly the top threshold: billed tier 4") : ""}`, got, exp);
      out[`IRMAA_${st}_${magi}`]={got,exp}; } }

// ═══ 9. Per-person surcharge: MFJ one spouse <65 (×1), neither 65 (×0) ═══
{ const g1 = noneIrmaa(irmaaP(false, 300000, 2028, { dobBYr:1970 })); // B age 58 in 2028
  T(`IRMAA MFJ one-65 magi=300000 (×1)`, g1, R(surRef(tierRefY(300000,MFJ_R,2028), 2028)*1)); out.IRMAA_MFJ_one65={got:g1,exp:R(surRef(tierRefY(300000,MFJ_R,2028), 2028))};
  const g0 = noneIrmaa(irmaaP(false, 300000, 2028, { dobAYr:1970, dobBYr:1970 })); // both <65
  T(`IRMAA MFJ neither-65 magi=300000 (×0)`, g0, 0); out.IRMAA_MFJ_none65={got:g0,exp:0}; }

// ═══ 10. [FIXED v5.14] indexation — pins flipped from the defect to the CMS-correct answer ═══
// Both were opened 2026-08-07 as dated [KNOWN DEFECT] pins asserting the wrong-but-real behaviour,
// and both are corrected in v5.14 by a single shared threshold helper. The flip is the fix's own
// verification: these expectations were written from primary source BEFORE the fix existed, so they
// cannot have been reverse-engineered from it.
//
// F-2B-1 — thresholds now index to the PREMIUM year, not the MAGI year. The 2-year lookback shifts
//   the INCOME, not the table. SGL tier-1 at premium year 2046 = 109000·1.02^20 = 161,968 (was
//   109000·1.02^18 = 155,679). A household with 2044 MAGI of 158,000 sits between the two: it owed
//   $1,150 under the defect and owes $0 under the law.
if (U630) {
  // v6.30: the same three statements, at the plan's CPI-U rate rather than 2%. Each income is placed by the reference's own thresholds:
  // between the income-year and premium-year tables (F-2B-1), between the unfrozen and frozen top (F-2B-2), and $1 over the frozen base.
  const t1Prem = thrRef(SGL_R[0], false, 2046), t1Inc = thrRef(SGL_R[0], false, 2044);
  const mid1 = Math.round((t1Prem + t1Inc) / 2), at1 = Math.floor(t1Prem);
  CK_IR(`IRMAA [FIXED F-2B-1] (v6.30 units) SGL premiumYr2046: the income-year table ($${Math.round(t1Inc)}) sits below the premium-year one ($${Math.round(t1Prem)})`, t1Inc < mid1 && mid1 < t1Prem);
  { const got = noneIrmaa(irmaaP(true, mid1, 2046));
    T(`IRMAA [FIXED F-2B-1] (v6.30 units) SGL premiumYr2046 magi=${mid1} => $0 (premium-year index)`, got, 0);
    out.IRMAA_FIX_premise2 = { got, exp:0 };
    T(`IRMAA [FIXED F-2B-1] (v6.30 units) SGL premiumYr2046 magi=${at1 + 1} (one $ over the correct thr) => ${R(surRef(1, 2046))}`, noneIrmaa(irmaaP(true, at1 + 1, 2046)), R(surRef(1, 2046)));
    T(`IRMAA [FIXED F-2B-1] (v6.30 units) SGL premiumYr2046 magi=${at1} (AT the correct thr) => 0`, noneIrmaa(irmaaP(true, at1, 2046)), 0); }
  const topFroz = thrRef(SGL_R[4], true, 2046), topUnfroz = SGL_R[4] * Math.pow(IDX_R, 2046 - BASE_YR_R);
  const midT = Math.round((topFroz + topUnfroz) / 2), atT = Math.floor(topFroz);
  CK_IR(`IRMAA [FIXED F-2B-2] (v6.30 units) the frozen top ($${Math.round(topFroz)}) sits below the unfrozen one ($${Math.round(topUnfroz)})`, topFroz < midT && midT < topUnfroz);
  { const got = noneIrmaa(irmaaP(true, Math.round(topFroz) - 1000, 2046));
    T(`IRMAA [FIXED F-2B-2] (v6.30 units) SGL premiumYr2046 magi=${Math.round(topFroz) - 1000} => ${R(surRef(4, 2046))} (tier 4, not top)`, got, R(surRef(4, 2046)));
    out.IRMAA_FIX_premise1 = { got, exp:R(surRef(4, 2046)) };
    T(`IRMAA [FIXED F-2B-2] (v6.30 units) SGL premiumYr2046 magi=${atT + 1} (one $ over the correct top) => ${R(surRef(5, 2046))}`, noneIrmaa(irmaaP(true, atT + 1, 2046)), R(surRef(5, 2046)));
    T(`IRMAA [FIXED F-2B-2] (v6.30 units) SGL premiumYr2046 magi=${midT} (above the frozen top, below the unfrozen) => ${R(surRef(5, 2046))}`, noneIrmaa(irmaaP(true, midT, 2046)), R(surRef(5, 2046))); }
  { const at2027 = noneIrmaa(irmaaP(true, 500001, 2027));
    T(`IRMAA [FIXED F-2B-2] (v6.30 units) top tier FROZEN at premiumYr2027: magi=500001 => ${R(surRef(5, 2027))}`, at2027, R(surRef(5, 2027)));
    const at2029 = noneIrmaa(irmaaP(true, 500001, 2029));
    T(`IRMAA [FIXED F-2B-2] (v6.30 units) top tier INDEXED by premiumYr2029: magi=500001 => ${R(surRef(4, 2029))} (thr risen)`, at2029, R(surRef(4, 2029)));
    out.IRMAA_FIX_freeze = { at2027, at2029 }; }
} else {
{ const got = noneIrmaa(irmaaP(true, 158000, 2046));
  T(`IRMAA [FIXED F-2B-1] SGL premiumYr2046 magi=158000 => $0 (premium-year index; was 1150)`, got, 0);
  out.IRMAA_FIX_premise2 = { got, exp:0, preFix:1150 };
  // Still a cliff, just in the right place: one dollar over the CORRECT threshold charges in full.
  const gHi = noneIrmaa(irmaaP(true, 161969, 2046));
  T(`IRMAA [FIXED F-2B-1] SGL premiumYr2046 magi=161969 (one $ over the correct thr) => 1150`, gHi, 1150);
  const gAt = noneIrmaa(irmaaP(true, 161968, 2046));
  T(`IRMAA [FIXED F-2B-1] SGL premiumYr2046 magi=161968 (AT the correct thr) => 0`, gAt, 0); }
//
// F-2B-2 — the top tier is frozen through 2027 and indexes only from 2028, off the frozen base
//   (BBA-2018 §53114). SGL top at premium year 2046 = 500000·1.02^19 = 728,406 (was 500000·1.02^18
//   = 714,123). A household with 2044 MAGI of 720,000 is tier 4 under the law, not the top tier.
{ const got = noneIrmaa(irmaaP(true, 720000, 2046));
  T(`IRMAA [FIXED F-2B-2] SGL premiumYr2046 magi=720000 => 6360 (tier 4, not top; was 6940)`, got, 6360);
  out.IRMAA_FIX_premise1 = { got, exp:6360, preFix:6940 };
  const gTop = noneIrmaa(irmaaP(true, 728407, 2046));
  T(`IRMAA [FIXED F-2B-2] SGL premiumYr2046 magi=728407 (one $ over the correct top) => 6940`, gTop, 6940); }
//
// The FREEZE ITSELF — the boundary no earlier case covered. The top tier must not move at all before
// 2028, then index off the frozen base. Premium years 2027/2028/2029, one dollar over $500,000:
// frozen years charge the top tier; from 2028 the threshold rises, so the same income falls to tier 4.
{ const at2027 = noneIrmaa(irmaaP(true, 500001, 2027));
  T(`IRMAA [FIXED F-2B-2] top tier FROZEN at premiumYr2027: magi=500001 => 6940`, at2027, 6940);
  const at2029 = noneIrmaa(irmaaP(true, 500001, 2029));
  T(`IRMAA [FIXED F-2B-2] top tier INDEXED by premiumYr2029: magi=500001 => 6360 (thr risen)`, at2029, 6360);
  out.IRMAA_FIX_freeze = { at2027, at2029 }; }
}


// ═══════════════════════════════════════════════════════════════════════════════════════════════
// 2D — THE ROTH BREAK-EVEN CROSSOVER.  Audit sub-phase 2D owed these and never had them.
// ═══════════════════════════════════════════════════════════════════════════════════════════════
// WHY THESE EXIST. `FlawsToFix-v5_15-Phase2D.md` §6 recorded, across three revisions, that the
// break-even half of 2D "remains a premise reading, not a verification": the code had been read
// and judged plausible, which the project standard explicitly does not accept. It owed three
// things — hand-verify the crossover on a household that runs a real deficit before recovering,
// hand-verify one that is never behind, and verify the discounting-equivalence claim asserted in
// the comment at the wealth line. All three are discharged here.
//
// WHAT THE CROSSOVER IS. `runRothStrategies` records per-year FACE-VALUE wealth
// (taxable + rothA + rothB + tradA + tradB) for every policy. The Roth tab subtracts the
// no-conversion run from the current-conversion run and reports the first year the difference
// turns non-negative — after a deficit if there was one, otherwise the first year ahead.
//
// THE IDENTITY BEING ASSERTED, which is what makes this a verification rather than a re-reading:
//
//     wealth delta in the conversion year  ==  -(incremental federal tax) x (1 + GROWTH)
//
// The deficit IS the conversion tax, compounded once. Nothing else can produce it, because both
// runs grow every balance at the same rate and differ only by the dollars the tax removed.
const pass2C = pass, fail2C = fail;
{
  // t10 runs on a DELIBERATELY EMPTY portfolio, because 2A/2B test tax functions in isolation.
  // The crossover needs balances to convert, so this block installs its own explicit fixture and
  // restores the empty one afterwards. Stated because a hand-built fixture that silently inherits
  // an empty portfolio returns zeros and every assertion below passes vacuously — which is what
  // the first version of this block did.
  const SAVED = JSON.parse(JSON.stringify(g.PORTFOLIO()));
  g.setPortfolio({
    positions: [{ ticker: "T", owner: "A", name: "Trad", balance: 900000, bucket: 3,
                  type: "equity-lb", roth: 0, trad: 900000, er: 0.03 }],
    total401k: 900000, household: 1000000, stateCode: null, asOfYr: 2026,
    otherAccounts: [{ name: "Brokerage", balance: 100000, owner: "JT", taxType: "taxable" }],
    incomeStreams: [], incomeSources: {}, single: false,
    contributions: { monthly401k: 0, hsaMonthly: 0, spouseBMonthly: 0,
                     contribPreTaxA: 0, contribRothA: 0, contribPreTaxB: 0, contribRothB: 0, allocations: {} },
  });
  const rsb = g.retireStartBalances(2027);
  const BASE = {
    single: false, asOfYr: 2026, retireYr: 2027, horizonYr: 2052,
    ladderEnd: 2040, ladderEndA: 2040, ladderEndB: 2040,
    dobAYr: 1970, dobBYr: 1972, deathYr1: 2060, survivor: "B",
    ssA: 0, ssB: 0, ssAYr: 2040, ssAMo: 6, ssBYr: 2042, ssBMo: 6,
    pen: 0, stateRate: 0, stateCode: null, convTaxFunding: "taxable", taxableGainFrac: 0.5,
    acaPremium: 0, acaSize: 0, taxYieldPct: 0, currentConv: 0, ...rsb,
    taxableInit: g.taxableInitAll ? g.taxableInitAll() : 0,
  };
  // ── WHAT THESE CASES DO AND DO NOT REACH — established by negative control, not by assumption.
  // The wealth series below is genuine ENGINE output: `runRothStrategies` computes wealthByYr, and
  // corrupting it (crediting Roth above Traditional via the heir rate) fails 7 of these assertions.
  //
  // The SELECTION logic — `beYr = beWasBehind ? firstRecover : firstAhead` — is NOT reached. It
  // lives inline in an anonymous closure three levels inside DangerCloseMain (source ~L8686-8699)
  // and is exported nowhere, so `cross()` below REIMPLEMENTS it. A control that removed the
  // never-behind branch from the shipped source changed nothing here, which is how this was found
  // rather than assumed. What that means precisely:
  //   VERIFIED  — the wealth series, the tax identity, the discounting equivalence, and that
  //               inputs producing each of the three outcomes exist and behave as claimed.
  //   NOT VERIFIED — that the SHIPPED selection expression picks the same year this one does.
  // Closing it needs the expression extracted to a callable function, which is a source change and
  // was out of scope for the audit that produced these cases. Recorded in the 2D deliverable.
  const GROWTH = 1.045;
  const cross = (P, conv) => {
    const menu = [{ key: "none", policy: { kind: "fixed", amount: 0 } },
                  { key: "cur",  policy: { kind: "fixed", amount: conv } }];
    const r = g.runRothStrategies({ ...P, currentConv: conv }, menu);
    const none = r.find(x => x.key === "none"), cur = r.find(x => x.key === "cur");
    const yrs = Object.keys(none.wealthByYr).map(Number).sort((a, b) => a - b);
    let firstAhead = null, firstRecover = null, wasBehind = false, deficitMax = 0;
    const delta = {};
    for (const y of yrs) {
      const d = (cur.wealthByYr[y] || 0) - (none.wealthByYr[y] || 0);
      delta[y] = d;
      if (d < -1) { wasBehind = true; deficitMax = Math.min(deficitMax, d); }
      if (wasBehind && firstRecover === null && d >= 0) firstRecover = y;
      if (firstAhead === null && d > 1) firstAhead = y;
    }
    return { beYr: wasBehind ? firstRecover : firstAhead, wasBehind, deficitMax, delta,
             incTax: cur.totTax - none.totTax, yrs, none, cur };
  };

  // NOT VACUOUS. If the fixture failed to install, every figure below is zero and the assertions
  // pass by accident. Assert the preconditions first.
  T("2D fixture: the pre-tax basis is non-zero", rsb.tradInit > 0 ? 1 : 0, 1);
  T("2D fixture: the taxable basis is non-zero", BASE.taxableInit > 0 ? 1 : 0, 1);

  // ── CASE 1 — a real deficit, then recovery ─────────────────────────────────────────────────
  // THE IDENTITY, asserted rather than a household-specific dollar figure: the year-one wealth
  // deficit IS the incremental federal tax, compounded once at the portfolio growth rate. Both
  // runs grow every balance at the same rate and differ only by the dollars the tax removed, so
  // nothing else can produce it. This is what makes the crossover a cash answer rather than an
  // assumption about opportunity cost.
  const one = cross({ ...BASE, horizonYr: 2027, ladderEnd: 2027, ladderEndA: 2027, ladderEndB: 2027 }, 60000);
  T("2D case 1: a $60K conversion IS taxed", one.incTax > 0 ? 1 : 0, 1);
  T("2D case 1: year-one deficit == incremental tax x GROWTH (within rounding)",
    Math.abs(one.delta[2027] + one.incTax * GROWTH) <= 2 ? 1 : 0, 1);
  T("2D case 1: and the household is behind in year one", one.delta[2027] < 0 ? 1 : 0, 1);

  // $30K/yr over the ladder runs a deficit and recovers at 2048; $60K/yr never recovers inside
  // the horizon and is case 3 below. Both on ONE fixture, so the difference is the conversion
  // size and nothing else — which is the point.
  const full = cross(BASE, 30000);
  T("2D case 1: over the full horizon it runs a real deficit", full.wasBehind ? 1 : 0, 1);
  T("2D case 1: and recovers inside the horizon", full.beYr !== null ? 1 : 0, 1);
  T("2D case 1: the reported year is the RECOVERY year, not the first ahead",
    full.delta[full.beYr] >= 0 && full.delta[full.beYr - 1] < 0 ? 1 : 0, 1);

  // ── CASE 2 — never behind ──────────────────────────────────────────────────────────────────
  // A conversion small enough to sit under the standard deduction costs ZERO incremental tax, so
  // there is no deficit and the reported year is the first year AHEAD. This is the branch
  // `beWasBehind ? firstRecover : firstAhead` exists for, and 2D could not confirm it was
  // reachable. It is.
  const never = cross(BASE, 10000);
  T("2D case 2: a $10K conversion costs ZERO incremental tax", never.incTax <= 0 ? 1 : 0, 1);
  T("2D case 2: no year is ever behind", never.wasBehind ? 1 : 0, 0);
  T("2D case 2: year-one delta is exactly zero", never.delta[2027], 0);
  T("2D case 2: a crossover year is still reported", never.beYr !== null ? 1 : 0, 1);

  // ── CASE 3 — does not break even ───────────────────────────────────────────────────────────
  // v5.7.1 made "does not break even" a possible answer; nothing tested that it can still occur.
  const nope = cross(BASE, 60000);
  T("2D case 3: an over-large conversion reports NO break-even (same fixture, size alone)",
    nope.beYr === null ? 1 : 0, 1);
  T("2D case 3: ...and its lifetime tax is HIGHER, unlike the recovering case",
    nope.incTax > full.incTax ? 1 : 0, 1);
  T("2D case 3: ...and it is behind, not merely flat", nope.wasBehind ? 1 : 0, 1);

  // ── THE DISCOUNTING-EQUIVALENCE CLAIM ──────────────────────────────────────────────────────
  // The source comment asserts "comparing same-year wealth = discounting cash flows at the
  // portfolio's own growth rate". VERIFIED, not read: with conversions confined to one year and
  // zero taxable yield, the two runs differ thereafter ONLY by balances, so the delta must
  // compound at exactly GROWTH. A dollar of difference introduced in year Y therefore appears at
  // year N as (1+GROWTH)^(N-Y) — which is precisely discounting at that rate.
  const iso = cross({ ...BASE, horizonYr: 2038, ladderEnd: 2027, ladderEndA: 2027, ladderEndB: 2027 }, 60000);
  let ratiosOK = 1, worst = 0, checked = 0;
  for (let y = 2029; y <= 2038; y++) {
    if (!iso.delta[y - 1]) continue;
    const r = iso.delta[y] / iso.delta[y - 1];
    checked++; worst = Math.max(worst, Math.abs(r - GROWTH));
    if (Math.abs(r - GROWTH) > 0.002) ratiosOK = 0;
  }
  T("2D equivalence: the isolated delta is non-zero (control)", iso.delta[2027] !== 0 ? 1 : 0, 1);
  T("2D equivalence: enough years were actually compared (control)", checked >= 9 ? 1 : 0, 1);
  T("2D equivalence: an isolated delta compounds at GROWTH every year", ratiosOK, 1);
  T("2D equivalence: worst deviation from 1.045 is rounding-scale", worst < 0.002 ? 1 : 0, 1);

  // ── 2D'S RESIDUAL GAP, CLOSED AT v5.29 ──────────────────────────────────────────────────────
  // The selection expression used to live in an anonymous closure inside DangerCloseMain, so this
  // suite reimplemented it and a control that removed the never-behind branch changed nothing.
  // v5.29 extracted it to `rothCrossover`. These assertions call the SHIPPED function, on the same
  // three outcomes verified above — so the reimplementation and the real thing must now agree.
  if (g.rothCrossover) {
    const RC = g.rothCrossover;
    const shipped = (P, conv) => {
      const menu = [{ key: "none", policy: { kind: "fixed", amount: 0 } },
                    { key: "cur",  policy: { kind: "fixed", amount: conv } }];
      const r = g.runRothStrategies({ ...P, currentConv: conv }, menu);
      return RC(r.find(x => x.key === "none").wealthByYr, r.find(x => x.key === "cur").wealthByYr);
    };
    T("2D SHIPPED: case 1 agrees with the suite's reimplementation", shipped(BASE, 30000).beYr, full.beYr);
    T("2D SHIPPED: case 2 (never behind) agrees", shipped(BASE, 10000).beYr, never.beYr);
    T("2D SHIPPED: case 2 reports NOT behind", shipped(BASE, 10000).beWasBehind ? 1 : 0, 0);
    T("2D SHIPPED: case 3 (never breaks even) returns null",
      shipped(BASE, 60000).beYr === null ? 1 : 0, 1);
    // Direct unit cases on synthetic series — no engine, so the branch logic is isolated.
    T("2D SHIPPED unit: deficit then recovery picks the RECOVERY year",
      RC({ 2027: 100, 2028: 200, 2029: 300 }, { 2027: 90, 2028: 195, 2029: 320 }).beYr, 2029);
    T("2D SHIPPED unit: never behind picks the FIRST AHEAD year",
      RC({ 2027: 100, 2028: 200 }, { 2027: 150, 2028: 260 }).beYr, 2027);
    T("2D SHIPPED unit: never recovering returns null",
      RC({ 2027: 100, 2028: 200 }, { 2027: 50, 2028: 150 }).beYr === null ? 1 : 0, 1);
    T("2D SHIPPED unit: the deepest deficit is reported",
      RC({ 2027: 100, 2028: 200 }, { 2027: 50, 2028: 150 }).beDeficitMax, -50);
  }

  g.setPortfolio(SAVED);   // restore t10's empty portfolio for anything added after this block
}
const pass2D = pass - pass2C, fail2D = fail - fail2C;

// ═══════════════════════════════════════════════════════════════════════════════════════════════
// 2E — THE STATE-TAX MODULE.  The last sub-phase of Phase 2 (Section C).
// ═══════════════════════════════════════════════════════════════════════════════════════════════
// SCOPE, per decision D-5 of SCOPE_AUDIT_PHASE2_v5_10_2.md: verify `stateTaxAnnual` against one
// jurisdiction of each of the five archetypes — no-tax, flat, retExempt, excl65, partial-SS — plus
// the maintainer's own state, which is Florida and is already the no-tax case.
//
// THE SCOPE BOUNDARY MATTERS AND IS NOT A DODGE. 2E asks whether the code implements the
// DOCUMENTED APPROXIMATION correctly. Whether an effective flat rate is a good stand-in for a
// progressive state schedule is a disclosed limitation (Field Manual §13 and the module's own
// header), and is therefore not a defect. A state whose modelled treatment contradicts its own
// `note` string IS one.
// (v6.00: ten states are taxed on their own bracket schedules — t64 owns those; the cells here that price one of them keep their base
// and are gated through `SCH` above. For the other progressive rows the paragraph above still holds.)
//
// Every expected figure below was computed by hand from the rule table first, then compared to
// engine output — not read back from the engine. The arithmetic is written out so it can be
// re-checked without running anything.
const pass2E = pass, fail2E = fail;
{
  const S = D30L ? D30REC.call : g.stateTaxAnnual, R = g.STATE_RULES ? g.STATE_RULES() : null;   // v6.02: on a D-30 leg every call is recorded (DD-14)
  if (S && R) {
    // One income shape for every archetype, so the only variable is the jurisdiction.
    const IN = { fallbackRate: 0.05, retIncome: 40000, pen: 20000, work: 10000,
                 capGains: 5000, ssTaxableFed: 30000 };
    const run = (code, persons65) => S({ code, ...IN, persons65 });

    T("2E: the rule table carries all 51 jurisdictions", Object.keys(R).length, 51);

    // ── ARCHETYPE 1 — no tax. FL is also the maintainer's state, so D-5's two requirements meet.
    // Branch: `if (r.rate === 0) return 0`, taken before any other term is evaluated.
    T("2E no-tax (FL): returns zero", run("FL", 2), 0);

    // ── ARCHETYPE 2 — plain flat rate, no exclusions, no SS. AZ at 2.5%.
    // hand: 0.025 x ((40,000 + 20,000) + 10,000 + 0 + 5,000) = 0.025 x 75,000 = 1,875
    TF("2E flat (AZ 2.5%): taxes retirement, work and gains alike", run("AZ", 2), "AZ", 0.025, 1875);

    // ── ARCHETYPE 3 — retExempt. MS at 4%: ALL retirement income exempt, everything else taxed.
    // hand: 0.04 x (0 + 10,000 + 0 + 5,000) = 600
    TB("2E retExempt (MS 4%): retirement excluded, work and gains still taxed", run("MS", 2), "MS", 600);

    // ── ARCHETYPE 4 — per-person 65+ exclusion. AL at 4.5%, $6,000 each.
    // hand MFJ:    0.045 x ((60,000 - 12,000) + 10,000 + 0 + 5,000) = 0.045 x 63,000 = 2,835
    // hand single: 0.045 x ((60,000 -  6,000) + 10,000 + 0 + 5,000) = 0.045 x 69,000 = 3,105
    TB2("2E excl65 (AL 4.5%, MFJ): exclusion applied per person", run("AL", 2), "AL", 2835);
    TB2("2E excl65 (AL 4.5%, single): exclusion is half the MFJ amount", run("AL", 1), "AL", 3105);

    // ── ARCHETYPE 5 — partial-SS. MT at 5.65%: ss factor 0.5 AND a $5,500 65+ subtraction, so it
    // exercises two branches at once.
    // hand MFJ:    0.0565 x ((60,000 - 11,000) + 10,000 + 15,000 + 5,000) = 0.0565 x 79,000 = 4,463.50
    // hand single: 0.0565 x ((60,000 -  5,500) + 10,000 + 15,000 + 5,000) = 0.0565 x 84,500 = 4,774.25
    // ⚠ v5.73 (SCOPE_ME_PHASEOUT_MT_CORRECTIONS D-4/D-5): Montana is NO LONGER a partial-SS state. Since TY2024
    //   it starts from federal taxable income, so taxable SS is taxed in full, and its 65+ subtraction is the
    //   TY2025 indexed $5,660. The archetype moves to COLORADO (4.4%, ss 0.5, $24,000 each, no condition), and
    //   Montana keeps its own pair as the full-SS case.
    // hand v573 MT MFJ:    0.0565 x ((60,000 - 11,320) + 10,000 + 30,000 + 5,000) = 0.0565 x 93,680 = 5,292.92
    // hand v573 MT single: 0.0565 x ((60,000 -  5,660) + 10,000 + 30,000 + 5,000) = 0.0565 x 99,340 = 5,612.71
    // hand CO MFJ:         0.044  x ((60,000 - 48,000) + 10,000 + 15,000 + 5,000) = 0.044  x 42,000 = 1,848
    // hand CO single:      0.044  x ((60,000 - 24,000) + 10,000 + 15,000 + 5,000) = 0.044  x 66,000 = 2,904
    const _v5 = Number(String(VER).replace(/[^0-9]/g, "")) || 0;
    if (_v5 >= 573) {
      TF("2E partial-SS (CO 4.4%, MFJ): half of federally-taxable SS enters the base", run("CO", 2), "CO", 0.044, _v5 >= 585 ? 2508 : 1848); // v5.85 (D-19): the state's own SS rule — statute-consistent; see CHANGELOG v5.85: both 65+, all SS subtracted, the $48K cap shrinks by it
      TF("2E partial-SS (CO 4.4%, single)", run("CO", 1), "CO", 0.044, _v5 >= 585 ? 3564 : 2904); // v5.85 (D-19): the state's own SS rule — statute-consistent; see CHANGELOG v5.85: run() passes no `single` — a JOINT return with ONE spouse 65+
      TB2("2E full-SS (MT 5.65%, MFJ) [v5.73]: ALL federally-taxable SS enters the base, $5,660 each", run("MT", 2), "MT", 5292.92);
      TB2("2E full-SS (MT 5.65%, single) [v5.73]", run("MT", 1), "MT", 5612.71);
    } else {
      T("2E partial-SS (MT 5.65%, MFJ): half of federally-taxable SS enters the base", run("MT", 2), 4463.5);
      T("2E partial-SS (MT 5.65%, single)", run("MT", 1), 4774.25);
    }
    // NOT VACUOUS: a state with ss=0 on the same inputs must exclude SS entirely, or the assertion
    // above would pass on any implementation that simply ignored the flag.
    TF("2E control: an ss=0 state excludes SS from the base",
      run("AZ", 2), "AZ", 0.025, 0.025 * 75000);

    // ── ARCHETYPE 6 — the fallback path for an unknown/absent code.
    // hand: 0.05 x ((40,000 + 20,000 + 10,000) + 5,000) = 0.05 x 75,000 = 3,750
    T("2E fallback (no code): flat rate on ordinary + gains", S({ code: null, ...IN, persons65: 2 }), 3750);
    T("2E fallback: an unrecognised code takes the same path",
      S({ code: "ZZ", ...IN, persons65: 2 }), 3750);

    // ── CLAMPS. Each of these is a place a sign error would silently produce a negative tax, and
    // none of them is exercised by the archetype cases above.
    TB2("2E clamp: an exclusion larger than retirement income cannot go negative",
      S({ code: "AL", fallbackRate: 0, retIncome: 3000, pen: 0, work: 20000, capGains: 0,
          ssTaxableFed: 0, persons65: 2 }), "AL", 900);
    TF("2E clamp: a capital LOSS is ignored, not deducted",
      S({ code: "AZ", fallbackRate: 0, retIncome: 50000, pen: 0, work: 0, capGains: -30000,
          ssTaxableFed: 0, persons65: 0 }), "AZ", 0.025, 1250);
    TB2("2E clamp: a negative persons65 cannot create a negative exclusion",
      S({ code: "AL", fallbackRate: 0, retIncome: 60000, pen: 0, work: 0, capGains: 0,
          ssTaxableFed: 0, persons65: -5 }), "AL", 2700);
    T("2E clamp: a no-tax state ignores the fallback rate entirely",
      S({ code: "FL", fallbackRate: 0.9, retIncome: 1e6, pen: 1e6, work: 1e6, capGains: 1e6,
          ssTaxableFed: 1e6, persons65: 0 }), 0);
    // v5.90 (D-24): exempt rows may carry the law's age gate, so "any size" needs a household that meets it. Mississippi's gate is 60
    // (59½ in whole years); a count-only caller's people counted 65+ meet it. The original inputs (nobody counted) are kept below with
    // their v5.90 answer: withdrawals taxed, the pension in payment still exempt at any age.
    T("2E: a retExempt state exempts retirement income at ANY size (both counted 65+, past Mississippi's gate)",
      S({ code: "MS", fallbackRate: 0, retIncome: 5e5, pen: 2e5, work: 0, capGains: 0,
          ssTaxableFed: 0, persons65: 2 }), 0);
    // Gated from v5.90 (a version LIST, so register_tag extends it each release; the prior leg, v5.89, has no gate to test).
    if (["v590", "v591", "v593", "v594", "v595", "v596", "v597", "v598", "v599", "v600", "v601", "v602", "v603", "v604", "v605", "v606", "v607", "v608", "v609", "v610", "v611", "v612", "v613", "v614", "v615", "v616", "v617", "v618", "v619", "v620", "v621", "v622", "v623", "v624", "v625", "v626", "v627", "v628", "v629", "v630", "v631", "v632", "v633", "v634", "v635", "v636", "v637", "v638", "v639", "v640", "v641", "v642", "v643", "v644", "v645", "v646", "v647", "v648", "v649", "v650", "v651", "v652", "v653", "v654", "v655", "v656", "v657", "v658", "v659", "v660", "v661", "v662", "v663", "v664", "v665", "v666", "v667", "v668", "v669", "v670", "v671", "v672", "v673", "v674", "v675", "v676"].includes(VER)) TB("2E (v5.90): nobody counted 65+ — Mississippi taxes the withdrawals (0.04 × 500,000), not the pension in payment",
      S({ code: "MS", fallbackRate: 0, retIncome: 5e5, pen: 2e5, work: 0, capGains: 0,
          ssTaxableFed: 0, persons65: 0 }), "MS", 20000);

    // ── THE DEFECT TEST D-5 ACTUALLY NAMES: a state whose behaviour contradicts its own note.
    // Scanned across all 51. Seven candidates surfaced; six were dollar figures in the note that
    // are AGI THRESHOLDS or explicitly unmodelled provisions, not exclusions — correct as written.
    // One is a genuine documentation gap and is pinned below.
    let noTaxOK = 0, exclOK = 0;
    for (const c of Object.keys(R)) {
      const r = R[c], n = (r.note || "").toLowerCase();
      if (/no (state )?income tax/.test(n) && r.rate !== 0) noTaxOK++;
      if (r.excl65 > 0 && !/\$\d/.test(n)) exclOK++;
    }
    T("2E notes: every state claiming no income tax really has rate 0", noTaxOK, 0);
    T("2E notes: every state with a 65+ exclusion names a figure in its note", exclOK, 0);

    // [KNOWN DEFECT 2026-08-12 | MT note omits SS] — OPERATIONS §D pin.
    // Montana carries ss: 0.5, so the model taxes half of federally-taxable Social Security there.
    // Its note reads only "$5,500 65+ subtraction" and never mentions Social Security. Every OTHER
    // partial-SS state (CO, CT, MN, NM, RI, UT, VT) says so in its note. The modelling is right and
    // the disclosure is incomplete — the mild form of the defect D-5 names, which is why it is
    // pinned rather than treated as a stop. FLIP THIS PIN when the note is corrected.
    // [FIXED v5.29, was KNOWN DEFECT 2026-08-12] Montana's note now says so. The generalised form
    // is asserted instead of the single state, because the defect was MT being the odd one out:
    // ALL EIGHT partial-SS states must disclose the treatment, and a ninth added later must too.
    //
    // GATED TO v529+ per OPERATIONS §B2. v5.28 and earlier legitimately carry the old MT note, and
    // asserting the correction against them would break the frozen prior-leg replay — the exact
    // mistake made at v5.27 and the reason that rule exists. History asserts the pin; v5.29 asserts
    // the fix. Caught here by the prior leg failing 1, not by remembering.
    const _v = Number(String(VER).replace(/[^0-9]/g, "")) || 0;   // "v529" -> 529
    // The note-vs-code age matcher (see the §2E extinction invariant below for why the range
    // excludes exactly 65 and why it recognises only two phrasings). Declared HERE rather than
    // at its use site because two sibling version blocks both need it.
    const _AGE_NOTE = /\bfrom age (5\d|6[0-46-9]|7\d)\b|\b(5\d|6[0-46-9]|7\d)\+/;
    if (_v >= 529) {
      T("[FIXED v5.29] every partial-SS state discloses SS treatment in its note",
        Object.keys(R).filter(c => R[c].ss > 0 && !/social security|\bss\b/i.test(R[c].note || "")).length, 0);
    } else {
      T("[KNOWN DEFECT 2026-08-12, pre-v5.29] MT taxes SS and its note does not say so",
        /social security|\bss\b/i.test(R.MT.note || "") ? 1 : 0, 0);
    }
    T("2E control: there really are eight states that tax some SS (not vacuous)",
      Object.keys(R).filter(c => R[c].ss > 0).length, 8);
    // v5.73: of the eight, Montana alone taxes the FULL federally-taxable amount; seven remain at half.
    if (_v >= 585) {   // v5.85 (D-19): the seven carry the state's own rule; no fractional factor survives
      T("2E [v5.85]: no partial-SS factor survives; CO CT MN NM RI UT VT carry an ssRule, and Montana stays at ss 1",
        (Object.keys(R).filter(c => R[c].ss > 0 && R[c].ss < 1).length === 0 && Object.keys(R).filter(c => R[c].ssRule).sort().join(",") === "CO,CT,MN,NM,RI,UT,VT" && R.MT.ss === 1) ? 1 : 0, 1);
    } else if (_v >= 573) {
      T("2E [v5.73]: exactly seven partial-SS states (ss 0.5), and Montana at ss 1",
        (Object.keys(R).filter(c => R[c].ss === 0.5).sort().join(",") === "CO,CT,MN,NM,RI,UT,VT" && R.MT.ss === 1) ? 1 : 0, 1);
    }
    T("2E: and no state claims SS treatment it does not model",
      Object.keys(R).filter(c => !R[c].ss && /\bss (is )?taxed|taxes social security/i.test(R[c].note || "")).length, 0);

    // ── D-3c DOLLAR-EXACT. Deliberately NOT numbered as an archetype: §2E's header names the five
    // rule-table archetypes D-5 scoped, and this is not a sixth. It is a measurement of how far one
    // of them sits from the statute. An exclusion that is INCOME-LIMITED IN LAW and applied
    // UNCONDITIONALLY by `stateTaxAnnual`. New Jersey. Archetypes 1-6 above ask whether the code
    // implements the documented approximation correctly; this one measures, in dollars, how far the
    // documented approximation is from the statute. It is the INSTRUMENT, NOT THE REPAIR —
    // SCOPE_STATE_FIXTURES §4 is explicit that fixing D-3c is a separate job, and this block does
    // not reopen it.
    //
    // ⚠ NJ IS ONE MECHANISM OF AT LEAST THREE, not "the" D-3c case. The 65+ exclusion class is
    // wrong in at least three distinct ways, and only the first is what this block measures:
    //   1. INCOME-LIMITED IN LAW, APPLIED UNCONDITIONALLY  — NJ. Measured below.
    //   2. REDUCED BY SOCIAL SECURITY RECEIVED             — MD, ME, CO. Nothing in this project
    //      models it; `boundaries.mjs`'s state_excl_limited row (retired at v5.69) could not see it. Disclosed at v5.54,
    //      not modelled. See docs/AUDIT_STATE_EXCL65_NOTES.md.
    //   3. AGE THRESHOLD BELOW 65                          — KY has NO age test at all, DE is 60,
    //      NJ itself is 62, SC is tiered. `excl65 * persons65` can only express "65 or over", so
    //      every such state is UNDER-applied for ages threshold-to-64. Direction is CONSERVATIVE,
    //      the opposite of (1) and (2). See docs/AUDIT_STATE_EXCL65_ROUND2.md §0.
    //
    // Household: MFJ, both 65+, NJ, RETIREMENT INCOME ONLY — no SS (NJ excludes it from gross
    // income entirely), no wages, no gains. Total income therefore equals retirement income, which
    // is what makes the exclusion band unambiguous.
    //
    // SOURCES — NJ Division of Taxation, not a summary site and not the model's own `note`:
    //   [S1] Retirement Income Exclusions, nj.gov/treasury/taxation/njit7.shtml
    //   [S2] Tax Rate Schedules (Table B, MFJ)
    //   [S3] Personal exemptions: $1,000 each + $1,000 each at 65+ = $4,000 for this household
    //
    // NJ's exclusion is a percentage OF PENSION INCOME (capped at $100,000 MFJ), not a percentage
    // of the cap — the distinction that makes $120,000 exclude $60,000 rather than $50,000:
    //   income <= $100,000  -> 100%      $100,001-125,000 -> 50%
    //   $125,001-150,000    ->  25%      above $150,000   ->  0%
    //
    // | income   | NJ excl  | NJ base  | NJ tax [S2] | after exempt [S3] | model excl | model tax |
    // | $ 90,000 | $ 90,000 | $      0 | $     0.00  | $     0.00        | $ 90,000   | $    0.00 |
    // | $120,000 | $ 60,000 | $ 60,000 | $ 1,050.00  | $   952.00        | $120,000   | $    0.00 |
    // | $140,000 | $ 35,000 | $105,000 | $ 3,026.25  | $ 2,805.25        | $140,000   | $    0.00 |
    // | $200,000 | $      0 | $200,000 | $ 8,697.50  | $ 8,442.70        | $150,000   | $2,750.00 |
    //
    // NJ hand-arithmetic, Table B MFJ, each bracket walked independently of the subtract form:
    //   $ 60,000 base -> 2.45%  band: 0.0245 x  60,000 -   420.00 = $1,050.00
    //   $105,000 base -> 5.525% band: 0.05525 x 105,000 - 2,775.00 = $3,026.25
    //   $200,000 base -> 6.37%  band: 0.0637 x 200,000 - 4,042.50 = $8,697.50
    //
    // MODEL hand-arithmetic: excl = 75,000 x 2 = 150,000, unconditional at every income.
    //   retBase = max(0, income - 150,000);  tax = 0.055 x retBase
    //   $ 90,000 -> max(0, -60,000) = 0        -> $0.00
    //   $120,000 -> max(0, -30,000) = 0        -> $0.00
    //   $140,000 -> max(0, -10,000) = 0        -> $0.00
    //   $200,000 -> max(0,  50,000) = 50,000   -> 0.055 x 50,000 = $2,750.00
    const NJ = inc => S({ code: "NJ", fallbackRate: 0, retIncome: inc, pen: 0, work: 0,
                          capGains: 0, ssTaxableFed: 0, persons65: 2 });

    // ⚠ GATED AT v5.67, WHICH IS THE GATE THE KNOWN-DEFECT BLOCK BELOW SAID WAS OWED "in the same
    //   release as the fix, not later." The frozen prior leg legitimately carries the unconditional
    //   behaviour; asserting the fix against it is the v5.27 mistake §B2 exists to prevent.
    T("2E D-3c (NJ, MFJ 65+): $90,000 — below the limit, model and statute agree",  NJ(90000),  0);
    if (_v >= 567) {
      // FIXED v5.67 — the exclusion is income-conditioned. 50% / 25% / 0% of the payments received.
      TB("[FIXED v5.67] 2E D-3c (NJ, MFJ 65+): $120,000 — tier 2 excludes 50%, so 0.055 x 60,000",
        NJ(120000), "NJ", 3300);
      TB("[FIXED v5.67] 2E D-3c (NJ, MFJ 65+): $140,000 — tier 3 excludes 25%, so 0.055 x 105,000",
        NJ(140000), "NJ", 5775);
      TB("[FIXED v5.67] 2E D-3c (NJ, MFJ 65+): $200,000 — tier 4 excludes nothing, so 0.055 x 200,000",
        NJ(200000), "NJ", 11000);
    } else {
      T("2E D-3c (NJ, MFJ 65+): $120,000 — model shields everything",                 NJ(120000), 0);
      T("2E D-3c (NJ, MFJ 65+): $140,000 — model still shields everything",           NJ(140000), 0);
      T("2E D-3c (NJ, MFJ 65+): $200,000 — model taxes only income above $150,000",   NJ(200000), 2750);
    }

    // NOT VACUOUS. $90,000 is the AGREEMENT point: below NJ's threshold the statute also shields
    // everything, so this case set cannot be read as "the model is simply always wrong". Without
    // it, an implementation that returned 0 for every NJ input would pass three of the four.
    T("2E D-3c control: the $90,000 agreement point is a real agreement, not a shared zero",
      NJ(90000) === 0 && NJ(200000) > 0 ? 1 : 0, 1);

    // [KNOWN DEFECT 2026-08-29 | NJ exclusion applied unconditionally] — OPERATIONS §D pin.
    // The gap is asserted, not just the model's output, so the pin records WHAT is wrong and BY HOW
    // MUCH. Comparison is against the NO-EXEMPTION column: the model has no personal-exemption
    // concept, so that is the comparable quantity. The after-exemption figures are carried in the
    // table above so the household's actual liability is on the record and this test cannot be
    // accused of picking the flattering comparison.
    // FLIP THESE PINS when D-3c is fixed — at that point NJ(120000) should be 1050, NJ(140000)
    // should be 3026.25, and the gaps go to zero.
    //
    // ⚠ NO VERSION GATE TODAY, AND THAT IS A DECISION, NOT AN OVERSIGHT (OPERATIONS §B2).
    // This block adds no source change, so all four figures are true on BOTH legs of every pair
    // that replays it. THE MOMENT D-3c IS FIXED, THESE PINS NEED A GATE — the frozen prior leg will
    // legitimately carry the unconditional behaviour, and asserting the fix against it is exactly
    // the v5.27 mistake §B2 exists to prevent. §2E already has the `_v` variable for that purpose,
    // used by the Montana pin above. Write the gate in the same release as the fix, not later.
    if (_v >= 567) {
      // ⚠ [FIXED v5.67, was KNOWN DEFECT 2026-08-29] THE EXCLUSION ERROR IS GONE AND THE SIGN OF
      //   WHAT REMAINS HAS FLIPPED. The pins are kept rather than deleted, because the residual is
      //   still a real approximation and its DIRECTION is the thing worth asserting.
      //
      //   At $200,000, decomposed one term at a time (the same decomposition as before, re-read):
      //     model at v5.67, correct exclusion, flat 5.5%        $11,000.00
      //     NJ Table B graduated schedule                       $ 8,697.50   rate: -$2,302.50
      //   The exclusion term is now ZERO. What is left is the flat-rate approximation ALONE, and it
      //   is CONSERVATIVE at all three incomes — the model overstates New Jersey tax. That is the
      //   direction the design default asks for, and it is the opposite of what shipped before.
      const _gap = i => Number((S({ code: "NJ", fallbackRate: 0, retIncome: i, pen: 0, work: 0,
                                    capGains: 0, ssTaxableFed: 0, persons65: 2 }) - i * 0).toFixed(2));
      // v6.00: on a bracket leg the model IS New Jersey's graduated schedule, so each residual below is asserted to be ZERO — the
      //   flat-rate error this block has pinned since v5.67 is gone (SCOPE_D22_BRACKETS_V600). The prior leg keeps the overstatement.
      // v6.02 (DD-14): New Jersey now takes its personal exemptions ($1,000 each and $1,000 more each at 65 — $4,000 for this couple), so the
      //   graduated figure the residual is measured against is the same base AFTER them (qa/d30_ref.mjs); the residual is still zero.
      if (D30L) for (const [i, b] of [[120000, 60000], [140000, 105000], [200000, 200000]]) {
        const m = NJ(i), w = D30B("NJ", b);
        T(`[FIXED v5.67] NJ $${i.toLocaleString("en-US")}: the residual against the graduated schedule [v6.02: the base $${b.toLocaleString("en-US")} after New Jersey's exemptions -> $${(+w).toFixed(2)}; residual zero]`, Number((m - w).toFixed(2)), 0);
      } else {
      TV("[FIXED v5.67] NJ $120,000: the residual is the FLAT-RATE error alone, and it OVERSTATES — model $3,300.00 vs graduated $1,050.00",
        Number((NJ(120000) - 1050.00).toFixed(2)), 2250.00, Number((SCH("NJ", 3300) - 1050.00).toFixed(2)));
      TV("[FIXED v5.67] NJ $140,000: same, overstating — model $5,775.00 vs graduated $3,026.25",
        Number((NJ(140000) - 3026.25).toFixed(2)), 2748.75, Number((SCH("NJ", 5775) - 3026.25).toFixed(2)));
      TV("[FIXED v5.67] NJ $200,000: same, overstating — model $11,000.00 vs graduated $8,697.50",
        Number((NJ(200000) - 8697.50).toFixed(2)), 2302.50, Number((SCH("NJ", 11000) - 8697.50).toFixed(2)));
      }
      T(`[EXTINCTION v5.67] NJ never understates against the graduated schedule at any of the three pinned incomes — the optimistic direction is extinct${D30L ? " [v6.02: the schedule after New Jersey's exemptions]" : ""}`,
        (D30L ? [[120000, 60000], [140000, 105000], [200000, 200000]].every(([i, b]) => { const m = NJ(i); return m >= D30B("NJ", b) - EPS; })
              : (NJ(120000) >= 1050 && NJ(140000) >= 3026.25 && NJ(200000) >= 8697.50)) ? 1 : 0, 1);
    } else {
      T("[KNOWN DEFECT 2026-08-29] NJ $120,000: model understates by the full statutory tax",
        Number((1050.00 - NJ(120000)).toFixed(2)), 1050.00);
      T("[KNOWN DEFECT 2026-08-29] NJ $140,000: model understates by the full statutory tax",
        Number((3026.25 - NJ(140000)).toFixed(2)), 3026.25);
      T("[KNOWN DEFECT 2026-08-29] NJ $200,000: model understates by $5,947.50",
        Number((8697.50 - NJ(200000)).toFixed(2)), 5947.50);
    }

    // THE TWO ERRORS HAVE OPPOSITE SIGNS, which is why a single wrong figure cannot be blamed on
    // either alone. Decomposed at $200,000, one term at a time:
    //   model as shipped                                    $ 2,750.00
    //   correct exclusion ($0), model's flat 5.5%            $11,000.00   exclusion: +$8,250.00
    //   + NJ Table B graduated schedule                      $ 8,697.50   rate:      -$2,302.50
    // The exclusion error is OPTIMISTIC and larger; the flat-rate error is CONSERVATIVE and
    // smaller; the net is optimistic, which is the direction this project treats as the wrong way
    // to be wrong.
    T("2E D-3c: the flat-rate term alone would OVERstate, so the net error is not one effect",
      Number((0.055 * 200000 - 8697.50).toFixed(2)), 2302.50);

    // ⚠ GATED TO v555+ per OPERATIONS §B2. v5.54 and earlier legitimately apply a hardcoded 65 at
    // every state, and asserting the fix against them breaks the frozen prior-leg replay — the
    // v5.27 mistake. The else-branch pins the pre-fix behaviour so the flip is self-verifying.
    if (_v >= 555) {
      // ── AGE FLOOR (v5.55). `excl65` used to be gated on a hardcoded 65 at all three call sites.
      // The states do not agree on 65: Kentucky attaches NO age test in law, Delaware's starts at 60.
      // `STATE_RULES.exclAge` carries a state's own floor and is absent for the 47 that use 65.
      // Verified against KY DOR Schedule M and 30 Del. C. §1106 — docs/AUDIT_STATE_EXCL65_ROUND2.md.
      //
      // ⚠ DIRECTION: this makes the estimate LOWER, not higher. The old behaviour withheld a real
      // statutory exclusion and so OVERSTATED state tax — the conservative direction, which is why it
      // survived undisclosed. Correct beat conservative here by decision (scope D-c).
      const AGE = (code, ageA, ageB, over) =>
        S({ code, fallbackRate: 0, retIncome: 100000, pen: 0, work: 0, capGains: 0,
            ssTaxableFed: 0, ageA, ageB, single: !!over });

      // hand KY ($31,110 each, NO floor). The EXCLUSION is unchanged by v5.57; only the RATE moves.
      //   base = 100,000 - 62,220 = 37,780
      //   pre-v5.57  0.040 x 37,780 = 1,511.20
      //   v5.57+     0.035 x 37,780 = 1,322.30   (HB 1, 2025 — KRS 141.020, effective TY2026)
      // ⚠ GATED ON THE VERSION TAG, and NOT on a rate read back from STATE_RULES. A pin that
      //   sources its expectation from the app agrees with the app when the app is wrong, which
      //   is exactly the defect this release corrects. (scope D-3)
      const _kyAge = _v >= 557 ? 1322.30 : 1511.20;
      TF(`2E age (KY, no statutory age test): a 60-year-old couple gets the full exclusion — $${_kyAge}`,
        AGE("KY", 60, 60), "KY", 0.035, _kyAge);
      TF(`2E age (KY): and so does a 45-year-old couple — there is no floor to clear — $${_kyAge}`,
        AGE("KY", 45, 45), "KY", 0.035, _kyAge);
      // hand DE (rate 5.5%, $12,500 each, floor 60):
      //   61/61 -> 0.055 x (100,000 - 25,000) = 4,125.00
      //   59/59 -> 0.055 x  100,000           = 5,500.00
      //   61/59 -> 0.055 x (100,000 - 12,500) = 4,812.50
      TB2("2E age (DE, floor 60): both spouses over the floor get one exclusion each",
        AGE("DE", 61, 61), "DE", 4125.00);
      TB2("2E age (DE, floor 60): both under the floor get nothing",
        AGE("DE", 59, 59), "DE", 5500.00);
      TB2("2E age (DE, floor 60): one each side of the floor gets exactly one exclusion",
        AGE("DE", 61, 59), "DE", 4812.50);

      // NOT VACUOUS, and this is the assertion that would have caught a global floor change:
      // a state with NO exclAge must still use 65. AL's statutory floor IS 65, so it must not move.
      // hand AL (4.5%, $6,000 each): 65/65 -> 0.045 x (100,000 - 12,000) = 3,960.00
      //                              64/64 -> 0.045 x  100,000           = 4,500.00
      TB2("2E age control: a state with no exclAge still uses 65 (AL, both 65)", AGE("AL", 65, 65), "AL", 3960.00);
      TB2("2E age control: and denies it one year earlier (AL, both 64)",       AGE("AL", 64, 64), "AL", 4500.00);
      // ⚠ GATED AGAIN AT v565 (OPERATIONS §B2). Connecticut joins the set: populating its
      // income-conditioned exemption REQUIRES `exclAge: 0`, because Connecticut conditions on
      // income alone and the engine's default floor is 65. v5.64 and earlier legitimately carry
      // four, so the five-member expectation must not be asserted against them.
      // ⚠ GATED AGAIN AT v567. New Jersey joins the set: its statutory floor is 62, modelled from
      // v5.67 (D-NJ-1). It was withheld while NJ's cap was wrong — 62 alone would have granted a
      // 62-64 couple $150K against a $100K household cap — and that reason expired with the table.
      if (_v >= 567) {
        T("2E age control: exactly six states carry an exclAge",
          Object.keys(R).filter(c => R[c].exclAge !== undefined).length, 6);
        T("2E age control: and they are CT, DE, KY, NJ, RI and WI",
          Object.keys(R).filter(c => R[c].exclAge !== undefined).sort().join(",") === "CT,DE,KY,NJ,RI,WI" ? 1 : 0, 1);
      } else if (_v >= 565) {
        T("2E age control: exactly five states carry an exclAge",
          Object.keys(R).filter(c => R[c].exclAge !== undefined).length, 5);
        T("2E age control: and they are CT, DE, KY, RI and WI",
          Object.keys(R).filter(c => R[c].exclAge !== undefined).sort().join(",") === "CT,DE,KY,RI,WI" ? 1 : 0, 1);
      } else if (_v >= 560) {
        T("2E age control: exactly four states carry an exclAge",
          Object.keys(R).filter(c => R[c].exclAge !== undefined).length, 4);
        T("2E age control: and they are DE, KY, RI and WI",
          Object.keys(R).filter(c => R[c].exclAge !== undefined).sort().join(",") === "DE,KY,RI,WI" ? 1 : 0, 1);
      } else {
        T("2E age control: exactly two states carry an exclAge",
          Object.keys(R).filter(c => R[c].exclAge !== undefined).length, 2);
        T("2E age control: and they are KY and DE",
          Object.keys(R).filter(c => R[c].exclAge !== undefined).sort().join(",") === "DE,KY" ? 1 : 0, 1);
      }

      // ── EXTINCTION INVARIANTS (OPERATIONS §D). Each pins a defect class shut, not a figure.
      // [1] The two thresholds v5.55 deliberately does NOT model. Decisions D-d and D-e.
      //     NJ's cap is a HOUSEHOLD amount, so applying its 62 floor alone would grant a 62-64 couple
      //     $150,000 against a $100,000 statutory cap — worse, not better. SC's under-65 rule is a
      //     second AMOUNT, not an earlier start, and exclAge cannot express it.
      T(_v >= 567
          ? "[REVERSED v5.67, was BY DECISION v5.55] NJ NOW carries exclAge 62 — the statute's floor. It was withheld only because the cap was wrong, and that reason expired with the income-conditioned table (D-NJ-1)"
          : "[BY DECISION v5.55] NJ carries no exclAge — its 62 floor is disclosed, not modelled",
        (_v >= 567 ? R.NJ.exclAge === 62 : R.NJ.exclAge === undefined) ? 1 : 0, 1);
      T("[BY DECISION v5.55] SC carries no exclAge — its under-65 tier is a second amount, not a floor",
        R.SC.exclAge === undefined ? 1 : 0, 1);
      // [2] A state that claims an age in its note must not silently keep the 65 default. This is the
      //     class the whole release exists to close: note said 60, code said 65, nothing compared them.
      //
      //     ⚠ v5.60 WIDENED THE AGE RANGE, and the widening is not "past 64" — that was the obvious
      //     reading and it is wrong. The engine's default floor IS 65, so a note reading "65+" beside
      //     no exclAge is AGREEMENT, not a defect: extending the range to 6\d flags CO, GA, LA, MT,
      //     NM, VA and WV, all of them correct. 65 is the one value that must be EXCLUDED, not the
      //     top of the range — hence 6[0-46-9]. Measured, not reasoned: the naive widening returned
      //     eight states against shipped v5.59 and this one returns exactly WI.
      //
      //     ⚠ AND THE MATCHER RECOGNISES EXACTLY TWO PHRASINGS — "from age NN" and "NN+". Rhode
      //     Island's v5.59 note said "requires full retirement age (67)" and was therefore invisible
      //     to this invariant in ANY widening, which is half of why the v5.60 defect survived v5.55.
      //     RI's note now says "from age 67" so the check can see it. A third state wording an age
      //     some other way would be invisible again; that limitation is recorded in TESTING.md
      //     rather than papered over with a longer phrase list.
      const _ageNoteOffenders = (pat) => Object.keys(R).filter(c => {
        const n = (R[c].note || "").toLowerCase();
        if (R[c].exclAge !== undefined) return false;                 // already modelled
        if (!R[c].excl65) return false;                               // no exclusion to gate
        if (/\bnot modelled\b|\bnot modeled\b|\bdisclosed\b/.test(n)) return false;  // deliberate, stated
        return pat.test(n);
      });
      if (_v >= 560) {
        T("2E notes: no state's note names an age other than 65 while its code still uses 65",
          _ageNoteOffenders(_AGE_NOTE).length, 0);
      } else {
        // The frozen leg carries the defect, so the WIDENED matcher must FIRE here. This is the
        // invariant's own non-vacuity proof, made permanent: if a future edit narrows the pattern
        // back, this pin fails on the prior leg rather than passing silently on both.
        T("[KNOWN DEFECT pre-v5.60] the widened matcher fires on WI, whose note named a 67 floor its code did not apply",
          _ageNoteOffenders(_AGE_NOTE).join(",") === "WI" ? 1 : 0, 1);
        T("[KNOWN DEFECT pre-v5.60] and RI is absent from that set — its wording was invisible to the matcher, not merely out of range",
          _ageNoteOffenders(_AGE_NOTE).includes("RI") ? 1 : 0, 0);
      }
      // [3] The D-3c pins above measure a 65+ household. This release must not move them.
      TB("2E age: the D-3c NJ case set still reads the same through the AGE path as through persons65",
        S({ code: "NJ", fallbackRate: 0, retIncome: 200000, pen: 0, work: 0, capGains: 0,
            ssTaxableFed: 0, ageA: 65, ageB: 65 }), "NJ", _v >= 567 ? 11000 : 2750);
      // [4] The legacy count path must still work for a caller that supplies no ages, or a partial
      //     caller would silently receive NO exclusion instead of the old behaviour.
      TB2("2E age: a caller supplying persons65 and no ages still gets the old behaviour",
        S({ code: "AL", fallbackRate: 0, retIncome: 100000, pen: 0, work: 0, capGains: 0,
            ssTaxableFed: 0, persons65: 2 }), "AL", 3960.00);
    } else {
      // [KNOWN DEFECT pre-v5.55] every state's exclusion was gated on a hardcoded 65, so a state
      // with a lower statutory floor — or none at all — withheld a real exclusion. CONSERVATIVE
      // direction: it overstated state tax. These flip at v5.55.
      T("[KNOWN DEFECT pre-v5.55] KY's exclusion was withheld below 65 despite no statutory age test",
        S({ code: "KY", fallbackRate: 0, retIncome: 100000, pen: 0, work: 0, capGains: 0,
            ssTaxableFed: 0, ageA: 60, ageB: 60 }), 0.04 * 100000);
      T("[KNOWN DEFECT pre-v5.55] DE's exclusion was withheld from 60-64 despite a statutory floor of 60",
        S({ code: "DE", fallbackRate: 0, retIncome: 100000, pen: 0, work: 0, capGains: 0,
            ssTaxableFed: 0, ageA: 61, ageB: 61 }), 0.055 * 100000);
      T("[KNOWN DEFECT pre-v5.55] no state carried an exclAge field at all",
        Object.keys(R).filter(c => R[c].exclAge !== undefined).length, 0);
    }

    // ── SS OFFSET (v5.56). Maryland and Maine reduce the exclusion DOLLAR-FOR-DOLLAR by the Social
    // Security each taxpayer actually RECEIVED. Sources: Comptroller of MD, Maryland Pension
    // Exclusion KB0010012 / Worksheet 13A; Maine Revenue Services Individual Income Tax FAQ and the
    // 2025 Form 1040ME instructions. Recorded in docs/AUDIT_STATE_EXCL65_NOTES.md §1.
    //
    // ⚠ DIRECTION: this RAISES the estimate. The old treatment granted the full exclusion whatever
    // the household's Social Security, which OVERSTATED it — the optimistic direction, and the only
    // one of the three exclusion mechanisms that erred that way.
    //
    // ⚠ GROSS, NOT `ssTaxableFed`. Both statutes count benefits RECEIVED — Maine's says taxable and
    // nontaxable explicitly. `ssTaxableFed` is at most 85% and often far less, so wiring it in here
    // would under-apply the offset. The gross-vs-taxable case below is what catches that mistake.
    if (_v >= 556) {
      const OFF = (code, retIncome, ssA, ssB, rate) =>
        S({ code, fallbackRate: 0, retIncome, pen: 0, work: 0, capGains: 0, ssTaxableFed: 0,
            ssGrossA: ssA, ssGrossB: ssB, ageA: 65, ageB: 65 });
      // hand MD (cap $40,600 each, 7.5%, retIncome $120,000):
      //   SS 0      -> excl 2 x 40,600 = 81,200 -> 0.075 x  38,800 = 2,910.00
      //   SS 10k ea -> excl 2 x 30,600 = 61,200 -> 0.075 x  58,800 = 4,410.00
      //   SS 40k ea -> excl 2 x    600 =  1,200 -> 0.075 x 118,800 = 8,910.00
      //   SS 50k ea -> excl 0 (floored, NOT -9,400 each) -> 0.075 x 120,000 = 9,000.00
      TB2("2E ssOffset (MD): zero Social Security leaves the exclusion whole", OFF("MD",120000,0,0),      "MD", 2910.00);
      TB2("2E ssOffset (MD): $10,000 each reduces it dollar-for-dollar",      OFF("MD",120000,10000,10000), "MD", 4410.00);
      TB2("2E ssOffset (MD): $40,000 each all but eliminates it",             OFF("MD",120000,40000,40000), "MD", 8910.00);
      TB2("2E ssOffset (MD): above the cap it FLOORS at zero, never negative",OFF("MD",120000,50000,50000), "MD", 9000.00);
      // hand ME (cap $48,216 each, 7.15%, retIncome $150,000):
      //   SS 0      -> excl 96,432 -> 0.0715 x  53,568 = 3,830.11 (3,830.112 -> banker-free round)
      //   SS 20k ea -> excl 56,432 -> 0.0715 x  93,568 = 6,690.11
      //   SS 50k ea -> excl 0      -> 0.0715 x 150,000 = 10,725.00
      // v5.86 (D-18) — cap $49,824 from v586 (TY2026): SS 0 -> excl 99,648 -> 0.0715 x 50,352 = 3,600.168;
      //   SS 20k ea -> excl 59,648 -> 0.0715 x 90,352 = 6,460.168; SS 50k ea still exceeds the cap -> 10,725.00 unchanged.
      const _me586 = (Number(String(VER).replace(/[^0-9]/g, "")) || 0) >= 586;
      TB2("2E ssOffset (ME): zero Social Security leaves the deduction whole", OFF("ME",150000,0,0),         "ME", _me586 ? 3600.168 : 3830.112);
      TB2("2E ssOffset (ME): $20,000 each reduces it dollar-for-dollar",       OFF("ME",150000,20000,20000), "ME", _me586 ? 6460.168 : 6690.112);
      TB2("2E ssOffset (ME): above the cap the deduction is gone entirely",    OFF("ME",150000,50000,50000), "ME", 10725.00);

      // THE ASSERTION THAT JUSTIFIES THE REWRITE. Before v5.56 the exclusion was `cap x count`, and
      // a count cannot distinguish these two households — same total SS, same number of qualifying
      // people, DIFFERENT statutory exclusion, because each person's offset floors independently.
      //   10k/50k -> (40,600-10,000) + (40,600-40,600 floored at 0... no: 40,600-50,000 -> 0)
      //           -> 30,600 + 0 = 30,600 -> 0.075 x 89,400 = 6,705.00
      //   30k/30k -> 10,600 + 10,600 = 21,200 -> 0.075 x 98,800 = 7,410.00
      TB2("2E ssOffset (MD): asymmetric spouses — $10k/$50k", OFF("MD",120000,10000,50000), "MD", 6705.00);
      TB2("2E ssOffset (MD): and the SAME TOTAL split evenly gives a DIFFERENT answer",
        OFF("MD",120000,30000,30000), "MD", 7410.00);
      T("2E ssOffset: the two differ — a per-person offset is not expressible as a count",
        OFF("MD",120000,10000,50000) === OFF("MD",120000,30000,30000) ? 0 : 1, 1);

      // GROSS, NOT TAXABLE. ssTaxableFed is deliberately 0 in every case above; if someone rewires
      // the offset to read it, every MD/ME assertion above returns the unoffset figure and this
      // case pins the reason.
      TB2("2E ssOffset: the offset reads GROSS SS — ssTaxableFed does not drive it",
        S({ code: "MD", fallbackRate: 0, retIncome: 120000, pen: 0, work: 0, capGains: 0,
            ssTaxableFed: 99999, ssGrossA: 50000, ssGrossB: 50000, ageA: 65, ageB: 65 }), "MD", 9000.00);

      // ── EXTINCTION INVARIANTS
      T("[BY DECISION v5.56] exactly two states carry ssOffset",
        Object.keys(R).filter(c => R[c].ssOffset).length, 2);
      T("[BY DECISION v5.56] and they are MD and ME",
        Object.keys(R).filter(c => R[c].ssOffset).sort().join(",") === "MD,ME" ? 1 : 0, 1);
      // CO is deliberately NOT flagged: its $24K is a SHARED CAP covering SS and pension together,
      // not a dollar-for-dollar reduction of one by the other. A third mechanism, out of scope.
      T("[BY DECISION v5.56] CO carries no ssOffset — its shared cap is a different mechanism",
        R.CO.ssOffset === undefined ? 1 : 0, 1);
      // Every ssOffset state must SAY so. This is the class the release closes: the offset was the
      // dominant effect for MD and ME and the notes did not mention it until v5.54.
      T("2E ssOffset: every flagged state's note names the Social Security reduction",
        Object.keys(R).filter(c => R[c].ssOffset &&
          !/reduced dollar-for-dollar by the social security/i.test(R[c].note || "")).length, 0);
      // The statutory amounts were corrected in the same release (decision D-c).
      T("2E ssOffset (MD): the modelled cap is the current statutory figure", R.MD.excl65, 40600);
      // v5.86 (D-18): $49,824 from v586 (TY2026, MRS 2026 Form 1040ES-ME line 2); earlier legs keep the $48,216 they shipped with.
      T("2E ssOffset (ME): the modelled cap is the current statutory figure", R.ME.excl65, (Number(String(VER).replace(/[^0-9]/g, "")) || 0) >= 586 ? 49824 : 48216);
      // AND THE OTHER TWO MECHANISMS MUST NOT MOVE.
      // ⚠ AND — added v5.67 — this cell now also proves the MEASURE. NJ's base is `agiExSS`, so the
      // $80,000 of gross Social Security here must not move the household up a tier or change the
      // answer at all. Under `base: "agi"` it could not stay equal to the cell above.
      TB("2E ssOffset: NJ has no ssOffset, and its agiExSS measure ignores Social Security entirely",
        S({ code: "NJ", fallbackRate: 0, retIncome: 200000, pen: 0, work: 0, capGains: 0,
            ssTaxableFed: 0, ssGrossA: 40000, ssGrossB: 40000, ageA: 65, ageB: 65 }), "NJ", _v >= 567 ? 11000 : 2750);
      // KY carries no ssOffset, so Social Security must not touch its exclusion on EITHER build.
      // The figure moves at v5.57 for the RATE alone — same gate, same reason.
      TF("2E ssOffset: the v5.55 age floors are untouched (KY has no ssOffset)",
        S({ code: "KY", fallbackRate: 0, retIncome: 100000, pen: 0, work: 0, capGains: 0,
            ssTaxableFed: 0, ssGrossA: 30000, ssGrossB: 30000, ageA: 60, ageB: 60 }),
        "KY", 0.035, _v >= 557 ? 1322.30 : 1511.20);
      // —— v5.57 EXTINCTION · a rate and the note describing it must not drift apart ——
      // THE CLASS THIS CLOSES. Kentucky carried 4% in code and 3.5% in law for eight months and
      // nothing compared the two. The note is the only place a reader sees which YEAR a rate
      // belongs to, so moving the constant and leaving the note is the same defect in other
      // clothes — the v5.55 finding was its mirror ("the note is right and the code is wrong").
      if (_v >= 557) {
        // ⚠ AS A BOOLEAN, NOT AS A NUMBER. `T` compares with EPS = $0.01, a tolerance sized for
        //   DOLLAR figures. A RATE differs by 0.005 here, so the numeric form passed against a
        //   reverted 4% build and would pass for anything from 2.5% to 4.5% — vacuous coverage of
        //   exactly the constant this release corrects. Found by negative control C1, not by review.
        T("[EXTINCTION v5.57] KY's modelled rate is exactly 3.5%",
          R.KY.rate === 0.035 ? 1 : 0, 1);
        T("[EXTINCTION v5.57] and KY's note states that rate, so moving one without the other fails",
          /\b3\.5\s*%/.test(R.KY.note) ? 1 : 0, 1);
        T("[EXTINCTION v5.57] KY's note names the year the rate takes effect",
          /\b2026\b/.test(R.KY.note) ? 1 : 0, 1);
        T("[EXTINCTION v5.57] and cites the enacting act, not a secondary source",
          /HB\s*1\b/.test(R.KY.note) && /141\.020/.test(R.KY.note) ? 1 : 0, 1);
        // DE was AUDITED and found CORRECT at v5.57 — HB 108 never left committee. Pinned so a
        // future session does not "fix" it toward a bill that is not law.
        T("[BY DECISION v5.57] DE stays $12,500 — HB 108 was introduced, never enacted",
          R.DE.excl65, 12500);
        T("[BY DECISION v5.57] and DE's note discloses that military pensions differ and are unmodelled",
          /military pension/i.test(R.DE.note) ? 1 : 0, 1);
      } else {
        T("[KNOWN DEFECT pre-v5.57] KY carried exactly 4% after the statute moved to 3.5%",
          R.KY.rate === 0.04 ? 1 : 0, 1);   // boolean for the same EPS reason as above
        T("[KNOWN DEFECT pre-v5.57] and its note named no rate year at all",
          /\b2026\b/.test(R.KY.note) ? 1 : 0, 0);
      }

      // ─── v5.59 · Rhode Island and Wisconsin `excl65` carried SUPERSEDED amounts ───
      // SCOPE_EXCL65_STALE_RI_WI.md / AUDIT_STATE_EXCL65_ROUND4.md §2b, §2c. RI carried $20,000 —
      // the TY2023-24 figure; RIGL § 44-30-12(c)(9) as amended by P.L. 2024 ch. 117 art. 6 § 21 is
      // $50,000 per qualifying person for TY2025+. WI carried $5,000 — the older income-tested
      // provision; Wis. Stat. § 71.05(6)(b)54m. (2025 Wis. Act 15) is $24,000 at 67+, no income limit.
      // Before this block NO assertion in the suite named RI or WI (AST walk, 2026-09-02), so a build
      // with either stale figure restored passed every check that existed. Direction of the figure
      // move: CONSERVATIVE-toward-statute for qualifying households. What is NOT modelled and is
      // pinned as disclosed rather than fixed: the 67 floor in both states (model applies from 65),
      // RI's AGI cliff, and RI's IRA-vs-employer-plan distinction.
      //
      // Every expected figure was computed by hand from the rule table BEFORE the engine ran:
      //   RI: both 68, retIncome 80,000, taxable SS 40,800, no pension, rate 0.05, ss 0.5
      //       excl 2 x 50,000 = 100,000 >= 80,000 -> retBase 0; ssBase 0.5 x 40,800 = 20,400
      //       -> 0.05 x 20,400 = 1,020.00      (pre-fix: excl 40,000 -> 0.05 x 60,400 = 3,020.00)
      //   WI: both 68, retIncome 60,000, taxable SS 40,800, rate 0.053, ss 0
      //       excl 2 x 24,000 = 48,000 -> retBase 12,000 -> 0.053 x 12,000 = 636.00
      //                                        (pre-fix: excl 10,000 -> 0.053 x 50,000 = 2,650.00)
      const RIWI = (code, retIncome) =>
        S({ code, fallbackRate: 0, retIncome, pen: 0, work: 0, capGains: 0, ssTaxableFed: 40800,
            ssGrossA: 24000, ssGrossB: 24000, ageA: 68, ageB: 68 });
      if (_v >= 559) {
        // Figures as BOOLEAN IDENTITIES, per the v5.57 EPS lesson — these are dollar constants so the
        // numeric form would also work, but the identity form cannot go vacuous if EPS is ever widened.
        T("[EXTINCTION v5.59] RI's modelled exclusion is exactly $50,000 per person (TY2025+)",
          R.RI.excl65 === 50000 ? 1 : 0, 1);
        T("[EXTINCTION v5.59] and RI's note states that figure, so moving one without the other fails",
          /\$50,000/.test(R.RI.note) ? 1 : 0, 1);
        T("[EXTINCTION v5.59] RI hand case: a qualifying 68/68 couple pays tax on half of SS only",
          RIWI("RI", 80000), _v >= 585 ? 0 : 1020.00);   // v5.85 (D-19): the state's own SS rule — statute-consistent; see CHANGELOG v5.85: 68/68 at full retirement age, AGI under $133,750 — no SS taxed
        if (_v >= 560) {
          T("[APPLIED v5.60] RI's note names the full-retirement-age floor AND the model applies it",
            /full retirement age/i.test(R.RI.note) && /\b67\b/.test(R.RI.note) && R.RI.exclAge === 67 ? 1 : 0, 1);
        } else {
          T("[KNOWN DEFECT pre-v5.60] RI's note named the full-retirement-age floor the model did not apply",
            /full retirement age/i.test(R.RI.note) && /\b67\b/.test(R.RI.note) && R.RI.exclAge === undefined ? 1 : 0, 1);
        }
        // ⚠ VERSION-GATED, not inverted in place. The frozen legs legitimately carry $133,500 —
        // RI's own filing-season guide (PUB 2026-01) prints it nine times, which is where it came
        // from. Asserting the correction against them is the v5.27 mistake §B2 exists to prevent.
        // The correction rests on RI's own indexing formula, not on preferring one publication:
        // § 44-30-12(c)(8) applies ONE COLA factor to base-year-2000 amounts of $80,000 and
        // $100,000, so the two thresholds cannot have different ratios to their bases. TY2024
        // confirms it exactly (104,200/80,000 = 130,250/100,000 = 1.3025). At the verified TY2025
        // single of $107,000 the MFJ value must be $133,750 or $133,800; $133,500 is not admissible.
        if (_v >= 561) {
          T("[FIXED v5.61] RI's note names the IRA exclusion and the AGI cliff at the statutory TY2025 MFJ threshold",
            /IRA/.test(R.RI.note) && /cliff/i.test(R.RI.note) && /TY2025: \$133,750/.test(R.RI.note) ? 1 : 0, 1);
          T("[EXTINCTION v5.61] and the inadmissible $133,500 is gone from RI's note",
            /133,500/.test(R.RI.note) ? 1 : 0, 0);
          // The citation is not decoration. RI's own filing-season guide prints $133,500 nine
          // times, so a user checking the app against it needs to know which source the app
          // followed. Control C2 proved the clause was droppable without the suite noticing.
          T("[FIXED v5.61] and the note cites the source it followed, since RI's own guide disagrees",
            /ADV 2025-22/.test(R.RI.note) ? 1 : 0, 1);
        } else {
          T("[KNOWN DEFECT pre-v5.61] RI's note named the TY2025 MFJ threshold as $133,500, which the indexing formula does not admit",
            /IRA/.test(R.RI.note) && /cliff/i.test(R.RI.note) && /TY2025: \$133,500/.test(R.RI.note) ? 1 : 0, 1);
        }
        T("[EXTINCTION v5.59] WI's modelled exclusion is exactly $24,000 per person (2025 Wis. Act 15)",
          R.WI.excl65 === 24000 ? 1 : 0, 1);
        T("[EXTINCTION v5.59] and WI's note states that figure",
          /\$24,000/.test(R.WI.note) ? 1 : 0, 1);
        TB("[EXTINCTION v5.59] WI hand case: a qualifying 68/68 couple is taxed on income above 2 x $24,000",
          RIWI("WI", 60000), "WI", 636.00);
        if (_v >= 560) {
          T("[APPLIED v5.60] WI's note names the 67 floor AND the model applies it",
            /\b67\b/.test(R.WI.note) && R.WI.exclAge === 67 ? 1 : 0, 1);
        } else {
          T("[KNOWN DEFECT pre-v5.60] WI's note named the 67 floor the model did not apply",
            /\b67\b/.test(R.WI.note) && R.WI.exclAge === undefined ? 1 : 0, 1);
        }
        // Decision D-F (ROUND4 §6): WI LEAVES t29's F-6 income-limited guarded set by wording alone —
        // its $24,000 provision has no income test, so "income-limited" would be false. RI STAYS: its
        // AGI cliff IS an income limit. Both pinned here with the SAME matcher t29's F-6 once executed (since
        // 2026-09-15 the one copy is NOTE_MATCHER in tools/state_sets.cjs, and F-6 selects from its IN_LAW
        // list instead — these two pins still EXECUTE the phrase, which is what they assert), so the
        // deliberate 5 -> 4 shrink is asserted rather than left to a `length > 0` guard.
        T("[BY DECISION v5.59] WI's note does not match the F-6 income-limited matcher (not income-tested in law)",
          NOTE_MATCHER.test(R.WI.note) ? 1 : 0, 0);
        T("[BY DECISION v5.59] RI's note still matches it (the AGI cliff is an income limit)",
          NOTE_MATCHER.test(R.RI.note) ? 1 : 0, 1);
      } else {
        T("[KNOWN DEFECT pre-v5.59] RI carried the TY2023-24 $20,000 after the statute moved to $50,000",
          R.RI.excl65 === 20000 ? 1 : 0, 1);
        T("[KNOWN DEFECT pre-v5.59] RI hand case at the stale figure",
          RIWI("RI", 80000), 3020.00);
        T("[KNOWN DEFECT pre-v5.59] WI carried the superseded income-tested $5,000",
          R.WI.excl65 === 5000 ? 1 : 0, 1);
        T("[KNOWN DEFECT pre-v5.59] WI hand case at the stale figure",
          RIWI("WI", 60000), 2650.00);
      }

      // ─── v5.60 · Rhode Island and Wisconsin gate at 67, not at the model's default 65 ───
      // SCOPE_EXCL_AGE_RI_WI.md / AUDIT_STATE_EXCL65_ROUND4.md §2b, §2c, §6 D-D. Both statutes
      // gate on full retirement age: RIGL § 44-30-12(c)(9) ties the pension/annuity modification to
      // "the age used for calculating full or unreduced Social Security retirement benefits" — 67
      // for anyone born 1960 or later — and Wis. Stat. § 71.05(6)(b)54m. reads "67 or over".
      // The model applied both from 65, so a 65- or 66-year-old received an exclusion the statute
      // denies. v5.59 made that error LARGER by correcting the amounts ($20K->$50K, $5K->$24K).
      // Direction: CONSERVATIVE in every cell — tax rises or stays flat, never falls.
      //
      // Nothing else moves. `exclAge` already existed and is read in exactly ONE place (the `_floor`
      // const in stateTaxAnnual), so this is two properties and no engine code.
      //
      // Every figure below was hand-computed from the rule table BEFORE the engine ran:
      //   RI  rate 0.05, ss 0.5, cap 50,000, retIncome 80,000, taxable SS 40,800 -> ssBase 20,400
      //     66/66  no one qualifies -> excl 0      -> 0.05 x (80,000 + 20,400) = 5,020.00
      //     68/66  one qualifies    -> excl 50,000 -> 0.05 x (30,000 + 20,400) = 2,520.00
      //     68/68  both qualify     -> excl 100,000, retBase floors at 0 -> 0.05 x 20,400 = 1,020.00
      //   WI  rate 0.053, ss 0, cap 24,000, retIncome 60,000 -> ssBase 0
      //     66/66  excl 0      -> 0.053 x 60,000 = 3,180.00
      //     68/66  excl 24,000 -> 0.053 x 36,000 = 1,908.00
      //     68/68  excl 48,000 -> 0.053 x 12,000 =   636.00
      //
      // The MIXED-AGE rows are the load-bearing ones: a household-level implementation of the floor
      // would pass 66/66 and 68/68 and fail 68/66. They are why this block is not just two identities.
      const RIWI_AGE = (code, retIncome, ageA, ageB) =>
        S({ code, fallbackRate: 0, retIncome, pen: 0, work: 0, capGains: 0, ssTaxableFed: 40800,
            ssGrossA: 24000, ssGrossB: 24000, ageA, ageB });
      if (_v >= 560) {
        T("[EXTINCTION v5.60] RI gates its exclusion at 67, the statutory full retirement age",
          R.RI.exclAge === 67 ? 1 : 0, 1);
        T("[EXTINCTION v5.60] WI gates its exclusion at 67 (Wis. Stat. § 71.05(6)(b)54m.)",
          R.WI.exclAge === 67 ? 1 : 0, 1);
        TB2("[EXTINCTION v5.60] RI denies the exclusion to a 66/66 couple, as the statute does",
          RIWI_AGE("RI", 80000, 66, 66), "RI", _v >= 585 ? 6040.00 : 5020.00);   // v5.85 (D-19): the state's own SS rule — statute-consistent; see CHANGELOG v5.85: under 67, so ALL taxable SS is taxed (+$1,020)
        TB("[EXTINCTION v5.60] WI denies the exclusion to a 66/66 couple, as the statute does",
          RIWI_AGE("WI", 60000, 66, 66), "WI", 3180.00);
        TB2("[EXTINCTION v5.60] RI grants ONE exclusion at 68/66 — the floor is per person, not per return",
          RIWI_AGE("RI", 80000, 68, 66), "RI", 2520.00);
        TB("[EXTINCTION v5.60] WI grants ONE exclusion at 68/66 — the floor is per person, not per return",
          RIWI_AGE("WI", 60000, 68, 66), "WI", 1908.00);
        T("[EXTINCTION v5.60] and the qualifying 68/68 RI couple is UNCHANGED from v5.59",
          RIWI_AGE("RI", 80000, 68, 68), _v >= 585 ? 0 : 1020.00);   // v5.85 (D-19): the state's own SS rule — statute-consistent; see CHANGELOG v5.85: "unchanged from v5.59" holds only through v5.84
        TB("[EXTINCTION v5.60] and the qualifying 68/68 WI couple is UNCHANGED from v5.59",
          RIWI_AGE("WI", 60000, 68, 68), "WI", 636.00);
        if (D30L) D30D("[EXTINCTION v5.60] the correction is confined to the window: RI 66/66 costs exactly the window's base more", "RI",
          () => RIWI_AGE("RI", 80000, 66, 66), 120800, () => RIWI_AGE("RI", 80000, 68, 68), 0);
        else TV2("[EXTINCTION v5.60] the correction is confined to the window: RI 66/66 now costs exactly 0.05 x 80,000 more",
          Math.round((RIWI_AGE("RI", 80000, 66, 66) - RIWI_AGE("RI", 80000, 68, 68)) * 100) / 100, _v >= 585 ? 6040.00 : 4000.00, Math.round((SCH2("RI", 6040) - SCH2("RI", 0)) * 100) / 100);   // v5.85 (D-19): the state's own SS rule — statute-consistent; see CHANGELOG v5.85: the window now also moves ALL taxable SS (0.05 x 40,800)
        if (D30L) D30D("[EXTINCTION v5.60] and WI 66/66 exactly the $48,000 window more", "WI",
          () => RIWI_AGE("WI", 60000, 66, 66), 60000, () => RIWI_AGE("WI", 60000, 68, 68), 12000);
        else TV("[EXTINCTION v5.60] and WI 66/66 exactly 0.053 x 48,000 more",
          Math.round((RIWI_AGE("WI", 60000, 66, 66) - RIWI_AGE("WI", 60000, 68, 68)) * 100) / 100, 2544.00, Math.round((SCH("WI", 3180) - SCH("WI", 636)) * 100) / 100);
        T("[BY DECISION v5.60] NM keeps the implicit 65 default — its pass is separate (ROUND4 D-C)",
          R.NM.exclAge === undefined ? 1 : 0, 1);
        // ⚠ ADDED after the C5/C6 negative controls came back NOT CAUGHT. Without these two, a
        //   note could go false, or go invisible to the invariant guarding it, and the whole
        //   suite stayed green. Neither hole was hypothetical: both controls demonstrated it.
        //
        //   [C6] The L658 invariant can only see "from age NN" and "NN+". If either note is
        //   reworded to phrase the age some other way, the invariant silently stops covering that
        //   state — which is precisely how RI's v5.59 note escaped it. Assert reachability here,
        //   so the coverage is a tested property rather than a happy accident of wording.
        T("[APPLIED v5.60] RI's note stays VISIBLE to the note-vs-code matcher that guards it",
          _AGE_NOTE.test((R.RI.note || "").toLowerCase()) ? 1 : 0, 1);
        T("[APPLIED v5.60] WI's note stays VISIBLE to the note-vs-code matcher that guards it",
          _AGE_NOTE.test((R.WI.note || "").toLowerCase()) ? 1 : 0, 1);
        //   [C5] And neither note may still claim the model starts the exclusion at 65. The
        //   mention-67 checks above pass on the STALE v5.59 wording, because it names 67 twice
        //   while asserting the model ignores it.
        T("[APPLIED v5.60] and neither note still claims the model applies the exclusion from 65",
          /\bfrom 65\b/.test(R.RI.note || "") || /\bfrom 65\b/.test(R.WI.note || "") ? 1 : 0, 0);
      } else {
        // Pre-fix state: the exclusion was granted two years early, understating state tax. This is
        // the only OPTIMISTIC error left in either state, and these pins are what makes it visible.
        T("[KNOWN DEFECT pre-v5.60] RI carried no exclAge, so its exclusion started at 65",
          R.RI.exclAge === undefined ? 1 : 0, 1);
        T("[KNOWN DEFECT pre-v5.60] WI carried no exclAge, so its exclusion started at 65",
          R.WI.exclAge === undefined ? 1 : 0, 1);
        T("[KNOWN DEFECT pre-v5.60] RI granted a 66/66 couple the full $100,000 the statute denies them",
          RIWI_AGE("RI", 80000, 66, 66), 1020.00);
        T("[KNOWN DEFECT pre-v5.60] WI granted a 66/66 couple the full $48,000 the statute denies them",
          RIWI_AGE("WI", 60000, 66, 66), 636.00);
        T("[KNOWN DEFECT pre-v5.60] and the model could not tell 66/66 from 68/68 in either state",
          (RIWI_AGE("RI", 80000, 66, 66) === RIWI_AGE("RI", 80000, 68, 68) &&
           RIWI_AGE("WI", 60000, 66, 66) === RIWI_AGE("WI", 60000, 68, 68)) ? 1 : 0, 1);
      }

      TB2("2E ssOffset: an unflagged state ignores Social Security entirely (AL)",
        S({ code: "AL", fallbackRate: 0, retIncome: 100000, pen: 0, work: 0, capGains: 0,
            ssTaxableFed: 0, ssGrossA: 50000, ssGrossB: 50000, ageA: 65, ageB: 65 }), "AL", 3960.00);
      // The legacy count path cannot offset — it has no per-person SS — so it returns the UNOFFSET
      // exclusion at the CURRENT cap. Not "pre-v5.56 behaviour": the cap correction applies there too.
      TB2("2E ssOffset: the count fallback returns the unoffset exclusion at the current cap",
        S({ code: "MD", fallbackRate: 0, retIncome: 120000, pen: 0, work: 0, capGains: 0,
            ssTaxableFed: 0, persons65: 2 }), "MD", 2910.00);
    } else {
      // [KNOWN DEFECT pre-v5.56] the exclusion ignored Social Security entirely, and both caps were
      // stale. MD granted $72,400 to a couple whose statutory exclusion was near zero.
      T("[KNOWN DEFECT pre-v5.56] MD granted the full exclusion however much SS was received",
        S({ code: "MD", fallbackRate: 0, retIncome: 120000, pen: 0, work: 0, capGains: 0,
            ssTaxableFed: 0, ageA: 65, ageB: 65 }), 0.075 * (120000 - 72400));
      T("[KNOWN DEFECT pre-v5.56] MD's modelled cap trailed the statutory figure", R.MD.excl65, 36200);
      T("[KNOWN DEFECT pre-v5.56] ME's modelled cap trailed the statutory figure", R.ME.excl65, 35000);
      T("[KNOWN DEFECT pre-v5.56] no state carried an ssOffset flag at all",
        Object.keys(R).filter(c => R[c].ssOffset).length, 0);
    }

    // ── v5.62 · the exclusion is for RETIREMENT income, not wages ──────────────────────
    // Behavioural half of the v5.62 fix; the ARGUMENT-SHAPE half lives in t8 with the v5.56
    // extinction check of the same class. Kept apart deliberately: t8 reads the source and is
    // run-once, this reads the calculator and replays per leg.
    //
    // ⚠ NOT a "parity" test, and it is not called one. It does not run the three engines and
    // compare them — the Roth comparator is not callable from the test surface. It asserts what
    // the calculator does with correctly-shaped arguments. Calling this parity would repeat
    // METHODOLOGY's "the three can never disagree", which is the claim that let the defect ship.
    {
      const _retEx = Object.keys(R).filter(c => R[c].rate && R[c].retExempt);
      let _wagesTaxed = 0;
      for (const code of _retEx) {
        // v6.02 (DD-14): Mississippi's deductions and exemptions ($19,600 for this couple) plus its $10,000 zero band now shelter $28,000 of
        //   wages entirely — the deductions at work, not a wage exemption — so on a D-30 leg the wages are $60,000, above every shelter.
        const t = S({ code, fallbackRate: 0, retIncome: 0, pen: 0, work: D30L ? 60000 : 28000, capGains: 0,
                      ssTaxableFed: 0, ageA: 67, ageB: 67 });
        if (t > 0) _wagesTaxed++;
      }
      T(`[INVARIANT v5.62] wages are still taxed in all ${_retEx.length} retExempt states — a full ` +
        `RETIREMENT-income exemption is not a wage exemption`,
        _wagesTaxed === _retEx.length ? 1 : 0, 1);

      // An unused exclusion must not spill from retirement income onto wages. Split vs folded:
      // $5,000 retirement + $60,000 wages must cost MORE than $65,000 of pure retirement income
      // wherever the exclusion is large enough to swallow the $5,000 and keep going.
      const _big = Object.keys(R).filter(c => R[c].rate && (R[c].excl65 || 0) >= 20000);
      let _spill = [];
      for (const code of _big) {
        const split = S({ code, fallbackRate: 0, retIncome: 5000, pen: 0, work: 60000, capGains: 0,
                          ssTaxableFed: 0, ageA: 67, ageB: 67 });
        const folded = S({ code, fallbackRate: 0, retIncome: 65000, pen: 0, work: 0, capGains: 0,
                           ssTaxableFed: 0, ageA: 67, ageB: 67 });
        if (Math.round(split) <= Math.round(folded)) _spill.push(code);
      }
      T(`[INVARIANT v5.62] in the ${_big.length} states with a $20k+ exclusion, an unused exclusion ` +
        `does NOT spill onto wages (spilling: ${_spill.join(", ") || "none"})`,
        _spill.length, 0);

      // Hand-computed to the dollar, not read and judged plausible. Household: $28,000 wages,
      // $18,000 pension, $22,000 RMD, $8,000 qualified dividends/gains, $18,000 taxable SS,
      // both 67. In a retExempt state the retirement income and pension are exempt and SS is
      // untaxed, so the base is wages + gains = $36,000.
      const _H = { fallbackRate: 0, retIncome: 22000, pen: 18000, work: 28000, capGains: 8000,
                   ssTaxableFed: 18000, ssGrossA: 22000, ssGrossB: 14000, ageA: 67, ageB: 67 };
      T("[HAND v5.62] PA (retExempt, 3.07%): 0.0307 × (28,000 + 8,000) = $1,105.20",
        S({ code: "PA", ..._H }), 1105.2);
      TF("[HAND v5.62] IL (retExempt, 4.95%): 0.0495 × (28,000 + 8,000) = $1,782",
        S({ code: "IL", ..._H }), "IL", 0.0495, 1782);

      // ── RETIRED at v5.63 (scope D-4): the [KNOWN DEFECT pre-otherOrd] pin that stood here ──
      // It added $12,000 to `work` and asserted state tax moved in every taxing state — i.e. that
      // adding money to a taxed base changes the tax, which no release will ever falsify. Its
      // LABEL claimed the Roth engines cannot see non-work ordinary income; measured at the v5.63
      // build, `stateTaxAnnual` was already receiving the same total either way, so the gap the
      // label described did not exist even when it was written. A check whose assertion is trivial
      // and whose label is false is worse than no check: it reads as coverage.
      // The real question — does `streamsAnnualAt` partition ordinary income into work and
      // non-work — is executed in t33 §B, with BOTH sides asserted non-zero first. Not restated
      // here: a second copy of an answer is what goes stale.

      // ── v5.66 · NEW MEXICO's exemption becomes income-conditioned ──────────────────────
      // NMSA 1978 § 7-2-5.2, transcribed in FINDINGS-v5_63-state-statutes.md §2 and NOT re-derived.
      // $8,000 per qualifying individual 65+, stepping $1,000 per band to $0 above $51,000 MFJ /
      // $28,500 single of federal AGI. Never indexed since Laws 1987, ch. 264, § 6.
      //
      // ⚠ WHY THIS BLOCK EXISTS AT ALL. Every OTHER assertion this release added — t34 A-7..A-10,
      // t35 D-7a — is STRUCTURAL: it reads the table and checks its shape. A table can be shaped
      // perfectly and still be wired to nothing, or wired to the wrong measure, and every one of
      // those assertions would stay green. These are the only checks in the release that price a
      // New Mexico household through `stateTaxAnnual` and compare the DOLLARS.
      //
      // Every figure was hand-computed from the statute and the engine formula BEFORE the engine
      // was run (probe: 10/10 agreed to the cent). Formula, read from stateTaxAnnual:
      //   m       = retIncome + pen + work + capGains + ssTaxableFed        [base "agi"]
      //   qual    = #{ age >= 65 }                                          [no exclAge; floor 65]
      //   row     = first row with m <= row.upTo                            [cmp lte, the default]
      //   exclFin = row.amount * qual                                       [unit "person"]
      //   tax     = 0.049 x (max(0, retIncome+pen-exclFin) + work + 0.5*ssTaxableFed + capGains)
      //
      // DIRECTION: CONSERVATIVE in every moving cell. v5.65 granted the flat $8,000 at every income
      // level, which the statute denies above the top band; tax RISES for affected households and
      // falls nowhere. The unchanged cells are unchanged for a reason each states.
      const NM = (a) => S({ code: "NM", fallbackRate: 0, retIncome: 0, pen: 0, work: 0, capGains: 0,
                            ssTaxableFed: 0, ageA: null, ageB: null, ...a });
      if (_v >= 566) {
        // — EVERY BAND, BOTH STATUSES, PRICED TO THE DOLLAR. Eighteen cells, one per row of each
        //   statutory table plus the first dollar past each top band.
        //
        //   ⚠ THIS SWEEP REPLACED A BOUNDARY-ONLY DRAFT, AND A NEGATIVE CONTROL IS WHY. The first
        //   version of this block priced $30,000, $30,001, $60,000 and three single cells — six
        //   dollar-exact assertions that between them touched only FOUR of the eighteen rows.
        //   Mutating the $4,000 joint band to $4,500 left t10 entirely GREEN. That is the same
        //   defect the v5.66 session-2 controls found in `t34` A-9's first draft (a table test that
        //   checks its endpoints is checking that a table exists, not that it is right) — found
        //   twice, in two suites, in one release. Pricing every row is the form that cannot recur.
        //
        //   Expected values come from `qa/tools/oracle_nm.py`, an INDEPENDENT implementation of the
        //   statutory table typed from FINDINGS-v5_63-state-statutes.md §2, never from STATE_RULES.
        //   Each cell: all income is retirement income, so AGI == retIncome and the row is exact.
        const _NM_JOINT = [[30000, 686.00], [33000, 931.00], [36000, 1176.00], [39000, 1421.00],
                           [42000, 1666.00], [45000, 1911.00], [48000, 2156.00], [51000, 2401.00],
                           [51001, 2499.049]];
        const _NM_SINGLE = [[18000, 490.00], [19500, 612.50], [21000, 735.00], [22500, 857.50],
                            [24000, 980.00], [25500, 1102.50], [27000, 1225.00], [28500, 1347.50],
                            [28501, 1396.549]];
        for (const [agi, exp] of _NM_JOINT)
          TB2(`[HAND v5.66] NM joint, AGI $${agi.toLocaleString()} -> $${exp.toFixed(2)}`,
            NM({ retIncome: agi, ageA: 70, ageB: 68 }), "NM", exp);
        for (const [agi, exp] of _NM_SINGLE)
          TB2(`[HAND v5.66] NM single, AGI $${agi.toLocaleString()} -> $${exp.toFixed(2)}`,
            NM({ retIncome: agi, ageA: 70, single: true }), "NM", exp, true);
        // — ONE DOLLAR OVER EVERY BAND TOP. The sweep above prices each top; these price the first
        //   dollar past it, which is what pins the top itself in the DOLLAR path.
        //
        //   ⚠ ADDED BECAUSE A CONTROL WENT SILENT, and the overlap with `t34` A-10 is deliberate
        //   rather than an oversight. Moving the $36,000 joint top to $37,000 left every cell above
        //   unchanged — $36,000 still takes that row and $39,000 still takes the next — so t10 was
        //   blind to a wrong band top. `t34` A-10 DOES catch it (verified: it fires alone on that
        //   mutation), but it catches it by comparing the TABLE to a transcribed literal. These
        //   cells catch it by pricing a HOUSEHOLD. A top that is correct in the table but mis-read
        //   by the row-selection loop — an off-by-one comparator, rows evaluated out of order —
        //   passes A-10 and would have failed nothing here. Two failure modes, not one answer twice.
        const _NM_JOINT_OVER = [[30001, 784.049], [33001, 1029.049], [36001, 1274.049],
                                [39001, 1519.049], [42001, 1764.049], [45001, 2009.049],
                                [48001, 2254.049]];
        const _NM_SINGLE_OVER = [[18001, 539.049], [19501, 661.549], [21001, 784.049],
                                 [22501, 906.549], [24001, 1029.049], [25501, 1151.549],
                                 [27001, 1274.049]];
        for (const [agi, exp] of _NM_JOINT_OVER)
          TB2(`[HAND v5.66] NM joint, AGI $${agi.toLocaleString()} (one dollar past a band top) -> $${exp.toFixed(2)}`,
            NM({ retIncome: agi, ageA: 70, ageB: 68 }), "NM", exp);
        for (const [agi, exp] of _NM_SINGLE_OVER)
          TB2(`[HAND v5.66] NM single, AGI $${agi.toLocaleString()} (one dollar past a band top) -> $${exp.toFixed(2)}`,
            NM({ retIncome: agi, ageA: 70, single: true }), "NM", exp, true);
        // — the band tops are INCLUSIVE ("not over $30,000"), which the sweep above asserts at every
        //   row; this pair makes the STEP itself explicit. An `lt` comparator fails these two.
        if (D30L) {
          D30D("[HAND v5.66] NM joint: one dollar over $30,000 moves the base by $2,001", "NM",
            () => NM({ retIncome: 30001, ageA: 70, ageB: 68 }), 16001, () => NM({ retIncome: 30000, ageA: 70, ageB: 68 }), 14000);
          D30D("[HAND v5.66] NM single: one dollar over $18,000 moves the base by $1,001", "NM",
            () => NM({ retIncome: 18001, ageA: 70, single: true }), 11001, () => NM({ retIncome: 18000, ageA: 70, single: true }), 10000);
        } else {
        TV2("[HAND v5.66] NM joint: one dollar over $30,000 costs 0.049 x (1 + 2,000) = $98.05",
          NM({ retIncome: 30001, ageA: 70, ageB: 68 }) - NM({ retIncome: 30000, ageA: 70, ageB: 68 }), 98.049, SCH2("NM", 784.049) - SCH2("NM", 686));
        TV2("[HAND v5.66] NM single: one dollar over $18,000 costs 0.049 x (1 + 1,000) = $49.05",
          NM({ retIncome: 18001, ageA: 70, single: true }) - NM({ retIncome: 18000, ageA: 70, single: true }), 49.049, SCH2("NM", 539.049, true) - SCH2("NM", 490, true));
        }
        // — above the top band, which is the whole point of the release
        TB2("[HAND v5.66] NM joint at $60,000 AGI: above $51,000, exemption is $0 — 0.049 x 60,000 = $2,940.00",
          NM({ retIncome: 60000, ageA: 70, ageB: 68 }), "NM", 2940.00);
        TB2("[HAND v5.66] NM single at $35,000 AGI: above $28,500, exemption is $0 — 0.049 x 35,000 = $1,715.00",
          NM({ retIncome: 35000, ageA: 70, single: true }), "NM", 1715.00, true);
        // — the age floor is per person and still 65, and the row amount is granted PER PERSON.
        //   A household-level implementation passes the 70/68 sweep and fails this one.
        TB2("[HAND v5.66] NM joint, both under 65: no qualifying person, no exemption at any income — $980.00",
          NM({ retIncome: 20000, ageA: 60, ageB: 58 }), "NM", 980.00);
        TB2("[HAND v5.66] NM joint, ONE spouse 65+: the row amount is granted once, not twice — 0.049 x 22,000 = $1,078.00",
          NM({ retIncome: 30000, ageA: 70, ageB: 60 }), "NM", 1078.00);
        // — THE MEASURE. `base: "agi"` means federally-taxable SS, wages/other ordinary and realized
        //   gains all ride it. These two cells are the ones a wrong base fails: if the measure read
        //   retirement income alone, the first would price at $833.00 and the second at $1,421.00.
        TB2("[HAND v5.66] NM: taxable SS rides the AGI measure — $28K retirement + $10K taxable SS lands two bands down — $1,127.00",
          NM({ retIncome: 28000, ssTaxableFed: 10000, ageA: 70, ageB: 68 }), "NM", _v >= 585 ? 882.00 : 1127.00);   // v5.85 (D-19): the state's own SS rule — statute-consistent; see CHANGELOG v5.85: AGI under $150,000 — the SS is exempt (−0.049 x 5,000)
        TB2("[HAND v5.66] NM: wages/other ordinary and realized gains ride it too — $20K + $15K + $10K = $45,000, the $3,000 row — $1,911.00",
          NM({ retIncome: 20000, work: 15000, capGains: 10000, ageA: 70, ageB: 68 }), "NM", 1911.00);
        // — the clamp: an exemption bigger than the retirement income it applies to must not spill
        //   onto wages. Same class as the v5.62 spill checks above, priced on the conditioned table.
        TB2("[HAND v5.66] NM: the exemption cannot shelter wages — $500 retirement against $8,000 of exemption clamps at zero — 0.049 x 40,000 = $1,960.00",
          NM({ retIncome: 500, work: 40000, ageA: 70, ageB: 68 }), "NM", 1960.00);
        // — EXTINCTION (OPERATIONS §D). The defect class is "the exemption is blind to income."
        //   Under v5.65 a $30,000 step up the table cost exactly the rate on the income (0.049 x
        //   30,000 = $1,470.00) because the exemption never moved. It must never cost that again.
        if (D30L) {   // v6.02 (DD-14): "the rate on the income alone" was a flat-rate proxy; the income-blind counterfactual is now priced directly
          const a = NM({ retIncome: 60000, ageA: 70, ageB: 68 }), wa = D30B("NM", 60000), b = NM({ retIncome: 30000, ageA: 70, ageB: 68 }), wb = D30B("NM", 14000);
          const blind = d30Tax(g.STATE_RULES(), "NM", { base: 44000, agi: 60000, single: false, ageA: 70, ageB: 68 }).tax - wb;
          T(`[EXTINCTION v5.66] NM's exemption is no longer income-blind [v6.02: after New Mexico's deductions the $30K step costs $${(wa - wb).toFixed(2)}, more than the $${blind.toFixed(2)} an income-blind $16,000 would leave it]`,
            (Math.abs((a - b) - (wa - wb)) < EPS && (a - b) > blind + EPS) ? 1 : 0, 1);
        } else
        T("[EXTINCTION v5.66] NM's exemption is no longer income-blind: a $30K step up the table costs MORE than the rate on the income alone",
          (NM({ retIncome: 60000, ageA: 70, ageB: 68 }) - NM({ retIncome: 30000, ageA: 70, ageB: 68 })) > 1470.00 + EPS ? 1 : 0, 1);
        // — the scalar beside the table. stateTaxAnnual L1231 requires this of every populated
        //   state: `excl65` stays a scalar for the `> 0` whole-table guards (t10 L467, t29 L233),
        //   so it must equal what the table yields at zero income or it is a second source of truth.
        T("[INVARIANT v5.66] NM's excl65 scalar still equals its band table's amount at zero income",
          R.NM.excl65, 8000);
        T("[INVARIANT v5.66] and NM carries no exclAge — the statute's floor IS 65, the engine default",
          R.NM.exclAge === undefined ? 1 : 0, 1);
      } else {
        // Pre-fix state. The flat $8,000 was granted at EVERY income level, so the model understated
        // New Mexico tax for any household above the top band — an OPTIMISTIC error, and the only
        // kind this project treats as urgent. These pins make the pre-v5.66 behaviour visible on the
        // frozen leg rather than leaving it as an absence.
        T("[KNOWN DEFECT pre-v5.66] NM granted the full $8,000 each at $60,000 AGI, which § 7-2-5.2 denies — $2,156.00",
          NM({ retIncome: 60000, ageA: 70, ageB: 68 }), 2156.00);
        T("[KNOWN DEFECT pre-v5.66] and the same at $35,000 single, above the $28,500 cut-off — $1,323.00",
          NM({ retIncome: 35000, ageA: 70, single: true }), 1323.00);
        T("[KNOWN DEFECT pre-v5.66] the exemption was income-BLIND: a $30K step up the table cost exactly the rate on the income, 0.049 x 30,000",
          NM({ retIncome: 60000, ageA: 70, ageB: 68 }) - NM({ retIncome: 30000, ageA: 70, ageB: 68 }), 1470.00);
        T("[KNOWN DEFECT pre-v5.66] NM carried no exclTest at all",
          R.NM.exclTest === undefined ? 1 : 0, 1);
      }

      // ── NEW JERSEY — N.J.S.A. § 54A:6-10, populated v5.67 ──────────────────────────────────────
      // Transcribed from FINDINGS-v5_63-state-statutes.md §4, never re-derived and never read off
      // STATE_RULES. Expected values come from an INDEPENDENT hand oracle run BEFORE the engine was
      // (10/10 agreed to the cent). Formula, read from stateTaxAnnual:
      //   m       = retIncome + pen + work + capGains                     [base "agiExSS" — SS out]
      //   qual    = #{ age >= 62 }                                        [exclAge 62]
      //   row     = first row with m <= row.upTo                          [cmp lte, the default]
      //   exclFin = row.pct !== undefined ? row.pct * (retIncome+pen)     [unit "household":
      //                                   : row.amount                     applied ONCE, not x qual]
      //   tax     = 0.055 x (max(0, retIncome+pen-exclFin) + work + capGains)      [ss: 0 in NJ]
      //
      // DIRECTION — ⚠ THIS RELEASE MOVES TWO FIGURES IN OPPOSITE DIRECTIONS, and both are asserted.
      //   PESSIMISTIC: v5.66 granted $75,000 PER PERSON at every income level. Above $150,000 the
      //     statute grants nothing, so tax RISES for those households — the point of the release.
      //   OPTIMISTIC:  the 62 floor is modelled from v5.67, so a 62-64 household now receives an
      //     exclusion it was denied. Tax FALLS for them. That is asserted too (the 62-64 cell), not
      //     left as an unexamined side effect.
      const NJ = (a) => S({ code: "NJ", fallbackRate: 0, retIncome: 0, pen: 0, work: 0, capGains: 0,
                            ssTaxableFed: 0, ageA: null, ageB: null, ...a });
      if (_v >= 567) {
        // — EVERY TIER, BOTH STATUSES, PRICED TO THE DOLLAR. The oracle's §5 requires a case in each
        //   tier because a cap-then-percentage misreading PASSES A TIER-1 TEST (E-NJ-1 below).
        T("[HAND v5.67] NJ joint tier 1, gross $90,000 all pension: fully excluded — $0.00",
          NJ({ retIncome: 90000, ageA: 66, ageB: 66 }), 0.00);
        TB("[HAND v5.67] NJ joint tier 2, gross $120,000, pension $60,000: 50% of PAYMENTS = $30,000 — 0.055 x 30,000 = $1,650.00",
          NJ({ retIncome: 60000, work: 60000, ageA: 66, ageB: 66 }), "NJ", 0.055 * (30000 + 60000));
        TB("[HAND v5.67] NJ joint tier 3, gross $140,000, pension $80,000: 25% of PAYMENTS = $20,000 — 0.055 x (60,000 + 60,000) = $6,600.00",
          NJ({ retIncome: 80000, work: 60000, ageA: 66, ageB: 66 }), "NJ", 0.055 * (60000 + 60000));
        TB("[HAND v5.67] NJ joint tier 4, gross $175,000, pension $90,000: NOTHING excluded — 0.055 x 175,000 = $9,625.00",
          NJ({ retIncome: 90000, work: 85000, ageA: 66, ageB: 66 }), "NJ", 9625.00);
        TB("[HAND v5.67] NJ single tier 2, gross $120,000, pension $60,000: 37.5% of PAYMENTS = $22,500 — 0.055 x (37,500 + 60,000) = $5,362.50",
          NJ({ retIncome: 60000, work: 60000, ageA: 66, single: true }), "NJ", 5362.50, true);
        // — THE TIER TOPS ARE INCLUSIVE ("not more than $125,000"). Each belongs to the tier BELOW.
        //   An `lt` comparator fails all three. Same class as NM's step cells above.
        T("[HAND v5.67] NJ joint at EXACTLY $100,000 gross: still tier 1, fully excluded — $0.00",
          NJ({ retIncome: 100000, ageA: 66, ageB: 66 }), 0.00);
        TB("[HAND v5.67] NJ joint at EXACTLY $125,000 gross, pension $70,000: still tier 2 at 50% — 0.055 x (35,000 + 55,000) = $4,950.00",
          NJ({ retIncome: 70000, work: 55000, ageA: 66, ageB: 66 }), "NJ", 4950.00);
        TB("[HAND v5.67] NJ joint at EXACTLY $150,000 gross, pension $70,000: still tier 3 at 25% — 0.055 x (52,500 + 80,000) = $7,287.50",
          NJ({ retIncome: 70000, work: 80000, ageA: 66, ageB: 66 }), "NJ", 7287.50);
        TB("[HAND v5.67] NJ joint ONE DOLLAR past $150,000: tier 4, nothing excluded — 0.055 x 150,001 = $8,250.06",
          NJ({ retIncome: 70000, work: 80001, ageA: 66, ageB: 66 }), "NJ", 0.055 * 150001);

        // — ⚠ E-NJ-1 · EXTINCTION (OPERATIONS §D). The defect class is "the percentage is taken of
        //   the CAP instead of the PAYMENTS." A `pct x cap` reading returns 0.50 x $100,000 =
        //   $50,000 for EVERY tier-2 household regardless of what it receives, and it passes every
        //   tier-1 cell above, because in tier 1 the amount row is the cap. This is the only cell
        //   that separates the two readings, which is why the tier-2 case uses payments != $100,000.
        if (D30L) D30D("[EXTINCTION v5.67] NJ tier 2 takes 50% of the PAYMENTS, not of the $100,000 cap: $60,000 of pension excludes $30,000, not $50,000", "NJ",
          () => NJ({ retIncome: 60000, work: 60000, ageA: 66, ageB: 66 }), 90000, () => NJ({ retIncome: 60000, work: 60000, ageA: 50, ageB: 50 }), 120000);
        else TV("[EXTINCTION v5.67] NJ tier 2 takes 50% of the PAYMENTS, not of the $100,000 cap: $60,000 of pension excludes $30,000, not $50,000",
          NJ({ retIncome: 60000, work: 60000, ageA: 66, ageB: 66 })
            - NJ({ retIncome: 60000, work: 60000, ageA: 50, ageB: 50 }), -0.055 * 30000, SCH("NJ", 0.055 * 90000) - SCH("NJ", 0.055 * 120000));
        // — ⚠ E-NJ-2 · EXTINCTION. The defect class is "a household exclusion applied per person."
        //   A per-person reading doubles it for a couple. Two people and one person in the SAME tier
        //   with the SAME payments must exclude the SAME amount.
        // v6.02 (DD-14): both calls keep the SAME base, $90,000 — the exclusion is per household; the only difference left is New Jersey's
        //   $1,000 exemption for the second spouse at 65, priced by qa/d30_ref.mjs.
        if (D30L) D30D("[EXTINCTION v5.67] NJ's exclusion is per HOUSEHOLD: a couple both 66 excludes exactly what one 66-year-old does, not twice", "NJ",
          () => NJ({ retIncome: 60000, work: 60000, ageA: 66, ageB: 66 }), 90000, () => NJ({ retIncome: 60000, work: 60000, ageA: 66, ageB: 50 }), 90000);
        else T("[EXTINCTION v5.67] NJ's exclusion is per HOUSEHOLD: a couple both 66 excludes exactly what one 66-year-old does, not twice",
          NJ({ retIncome: 60000, work: 60000, ageA: 66, ageB: 66 })
            - NJ({ retIncome: 60000, work: 60000, ageA: 66, ageB: 50 }), 0.00);

        // — THE AGE FLOOR. 62 is the statute's, modelled from v5.67 (D-NJ-1). Both sides asserted:
        //   the household that now qualifies, and the one that still does not.
        T("[HAND v5.67] NJ joint aged 62-64 NOW qualifies — gross $90,000 all pension, fully excluded — $0.00",
          NJ({ retIncome: 90000, ageA: 63, ageB: 62 }), 0.00);
        TB("[HAND v5.67] NJ joint BELOW 62 still does not — 0.055 x 90,000 = $4,950.00",
          NJ({ retIncome: 90000, ageA: 61, ageB: 61 }), "NJ", 4950.00);
        T("[HAND v5.67] NJ at EXACTLY 62 qualifies — the floor is inclusive",
          NJ({ retIncome: 90000, ageA: 62, ageB: 50 }), 0.00);

        // — THE MEASURE. `base: "agiExSS"` — New Jersey does not tax Social Security and its gross
        //   income excludes it, so taxable SS must NOT push a household up a tier. This is the cell
        //   a wrong base fails: under `base: "agi"` the household below lands in tier 2 and pays.
        T("[HAND v5.67] NJ: taxable SS does NOT ride the measure — $95,000 pension + $40,000 taxable SS stays in tier 1 — $0.00",
          NJ({ retIncome: 95000, ssTaxableFed: 40000, ageA: 66, ageB: 66 }), 0.00);
        // — but wages and realized gains DO ride it, and are themselves taxed.
        TB("[HAND v5.67] NJ: wages and realized gains ride the measure — $60K pension + $50K wages + $45K gains = $155,000, tier 4 — 0.055 x 155,000 = $8,525.00",
          NJ({ retIncome: 60000, work: 50000, capGains: 45000, ageA: 66, ageB: 66 }), "NJ", 8525.00);
        // — the clamp: an exclusion larger than the payments it applies to must not shelter wages.
        // ⚠ THIS CELL'S EXPECTED VALUE WAS WRONG IN ITS FIRST DRAFT AND THE ENGINE CAUGHT IT. The
        //   draft asserted 0.055 x 60,000, double-counting the $5,000 of pension that tier 1 fully
        //   excludes. The clamp works in BOTH directions: the exclusion cannot spill onto wages,
        //   and the sheltered pension does not reappear in the base. 0.055 x 55,000 is the answer.
        TB("[HAND v5.67] NJ: the exclusion cannot shelter wages — $5,000 pension is fully excluded, the $55,000 of wages is not — 0.055 x 55,000 = $3,025.00",
          NJ({ retIncome: 5000, work: 55000, ageA: 66, ageB: 66 }), "NJ", 3025.00);

        // — ⚠ EXTINCTION. The defect the release exists to kill: the exclusion was INCOME-BLIND.
        //   Under v5.66, stepping from $90,000 to $175,000 of gross cost only the rate on the extra
        //   income, because $150,000 of exclusion was granted at both ends.
        T("[EXTINCTION v5.67] NJ's exclusion is no longer income-blind: a step from $90K to $175K gross costs MORE than the rate on the extra income alone",
          (NJ({ retIncome: 90000, work: 85000, ageA: 66, ageB: 66 })
            - NJ({ retIncome: 90000, ageA: 66, ageB: 66 })) > 0.055 * 85000 + EPS ? 1 : 0, 1);

        // — the scalar beside the table (D-NJ-4). NJ's table is `unit: "household"` and its rows are
        //   a household amount, so NO per-person scalar can agree with it. 0 is the only honest
        //   value, and it is Connecticut's pattern. ⚠ This DROPS NJ out of the two whole-table
        //   guards keyed on `excl65 > 0` (here L467, t29 F-6) — see t29 F-6a, which pins what that
        //   left behind rather than letting the next release discover it.
        T("[INVARIANT v5.67] NJ's excl65 scalar is 0 — a household table has no per-person value that could agree with it",
          R.NJ.excl65, 0);
        T("[INVARIANT v5.67] NJ carries exclAge 62 — the statute's floor, not the engine's 65 default",
          R.NJ.exclAge, 62);
      }

      // ── VIRGINIA — Va. Code § 58.1-322.03(5)(b), populated v5.68 ───────────────────────────────
      // Transcribed from FINDINGS-v5_63-state-statutes.md §5, never re-derived and never read off
      // STATE_RULES. Every expected value below was printed by `qa/tools/oracle_va.py` — an
      // INDEPENDENT implementation of the statute and the Form 760 Age Deduction Worksheet — BEFORE
      // the engine priced any of them (15 of 15 oracle cells then agreed with the engine, plus two).
      // Formula, read from stateTaxAnnual:
      //   m       = retIncome + pen + work + capGains                    [base "agiExSS" — SS out]
      //   qual    = #{ age >= 65 }                                       [no exclAge; floor 65]
      //   exclFin = max(0, 12,000 x qual - max(0, m - thr))              [taper; thr 50K / 75K]
      //   tax     = 0.0575 x (max(0, retIncome+pen-exclFin) + work + capGains)     [ss: 0 in VA]
      //
      // ⚠ VIRGINIA IS THE FIRST REAL `taper`. t34 §D proves the evaluator against a synthetic
      //   jurisdiction; only these cells prove the WIRING — threshold pair, base, per-person amount.
      //
      // ⚠ WHICH CELLS CAN CATCH A PER-SPOUSE DEFECT, MEASURED RATHER THAN ASSUMED. `oracle_va.py`
      //   carries both readings. With ONE qualifying person, `12,000 x 1 - excess` and
      //   `(12,000 - excess) x 1` are the same expression — so EVERY single-filer cell and EVERY
      //   one-spouse cell below is structurally INCAPABLE of catching it. Those cells pin the table;
      //   they prove nothing about once-not-twice. The discriminating set is BOTH SPOUSES QUALIFYING,
      //   STRICTLY INSIDE THE TAPER, and it is marked [DISC] in each label. Its separation is five
      //   cents at the $1 boundaries and $517.50 at $90,000, where the per-spouse reading is already
      //   extinguished (at $87,000) and the statute's is not. The $1 cells are kept for the clamp;
      //   the mid-taper cells carry the proof.
      //
      // DIRECTION: CONSERVATIVE ONLY (D-VA-5). Swept at the build, v5.67 against v5.68, 20,050
      //   households: tax fell in none, and the largest rise is $1,380.00 (both 65+, AFAGI $99,000+).
      const VA = (a) => S({ code: "VA", fallbackRate: 0, retIncome: 0, pen: 0, work: 0, capGains: 0,
                            ssTaxableFed: 0, ageA: null, ageB: null, ...a });
      if (_v >= 568) {
        // — JOINT, BOTH 65+: every region of the taper. [DISC] = separates the per-spouse reading.
        const _VA_JOINT2 = [[60000, 2070.00, "below the threshold"], [75000, 2932.50, "EXACTLY at the threshold — the clamp, not a comparator"],
                            [75001, 2932.615, "$1 over [DISC, 5 cents]"], [80000, 3507.50, "mid taper [DISC $287.50]"],
                            [85000, 4082.50, "mid taper [DISC $575.00]"], [90000, 4657.50, "past the per-spouse extinction at $87K [DISC $517.50]"],
                            [98999, 5692.385, "$1 under extinction [DISC, 5 cents]"], [99000, 5692.50, "EXACTLY extinguished"],
                            [110000, 6325.00, "past extinction"]];
        for (const [m, exp, why] of _VA_JOINT2)
          TB(`[HAND v5.68] VA joint, both 70, AFAGI $${m.toLocaleString()} — ${why} -> $${exp.toFixed(2)}`,
            VA({ retIncome: m, ageA: 70, ageB: 70 }), "VA", exp);
        // — JOINT, ONE 65+: pins the $12,000 maximum and the joint threshold. NOT a discriminator.
        const _VA_JOINT1 = [[60000, 2760.00, "below"], [80000, 4197.50, "mid taper"], [87000, 5002.50, "EXACTLY extinguished"]];
        for (const [m, exp, why] of _VA_JOINT1)
          TB(`[HAND v5.68] VA joint, one spouse 70 and one 62, AFAGI $${m.toLocaleString()} — ${why} -> $${exp.toFixed(2)}`,
            VA({ retIncome: m, ageA: 70, ageB: 62 }), "VA", exp);
        // — SINGLE: pins the single threshold ($50,000) and its extinction ($62,000). NOT a discriminator.
        const _VA_SINGLE = [[40000, 1610.00, "below"], [50000, 2185.00, "EXACTLY at the threshold"],
                            [55000, 2760.00, "mid taper"], [62000, 3565.00, "EXACTLY extinguished"], [70000, 4025.00, "past extinction"]];
        for (const [m, exp, why] of _VA_SINGLE)
          TB(`[HAND v5.68] VA single, 70, AFAGI $${m.toLocaleString()} — ${why} -> $${exp.toFixed(2)}`,
            VA({ retIncome: m, ageA: 70, single: true }), "VA", exp, true);
        // — THE AGE FLOOR is 65 per person (no exclAge). Both sides of it.
        TB("[HAND v5.68] VA joint, both 64: nobody qualifies, no deduction at any income — 0.0575 x 80,000 = $4,600.00",
          VA({ retIncome: 80000, ageA: 64, ageB: 64 }), "VA", 4600.00);
        TB("[HAND v5.68] VA joint, both EXACTLY 65 inside the taper: the floor is inclusive [DISC] — $3,507.50",
          VA({ retIncome: 80000, ageA: 65, ageB: 65 }), "VA", 3507.50);
        // — THE MEASURE. `base: "agiExSS"` is Virginia's AFAGI exactly. Taxable SS must NOT ride it:
        //   under `base: "agi"` the household below sits at $110,000, is extinguished, and pays $4,600.00.
        TB("[HAND v5.68] VA: taxable SS does NOT ride AFAGI — $80K retirement + $30K taxable SS still takes $19,000 [DISC] — $3,507.50",
          VA({ retIncome: 80000, ssTaxableFed: 30000, ageA: 70, ageB: 70 }), "VA", 3507.50);
        TB("[HAND v5.68] VA: wages/other ordinary ride AFAGI and are taxed — $60K + $25K = $85,000, deduction $14,000 [DISC] — $4,082.50",
          VA({ retIncome: 60000, work: 25000, ageA: 70, ageB: 70 }), "VA", 4082.50);
        TB("[HAND v5.68] VA: realized gains ride AFAGI and are taxed — $60K + $20K = $80,000, deduction $19,000 [DISC] — $3,507.50",
          VA({ retIncome: 60000, capGains: 20000, ageA: 70, ageB: 70 }), "VA", 3507.50);
        // — the clamp: a deduction larger than the retirement income cannot shelter wages.
        TB("[HAND v5.68] VA: the deduction cannot shelter wages — $5,000 retirement against $24,000 clamps at zero — 0.0575 x 60,000 = $3,450.00",
          VA({ retIncome: 5000, work: 60000, ageA: 70, ageB: 70 }), "VA", 3450.00);

        // — ⚠ E-VA-1 · ONCE, NOT TWICE, AT HOUSEHOLD LEVEL (scope §5). t34 D-3 proves this for the
        //   synthetic jurisdiction only; a correct evaluator wired to a per-person call site passes D-3.
        //   Inside the taper the excess has ALREADY been taken once, so a SECOND qualifying spouse adds
        //   a FULL $12,000 to the maximum: -0.0575 x 12,000 = -$690.00. The per-spouse reading gives
        //   -$402.50 here, because it takes the $5,000 excess from the second spouse's $12,000 again.
        if (D30L) D30D("[EXTINCTION v5.68] VA once-not-twice: inside the taper a second qualifying spouse adds a FULL $12,000 — the excess is not taken again", "VA",
          () => VA({ retIncome: 80000, ageA: 70, ageB: 70 }), 61000, () => VA({ retIncome: 80000, ageA: 70, ageB: 62 }), 73000);
        else T("[EXTINCTION v5.68] VA once-not-twice: inside the taper a second qualifying spouse adds a FULL $12,000 — the excess is not taken again",
          VA({ retIncome: 80000, ageA: 70, ageB: 70 }) - VA({ retIncome: 80000, ageA: 70, ageB: 62 }), -0.0575 * 12000);
        // — E-VA-2 · the same class where the two readings are furthest apart: at $90,000 the
        //   per-spouse reading has extinguished both deductions (gap $0.00); the statute leaves $9,000.
        if (D30L) D30D("[EXTINCTION v5.68] VA once-not-twice: at $90,000 a both-65+ couple still keeps $9,000 that a per-spouse taper would have extinguished at $87,000", "VA",
          () => VA({ retIncome: 90000, ageA: 70, ageB: 70 }), 81000, () => VA({ retIncome: 90000, ageA: 64, ageB: 64 }), 90000);
        else T("[EXTINCTION v5.68] VA once-not-twice: at $90,000 a both-65+ couple still keeps $9,000 that a per-spouse taper would have extinguished at $87,000",
          VA({ retIncome: 90000, ageA: 70, ageB: 70 }) - VA({ retIncome: 90000, ageA: 64, ageB: 64 }), -0.0575 * 9000);
        // — ⚠ EXTINCTION. The defect the release kills: the deduction was INCOME-BLIND. Under v5.67
        //   a step from $75,000 to $99,000 cost exactly the rate on the income, 0.0575 x 24,000 =
        //   $1,380.00, because $24,000 was granted at both ends. It must cost MORE than that.
        T("[EXTINCTION v5.68] VA's deduction is no longer income-blind: a step from $75K to $99K AFAGI costs MORE than the rate on the income alone",
          (VA({ retIncome: 99000, ageA: 70, ageB: 70 }) - VA({ retIncome: 75000, ageA: 70, ageB: 70 })) > 0.0575 * 24000 + EPS ? 1 : 0, 1);
        // — the scalar beside the table (D-VA-2, CLOSED: keep 12000). The taper is per person, like
        //   New Mexico's table, and at zero income it yields perPerson x qual — $12,000 per person.
        //   Asserted in NM's shape so a later session cannot set it to 0 and stay green.
        T("[INVARIANT v5.68] VA's excl65 scalar still equals its taper's per-person value at zero income — $12,000",
          R.VA.excl65, 12000);
        T("[INVARIANT v5.68] and that value is the taper's own perPerson, not a coincidence of two literals",
          R.VA.excl65 === (R.VA.exclTest && R.VA.exclTest.perPerson) ? 1 : 0, 1);
        T("[INVARIANT v5.68] VA carries no exclAge — the statute's floor IS 65, the engine default (as NM)",
          R.VA.exclAge === undefined ? 1 : 0, 1);
      } else {
        // Pre-fix state: $12,000 per person 65+ granted at EVERY income — OPTIMISTIC above the
        // threshold. Pinned on the frozen leg so the pre-v5.68 behaviour is visible, not an absence.
        T("[KNOWN DEFECT pre-v5.68] VA granted the full $24,000 to a both-70 couple at $80,000 AFAGI, which § 58.1-322.03(5)(b) reduces to $19,000 — $3,220.00",
          VA({ retIncome: 80000, ageA: 70, ageB: 70 }), 0.0575 * (80000 - 24000));
        T("[KNOWN DEFECT pre-v5.68] the deduction was income-BLIND: a step from $75K to $99K cost exactly the rate on the income, 0.0575 x 24,000",
          VA({ retIncome: 99000, ageA: 70, ageB: 70 }) - VA({ retIncome: 75000, ageA: 70, ageB: 70 }), 0.0575 * 24000);
        T("[KNOWN DEFECT pre-v5.68] VA carried no exclTest at all",
          R.VA.exclTest === undefined ? 1 : 0, 1);
      }

      // ── RHODE ISLAND (v5.69, SCOPE_RI_POPULATE) — the fifth and last income-conditioned state. ──────
      // § 44-30-12(c)(9): up to $50,000 per person at full retirement age (67), lost ENTIRELY unless
      // federal AGI is LESS THAN the threshold (TY2025 $133,750 joint / $107,000 single, ADV 2025-22).
      // The comparator is EXCLUSIVE (scope F-1, D-RI-2), so the cells AT the threshold are the only
      // ones that can tell `lt` from `lte` — measured at scope time: the two differ on 0 of 34,992 grid
      // households and only at these two cells. Every figure below was hand-computed and matches
      // qa/tools/oracle_ri.py, which imports nothing from the app, to the cent.
      //   rate 0.05; ss 0.5; exclusion 50,000 x qualifying persons, capped at retIncome + pen.
      //   C3: joint $133,750, both 70 -> NOT below -> no exclusion -> 0.05 x 133,750 = 6,687.50
      //   C2: joint $133,749         -> below -> 0.05 x (133,749 - 100,000) = 1,687.45
      //   C8: joint $60,000 + $80,000 taxable SS -> measure 140,000 (the `agi` base carries SS)
      //       -> no exclusion -> 0.05 x (60,000 + 0.5 x 80,000) = 5,000.00 ; `agiExSS` would give 2,000.00
      // Which cell catches which defect was measured, not argued (scope §7b): C2 alone catches the
      // $133,500 typo, C8 alone the wrong base, C10 alone the age floor, C3/C6 alone the comparator.
      // C9 (one qualifying spouse) catches NO unit defect — with one person, per-person and household agree.
      // DIRECTION: CONSERVATIVE ONLY (scope §4) — 34,992 households, tax fell in none, largest rise $5,000.00.
      const RIC = (a) => S({ code: "RI", fallbackRate: 0, retIncome: 0, pen: 0, work: 0, capGains: 0,
                             ssTaxableFed: 0, ssGrossA: 0, ssGrossB: 0, ageA: 70, ageB: 70, ...a });
      if (_v >= 569) {
        const _RI = [
          ["C1 joint 70/70, $100,000 — below", { retIncome: 100000 }, 0.00],
          ["C2 joint 70/70, $133,749 — one dollar below", { retIncome: 133749 }, 1687.45],
          ["C3 joint 70/70, $133,750 — AT the cliff, exclusive [DISC cmp]", { retIncome: 133750 }, 6687.50],
          ["C4 joint 70/70, $133,751 — one dollar above", { retIncome: 133751 }, 6687.55],
          ["C5 single 70, $106,999 — one dollar below", { retIncome: 106999, single: true, ageB: null }, 2849.95],
          ["C6 single 70, $107,000 — AT the cliff, exclusive [DISC cmp]", { retIncome: 107000, single: true, ageB: null }, 5350.00],
          ["C7 joint 70/70, $110,000 — between the two columns [DISC swapped columns]", { retIncome: 110000 }, 500.00],
          ["C8 joint 70/70, $60,000 + $80,000 taxable SS — the measure carries SS [DISC base]", { retIncome: 60000, ssTaxableFed: 80000 }, _v >= 585 ? 7000.00 : 5000.00],   // v5.85 (D-19): the state's own SS rule — statute-consistent; see CHANGELOG v5.85: AGI $140,000 >= $133,750 — all SS taxed
          ["C9 joint 70/60, $120,000 — one qualifying (pins the table, NOT the unit)", { retIncome: 120000, ageB: 60 }, 3500.00],
          ["C10 joint 66/66, $100,000 — under the 67 floor [DISC exclAge]", { retIncome: 100000, ageA: 66, ageB: 66 }, 5000.00],
          ["X1 joint 70/70, pension $40,000 + RMD $60,000 + SS $20,000 — below; pension qualifies", { retIncome: 60000, pen: 40000, ssTaxableFed: 20000 }, _v >= 585 ? 0 : 500.00],   // v5.85 (D-19): the state's own SS rule — statute-consistent; see CHANGELOG v5.85: AGI under the line at 70/70 — no SS taxed
          ["X2 joint 70/70, pension $40,000 + RMD $80,000 + SS $20,000 — above", { retIncome: 80000, pen: 40000, ssTaxableFed: 20000 }, _v >= 585 ? 7000.00 : 6500.00],   // v5.85 (D-19): the state's own SS rule — statute-consistent; see CHANGELOG v5.85: above the line — all SS taxed
        ];
        for (const [label, args, exp] of _RI)
          TB2(`[HAND v5.69] RI ${label} -> $${exp.toFixed(2)}`, RIC(args), "RI", exp, !!args.single);
        if (D30L) D30D("[EXTINCTION v5.69] RI's exclusion is no longer income-blind: one dollar across the joint cliff ($133,749 -> $133,750) moves the base by $100,001", "RI",
          () => RIC({ retIncome: 133750 }), 133750, () => RIC({ retIncome: 133749 }), 33749);
        else TV2("[EXTINCTION v5.69] RI's exclusion is no longer income-blind: one dollar across the joint cliff ($133,749 -> $133,750) costs $5,000.05 — the whole $100,000 at 5% plus the rate on $1",
          RIC({ retIncome: 133750 }) - RIC({ retIncome: 133749 }), 5000.05, SCH2("RI", 6687.50) - SCH2("RI", 1687.45));
        T("[INVARIANT v5.69] RI's excl65 scalar still equals its table's per-person amount at zero income — $50,000",
          R.RI.excl65, 50000);
        T("[INVARIANT v5.69] and that value is the table's own first-row amount in BOTH columns, not a coincidence of literals",
          (R.RI.exclTest && R.RI.exclTest.rows.joint[0].amount === R.RI.excl65 && R.RI.exclTest.rows.single[0].amount === R.RI.excl65) ? 1 : 0, 1);
        T("[INVARIANT v5.69] RI still carries exclAge 67 — the full-retirement-age floor is unchanged by the table",
          R.RI.exclAge, 67);
      } else {
        // Pre-fix state: $50,000 per person from 67 at EVERY income — OPTIMISTIC at and above the cliff.
        T("[KNOWN DEFECT pre-v5.69] RI granted the full $100,000 to a both-70 couple at EXACTLY $133,750 of AGI, which § 44-30-12(c)(9) denies — $1,687.50",
          RIC({ retIncome: 133750 }), 1687.50);
        T("[KNOWN DEFECT pre-v5.69] the exclusion was income-BLIND across the cliff: $133,749 -> $133,750 cost only the rate on $1",
          RIC({ retIncome: 133750 }) - RIC({ retIncome: 133749 }), 0.05);
        T("[KNOWN DEFECT pre-v5.69] RI carried no exclTest at all",
          R.RI.exclTest === undefined ? 1 : 0, 1);
      }
    }
  }
}
const pass2Ecount = pass - pass2E, fail2Ecount = fail - fail2E;


console.log(`\nt10 2A: ${pass2A} passed, ${fail2A} failed`);
// v5.47 — was `${pass-pass2A}`, evaluated HERE, at the end of the run. `pass` is one running
// counter across every block, so that expression reported 2B+2C+2D+2E (87) under a label saying
// "2B", while the 2D and 2E lines below reported their own blocks again. The four printed labels
// therefore overlapped and did NOT sum to the total line beneath them — 76+87+27+21 = 211 against
// a true 163. A session totalling this suite by adding up its section labels overcounts by 48 per
// leg. Found 2026-08-23 when exactly that happened during the v5.47 packaging run, and the wrong
// figure very nearly reached a CHANGELOG as a claim that the PREVIOUS release had under-reported.
// Fixed by snapshotting at the block boundary, like every other block here.
console.log(`t10 2B+2C: ${pass2C-pass2A} passed, ${fail2C-fail2A} failed  (IRMAA tier selection + 7 indexation assertions, pins FLIPPED at v5.14)`);
console.log(`t10 2D: ${pass2D} passed, ${fail2D} failed  (Roth break-even crossover \u2014 the three cases sub-phase 2D owed)`);
console.log(`t10 2E: ${pass2Ecount} passed, ${fail2Ecount} failed  (state-tax module \u2014 five archetypes, both statuses, clamps, note scan)`);
console.log(`t10 total: ${pass} passed, ${fail} failed`);
if (fails.length) console.log(fails.join("\n"));
console.log("\n--- captured (engine vs independent hand reference) ---");
for (const k of ["S_50400","S_105700","M_100800","DED_S","OBBBA","LTCG_S_30000","LTCG_M_70000",
                 "NIIT_S_220000","NIIT_M_300000","SS_S_18000","SS_S_40000","SS_M_50000"])
  if (out[k]) console.log(`${k}: got=${out[k].got} exp=${out[k].exp}`+(out[k].taxSS!==undefined?` (taxableSS=${out[k].taxSS}, taxableOrd=${out[k].taxableOrd})`:""));
process.exit(fail ? 1 : 0);
