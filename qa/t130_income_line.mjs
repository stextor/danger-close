// t130 — v6.67: the Roth tab's income line, the room under it, and the button that fills to it. docs/SCOPE_INCOME_VIEW.md, Release 2, FB-4 to FB-6 (a); D-100.
//   §A  the example by hand: the marketplace line, the 12% top and the Medicare line, and the room before each
//   §B  EXTINCTION: the room is exact. Converting it stays under the line and a dollar more does not, on every household, line, scenario and switch
//   §C  the fill: no filled year is over a line it was not over already, none asks for more than there is, and it reads back as it was written
//   §D  the words, and what each stands for
//   §E  the saved choice, and old and damaged ones
//   §F  the source: one solver, no engine edited, nothing else moved
//   §G  the rendered app: the columns, the picker, the fill, Undo, a reload, the cushion on My Data, D-100's two readings
//   §P  in Chromium on the built page: by keyboard and mouse, kept after a reload, and on phones
//   §H  every other tab, word for word, against v6.66's
//   §I  the Field Manual and METHODOLOGY
// Every line in here is worked out from the published figures typed in tables_v649.mjs (IRS, CMS) and tools/aca_oracle.mjs (HHS), never read from the app.
// usage: node t130_income_line.mjs v667   (the v6.66 leg has no line, and pins D-100)
import { countsMonths } from "./months_v669.mjs";   // v6.69 (D-103): the planned contributions counted by the month
import { existsSync, readFileSync, unlinkSync, writeFileSync } from "fs";
import { createRequire } from "module";
import { spawnSync } from "child_process";
import { dirname, join } from "path";
import { fileURLToPath } from "url";
import { fedModel, irmaaModel } from "./tables_v649.mjs";
import { year as acaYear } from "./tools/aca_oracle.mjs";
console.error = () => {}; console.warn = () => {};
const HERE = dirname(fileURLToPath(import.meta.url)), VER = process.argv[2] || "v676", require = createRequire(import.meta.url);
const KNOWN_VERSIONS = ["v666", "v667", "v668", "v669", "v670", "v671", "v672", "v673", "v674", "v675", "v676"];
if (!KNOWN_VERSIONS.includes(VER)) { console.log(`\n  ✗ FATAL: version tag "${VER}" is not registered in this suite. Registered: ${KNOWN_VERSIONS.join(", ")}`); process.exit(1); }
const POST = ["v667", "v668", "v669", "v670", "v671", "v672", "v673", "v674", "v675", "v676"].includes(VER);   // an array, so the next registration widens it
const C_PRIOR = "v" + "666";           // the prior build — spelled so the registrar cannot widen it
const KD = "[KNOWN DEFECT 2026-12-27, D-100 — flips at v6.67]";
const DUMP = process.argv[3] === "--dump" ? process.argv[4] : null;
const ON = x => !DUMP && (!process.env.T130_SECTIONS || process.env.T130_SECTIONS.split(",").includes(x));   // the negative controls' switch only
let pass = 0, fail = 0, finished = false;
process.on("exit", c => { if (!finished) { console.log("\n  ✗ SUITE ABORTED before its last section"); if (!c) process.exitCode = 1; } });
const T = (n, ok, d = "") => { if (ok) pass++; else { fail++; console.log(`  ✗ ${n}${d ? " — " + String(d).slice(0, 700) : ""}`); } };
const J = JSON.stringify, clone = o => JSON.parse(J(o)), near = (a, b, e = .51) => Math.abs(a - b) <= e, usd = v => `$${Math.round(v).toLocaleString()}`;
const mulberry = a => () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
let _src = mulberry(130); Math.random = () => _src();   // before the app loads
const M = await import(`./app_${VER}.mjs`), g = { ...M.__test, ...M.__g, ...M.__engines };
const fx = await import("./tools/fixture/households.mjs");
const source = v => ["", "..", "../src"].map(d => join(HERE, d, `${v}.jsx`)).filter(existsSync).map(f => readFileSync(f, "utf8"))[0], SRC = source(VER);
const P0 = clone(g.PORTFOLIO()), X0 = clone(g.EXPENSES());
const load = (p, pre = "bull", G = g) => { G.applyLoadedData({ portfolio: clone(p), expenses: clone(X0) }); G.applyScenarioProbs(G.PROB_PRESETS()[pre].probs); return G.PLAN_TIMELINE(); };
const aca = (p, o = {}) => ({ ...clone(p), acaBridge: { premium: 3200, size: p.single ? 1 : 2, hold: false, cushion: 2500, ...o } }), noPrem = p => aca(p, { premium: 0 });
const HH = [["example", P0], ["example single", { ...clone(P0), single: true }], ["retire 61/59", { ...clone(P0), homeMoveCash: 0, dobA: "1968-01-01", dobB: "1970-01-01" }]];
for (const n of Object.keys(fx.HOUSEHOLDS)) { load(P0, "base"); HH.push([`fixture:${n}`, fx.build(g, n)]); }
if (!DUMP) console.log(`\nt130 — the income line, the room and the fill (${VER})`);

// ── this suite's own reading of a year: the engines the Taxes, IRMAA and Withdrawal tabs run, and the lines from the published figures
const IDX = { 12: 1, 22: 2, 24: 3 };
const runs = (R, amt, pre, qcd = 0, G = g) => { const W = G.withdrawalPlanSeries({ retireYear: R, rothAmount: amt, scenarioPreset: pre, taxYield: 2 }), q = { retireYear: R, rothAmount: amt, qcdAnnual: qcd, taxYield: 2, ...W };
  return { W, B: G.computeTaxPlan(q).rows, C: line => G.computeIrmaaPlan(q).rows.filter(r => !r.working) }; };
const factsOf = (p, tl, R) => { const b = p.acaBridge || {}; return { premium: b.premium || 0, size: b.size, single: !!tl.single, retA: R, retB: tl.single ? null : tl.targetRetireYearB || R, dobA: tl.dobA.year, dobB: tl.dobB.year,
  death1: tl.single ? Infinity : Math.min(tl.dobA.year + tl.lifeExpA, tl.dobB.year + tl.lifeExpB), asOf: tl.asOfYear, i: g.expectedInflation(), cushion: b.cushion ?? 2500 }; };
// each line of one year on one run: [{ key, at, stay, used }]
function myLines(q, y, line, F, Z) {
  const r = Z.B.find(x => x.yr === y), k = (1 + F.i) ** (y - F.asOf), keep = Math.max(5, F.cushion * k), alone = F.single || y > F.death1, out = [];
  if (line === "irmaa") { const at = irmaaModel(VER, F.i).thr(alone, 0, y + 2); out.push({ key: line, at, stay: Math.max(0, at - keep), used: Z.C().find(x => x.yr === y).magi }); }
  else { const at = fedModel(VER, F.i).brackets(alone, y)[IDX[line]][1]; out.push({ key: line, at, stay: Math.max(0, at - keep), used: r.taxableOrdinary }); }
  const a = acaYear(y, F); if (a) out.push({ key: "aca", at: a.line, stay: a.limit, used: r.magi_y - r.ssTaxable + r.ssTotal });
  return out;
}
const past = ls => Math.max(...ls.map(l => l.used - l.stay));
const room = (o) => g.rothRoomYears({ qcdAnnual: 0, taxYield: 2, scenarioPreset: "bull", line: "12", ...o });

if (ON("A")) {
  console.log("  A — by hand");
  if (!POST) T("A-1 there is no income line on this build", g.rothRoomYears === undefined && g.ROTH_LINES === undefined);
  else {
    // the example in 2029, as t129 §A works it out from the accounts: everything that is income but the conversion
    const i = 0.02535, k = (1 + i) ** 3, need = 136129.10 - (4800 + 20000 + 1300 * 12 * k), others = 147000 * k + 130000, share = need / others, draw = 111000 * k * share, gain = Math.round(21000 * (k - 1) * share);
    const div = Math.round(Math.round((147000 - 111000 - 15000 + 130000 / k) * .02 * k)), ss = 1300 * 12 * k, rest = 4800 + 20000 + draw, cush = 2500 * k;
    const lineA = 4 * (15960 + 5680) * (1 + i) ** 2, roomA = Math.floor(lineA - cush - (rest + gain + div + ss));                                      // every dollar converted counts once, and all of Social Security already does
    load(P0); const y = room({ retireYear: 2029, rothAmount: 0 })[0];
    T("A-1 the marketplace line for 2029 is four times 2026's guideline for two, $21,640, grown two years; less the $2,500 cushion grown three it is $88,309; and $3,898 can be converted", near(y.at, lineA, .01) && near(y.stay, lineA - cush, .01) && near(lineA - cush, 88309) && roomA === 3898 && y.most === roomA && y.line === "aca", J([y, roomA]));
    // no premium: the 12% top. Social Security is 85% taxable already at $0 converted, so taxable income rises a dollar a dollar.
    load(noPrem(P0)); const c2 = (1 + i - .0025) ** 2, ded = Math.round(33200 * c2) + Math.round(1700 * c2), top = 104050 * c2, z = room({ retireYear: 2029, rothAmount: 0 })[0], room12 = Math.floor(top - cush - (rest + .85 * ss - ded));
    T("A-2 with no premium the line is the top of the 12% bracket: 2027's $104,050 at chained CPI; the deduction and the income by hand give the room to the dollar", near(z.at, top, .01) && z.line === "12" && Math.abs(z.most - room12) <= 1 && room12 > 60000, J([z, room12]));
    const m = room({ retireYear: 2029, rothAmount: 0, line: "irmaa" })[0], thr = 224000 * (1 + i) ** 4, roomM = Math.floor(thr - cush - (rest + .85 * ss + gain + div));
    T("A-3 the Medicare line for income in 2029 is the 2031 premium year's: 2027's $224,000 grown four years, against MAGI", near(m.at, thr, .01) && Math.abs(m.most - roomM) <= 1 && m.line === "irmaa", J([m, roomM]));
    const w = c => { load(aca(P0, { premium: 0, cushion: c })); return room({ retireYear: 2029, rothAmount: 0 })[0].most; }; const [w0, w1] = [w(0), w(10000)];
    T("A-4 one cushion moves both lines: $10,000 of it takes $10,000 × the plan's inflation off the room, and none leaves the $5 that covers rounding", near(w0 - w1, 10000 * k - 5, 1.01) && near(w0 - z.most, 2500 * k - 5, 1.01), J([w0, w1, z.most]));
    load(P0); const s = room({ retireYear: 2029, rothAmount: 70000 })[0]; T("A-5 at $70,000 the same year is over, by a conversion of $66,102", s.state === "over" && near(s.room, 3898 - 70000, .01) && s.conv === 70000, J(s));
  }
}

if (ON("B") && POST) {
  console.log("  B — the room is exact");
  const bad = [], wrongLine = [], odd = [], notWhole = [], falls = []; let n = 0, ss = 0, mkt = 0, none = 0, spent = 0, held = 0, medicare = 0, mono = 0, plain = 0, worstPlain = 0;
  for (const pre of ["base", "bear", "bull"]) for (const [name, p] of HH) for (const [tag, q] of [["", p], ["+limit", aca(p, { hold: true })], ["+limit, no cushion", aca(p, { hold: true, cushion: 0 })]]) for (const amt of [0, 40000]) for (const line of pre === "bull" ? ["12", "24", "irmaa"] : ["12"]) {
    const tl = load(q, pre), R = tl.targetRetireYear, F = factsOf(q, tl, R), who = `${pre} ${name}${tag} ${amt} ${line}`, at = (y, c) => runs(R, { all: amt, byYear: { [y]: c } }, pre), out = (y, c) => { const Z = at(y, c), ls = myLines(q, y, line, F, Z); return { over: Z.W.holdByYr[y] === "held" ? Math.max(1, past(ls)) : past(ls), ls, Z }; };
    for (const r of room({ retireYear: R, rothAmount: amt, scenarioPreset: pre, line })) { n++; const y = r.year, z = out(y, 0);
      if (r.most === null) { none++; if (!(z.over > 0)) bad.push([who, y, "none, though $0 fits", z.over]); if (z.Z.W.holdByYr[y] === "held") held++; continue; }
      const a = out(y, r.most), conv = a.Z.B.find(x => x.yr === y).conv_y, d = a.Z.W.schedule.find(x => x.yr === y).conv_y;
      if (a.over > 0) bad.push([who, y, "over at the room", a.over, r.most]); if (Math.abs(conv - r.most) > .5 || d < r.most - .5) notWhole.push([who, y, r.most, conv, d]);
      const l = a.ls.reduce((x, v) => (v.used - v.stay > x.used - x.stay ? v : x)); if (l.key !== r.line || !near(l.at, r.at, .01) || !near(l.stay, r.stay, .01)) wrongLine.push([who, y, l, r]);
      const now = out(y, amt), mine = now.ls.find(x => x.key === l.key), nowConv = now.Z.B.find(x => x.yr === y).conv_y; if (!near(mine.used, r.used, .01) || !near(r.most - nowConv, r.room, .01) || !near(nowConv, r.conv, .01)) odd.push([who, y, mine.used, r]);
      mkt += r.line === "aca"; medicare += r.line === "irmaa"; if (r.spent) { spent++; continue; }
      const b = out(y, r.most + 1); if (!(b.over > 0)) bad.push([who, y, "a dollar more still fits", b.over, r.most]); if (!(out(y, r.most + 1000).over > 0)) bad.push([who, y, "$1,000 more still fits", r.most]);
      const simple = l.stay - z.ls.find(x => x.key === l.key).used; if (r.most > 0 && Math.abs(simple - r.most) > 1000) { plain++; worstPlain = Math.max(worstPlain, simple - r.most); }
      if (n % 9 === 0) { let v = -Infinity; for (const c of [0, .3, .7, 1, 1.4, 2.2].map(f => Math.floor(f * Math.max(r.most, 20000)))) { if (c > r.cap) break; const o = out(y, c).over; mono++; if (o < v - .01) falls.push([who, y, c, v, o]); v = o; } } } }
  T(`B-1 EXTINCTION: in ${n.toLocaleString()} years, converting the room stays under every line and one dollar more does not, by the suite's own lines`, n > 5000 && !bad.length, J([bad.length, bad.slice(0, 4)]));
  T("B-2 the line named is the one reached first, at its published figure, less the cushion", !wrongLine.length, J([wrongLine.length, wrongLine[0]]));
  T("B-3 what the year counts now, what it converts now and the room between are the engines' own", !odd.length, J([odd.length, odd[0]]));
  T("B-4 the room is never more than there is to convert, on the Taxes tab and on the Withdrawal tab", !notWhole.length, J([notWhole.length, notWhole[0]]));
  T(`B-5 income never falls as a conversion grows (${mono} steps), which is what the search rests on`, mono > 2000 && !falls.length, J([falls.length, falls[0]]));
  T(`B-6 the cases are there: ${mkt} marketplace years, ${medicare} at the Medicare line, ${spent} where the money runs out first, ${none} with no room at $0 (${held} held by the switch), and ${plain} where the line minus the income is wrong by over $1,000 (by up to ${usd(worstPlain)})`, mkt > 100 && medicare > 200 && spent > 100 && none > 100 && held > 50 && plain > 300, J([mkt, medicare, spent, none, held, plain]));
  // the enhanced-credits law has no marketplace line, so the picked line is the only one
  { const tl = load(aca(P0)); const cur = room({ retireYear: 2029, rothAmount: 0 }).filter(r => r.line === "aca").length; g.setAcaRegime ? g.setAcaRegime("enhanced") : null; const enh = g.setAcaRegime ? room({ retireYear: 2029, rothAmount: 0 }).filter(r => r.line === "aca").length : null; if (g.setAcaRegime) g.setAcaRegime("current");
    T("B-7 under the enhanced-credits law no year has a marketplace line", cur > 0 && enh === 0, J([cur, enh])); }
  // a gift to charity from the IRA (QCD) makes room: the same proof, on the households old enough to give one
  { const wrong = []; let m = 0, freed = 0; for (const [name, p] of HH) for (const line of ["12", "irmaa"]) { const tl = load(p), R = tl.targetRetireYear, F = factsOf(p, tl, R), plain = room({ retireYear: R, rothAmount: 0, line });
      room({ retireYear: R, rothAmount: 0, qcdAnnual: 9000, line }).forEach((r, k) => { if (r.most === null || r.spent) return; m++; const out = c => past(myLines(p, r.year, line, F, runs(R, { all: 0, byYear: { [r.year]: c } }, "bull", 9000))); if (out(r.most) > 0 || !(out(r.most + 1) > 0)) wrong.push([name, line, r.year, r.most, out(r.most), out(r.most + 1)]); if (r.most > (plain[k].most || 0) + 1000) freed++; }); }
    T(`B-8 with a $9,000 QCD the room is exact too, and larger in ${freed} of ${m} years`, m > 200 && freed > 30 && !wrong.length, J([m, freed, wrong[0]])); }
  { load(P0); const a = room({ retireYear: 2029, rothAmount: 70000, qcdAnnual: 0 }).map(r => r.most), b = room({ retireYear: 2029, rothAmount: 70000, taxYield: 6 }).map(r => r.most); T("B-9 the page's own dividend yield reaches it: a higher one leaves less room in a marketplace year", b[0] < a[0], J([a[0], b[0]])); }
}

if (ON("C") && POST) {
  console.log("  C — the fill");
  const fresh = [], back = [], left = [], more = []; let n = 0, filled = 0, zero = 0;
  for (const pre of ["base", "bear", "bull"]) for (const [name, p] of HH) for (const [tag, q] of [["", p], ["+premium", aca(p)], ["+limit", aca(p, { hold: true })]]) for (const line of ["12", "22", "irmaa"]) {
    const tl = load(q, pre), R = tl.targetRetireYear, F = factsOf(q, tl, R), who = `${pre} ${name}${tag} ${line}`, o = { retireYear: R, scenarioPreset: pre, line }, f = room({ ...o, rothAmount: 70000, fill: true }), byYear = Object.fromEntries(f.map(r => [r.year, r.most || 0]));
    const amt = { all: 5, byYear }, Z = runs(R, amt, pre), N = runs(R, 0, pre), again = room({ ...o, rothAmount: amt });
    f.forEach((r, k) => { n++; const y = r.year, after = past(myLines(q, y, line, F, Z)), before = past(myLines(q, y, line, F, N)), h = Z.W.holdByYr[y] === "held", h0 = N.W.holdByYr[y] === "held";
      if (byYear[y] > 0) filled++; else zero++; if ((after > 0 && !(before > 0) && !h0) || (h && !h0 && !(before > 0))) fresh.push([who, y, before, after]);
      if (J([again[k].most, again[k].state, again[k].line]) !== J([r.most, r.state, r.line])) back.push([who, y, r, again[k]]); if (byYear[y] > 0 && !(again[k].room >= 0 && again[k].room < 1)) left.push([who, y, again[k].room]);
      if (Math.abs(Z.B.find(x => x.yr === y).conv_y - byYear[y]) > .5) more.push([who, y, byYear[y]]); }); }
  T(`C-1 EXTINCTION: in ${n.toLocaleString()} filled years (${filled} with an amount, ${zero} at $0) none is over a line, or held by the switch, that was not so with nothing converted`, n > 5000 && filled > 3000 && zero > 200 && !fresh.length, J([fresh.length, fresh.slice(0, 3)]));
  T("C-2 read back, a filled plan gives the same line, state and most in every year, and no room is left in a filled one", !back.length && !left.length, J([back.length, back[0], left.length, left[0]]));
  T("C-3 every filled amount is converted whole: none asks for more than there is", !more.length, J([more.length, more[0]]));
  // worked forward here, one year at a time, by halving alone
  { const slow = []; for (const [name, p, line, pre] of [["example", P0, "12", "bull"], ["retire 61/59", aca(HH[2][1]), "22", "base"], ["example single", HH[1][1], "irmaa", "bull"]]) { const tl = load(p, pre), R = tl.targetRetireYear, F = factsOf(p, tl, R), by = {}; for (let y = R; y <= tl.rothLadderEnd; y++) by[y] = 0;
      const ok = (y, c) => { const Z = runs(R, { all: 0, byYear: { ...by, [y]: c } }, pre); return past(myLines(p, y, line, F, Z)) <= 0 && Z.B.find(x => x.yr === y).conv_y >= c - .001 && Z.W.schedule.find(x => x.yr === y).conv_y >= c - .001; };
      for (const y of Object.keys(by).map(Number)) { if (!ok(y, 0)) continue; let lo = 0, hi = 3e6; while (hi - lo > 1) { const m = Math.floor((lo + hi) / 2); if (ok(y, m)) lo = m; else hi = m; } by[y] = lo; }
      const f = room({ retireYear: R, rothAmount: 0, scenarioPreset: pre, line, fill: true }); if (J(f.map(r => r.most || 0)) !== J(Object.values(by))) slow.push([name, f.map(r => r.most), by]); }
    T("C-4 the same amounts come from the suite's own forward search, on three plans", !slow.length, J(slow[0])); }
  { load(P0); const f = room({ retireYear: 2029, rothAmount: 0, fill: true }).map(r => r.most); T("C-5 the example: $3,898 and $17,007 in its two marketplace years, then between $50,000 and $90,000 a year, to the 12% top", J(f.slice(0, 4)) === J([3898, 17007, 67062, 77448]) && f.length === 12 && f.slice(2).every(v => v > 50000 && v < 90000), J(f)); }
}

if (ON("D") && POST) {
  console.log("  D — the words");
  const w = (state, most, room, spent = false) => g.rothRoomSays({ state, most, room, spent });
  T("D-1 each standing in words", J([w("under", 9000, 2000), w("under", 9000, 0, true), w("under", 9000, 500, true), w("cushion", 9000, -100), w("over", 9000, -5000), w("over", null, null), w("cushion", null, null), w("held", null, null), w("held", 900, -20)])
    === J(["under", "under: no Traditional left", "under: room is all there is", "inside the cushion", "over the line", "over the line with $0 converted", "inside the cushion with $0 converted", "held at the limit", "held at the limit"]), J([w("under", 9000, 2000), w("over", null, null)]));
  const seen = {}, bad = []; let n = 0;
  for (const [name, p] of HH) for (const q of [p, aca(p, { hold: true }), aca(p, { cushion: 12000 })]) for (const amt of [0, 70000, 250000]) { const tl = load(q), R = tl.targetRetireYear, F = factsOf(q, tl, R), Z = runs(R, amt, "bull"); for (const r of room({ retireYear: R, rothAmount: amt })) { n++; const ls = myLines(q, r.year, "12", F, Z), s = ls.some(l => l.used > l.at) ? "over" : Z.W.holdByYr[r.year] === "held" ? "held" : ls.some(l => l.used > l.stay) ? "cushion" : "under"; seen[s] = (seen[s] || 0) + 1; if (s !== r.state) bad.push([name, amt, r.year, s, r]); } }
  T(`D-2 over is past the line itself, the cushion is between the two, held is the switch at work, and under is the rest (${n} years: ${J(seen)})`, !bad.length && ["over", "held", "cushion", "under"].every(s => seen[s] > 5), J([bad.length, bad[0]]));
}

if (ON("E")) {
  console.log("  E — the saved choice");
  if (!POST) T("E-1 a saved plan keeps no line on this build", J(g.cleanRothPlan({ all: 1000, byYear: {}, line: "22" }).plan) === J({ all: 1000, byYear: {} }));
  else {
    const c = v => g.cleanRothPlan(v), at = v => g.rothLineOf({ rothPlan: v });
    T("E-1 a plan with no choice, an old one, and none at all open at the top of the 12% bracket", at(undefined) === "12" && at({ all: 1, byYear: {} }) === "12" && g.rothLineOf(null) === "12" && g.rothLineOf({}) === "12");
    T("E-2 each choice is kept through the loader, and the opening one is not stored, so a plan that never picked is saved as v6.66 saved it", ["22", "24", "irmaa"].every(k => J(c({ all: 7, byYear: { 2030: 1 }, line: k })) === J({ plan: { all: 7, byYear: { 2030: 1 }, line: k }, said: [] })) && J(c({ all: 7, byYear: {}, line: "12" })) === J({ plan: { all: 7, byYear: {} }, said: [] }) && J(c({ all: 7, byYear: {} })) === J({ plan: { all: 7, byYear: {} }, said: [] }) && c({ all: 7, byYear: {}, line: 22 }).plan.line === "22");
    const junk = ["37", "", {}, [], true, "constructor", "__proto__", 1e9].map(v => c({ all: 7, byYear: {}, line: v })); T("E-3 a choice that is not one of the four is removed, and My Data's notice says what it is now", junk.every(x => x.plan.line === undefined && x.said.length === 1 && /income line: could not be read — now the top of the 12% bracket/.test(x.said[0])) && c({ all: 7, byYear: {}, line: null }).said.length === 0, J(junk));
    T("E-4 the amounts the engines take never carry it", J(g.rothPlanOf({ rothPlan: { all: 7, byYear: { 2030: 1 }, line: "24" } })) === J({ all: 7, byYear: { 2030: 1 } }));
  }
}

if (ON("F")) {
  console.log("  F — the source");
  const { Parser } = require("acorn"), parse = s => Parser.extend(require("acorn-jsx")()).parse(s, { ecmaVersion: 2022, sourceType: "module" });
  const strip = x => Array.isArray(x) ? x.map(strip) : x && typeof x === "object" ? Object.fromEntries(Object.entries(x).filter(([k]) => !["start", "end", "raw", "loc"].includes(k)).map(([k, v]) => [k, typeof v === "bigint" ? String(v) : strip(v)])) : typeof x === "bigint" ? String(x) : x;
  const tops = s => { const m = new Map(); for (const st of parse(s).body) { const d = st.type.startsWith("Export") && st.declaration ? st.declaration : st; let k = (d.id && d.id.name) || (d.declarations && d.declarations[0].id.name) || st.type; while (m.has(k)) k += "'"; m.set(k, J(strip(st))); } return m; };
  const walk = (n, f, p = null) => { if (!n || typeof n !== "object") return; if (Array.isArray(n)) return n.forEach(x => walk(x, f, p)); if (typeof n.type !== "string") return; f(n, p); for (const q of Object.keys(n)) if (q !== "loc") walk(n[q], f, n); };
  if (POST) {
    if (source(C_PRIOR)) { const A = tops(SRC), B = tops(source(C_PRIOR)), keys = [...new Set([...A.keys(), ...B.keys()])], gone = keys.filter(k => !A.has(k)), fresh = keys.filter(k => !B.has(k)).sort(), moved = keys.filter(k => A.has(k) && B.has(k) && A.get(k) !== B.get(k)).sort();
      T(`F-1 EXTINCTION: of ${A.size} declarations only the loader's check on this field, the pages and the manual differ from v6.66's; every engine is the same program`, A.size > 300 && !gone.length && J(moved) === J(["DOCS_HTML", "DangerCloseMain", "DataLoader", "MyDataEditor", "cleanRothPlan"]) && J(fresh) === J(["ROTH_LINES", "ROTH_LINE_OPENING", "mostUnder", "rothLineOf", "rothRoomSays", "rothRoomYears"]), J({ moved, fresh, gone })); }
    else console.log("    (F-1 skipped: no prior source in this folder)");
    const ast = parse(SRC), calls = [], by = {}; walk(ast, n => { if (n.type === "CallExpression" && n.callee.type === "Identifier") { by[n.callee.name] = (by[n.callee.name] || 0) + 1; if (n.callee.name === "rothRoomYears") calls.push(SRC.slice(n.start, n.end).replace(/\s+/g, " ")); } });
    T("F-2 one solver, asked twice with the page's own settings: for the table, and for the button", J(calls.sort()) === J(["rothRoomYears(_roomIn)", "rothRoomYears({ ..._roomIn, fill: true })"]) && /const _roomIn = \{ retireYear, rothAmount, qcdAnnual, taxYield, scenarioPreset, line: rothLine \};/.test(SRC), J(calls));
    let deps = null; walk(ast, n => { if (n.type === "CallExpression" && n.callee.name === "useMemo" && /rothRoomYears\(_roomIn\)/.test(SRC.slice(n.start, n.end))) deps = n.arguments[1].elements.map(e => e.name); });
    T("F-3 it is worked out again when any setting it reads changes, the credit law and the Social Security cut included", !!deps && ["activeTab", "retireYear", "rothAmount", "qcdAnnual", "taxYield", "scenarioPreset", "rothLine", "acaRegime", "ssCut"].every(d => deps.includes(d)), J(deps));
    const memo = []; walk(ast, n => { if (n.type === "CallExpression" && ["useMemo", "useEffect"].includes(n.callee.name) && n.arguments[1] && n.arguments[1].type === "ArrayExpression" && n.arguments[1].elements.some(e => e && e.name === "rothLine")) memo.push(SRC.slice(n.start, n.start + 60)); });
    T("F-4 and picking a line redraws nothing else: no simulation, comparison or schedule depends on it", memo.length === 1, J(memo));
  } else T("F-1 there is no solver on this build", !/rothRoomYears|ROTH_LINES/.test(SRC));
}

if (ON("G") || DUMP) {
  if (!DUMP) console.log("  G — the rendered app");
  await import("./env_dom.mjs");
  globalThis.IS_REACT_ACT_ENVIRONMENT = true; window.IS_REACT_ACT_ENVIRONMENT = true; window.confirm = () => true;
  const PX = "dc:"; let refuse = false; window.storage = {
    async get(q) { const v = window.localStorage.getItem(PX + q); if (v === null) throw new Error("key not found: " + q); return { key: q, value: v }; },
    async set(q, v) { if (refuse) throw new Error("full"); window.localStorage.setItem(PX + q, v); return { key: q, value: v }; }, async delete(q) { window.localStorage.removeItem(PX + q); return { key: q, deleted: true }; },
    async list(q = "") { const keys = []; for (let n = 0; n < window.localStorage.length; n++) { const x = window.localStorage.key(n); if (x.startsWith(PX + q)) keys.push(x.slice(PX.length)); } return { keys }; } };
  require(`./dom_${VER}.cjs`);
  const React = require("react"), DG = window.__g, BD = () => window.document.body, K = DG.STORAGE_KEYS(); let root = null, act, el;
  const flush = async (ms = 60) => { try { await act(async () => { await new Promise(r => setTimeout(r, ms)); }); } catch (e) {} };
  const click = async x => { if (!x) return false; try { await act(async () => { x.dispatchEvent(new window.MouseEvent("click", { bubbles: true, cancelable: true })); }); } catch (e) {} await flush(120); return true; };
  const choose = async (x, v) => { const d = Object.getOwnPropertyDescriptor(window.HTMLSelectElement.prototype, "value"); try { await act(async () => { d.set.call(x, v); x.dispatchEvent(new window.Event("change", { bubbles: true })); }); } catch (e) {} await flush(150); };
  const type = async (x, v) => { const d = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value"); try { await act(async () => { x.focus(); d.set.call(x, v); x.dispatchEvent(new window.Event("input", { bubbles: true })); }); } catch (e) {} await flush(60); };
  const key = async (x, k) => { try { await act(async () => { x.dispatchEvent(new window.KeyboardEvent("keydown", { key: k, bubbles: true })); }); } catch (e) {} await flush(150); };
  const unmount = async () => { if (root) { try { await act(async () => { root.unmount(); }); } catch (e) {} el.remove(); root = null; } };
  const mount = async () => { await unmount(); _src = mulberry(20261227); el = window.document.createElement("div"); BD().appendChild(el); let DC; ({ root, act, DangerClose: DC } = window.__mount(el)); try { await act(async () => { root.render(React.createElement(DC)); }); } catch (e) {} await flush(400); };
  const open = async (p, x = X0, more = {}) => { await unmount(); refuse = false; window.localStorage.clear(); window.localStorage.setItem(PX + K.portfolio, J(p)); window.localStorage.setItem(PX + K.expenses, J(x)); for (const [k, v] of Object.entries(more)) window.localStorage.setItem(PX + k, v); await mount(); };
  const btns = () => [...BD().querySelectorAll("button")], btn = re => btns().find(b => re.test(b.textContent || "")), Q = s => BD().querySelector(s), QA = s => [...BD().querySelectorAll(s)];
  const text = (e = BD()) => { const w = window.document.createTreeWalker(e, 4); let s = "", n; while ((n = w.nextNode())) { const p = n.parentNode; if (p && (p.nodeName === "STYLE" || p.nodeName === "SCRIPT")) continue; s += " " + n.nodeValue; } return s.replace(/\s+/g, " "); };
  const tabNames = () => [...BD().querySelectorAll("button.tab")].map(b => b.textContent.trim().toLowerCase()), showAll = async () => { await click(btn(/SHOW ALL TABS/)); };
  const tab = async n => { if (!tabNames().includes(n)) await showAll(); await click([...BD().querySelectorAll("button.tab")].find(b => b.textContent.trim().toLowerCase() === n)); await flush(250); return text(); };
  const settle = async n => { let a = n ? await tab(n) : text(), b; for (let q = 0; q < 40; q++) { await flush(500); b = text(); if (a === b && !/recalculat|computing|running/i.test(a)) break; a = b; } return text(); };
  if (DUMP) { await open(P0); await flush(2500); const o = {}; await showAll(); for (const n of tabNames()) if (!/^(docs|my data|skins)$/.test(n)) o[n] = await settle(n); writeFileSync(DUMP, J(o)); finished = true; process.exit(0); }
  const grid = (head, w) => { const h = [...BD().querySelectorAll("div")].find(d => d.children.length === 0 && d.textContent.trim() === head); if (!h) return []; const c = [...h.parentElement.children].map(x => x.textContent.replace(/\s+/g, " ").trim()), o = []; for (let n = w; n + w - 1 < c.length; n += w) o.push(c.slice(n, n + w)); return o; };
  const plan = (p, amt, o = {}) => ({ ...clone(p), rothPlan: { all: amt, byYear: {}, ...o } }), stored = () => JSON.parse(window.localStorage.getItem(PX + K.portfolio)), boxes = () => Object.fromEntries(QA("[data-dc-roth-year]").map(b => [b.getAttribute("data-dc-roth-year"), +b.value.replace(/[$,]/g, "")]));
  if (!POST) {
    await open(plan(P0, 70000)); const t = await tab("roth");
    T("G-1 the year table has nine columns, no line and no fill button", grid("YEAR", 9)[0][0] === "2029" && !Q("[data-dc-roth-line]") && !Q("[data-dc-roth-fill]"));
    T(`G-2 ${KD}: the bracket bar's headroom is $394K, the room before the year's own $70,000 was converted, and does not say so`, /HEADROOM: \$ ?394 ?K to 24% cap/.test(t), (/HEADROOM.{40}/.exec(t) || [""])[0]);
    T(`G-3 ${KD}: both RMD cards are headed "Spouse", for two people`, (t.match(/Spouse ?: \$ ?66,575/g) || []).length === 1 && (t.match(/Spouse ?: \$ ?13,053/g) || []).length === 1, (/NO CONVERSION \(each.{120}/.exec(t) || [""])[0]);
  } else {
    const says = { "12": "12% top", "22": "22% top", "24": "24% top", irmaa: "Medicare", aca: "Marketplace" }; let rows = 0; const off = [];
    for (const [name, p, line, amt] of [["example", P0, "12", 70000], ["example single", HH[1][1], "irmaa", 70000], ["retire 61/59 +limit", aca(HH[2][1], { hold: true }), "22", 30000], ["fixture:rmd73", HH.find(h => h[0] === "fixture:rmd73")[1], "24", 250000]]) {
      await open(plan(p, amt, line === "12" ? {} : { line })); await tab("roth"); const tl = load(p), R = tl.targetRetireYear, want = room({ retireYear: R, rothAmount: amt, line }), r = grid("YEAR", 12);
      want.forEach((x, k) => { rows++; const c = r[k] || [], w = [String(x.year), `${says[x.line]} $${(x.at / 1000).toFixed(0)}K`, x.most === null ? "none" : x.room < 0 ? `−${usd(-x.room)}` : usd(x.room), g.rothRoomSays(x)]; if (J([c[0], c[9], c[10], c[11]]) !== J(w)) off.push([name, c, w]); });
      if (r.length !== want.length) off.push([name, r.length, want.length]); if (Q("[data-dc-roth-line-pick]").value !== line) off.push([name, "picker", Q("[data-dc-roth-line-pick]").value]); }
    T(`G-1 the table prints the line, the room and the standing of every year, on four plans and four lines (${rows} rows), and the picker shows the saved one`, rows > 30 && !off.length, J([off.length, off[0]]));

    await open(plan(P0, 70000)); let t = await tab("roth"); const L = () => text(Q("[data-dc-roth-line-says]")).trim();
    T("G-2 the headroom beside the bracket bar is what is left after the year's conversion, and says so (D-100)", /HEADROOM LEFT: \$ ?324 ?K to 24% cap/.test(t) && !/HEADROOM: /.test(t) && (() => { const tl = load(P0), i = g.expectedInflation(), b = runs(2029, 70000, "bull").B[0]; return Math.round((fedModel(VER, i).brackets(false, 2029)[3][1] - b.taxableOrdinary) / 1000) === 324; })(), (/HEADROOM.{40}/.exec(t) || [""])[0]);
    T("G-3 the RMD cards name each person in full (D-100)", (t.match(countsMonths(VER) ? /Spouse A ?: \$ ?66,113/g : /Spouse A ?: \$ ?66,575/g) || []).length === 1 && (t.match(countsMonths(VER) ? /Spouse B ?: \$ ?12,979/g : /Spouse B ?: \$ ?13,053/g) || []).length === 1 && !/Spouse ?: \$/.test(t), (/NO CONVERSION \(each.{120}/.exec(t) || [""])[0]);
    T("G-4 beside the boxes: the line, the cushion and where it is set, the marketplace years, the years over it and how many are under", /Each year's line is the top of the 12% bracket , less a \$ 2,500 cushion in today's dollars \(My Data sets it\)\. In 2029 and 2030 the marketplace line comes first\. With your amounts, over the line in 2029–2031 and 2037 ; under it in 8 years/.test(L()), L());
    T("G-5 the button says what it will do, that it is arithmetic and not advice, and what it leaves out", /replaces every year's amount with the most that stays under that year's line, working forward from 2029 ; Undo brings yours back\. It is the model's arithmetic on this plan, not advice\. State tax and the years after 2040 are not part of it/.test(t));
    T("G-6 the note under the table says what each line is read against and why the room is not a subtraction", /A bracket line is read against TAXABLE, the Medicare line against the IRMAA tab's MAGI, and the marketplace line against MAGI plus the untaxed part of Social Security/.test(text(Q("[data-dc-room-note]"))) && /not the line minus the income/.test(text(Q("[data-dc-room-note]"))));
    // picking a line: the plan's figures stay, the choice is stored, and nothing else in the stored plan moves
    const figs = () => grid("YEAR", 12).map(r => r.slice(0, 9)), f0 = J(figs()), s0 = stored(); await choose(Q("[data-dc-roth-line-pick]"), "22");
    { const s1 = stored(), { rothPlan: a, ...ra } = s0, { rothPlan: b, ...rb } = s1; T("G-7 picking the 22% line moves the LINE column to it, changes no figure of the plan, is stored with the amounts, and touches nothing else", J(figs()) === f0 && /the top of the 22% bracket/.test(L()) && J(b) === J({ all: 70000, byYear: {}, line: "22" }) && J(ra) === J(rb) && J(a) === J({ all: 70000, byYear: {} }) && !Q("[data-dc-roth-undo]") && grid("YEAR", 12).slice(2).every(r => /^22% top \$\d+K$/.test(r[9])), J([b, L(), grid("YEAR", 12).map(r => r[9])])); }
    await choose(Q("[data-dc-roth-line-pick]"), "12"); T("G-8 back at the opening line, the stored plan is as it was to the byte", J(stored()) === J(s0));
    // the fill, one Undo, and a reload
    await choose(Q("[data-dc-roth-line-pick]"), "irmaa"); const b0 = boxes(); await click(Q("[data-dc-roth-fill]")); await flush(300); const b1 = boxes();
    { load(P0); const want = Object.fromEntries(room({ retireYear: 2029, rothAmount: 0, line: "irmaa", fill: true }).map(r => [r.year, r.most || 0])); T("G-9 the button puts the solved amount in every year's box, and stores them with the line", J(b1) === J(want) && J(stored().rothPlan) === J({ all: 70000, byYear: want, line: "irmaa" }) && /all 12 years are under it\./.test(L()) && grid("YEAR", 12).every(r => r[10] === "$0" && /^under/.test(r[11])) && grid("YEAR", 12)[11][11] === "under: no Traditional left", J([b1, want, L(), grid("YEAR", 12).map(r => r.slice(9))])); }
    T("G-10 the Medicare line is said to apply even before anyone is on Medicare", /applied in every year, even one whose premium year finds nobody on Medicare yet/.test(L()));
    await click(Q("[data-dc-roth-fill]")); await click(Q("[data-dc-roth-undo]")); T("G-11 one Undo brings back every amount from before the first of two fills, and leaves the line alone", J(boxes()) === J(b0) && !Q("[data-dc-roth-undo]") && Q("[data-dc-roth-line-pick]").value === "irmaa" && J(stored().rothPlan) === J({ all: 70000, byYear: {}, line: "irmaa" }), J([boxes(), stored().rothPlan]));
    await click(Q("[data-dc-roth-fill]")); const kept = boxes(); await mount(); await tab("roth"); T("G-12 both are there after a reload", J(boxes()) === J(kept) && Q("[data-dc-roth-line-pick]").value === "irmaa");
    { const b = Q('[data-dc-roth-year="2031"]'); await type(b, "5000"); await key(b, "Enter"); T("G-13 an amount typed after a fill keeps the line, and that year then shows room", stored().rothPlan.byYear[2031] === 5000 && stored().rothPlan.line === "irmaa" && +Q("[data-dc-roth-table]").querySelectorAll("[data-dc-room]")[2].getAttribute("data-dc-room") > 50000, J(stored().rothPlan)); }
    // My Data: one cushion, there without a premium or the switch; Save & Apply keeps the line and moves both lines
    { const p = plan(noPrem(P0), 70000, { line: "24" }); await open(p); await tab("my data"); const c = () => Q("[data-dc-aca-cushion]"), hold = Q("[data-dc-aca-hold]"), first = c() && c().value; await type(c(), "9000"); await click(btn(/^\s*SAVE & APPLY/)); await flush(500); await tab("roth");
      T("G-14 My Data shows the cushion whether or not the plan has a premium; saved, the Roth tab uses it, and the line and amounts survive the save", !hold && first === "2500" && stored().acaBridge.cushion === 9000 && J(stored().rothPlan) === J({ all: 70000, byYear: {}, line: "24" }) && /the top of the 24% bracket , less a \$ 9,000 cushion/.test(L()) && !/marketplace line/.test(L()), J([!!hold, first, stored().acaBridge, stored().rothPlan, L()])); }
    { await open(aca(P0, { hold: true })); await tab("my data"); T("G-15 with a premium and the switch on there is still one cushion box, and the switch's note points to it", QA("[data-dc-aca-cushion]").length === 1 && /the line less the cushion below/.test(text())); }
    // the plan's switch at work, and a year over its line with nothing converted
    { const p = aca({ ...clone(P0), homeMoveCash: 0 }, { hold: true }); await open(plan(p, 0)); await tab("roth"); const h = L(), r = grid("YEAR", 12).filter(x => /held/.test(x[11])); T("G-16 a year the marketplace switch is holding has no room, and says so", r.length > 0 && r.every(x => x[10] === "none" && x[11] === "held at the limit") && /held at the limit by My Data's marketplace switch in 20/.test(h), J([r, h]));
      await click(Q("[data-dc-roth-fill]")); T("G-17 …and the fill leaves those years at $0", r.every(x => boxes()[x[0]] === 0) && Object.values(boxes()).some(v => v > 0), J(boxes())); }
    { const p = aca({ ...clone(P0), homeMoveCash: 0 }); await open(plan(p, 0)); await tab("roth"); const r = grid("YEAR", 12).filter(x => /with \$0 converted/.test(x[11])); T("G-18 a year over its line with nothing converted says that", r.length > 0 && r.every(x => x[10] === "none") && /over the line in 20\d\d.*even with nothing converted/.test(L()), J([r, L()])); }
    // Step 3's own table: income, not dollars to convert
    { await open(plan(aca(P0), 0)); const t = await tab("roth"), e = Q("[data-dc-aca-years]"); T("G-19 Step 3's marketplace table no longer calls the line minus the income \"room left\"", !!e && /Under it by/.test(text(e)) && !/Room left/i.test(text(e))); }
    { await open(plan(P0, 70000), X0, { [K.acaRegime]: "enhanced" }); await tab("roth"); T("G-20 under the enhanced-credits law no year shows a marketplace line, and the sentence names none", grid("YEAR", 12).every(r => /^12% top/.test(r[9])) && !/marketplace line comes first/.test(L()), J([grid("YEAR", 12)[0], L()])); }
    { await open(plan(P0, 70000)); await tab("roth"); refuse = true; await click(Q("[data-dc-roth-fill]")); await flush(200); T("G-21 when the browser refuses to store it, the tab says the amounts last for this visit", /browser refused to store your plan/.test(text(Q("[data-dc-roth-kept]"))) && boxes()[2029] === 3898, text(Q("[data-dc-roth-kept]"))); refuse = false; }
    { await open(plan({ ...clone(P0), single: true, lifeExpA: 70 }, 70000)); await tab("roth"); const r = grid("YEAR", 12); T("G-22 a plan that ends before its conversion years do: the columns stop with the table", r.length === 6 && r.every(x => /\$\d+K$/.test(x[9]) && x[11].length > 3), J(r.map(x => x.slice(9)))); }
    { await open(plan(P0, 70000)); await tab("roth"); await click(btn(/\+1 YEAR/)); await flush(300); await tab("roth"); const r = grid("YEAR", 12); load(P0); const w = room({ retireYear: 2030, rothAmount: 70000 }); T("G-23 at +1 YEAR the lines and rooms are the later year's own", r[0][0] === "2030" && r.length === w.length && r.every((x, k) => x[10] === (w[k].most === null ? "none" : w[k].room < 0 ? `−${usd(-w[k].room)}` : usd(w[k].room))), J([r[0], w[0]])); }
  }
  await unmount();
}

if (ON("P") && POST) {
  const page = ["..", "../.."].map(d => join(HERE, d, "index.html")).find(existsSync), PAGE_IS = page && readFileSync(page, "utf8").includes(`DANGER CLOSE v${VER[1]}.${VER.slice(2)} `);
  // the folder holds one page, the newest build's. The newest leg always runs, so a missing or wrong page fails P-0.
  if (!PAGE_IS && VER !== KNOWN_VERSIONS[KNOWN_VERSIONS.length - 1]) console.log("     (P: the page in this run folder is a later build's — skipped on this leg)");
  else {
    console.log("  P — in Chromium on the built page");
    const { Parser } = require("acorn"), sk = Parser.extend(require("acorn-jsx")()).parse(SRC, { ecmaVersion: 2022, sourceType: "module" }).body.find(n => n.declarations && n.declarations[0].id.name === "SKINS").declarations[0].init, SKINS = Object.entries(Function("return " + SRC.slice(sk.start, sk.end))()).map(([key, x]) => ({ key, label: x.label, bg: x.tokens.bg }));
    const r = spawnSync("python3", [join(HERE, "tools", "line_page.py"), page || "", J(SKINS)], { encoding: "utf8", timeout: 400000, maxBuffer: 1 << 26 }); let o = null; try { o = JSON.parse(r.stdout.trim().split("\n").pop()); } catch (e) {}
    T("P-0 SETUP: Chromium opened this build's page", !!o && !o.error && o.footer.includes(`DANGER CLOSE v${VER[1]}.${VER.slice(2)} `), (o && o.error) || (r.stderr || "").slice(-400));
    if (o && !o.error) {
      T("P-1 the line picked by keyboard and the button pressed with the mouse: every box is filled (2040's with $0: by then the Traditional is all converted) and the plan stored", o.line === "irmaa" && Object.values(o.filled).length === 12 && Object.values(o.filled).slice(0, 11).every(v => v > 3000) && o.filled[2040] === 0 && o.stored.line === "irmaa" && J(o.stored.byYear) === J(o.filled), J([o.line, o.filled, o.stored]));
      T("P-2 Undo brings the typed amounts back; filled again, they are there after a reload", J(Object.values(o.undone)) === J(Array(12).fill(70000)) && J(o.reloaded) === J(o.filled) && o.lineBack === "irmaa", J([o.undone, o.reloaded, o.lineBack]));
      T("P-3 the first key typed in My Data's cushion box is kept, and saved", o.cushionFirst === true && o.cushion === 6000 && /\$6,000 cushion/.test(o.says), J([o.cushionFirst, o.cushion, o.says]));
      T("P-4 on a 1280 px desktop the twelve columns fit without scrolling", o.desk.table <= o.desk.box + 1, J(o.desk));
      T(`P-5 on phones (${o.phone.map(x => x.width).join(", ")} px) the page does not scroll sideways, no text prints over other text, and the picker and the button can be pressed`, o.phone.length === 3 && o.phone.every(x => !x.sideways && !x.overlaps.length && x.pick >= 24 && x.press >= 24 && x.pressed), J(o.phone));
      T("P-6 …and scrolled to the status, the table still shows the year, on a solid ground", o.phone.every(x => x.scrolled > 100 && Math.abs(x.yearAt) <= 1 && x.solid), J(o.phone.map(x => [x.scrolled, x.yearAt, x.solid])));
      T(`P-7 the YEAR column hides what passes behind it in all ${o.skins.length} skins`, o.skins.length === SKINS.length && SKINS.length > 3 && o.skins.every(s => s.solid && s.landed), J(o.skins.filter(s => !s.solid || !s.landed)));
    }
  }
}

if (ON("H") && POST) {
  console.log("  H — every other tab");
  if (!existsSync(join(HERE, `dom_${C_PRIOR}.cjs`))) console.log("    (H skipped: no prior build in this folder)");
  else { const err = [], dump = v => { const f = join(HERE, `.t130_${process.pid}_${v}.json`), q = spawnSync(process.execPath, [fileURLToPath(import.meta.url), v, "--dump", f], { encoding: "utf8", timeout: 600000 }), o = existsSync(f) ? JSON.parse(readFileSync(f, "utf8")) : null; if (existsSync(f)) unlinkSync(f); if (!o) err.push(v, (q.stderr || "").slice(0, 200)); return o; };
    const old = dump(C_PRIOR), now = dump(VER) || {};   // each in a process of its own, so both draw the same random numbers
    const norm = s => (s || "").replace(/v6\.6[67]/g, "v#").replace(/v66[67]/g, "v#"), moved = old ? Object.keys(now).filter(n => norm(now[n]) !== norm(old[n])) : ["no dump"];
    T(`H-1 of the ${Object.keys(now).length} tabs, only the Roth tab reads differently from v6.66's, word for word`, !!old && J(moved) === J(["roth"]) && Object.keys(now).length > 15, J([moved, err])); }
}

if (ON("I") && POST) {
  console.log("  I — the documents"); const doc = g.DOCS_HTML(), plain = doc.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ");
  T("I-1 the Field Manual's Roth entry says what the line, the room and the button are", /From v6\.67 each year is also measured against an income line : the top of the 12%, 22% or 24% bracket or the first Medicare surcharge line, whichever you pick/.test(plain) && /one Undo brings your amounts back\. It is the model’s arithmetic on your plan, not advice/.test(plain));
  const notes = [...doc.matchAll(/<li><strong>([^<]*\(v(\d)\.(\d+)[^<)]*\)[^<]*)<\/strong>/g)].map(m => m[1]), a = notes.findIndex(x => /v6\.67/.test(x)), b = notes.findIndex(x => /v6\.66/.test(x));
  T("I-2 §13's v6.67 note comes before v6.66's, and gives the limits: state tax, amounts that stay when the plan changes, a year already over, the switch, the Medicare line", a >= 0 && a < b && /What it leaves out: state tax/.test(plain) && /Filled amounts are typed amounts from then on/.test(plain) && /is given \$0, even though the line is already lost that year/.test(plain) && /a year the plan holds at the limit has no room/.test(plain) && /even one whose premium year finds nobody on Medicare yet/.test(plain), J(notes.slice(0, 3)));
  T("I-3 the income-limit entry says the cushion serves both lines", /from v6\.67 the same cushion serves the line picked on the Roth tab/.test(plain));
  const md = ["..", "."].map(d => join(HERE, d, "METHODOLOGY.md")).find(existsSync), m = md ? readFileSync(md, "utf8").replace(/\s+/g, " ") : "";
  T("I-4 METHODOLOGY has the section: how the room is solved, which income each line reads, and where the fill can go stale", /## The income line, the room and the fill \(v6\.67\)/.test(m) && /solved on Engines B, C and D/.test(m) && /not the line minus the income/.test(m) && /go stale/.test(m));
}
finished = true;
if (!DUMP) { console.log(`\nt130 SUITE (${VER}): ${pass} passed, ${fail} failed`); process.exit(fail ? 1 : 0); }
