// t119 — THE INCOME TAB'S PHASES WHEN A CLAIM COMES AFTER THE LAST MEDICARE MONTH (D-84) (docs/SCOPE_D84_INCOME_PHASES.md, DP-1 to DP-3 (a)).
// NEW at v6.56. Both legs; the v6.55 leg pins the defect as `[KNOWN DEFECT 2026-12-21, D-84 — flips at v6.56]`.
//   Run: node t119_income_phases.mjs v656   |   node t119_income_phases.mjs v655
//
// WHAT WAS WRONG (v6.55). The Income tab built three fixed phase cards. "ALL INCOME ACTIVE" started at the last Medicare month and counted
// every check from then (`_incAt`), even one claimed later — spouse A at 70 on the example: three years early, overlapping the "NO SPOUSE A
// SS" card. The gap's cost priced every gap month at the pre-Medicare spending, and the steady-state sentence was dated at spouse A's claim.
// From v6.56 the cards run from one event to the next (retirement, each claim, the last Medicare month), each counts only the checks that have
// started, the gap prices each month at its own spending, and the sentence is dated when the last card starts.
//
// SECTIONS. §A the source by AST: the cards are built from the event list; EXTINCTION — `_incAt` (which adds unstarted checks) is read only by
// the steady state and the after-payments figure; the gap by month; the sentence's date. §B the Income tab rendered on four plans — the example
// (unchanged against v6.55), spouse A at 70, spouse B at 70, and a single at 70 — each card's period, income, spending and label against a
// model computed here from the plan's dates and amounts; the gap's cost by hand; the sentence's date; the steady state unchanged. §C nothing
// else moved: every other tab on spouse A at 70 identical to v6.55's; every module-level declaration but the component and the Field Manual
// identical. §D the copy.
import { createRequire } from "module";
import { existsSync, readFileSync, writeFileSync, unlinkSync } from "fs";
import { tmpdir } from "os";
import { spawnSync } from "child_process";
import { dirname, join } from "path";
import { fileURLToPath } from "url";
import "./env_dom.mjs";
const mulberry = a => () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a);
  t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
let _src = mulberry(119); Math.random = () => _src();
globalThis.IS_REACT_ACT_ENVIRONMENT = true; window.IS_REACT_ACT_ENVIRONMENT = true;
globalThis.FileReader = window.FileReader;
console.error = () => {}; console.warn = () => {};

const HERE = dirname(fileURLToPath(import.meta.url));
const VER = process.argv[2] || "v656";
const DUMP = process.argv[3] === "--dumpdom";
const KNOWN_VERSIONS = ["v655", "v656", "v657", "v658", "v659", "v660", "v661", "v662", "v663", "v664", "v665", "v666", "v667", "v668", "v669", "v670", "v671", "v672", "v673", "v674", "v675", "v676"];
if (!KNOWN_VERSIONS.includes(VER)) {
  console.log(`\n  ✗ FATAL: version tag "${VER}" is not registered in this suite.`);
  console.log("    Registered: " + KNOWN_VERSIONS.join(", "));
  process.exit(1);
}
const POST = ["v656", "v657", "v658", "v659", "v660", "v661", "v662", "v663", "v664", "v665", "v666", "v667", "v668", "v669", "v670", "v671", "v672", "v673", "v674", "v675", "v676"].includes(VER);   // an array, so the next registration widens it
const U674 = ["v674", "v675", "v676"].includes(VER);   // v6.74 (D-75): the pay of a spouse who retires later counts
const U675 = ["v675", "v676"].includes(VER);   // v6.75 (D-110): Social Security's limit on earnings; an array, so the next registration widens it
const C_PRIOR = "v655";                // §B/§C's prior leg — a constant, so the registrar cannot widen it
const KD = `[KNOWN DEFECT 2026-12-21, D-84 — flips at v6.56]`;
const require = createRequire(import.meta.url);
const clone = o => JSON.parse(JSON.stringify(o));
const normVer = t => String(t).replace(/v6\.(55|56)\b/g, "v6.xx").replace(/\bv6(55|56)\b/g, "v6xx");
const ON = x => !process.env.T119_SECTIONS || process.env.T119_SECTIONS.split(",").includes(x);   // the negative controls' switch only
const SKIP = x => console.log(`     (§${x}: skipped by T119_SECTIONS — the controls' switch)`);

// ── the rendered app (t116's mount) ──────────────────────────────────────────────────────────────────────────────────────────────
const PREFIX = "dc:";
window.confirm = () => true;
window.storage = {
  async get(key) { const v = window.localStorage.getItem(PREFIX + key); if (v === null) throw new Error("key not found: " + key); return { key, value: v }; },
  async set(key, value) { window.localStorage.setItem(PREFIX + key, value); return { key, value }; },
  async delete(key) { window.localStorage.removeItem(PREFIX + key); return { key, deleted: true }; },
  async list(prefix = "") { const keys = []; for (let i = 0; i < window.localStorage.length; i++) { const k = window.localStorage.key(i);
    if (k.startsWith(PREFIX) && k.slice(PREFIX.length).startsWith(prefix)) keys.push(k.slice(PREFIX.length)); } return { keys }; },
};
const runPlans = async ver => {
  require(`./dom_${ver}.cjs`);
  const React = require("react");
  const DG = window.__g, K = DG.STORAGE_KEYS();
  const body = () => window.document.body;
  let root = null, act, el;
  const flush = async (ms = 40) => { try { await act(async () => { await new Promise(r => setTimeout(r, ms)); }); } catch (e) {} };
  const click = async x => { if (!x) return false; try { await act(async () => { x.dispatchEvent(new window.MouseEvent("click", { bubbles: true, cancelable: true })); }); } catch (e) {} await flush(); return true; };
  const btn = re => [...body().querySelectorAll("button")].find(b => re.test(b.textContent || ""));
  const tabBtns = () => [...body().querySelectorAll("button.tab")];
  const textOf = node => (node.textContent || "").replace(/\s+/g, " ");
  const unmount = async () => { if (root) { try { await act(async () => { root.unmount(); }); } catch (e) {} } if (el) el.remove(); root = null; };
  const render = async () => { await unmount(); el = window.document.createElement("div"); body().appendChild(el); let DangerClose; ({ root, act, DangerClose } = window.__mount(el));
    try { await act(async () => { root.render(React.createElement(DangerClose)); }); } catch (e) {} for (let i = 0; i < 4; i++) await flush(); };
  const put = (k, v) => window.localStorage.setItem(PREFIX + K[k], JSON.stringify(v));
  const settle = async () => { let t0 = textOf(body()); for (let i = 0; i < 20; i++) { await flush(100); const t1 = textOf(body()); if (t1 === t0) break; t0 = t1; } };
  window.localStorage.clear(); await render();
  await click([...body().querySelectorAll("button, [role=button], div")].filter(x => /use example data/i.test(x.textContent || "") && x.children.length === 0)[0]);
  for (let i = 0; i < 3; i++) await flush();
  const DP0 = clone(DG.PORTFOLIO()), DX0 = clone(DG.EXPENSES());
  const cards = () => [...body().querySelectorAll(".card")].map(textOf).join(" | ");
  const ym = d => d.year * 12 + (d.month || 1);
  const visit = async (P, X, allTabs) => { await unmount(); window.localStorage.clear(); put("portfolio", P); put("expenses", X); _src = mulberry(119); await render();
    if (btn(/SHOW ALL TABS/)) await click(btn(/SHOW ALL TABS/));
    const tl = DG.PLAN_TIMELINE();
    const out = { single: !!tl.single, infl: DG.expectedInflation(), asOf: tl.asOfYear, pension: (pp => Number(typeof pp === "object" && pp ? pp.amount : pp) || 0)(DG.getPension()),
      ssA: DG.getSSA(), ssB: DG.getSSB(), retire: tl.retireDate.year * 12 + 1, ssAYM: ym(tl.ssA_date), ssBYM: tl.single ? null : ym(tl.ssB_date),
      medLast: ym(tl.single ? tl.medicareA : tl.medicareB), tabs: {} };
    out.topUps = {}; for (let m = out.retire; m <= out.retire + 12 * 15; m++) out.topUps[m] = DG.spousalTopUpsAt(m);
    // (the spending levels for the new plans come from v6.55's cards of the same plan — its first card pre-Medicare, its last full)
    for (const b of tabBtns()) { const nm = b.textContent.trim().toLowerCase(); if (!allTabs && nm !== "income") continue; _src = mulberry(119);
      await click(tabBtns().find(x => x.textContent.trim().toLowerCase() === nm)); await flush(150); await settle(); out.tabs[nm] = cards(); }
    return out; };
  const withClaim = (P, who, age) => { const s = P.incomeSources[who], t = s.tableByAge || {}; P.incomeSources[who] = { ...s, plannedAge: age, planned: t[age] || t[String(age)] || s.planned }; return P; };
  const plans = {
    example: () => [clone(DP0), true],
    a70: () => [withClaim(clone(DP0), "ssA", 70), true],
    b70: () => [withClaim(clone(DP0), "ssB", 70), false],
    single70: () => [withClaim({ ...clone(DP0), single: true }, "ssA", 70), false],
    // the build review's plans: spouse B born mid-year and claiming at 64 after retirement, spouse A at 70 (four cards, two new labels, months
    // other than January); spouse B with no benefit of her own and spouse A at 70 (a spousal top-up that starts with A's claim); spouse A at
    // 66 and spouse B claiming in her Medicare month (the "NO B SS OR MEDICARE YET" card); spouse A at 70 with a COLA'd rental (streams on cards)
    b64mid: () => [withClaim(withClaim({ ...clone(DP0), dobB: "1966-06-15" }, "ssB", 64), "ssA", 70), false],
    topup70: () => { const P = withClaim(clone(DP0), "ssA", 70); P.incomeSources.ssB = { ...P.incomeSources.ssB, planned: 0, tableByAge: Object.fromEntries(Object.keys(P.incomeSources.ssB.tableByAge || {}).map(k => [k, 0])) }; return [P, false]; },
    a66b65: () => [withClaim(withClaim(clone(DP0), "ssA", 66), "ssB", 65), false],
    a70rent: () => [{ ...withClaim(clone(DP0), "ssA", 70), incomeStreams: [{ label: "Rental", kind: "rental", owner: "joint", monthly: 1200, startYear: 2029, endYear: 9999, cola: true, tax: "ordinary" }] }, false],
  };
  const out = {};
  for (const [nm, f] of Object.entries(plans)) { const [P, all] = f(); out[nm] = await visit(P, clone(DX0), all && nm === "a70"); }
  await unmount(); return out;
};
if (DUMP) { const out = await runPlans(VER); writeFileSync(process.argv[4], JSON.stringify(out)); process.exit(0); }

const SRC = readFileSync(join(HERE, "..", `${VER}.jsx`), "utf8");
const { Parser } = require("acorn"); const jsx = require("acorn-jsx");
const parse = src => Parser.extend(jsx()).parse(src, { ecmaVersion: 2022, sourceType: "module", locations: true, ranges: true });
const AST = parse(SRC);
const kids = n => { const o = []; for (const k of Object.keys(n)) { if (k === "loc" || k === "range") continue; const v = n[k];
  if (Array.isArray(v)) v.forEach(x => x && typeof x.type === "string" && o.push(x)); else if (v && typeof v.type === "string") o.push(v); } return o; };
const all = (root, pred, out = []) => { if (pred(root)) out.push(root); for (const c of kids(root)) all(c, pred, out); return out; };
const allA = (root, pred, anc = [], out = []) => { if (pred(root)) out.push([root, [...anc]]); anc.push(root); for (const c of kids(root)) allA(c, pred, anc, out); anc.pop(); return out; };
const SRCOF = n => SRC.slice(n.range[0], n.range[1]);
const topDecl = (name, ast = AST) => ast.body.flatMap(s => s.type === "VariableDeclaration" ? s.declarations : s.type === "FunctionDeclaration" ? [s] : s.type === "ExportDefaultDeclaration" || s.type === "ExportNamedDeclaration" ? [s.declaration] : []).find(d => d && d.id && d.id.name === name);
const DOCS = (() => { const d = topDecl("DOCS_HTML"); const n = d && d.init; return n && n.type === "Literal" ? n.value : n && n.type === "TemplateLiteral" ? n.quasis.map(q => q.value.cooked).join("") : ""; })();
const METH = existsSync(join(HERE, "..", "METHODOLOGY.md")) ? readFileSync(join(HERE, "..", "METHODOLOGY.md"), "utf8") : "";

let pass = 0, fail = 0, finished = false;
const T = (n, ok, d = "") => { if (ok) { pass++; if (process.env.T119_VERBOSE) console.log(`  ✓ ${n}`); } else { fail++; console.log(`  ✗ ${n}${d ? " — " + String(d).slice(0, 600) : ""}`); } };
process.on("exit", () => { if (!finished) { console.log(`t119 SUITE (${VER}): ${pass} passed, ${fail + 1} failed (DIED before the end)`); process.exitCode = 1; } });
console.log(`t119 — THE INCOME TAB'S PHASES (${VER})`);

const leftmost = n => n.type === "LogicalExpression" && n.operator === "&&" ? leftmost(n.left) : n;
const isTest = (n, id) => n.type === "BinaryExpression" && n.operator === "===" && n.left.type === "Identifier" && n.left.name === "activeTab" && n.right.type === "Literal" && n.right.value === id;
const blocksOf = id => { const c = all(AST, n => n.type === "LogicalExpression" && n.operator === "&&" && isTest(leftmost(n), id));
  return c.filter(n => !c.some(o => o !== n && o.range[0] <= n.range[0] && n.range[1] <= o.range[1])); };

// ── §A · the source ──────────────────────────────────────────────────────────────────────────────────────────────────────────
console.log("  A — the source");
if (!ON("A")) SKIP("A"); else {
  const inc = blocksOf("income");
  T("A-0 the Income tab's block is found", inc.length === 1);
  const B = inc[0];
  const decl = nm => B ? all(B, n => n.type === "VariableDeclarator" && n.id.name === nm) : [];
  // every call of `_incAt` and the declarator it sits in
  const incCalls = B ? allA(B, n => n.type === "CallExpression" && n.callee.type === "Identifier" && n.callee.name === "_incAt") : [];
  const owners = incCalls.map(([, anc]) => { const d = [...anc].reverse().find(a => a.type === "VariableDeclarator"); return d ? d.id.name : "(none)"; });
  const ownersOf = nm => B ? allA(B, n => n.type === "CallExpression" && n.callee.type === "Identifier" && n.callee.name === nm).map(([, anc]) => { const d = [...anc].reverse().find(a => a.type === "VariableDeclarator"); return d ? d.id.name : "(none)"; }) : [], baseOwners = ownersOf("_incBase").sort(), J119 = JSON.stringify;
  if (POST) {
    const ev = decl("_phEvents");
    T(`A-1 DP-1 (a): the events are retirement, each claim, the last Medicare month${U674 ? " and the month a spouse B still working stops" : ""}${U675 ? ", and the months checks stop being held back for work and rise" : ""}, each at least retirement, distinct and in order`,
      ev.length === 1 && SRCOF(ev[0].init).replace(/\s+/g, "") === "[...newSet([retireYM,ssAYM,ssBYM,medLastYM" + (U674 ? ",...(_bStopYM?[_bStopYM]:[])" : "") + (U675 ? ",..._limEvents" : "") + (["v676"].includes(VER) ? ",...(_cutYM&&Math.min(ssAYM,ssBYM)<=Math.max(_cutYM,retireYM)?[_cutYM]:[])" : "") + "].filter(Number.isFinite).map(e=>Math.max(retireYM,e)))].sort((x,y)=>x-y)");
    const loop = B ? all(B, n => n.type === "CallExpression" && n.callee.type === "MemberExpression" && n.callee.object.name === "_phEvents" && n.callee.property.name === "forEach") : [];
    const pushes = B ? all(B, n => n.type === "CallExpression" && n.callee.type === "MemberExpression" && n.callee.object.name === "phases" && n.callee.property.name === "push") : [];
    T(`A-2 the cards are pushed only inside the walk over the events (${pushes.length} push, ${loop.length} walk)`, loop.length === 1 && pushes.length === 1 && loop[0].range[0] < pushes[0].range[0] && pushes[0].range[1] < loop[0].range[1]);
    T(`A-3 EXTINCTION (D-84): \`_incAt\` — every check, started or not — is read only by the steady state and the after-payments figure (${owners.join(", ")})`,
      U675 ? J119(owners) === '["_steadyInc"]' && J119(baseOwners) === '["_incAt","_ppInc"]' : owners.length >= 2 && owners.every(o => o === "_steadyInc" || o === "_ppInc"));   // v6.75: `_incAt` is `_incBase` and the raise at 67; the after-payments figure takes the base and that month's own change
    const si = decl("_incStartedAt");
    T("A-4 a card's income counts each check from its own claim month and the spousal top-ups from theirs",
      si.length === 1 && SRCOF(si[0].init).replace(/\s+/g, "") === "(ym)=>(ssAYM<=ym?spouseASS:0)+(ssBYM<=ym?spouseBSS:0)+spousalTopUpsAt(ym)+_penAt(ym)+_stAt(ym)");
    const gm = decl("_gapMo"), gc = decl("_gapCost");
    T("A-5 DP-3 (a): the gap prices each month at its own spending — the full level from the last Medicare month",
      gm.length === 1 && /m >= medLastYM \? \(m >= ssBYM \? _gapMoNetMed : _gapMoPreBMed\) : \(m >= ssBYM \? _gapMoNet : _gapMoPreB\)/.test(SRCOF(gm[0].init))
      && gc.length === 1 && /s \+= _gapMo\(m\)/.test(SRCOF(gc[0].init)) && decl("_gapMoNetMed").length === 1 && /POST_MONTHLY_FULL/.test(SRCOF(decl("_gapMoNetMed")[0].init)));
    T("A-6 the steady-state sentence is dated at the last card's start, not at spouse A's claim",
      B && (["v676"].includes(VER) ? /\? " and your Social Security cut has started" : ""\} \(\{fmtYM\(_phEvents\[_phEvents\.length - 1\]\)\}\+\)/ : U674 ? /Once all Social Security and pension income is flowing\{_bStopYM && _phEvents\[_phEvents\.length - 1\] === _bStopYM \? ` and \$\{nB\} has stopped work` : ""\} \(\{fmtYM\(_phEvents\[_phEvents\.length - 1\]\)\}\+\)/ : /Once all Social Security and pension income is flowing \(\{fmtYM\(_phEvents\[_phEvents\.length - 1\]\)\}\+\)/).test(SRCOF(B)) && !/flowing \(\{fmtMonYr\(_tlInc\.ssA_date\)\}\+\)/.test(SRCOF(B)));
  } else {
    T(`A-1 ${KD}: "ALL INCOME ACTIVE" reads \`_incAt\` at the last Medicare month (${owners.join(", ")})`, owners.includes("(none)") && decl("_phEvents").length === 0);
    T(`A-2 ${KD}: the steady sentence is dated at spouse A's claim`, B && /flowing \(\{fmtMonYr\(_tlInc\.ssA_date\)\}\+\)/.test(SRCOF(B)));
  }
}

// ── the rendered runs ────────────────────────────────────────────────────────────────────────────────────────────────────────
let cur = null, prior = null;
if (ON("B") || ON("C")) {
  cur = await runPlans(VER);
  if (POST && existsSync(join(HERE, `dom_${C_PRIOR}.cjs`))) {
    const f = join(tmpdir(), `t119_${process.pid}.json`);
    const r = spawnSync(process.execPath, [join(HERE, "t119_income_phases.mjs"), C_PRIOR, "--dumpdom", f], { cwd: HERE, encoding: "utf8", timeout: 3000000, maxBuffer: 1 << 26 });
    prior = existsSync(f) ? JSON.parse(readFileSync(f, "utf8")) : null; if (existsSync(f)) unlinkSync(f);
    if (!prior) T(`B-0 the v6.55 dump ran (rc ${r.status})`, false, (r.stderr || "").slice(-300));
  }
}
const MON = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const YM = (mon, yr) => Number(yr) * 12 + MON.indexOf(mon) + 1;
const fmt = m => `${MON[(m - 1) % 12]} ${Math.floor((m - 1) / 12)}`;
const num = s => Number(String(s).replace(/[$,]/g, ""));
const cardsOf = t => [...(t || "").matchAll(/PHASE — (.+?)(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec) (\d{4})(?: – (Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec) (\d{4})\((\d+) mo\)| onward)[^|]*?Expenses\$([\d,]+)\/moIncome\$([\d,]+)\/mo/g)]
  .map(m => ({ label: m[1].trim(), from: YM(m[2], m[3]), to: m[4] ? YM(m[4], m[5]) + 1 : null, months: m[6] ? Number(m[6]) : null, exp: num(m[7]), inc: num(m[8]) }));

// ── §B · the Income tab ──────────────────────────────────────────────────────────────────────────────────────────────────────
console.log("  B — the Income tab");
if (!ON("B")) SKIP("B"); else {
  const pen = (p, m) => { const y = Math.floor((m - 1) / 12); return Math.round(p.pension / Math.pow(1 + p.infl, Math.max(y, p.asOf) - p.asOf)); };
  if (POST) {
    const ex = cur.example, early = cardsOf(ex.tabs.income)[0], last = cardsOf(ex.tabs.income).slice(-1)[0];
    T("B-1 SETUP: the example renders two cards (spouse A's claim and the last Medicare month are one month) and the four plans' dates are as built",
      cardsOf(ex.tabs.income).length === 2 && ex.ssAYM === ex.medLast && cur.a70.ssAYM === YM("Jan", 2034) && cur.b70.ssBYM === YM("Jan", 2036) && cur.single70.single && cur.single70.ssAYM === YM("Jan", 2034),
      JSON.stringify(cardsOf(ex.tabs.income)));
    if (prior) T("B-2 the example's Income tab reads exactly as v6.55's", normVer(ex.tabs.income) === normVer(prior.example.tabs.income) && ex.tabs.income.length > 500);
    // the plan's two spending levels, read from v6.55's cards (its first card is always pre-Medicare and its last full; the change does not
    // touch either level) — or from the example's when the prior leg is absent
    const levels = nm => { const o = prior ? cardsOf(prior[nm].tabs.income) : null; return o && o.length ? [o[0].exp, o[o.length - 1].exp] : nm === "single70" ? [early.exp, early.exp] : [early.exp, last.exp]; };   // no v6.55 page in the folder (any later pair): the example's levels. A single's spending does not step down at Medicare on this plan: v6.55's two cards both read $8,170 (found at the v6.57 build)
    const STREAM = { a70rent: 1200 };   // a COLA'd stream is in today's dollars at its amount
    // the periods by hand, from the plan's dates (spouse A born Jan 1964, spouse B Jan 1966 unless stated; Medicare the month of the 65th
    // birthday; a claim at an age in the birthday month; retiring January 2029)
    const wantPeriods = {
      a70: ["Jan 2029–Dec 2030", "Jan 2031–Dec 2033", "Jan 2034–on"],
      b70: ["Jan 2029–Dec 2030", "Jan 2031–Dec 2035", "Jan 2036–on"],
      single70: ["Jan 2029–Dec 2033", "Jan 2034–on"],
      a66b65: ["Jan 2029–Dec 2029", "Jan 2030–Dec 2030", "Jan 2031–on"],
      topup70: ["Jan 2029–Dec 2030", "Jan 2031–Dec 2033", "Jan 2034–on"],
      a70rent: ["Jan 2029–Dec 2030", "Jan 2031–Dec 2033", "Jan 2034–on"],
    };
    const wantLabels = {
      a70: ["NO SPOUSE A SS", "NO SPOUSE A SS — SPOUSE B ON MEDICARE", "ALL INCOME ACTIVE"],
      b70: ["NO SPOUSE A SS", "NO SPOUSE B SS YET — SPOUSE B ON MEDICARE", "ALL INCOME ACTIVE"],
      single70: ["NO SPOUSE A SS — ON MEDICARE", "ALL INCOME ACTIVE"],
      b64mid: ["NO SPOUSE A SS", "NO SPOUSE A SS, SPOUSE B SS ACTIVE", "NO SPOUSE A SS — SPOUSE B ON MEDICARE", "ALL INCOME ACTIVE"],
      topup70: ["NO SPOUSE A SS", "NO SPOUSE A SS — SPOUSE B ON MEDICARE", "ALL INCOME ACTIVE"],
      a66b65: ["NO SPOUSE A SS", "SPOUSE A SS ACTIVE, NO SPOUSE B SS OR MEDICARE YET", "ALL INCOME ACTIVE"],
      a70rent: ["NO SPOUSE A SS", "NO SPOUSE A SS — SPOUSE B ON MEDICARE", "ALL INCOME ACTIVE"],
    };
    for (const nm of ["a70", "b70", "single70", "b64mid", "topup70", "a66b65", "a70rent"]) {
      const p = cur[nm], cs = cardsOf(p.tabs.income), [EARLY, FULL] = levels(nm);
      const ev = [...new Set([p.retire, p.ssAYM, p.ssBYM, p.medLast].filter(x => x != null).map(e => Math.max(p.retire, e)))].sort((x, y) => x - y);
      T(`B-3 ${nm}: ${ev.length} cards, one per event — contiguous, none overlapping, the last "onward" from ${fmt(ev[ev.length - 1])} (${cs.map(c => `${fmt(c.from)}–${c.to ? fmt(c.to - 1) : "on"}`).join(", ")})`,
        cs.length === ev.length && cs.every((c, k) => c.from === ev[k] && (k + 1 < ev.length ? c.to === ev[k + 1] && c.months === ev[k + 1] - ev[k] : c.to === null)), JSON.stringify(cs));
      // each card by hand: the checks started by its first month, the top-ups from theirs, the pension in today's dollars, no streams
      const want = ev.map(m => (p.ssAYM <= m ? p.ssA : 0) + (p.ssBYM != null && p.ssBYM <= m ? p.ssB : 0) + (p.topUps[m] || 0) + pen(p, m) + (STREAM[nm] || 0));
      T(`B-4 ${nm}: each card's income counts only what has started (${want.map(x => `$${x.toLocaleString()}`).join(", ")}), and its spending is $${EARLY.toLocaleString()} before the last Medicare month, $${FULL.toLocaleString()} from it`,
        cs.length === ev.length && cs.every((c, k) => c.inc === want[k] && c.exp === (ev[k] >= p.medLast ? FULL : EARLY)), JSON.stringify(cs.map(c => [c.inc, c.exp])));
      T(`B-5 ${nm}: the labels (DP-2 (a)) — ${wantLabels[nm].join(" / ")}`, JSON.stringify(cs.map(c => c.label)) === JSON.stringify(wantLabels[nm]), JSON.stringify(cs.map(c => c.label)));
      if (wantPeriods[nm]) { const got = cs.map(c => `${fmt(c.from)}–${c.to ? fmt(c.to - 1) : "on"}`);
        T(`B-5p ${nm}: the periods, written by hand — ${wantPeriods[nm].join(", ")}`, JSON.stringify(got) === JSON.stringify(wantPeriods[nm]), JSON.stringify(got)); }
      // the gap: each month from retirement to spouse A's claim at its own spending, less B's check from B's claim, the pension at retirement
      let g = 0; for (let m = p.retire; m < p.ssAYM; m++) g += Math.max(0, Math.round((m >= p.medLast ? FULL : EARLY) - (p.ssBYM != null && m >= p.ssBYM ? p.ssB : 0) - pen(p, p.retire) - (STREAM[nm] || 0)));
      const shown = (p.tabs.income.match(/Total income gap cost\$([\d,]+)/) || [])[1];
      T(`B-6 ${nm}: the gap's cost by hand, each month at its own spending (DP-3 (a)): $${g.toLocaleString()}`, num(shown) === g, shown);
      const dt = (p.tabs.income.match(/income is flowing \((\w{3} \d{4})\+\)/) || [])[1];
      T(`B-7 ${nm}: the steady-state sentence is dated when the last card starts (${dt})`, dt === fmt(ev[ev.length - 1]));
      if (prior) {
        const sd = t => (t.match(/Steady-state draw\$([\d,]+)\/yr/) || [])[1];
        T(`B-8 ${nm}: the steady-state draw reads as v6.55's (it was already at the right date)`, sd(p.tabs.income) && sd(p.tabs.income) === sd(prior[nm].tabs.income), `${sd(prior[nm].tabs.income)} → ${sd(p.tabs.income)}`);
      }
    }
    // the mid-year plan: spouse B's claim and Medicare are not in January, and her check starts partway through v6.55's first card
    const bm = cur.b64mid, bmc = cardsOf(bm.tabs.income);
    T(`B-10 b64mid: spouse B's claim (${fmt(bm.ssBYM)}) and Medicare (${fmt(bm.medLast)}) are mid-year card boundaries, and the card from her claim counts her check`,
      bm.ssBYM % 12 !== 1 && bm.medLast % 12 !== 1 && bmc.length === 4 && bmc[1].from === bm.ssBYM && bmc[2].from === bm.medLast && bmc[0].inc === pen(bm, bm.retire) && bmc[1].inc === bm.ssB + pen(bm, bm.ssBYM), JSON.stringify(bmc));
    // the top-up plan: spouse B has no benefit of her own, so her spousal top-up starts with spouse A's claim (Jan 2034), not before
    const tp = cur.topup70, tpc = cardsOf(tp.tabs.income);
    T(`B-11 topup70: the top-up ($${(tp.topUps[YM("Jan", 2034)] || 0).toLocaleString()}) starts with spouse A's claim — the Jan 2031 card leaves it out, the Jan 2034 card counts it`,
      (tp.topUps[YM("Jan", 2031)] || 0) === 0 && (tp.topUps[YM("Jan", 2034)] || 0) > 0 && tpc.length === 3 && tpc[1].inc === pen(tp, YM("Jan", 2031)) && tpc[2].inc === tp.ssA + tp.topUps[YM("Jan", 2034)] + pen(tp, YM("Jan", 2034)), JSON.stringify(tpc));
    // the gap's description on spouse A at 70: two runs, the second from spouse B's Medicare
    T("B-12 a70: the gap's description names its two rates — \"$6,499/mo × 24 months, then $6,349/mo × 36 months from Spouse B's Medicare\"",
      /\$6,499\/mo × 24 months, then \$6,349\/mo × 36 months from Spouse B's Medicare/.test(cur.a70.tabs.income));
    if (prior) T("B-9 the measured case (the scope's §1): spouse A at 70 — v6.55 counted spouse A's check from Jan 2031 ($5,753, a $2,267 draw); v6.56's middle card reads $1,653 and $6,367, the gap $389,940 → $384,540",
      (() => { const o = cardsOf(prior.a70.tabs.income), n = cardsOf(cur.a70.tabs.income);
        return o.length === 2 && o[1].from === YM("Jan", 2031) && o[1].inc === 5753 && n[1].inc === 1653 && n[1].exp - n[1].inc === 6367
          && /Total income gap cost\$389,940/.test(prior.a70.tabs.income) && /Total income gap cost\$384,540/.test(cur.a70.tabs.income); })());
  } else {
    const o = cardsOf(cur.a70.tabs.income);
    T(`B-1 ${KD}: spouse A at 70 — "ALL INCOME ACTIVE" starts Jan 2031, three years before the claim, and overlaps "NO SPOUSE A SS"`,
      o.length === 2 && o[1].label === "ALL INCOME ACTIVE" && o[1].from === YM("Jan", 2031) && o[0].to > o[1].from, JSON.stringify(o));
  }
}

// ── §C · nothing else moved ──────────────────────────────────────────────────────────────────────────────────────────────────
console.log("  C — nothing else moved");
if (!ON("C")) SKIP("C"); else if (!POST) console.log("     (§C: the v6.55 leg has nothing to compare with)"); else {
  if (prior) {
    const tabs = Object.keys(cur.a70.tabs).filter(t => t !== "income");
    const d = tabs.filter(t => normVer(cur.a70.tabs[t]) !== normVer(prior.a70.tabs[t] || ""));
    T(`C-1 spouse A at 70: every other tab (${tabs.length}) reads exactly as v6.55's (${d.join(", ") || "all identical"})`, d.length === 0 && tabs.length >= 20,
      d.slice(0, 2).map(t => { const x = normVer(cur.a70.tabs[t]), y = normVer(prior.a70.tabs[t]); let k = 0; while (k < x.length && x[k] === y[k]) k++; return `${t} @${k}: …${x.slice(k - 50, k + 50)}…`; }).join(" ‖ "));
  } else console.log(`     (§C-1: no dom_${C_PRIOR}.cjs in this run folder — skipped)`);
  if (existsSync(join(HERE, "..", `${C_PRIOR}.jsx`))) {
    const PSRC = readFileSync(join(HERE, "..", `${C_PRIOR}.jsx`), "utf8"), PAST = parse(PSRC);
    const keyOf = st => { const d = st.type === "VariableDeclaration" ? st.declarations[0] : st.type === "ExportNamedDeclaration" || st.type === "ExportDefaultDeclaration" ? st.declaration : st;
      return (d && d.id && d.id.name) || (d && d.declarations && d.declarations[0].id.name) || `#${st.type}`; };
    const tops = (ast, src) => { const m = new Map(); ast.body.forEach(st => { let k = keyOf(st); while (m.has(k)) k += "'"; m.set(k, normVer(src.slice(st.range[0], st.range[1]))); }); return m; };
    const A = tops(AST, SRC), Bm = tops(PAST, PSRC);
    const moved = [...new Set([...A.keys(), ...Bm.keys()])].filter(k => k !== "DOCS_HTML" && A.get(k) !== Bm.get(k));
    T(`C-2 every module-level declaration but the component and the Field Manual reads as v6.55's — no engine moved (moved: ${moved.join(", ") || "none"})`, moved.join() === "DangerCloseMain" && A.size > 250);
  } else console.log(`     (§C-2: no ${C_PRIOR}.jsx in this run folder — skipped)`);
}

// ── §D · the copy ────────────────────────────────────────────────────────────────────────────────────────────────────────────
console.log("  D — the copy");
if (!ON("D")) SKIP("D"); else {
  const NOTE = "<li><strong>The Income tab’s phases when a claim comes late (v6.56).</strong>";
  if (POST) {
    const i = DOCS.indexOf(NOTE), li = i < 0 ? "" : DOCS.slice(i, DOCS.indexOf("</li>", i));
    const notes = [...DOCS.matchAll(/<li><strong>[^<]*\((v\d\.\d\d)\)\.?<\/strong>/g)].map(m => m[1]);
    const at = notes.indexOf("v6.56");
    T(`D-1 §13's v6.56 note is first (or follows only later releases' notes) and says the cards no longer overlap, the gap's spending and that the engines are unchanged (first: ${notes[0]})`,
      at >= 0 && notes.slice(0, at).every(v => v > "v6.56") && /so no two overlap/.test(li) && /the full level from the last Medicare month/.test(li) && /they are unchanged/.test(li), li.slice(0, 200));
    if (METH) { const s = METH.indexOf("## The Income tab's phases when a claim comes late (v6.56)"), sec = s < 0 ? "" : METH.slice(s, METH.indexOf("\n## ", s + 5));
      T("D-2 METHODOLOGY: the new section (DP-1 to DP-3, measured)", s > 0 && /DP-1/.test(sec) && /DP-3/.test(sec) && /Measured/.test(sec), sec.slice(0, 200));
    } else console.log("     (§D-2: no METHODOLOGY.md beside this run folder — skipped)");
  } else T(`D-1 ${KD}: no v6.56 note`, DOCS.indexOf(NOTE) < 0);
}

finished = true;
console.log(`\nt119 SUITE (${VER}): ${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
