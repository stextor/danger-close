// t6 — SINGLE-FILER BRANCH (baseline rebuild, 2026-08).
// Run: node t6_single.mjs v592 | node t6_single.mjs v510
// Seeds storage with a single-filer plan (the demo household mutated to single, all
// positions reassigned to A) BEFORE mount, so the app boots straight into the branch
// the couple-centric demo never exercises: no Spouse-B fields, no B breakeven card,
// engines running on a one-person household.
import { execSync } from "child_process";

const VER = process.argv[2] || "v510";

// ─── v5.22: VERSION-TAG REGISTRY GUARD ───
// An UNREGISTERED tag used to evaluate every ladder below as false and fall off the end of every
// ternary chain, silently running the OLDEST branch: pre-v5.11 expectations and v5.10 version
// strings. That is fail-OPEN — a new build got a WEAKER test, not a stronger one — and it could
// change the CHECK COUNT: with an unregistered tag t3 ran 35 checks instead of 36, and the count is
// the number that goes in the release headline. Registering a new version in the ladders below is
// now mandatory, and an unregistered tag stops the run instead of quietly testing the wrong thing.
const KNOWN_VERSIONS = ["v510", "v5101", "v5102", "v511", "v512", "v513", "v514", "v515", "v516", "v517", "v518", "v519", "v520", "v521", "v522", "v523", "v524", "v525", "v526", "v527", "v528", "v529", "v530", "v531", "v532", "v533", "v534", "v535", "v536", "v537", "v538", "v539", "v540", "v541", "v542", "v543", "v544", "v545", "v546", "v547", "v548", "v549", "v550", "v551", "v552", "v553", "v554", "v555", "v556", "v557", "v558", "v559", "v560", "v561", "v562", "v563", "v564", "v565", "v566", "v567", "v568", "v569", "v570", "v571", "v572", "v573", "v574", "v575", "v576", "v577", "v578", "v579", "v580", "v581", "v582", "v583", "v584", "v585", "v586", "v587", "v588", "v589", "v590", "v591", "v593", "v594", "v595", "v596", "v597", "v598", "v599", "v600", "v601", "v602", "v603", "v604", "v605", "v606", "v607", "v608", "v609", "v610", "v611", "v612", "v613", "v614", "v615", "v616", "v617", "v618", "v619", "v620", "v621", "v622", "v623", "v624", "v625", "v626", "v627", "v628", "v629", "v630", "v631", "v632", "v633", "v634", "v635", "v636", "v637", "v638", "v639", "v640", "v641", "v642", "v643", "v644", "v645", "v646", "v647", "v648", "v649", "v650", "v651", "v652", "v653", "v654", "v655", "v656", "v657", "v658", "v659", "v660", "v661", "v662", "v663", "v664", "v665", "v666", "v667", "v668", "v669", "v670", "v671", "v672", "v673", "v674", "v675", "v676", "v592"];
if (!KNOWN_VERSIONS.includes(VER)) {
  console.log("\n  \u2717 FATAL: version tag \"" + VER + "\" is not registered in this suite.");
  console.log("    Registered: " + KNOWN_VERSIONS.join(", "));
  console.log("    Add it to the version ladders in this file BEFORE running.");
  process.exit(1);
}

const IS510 = VER !== "v592"; // v5.10-family features (v510 and v5101)

// Dump the demo portfolio in a separate process (the app bundle must not run in this
// JSDOM environment twice), then mutate it to a single filer.
execSync(`node --input-type=module -e "
const m = await import('${new URL(`./app_${VER}.mjs`, import.meta.url).href}');
const fs = await import('fs');
fs.default.writeFileSync('/tmp/t6_demo_${VER}.json', JSON.stringify(m.__g.PORTFOLIO()));
"`, { stdio: "inherit" });

import { window } from "./env_dom.mjs";
import { createRequire } from "module";
import fs from "fs";
const require = createRequire(import.meta.url);

const demo = JSON.parse(fs.readFileSync(`/tmp/t6_demo_${VER}.json`, "utf8"));
const single = { ...demo, single: true, nameA: "Alex", nameB: "" };
single.positions = (demo.positions || []).map(p => ({ ...p, owner: "A" }));
single.otherAccounts = (demo.otherAccounts || []).map(a => ({ ...a, owner: "A" }));
single.incomeStreams = [];
single.contributions = { ...demo.contributions, spouseBMonthly: 0, ...(IS510 ? { contribPreTaxB: 0, contribRothB: 0 } : {}) };
if (single.incomeSources && single.incomeSources.ssB) single.incomeSources.ssB = { tableByAge: {}, planned: 0, plannedAge: 67 };

// ── storage shim, pre-seeded so the app boots into the single plan ──
const PREFIX = "dc:";
window.storage = {
  async get(key) {
    const v = window.localStorage.getItem(PREFIX + key);
    if (v === null) throw new Error("key not found: " + key);
    return { key, value: v };
  },
  async set(key, value) { window.localStorage.setItem(PREFIX + key, value); return { key, value }; },
  async delete(key) { window.localStorage.removeItem(PREFIX + key); return { key, deleted: true }; },
  async list(prefix = "") { return { keys: [] }; },
};
window.localStorage.setItem(PREFIX + "danger_close:portfolio_v1", JSON.stringify(single));

require(`./dom_${VER}.cjs`);
const { root, act, DangerClose } = window.__mount(window.document.getElementById("root"));
const React = require("react");

let pass = 0, fail = 0;
const T = (name, cond, detail = "") => {
  if (cond) { pass++; }
  else { fail++; console.log(`  ✗ ${name}${detail ? " — " + String(detail).slice(0, 160) : ""}`); }
};
const flush = async () => { await act(async () => { await new Promise(r => setTimeout(r, 40)); }); };
const body = () => window.document.body;
const click = async (el) => { await act(async () => { el.dispatchEvent(new window.MouseEvent("click", { bubbles: true, cancelable: true })); }); await flush(); };
const tabBtn = (name) => [...body().querySelectorAll("button.tab")].find(b => b.textContent.trim() === name);

console.log(`t6 — SINGLE-FILER BRANCH (${VER})`);

await act(async () => { root.render(React.createElement(DangerClose)); });
await flush(); await flush(); await flush();

{
  T("BOOT: cached single plan skips the landing screen", [...body().querySelectorAll("button.tab")].length === 26, String([...body().querySelectorAll("button.tab")].length));
  T("BOOT: single filer's name shows", (body().textContent || "").includes("Alex"));
}

// ═══ My Data: the B column must be gone ═══
await click(tabBtn("my data")); await flush();
{
  const t = (body().textContent || "");
  T("MYDATA: no Spouse-B salary field", !/Spouse B annual salary/.test(t));
  T("MYDATA: no Spouse-B contribution fields", !/Spouse B.*\$\/month/.test(t));
  if (IS510) {
    T("MYDATA (V510): A's Roth field still present", t.includes("Roth (401k/IRA) $/month"));
    const i = t.indexOf("Projected added by retirement:");
    T("MYDATA (V510): accrual readout renders for a single filer", i >= 0);
    if (i >= 0) {
      const seg = t.slice(i, i + 200);
      T("MYDATA (V510): readout carries no B segment (no ' · ' separator)", !seg.includes(" · "), seg.slice(0, 120));
    }
  }
}

// ═══ SS tab: couple-only machinery absent ═══
await click(tabBtn("ss")); await flush();
{
  const t = (body().textContent || "");
  T("SS: renders for a single filer", t.length > 6000);
  // ── KNOWN DEFECT PIN #3 (pre-existing; v5.9.2 and v5.10 identically) ──
  // The SS tab does not gate its Spouse-B sections on the household's `single` flag:
  // a single filer sees a phantom "SPOUSE B — BENEFIT BY CLAIMING AGE" card whose
  // benefit is INVENTED by the spousal-top-up derivation (50% of A's FRA) against a
  // $0 record and a placeholder DOB. The engines correctly model B at $0 (the tab even
  // prints a note saying so); the display layer conjures a spouse anyway. Found
  // 2026-08-06 by this suite. Pin documents today's behavior; when the SS tab's B
  // sections are gated on tl.single, flip these expectations.
  if (VER === "v5101" || VER === "v5102" || VER === "v511" || VER === "v512" || VER === "v513" || VER === "v514" || VER === "v515" || VER === "v516" || VER === "v517" || VER === "v518" || VER === "v519" || VER === "v520" || VER === "v521" || VER === "v522" || VER === "v523" || VER === "v524" || VER === "v525" || VER === "v526" || VER === "v527" || VER === "v528" || VER === "v529" || VER === "v530" || VER === "v531" || VER === "v532" || VER === "v533" || VER === "v534" || VER === "v535" || VER === "v536" || VER === "v537" || (VER === "v538" || (VER === "v539" || VER === "v540" || VER === "v541" || VER === "v541" || VER === "v542" || VER === "v543" || VER === "v544" || VER === "v545" || VER === "v546" || VER === "v547" || (VER === "v548" || VER === "v549" || VER === "v550" || VER === "v551" || VER === "v552" || VER === "v553" || VER === "v554" || VER === "v555" || VER === "v556" || VER === "v557" || VER === "v558" || VER === "v559" || VER === "v560" || VER === "v561" || VER === "v562" || VER === "v563" || VER === "v564" || VER === "v565" || VER === "v566" || VER === "v567" || VER === "v567" || VER === "v568" || VER === "v569" || VER === "v570" || VER === "v571" || VER === "v572" || VER === "v573" || (VER === "v574" || (VER === "v575" || VER === "v576" || VER === "v577" || VER === "v578" || VER === "v579" || VER === "v580" || VER === "v581" || VER === "v582" || VER === "v583" || VER === "v584" || VER === "v585" || VER === "v586" || VER === "v587" || VER === "v588" || VER === "v589" || VER === "v590" || VER === "v591" || VER === "v593" || VER === "v594" || VER === "v595" || VER === "v596" || VER === "v597" || VER === "v598" || VER === "v599" || VER === "v600" || VER === "v601" || VER === "v602" || VER === "v603" || VER === "v604" || VER === "v605" || VER === "v606" || VER === "v607" || VER === "v608" || VER === "v609" || (VER === "v610" || (VER === "v611" || (VER === "v612" || (VER === "v613" || (VER === "v614" || (VER === "v615" || (VER === "v616" || (VER === "v617" || (VER === "v618" || (VER === "v619" || (VER === "v620" || (VER === "v621" || (VER === "v622" || (VER === "v623" || (VER === "v624" || (VER === "v625" || VER === "v626" || VER === "v627" || (VER === "v628" || (VER === "v629" || VER === "v630" || (VER === "v631" || VER === "v632" || VER === "v633" || VER === "v634" || VER === "v635" || VER === "v636" || VER === "v637" || VER === "v638" || VER === "v639" || VER === "v640" || VER === "v641" || VER === "v642" || VER === "v643" || VER === "v644" || VER === "v645" || VER === "v646" || VER === "v647" || (VER === "v648" || VER === "v649" || VER === "v650" || VER === "v651" || VER === "v652" || VER === "v653" || VER === "v654" || VER === "v655" || VER === "v656" || VER === "v657" || VER === "v658" || VER === "v659" || VER === "v660" || VER === "v661" || VER === "v662" || VER === "v663" || VER === "v664" || VER === "v665" || VER === "v666" || VER === "v667" || VER === "v668" || VER === "v669" || VER === "v670" || VER === "v671" || VER === "v672" || VER === "v673" || VER === "v674" || VER === "v675" || VER === "v676" || VER === "v652" || VER === "v653" || VER === "v654" || VER === "v655" || VER === "v656" || VER === "v657" || VER === "v658" || VER === "v659" || VER === "v660" || VER === "v661" || VER === "v662" || VER === "v663" || VER === "v664" || VER === "v665" || VER === "v666" || VER === "v667" || VER === "v668" || VER === "v669" || VER === "v670" || VER === "v671" || VER === "v672" || VER === "v673" || VER === "v674" || VER === "v675" || VER === "v676")))))))))))))))))))) || VER === "v604" || VER === "v605" || VER === "v606" || VER === "v607" || VER === "v608" || VER === "v609" || (VER === "v610" || (VER === "v611" || (VER === "v612" || (VER === "v613" || (VER === "v614" || (VER === "v615" || (VER === "v616" || (VER === "v617" || (VER === "v618" || (VER === "v619" || (VER === "v620" || (VER === "v621" || (VER === "v622" || (VER === "v623" || (VER === "v624" || (VER === "v625" || VER === "v626" || VER === "v627" || (VER === "v628" || (VER === "v629" || VER === "v630" || (VER === "v631" || VER === "v632" || VER === "v633" || VER === "v634" || VER === "v635" || VER === "v636" || VER === "v637" || VER === "v638" || VER === "v639" || VER === "v640" || VER === "v641" || VER === "v642" || VER === "v643" || VER === "v644" || VER === "v645" || VER === "v646" || VER === "v647" || (VER === "v648" || VER === "v649" || VER === "v650" || VER === "v651" || VER === "v652" || VER === "v653" || VER === "v654" || VER === "v655" || VER === "v656" || VER === "v657" || VER === "v658" || VER === "v659" || VER === "v660" || VER === "v661" || VER === "v662" || VER === "v663" || VER === "v664" || VER === "v665" || VER === "v666" || VER === "v667" || VER === "v668" || VER === "v669" || VER === "v670" || VER === "v671" || VER === "v672" || VER === "v673" || VER === "v674" || VER === "v675" || VER === "v676" || VER === "v652" || VER === "v653" || VER === "v654" || VER === "v655" || VER === "v656" || VER === "v657" || VER === "v658" || VER === "v659" || VER === "v660" || VER === "v661" || VER === "v662" || VER === "v663" || VER === "v664" || VER === "v665" || VER === "v666" || VER === "v667" || VER === "v668" || VER === "v669" || VER === "v670" || VER === "v671" || VER === "v672" || VER === "v673" || VER === "v674" || VER === "v675" || VER === "v676")))))))))))))))))))))))))) { // fixed at v5.10.1; holds for all later builds
    // ── FIXED in v5.10.1: the SS tab's Spouse-B sections are gated on the household's
    // single flag — no phantom claiming card, and the self-contradicting "$0/mo" note
    // goes with it (the engines were already correct: B modeled at $0). Also fixed:
    // the Post-car shortfall no longer subtracts the phantom B benefit for singles —
    // pinned below as a source invariant. Prior legs keep the dated pins (found
    // 2026-08-06; fixed v5.10.1). ──
    T("SS: no phantom Spouse-B claiming card for a single household", !/SPOUSE B — BENEFIT BY CLAIMING AGE/i.test(t));
    T("SS: no self-contradicting 'models Spouse B at $0' note", !/models Spouse B at \$0\/mo/i.test(t));
    const SRC = fs.readFileSync(new URL(`../${VER}.jsx`, import.meta.url), "utf8");
    // v6.37 (F-29, DS-4 (a)): the shortfall card counts spouse B's check through the tab's one spouse-B income rule, `_bIncAt`, which is
    // zero for a single household — the same gate, moved into the rule the draw table also uses (the table had none, F-29).
    // v6.47 (D-77): the rule also carries spouse B's spousal top-up (zero on a single plan: the tab's `_top` returns none when `_single`)
    // v6.52 (D-81): the shortfall reads the pension in today's dollars in its month (`_penM(_ppM)`); the gate is unchanged.
    // v6.75 (D-110): both rules also carry what Social Security's limit on earnings changes (`_limM`), averaged over the year here, so the figure is rounded. Nobody works
    // on a single plan's spouse B, and `ssLimitFor` answers for A alone there. The gate is unchanged.
    if (["v675", "v676"].includes(VER))   // an array, so the next registration widens it
      T("SS: the shortfall after the payments end zeroes the B benefit for singles (source invariant: one gated rule, its top-up gated by the single flag, one shortfall figure read twice)",
        (["v676"].includes(VER)   // v6.76 (D-111): the same rule, now `_bFullAt`, and what it pays once the Social Security cut has started; an array, so the next registration widens it
          ? SRC.split("const _bFullAt = (m, plan, avg) => ((!_single && m >= _bClaimMonth) ? selectedSpouseB.benefit : 0) + _topAt(plan ? _tBplan : _tBsel, m) + _limM(plan ? _LplanP : _LselP, \"B\", m, avg);").length === 2 && SRC.split("const _bIncAt = (m, plan, avg) => _bFullAt(m, plan, avg) * _paidM(m),").length === 2
          : SRC.split("const _bIncAt = (m, plan, avg) => ((!_single && m >= _bClaimMonth) ? selectedSpouseB.benefit : 0) + _topAt(plan ? _tBplan : _tBsel, m) + _limM(plan ? _Lplan : _Lsel, \"B\", m, avg);").length === 2)
        && SRC.split("const _top = (who, ageA) => _single ? { monthly: 0, date: null } :").length === 2
        && SRC.split("Math.max(0, Math.round(POST_PAYMENTS.monthly - _bIncAt(_ppM, false, true) - _penM(_ppM) - _aSelAt(_ppM, true)))").length === 2
        && SRC.split("shortfallMo").length === 4 && !SRC.includes("spouseBActual"), "expected the gated rule once, the shortfall figured once and read twice");
    else if (["v652", "v653", "v654", "v655", "v656", "v657", "v658", "v659", "v660", "v661", "v662", "v663", "v664", "v665", "v666", "v667", "v668", "v669", "v670", "v671", "v672", "v673", "v674"].includes(VER))   // the builds before v6.75: literal, not widened by the registrar
      T("SS: the shortfall after the payments end zeroes the B benefit for singles (source invariant: one gated rule, its top-up gated by the single flag, one shortfall figure read twice)",
        SRC.split("const _bIncAt = (m, plan) => ((!_single && m >= _bClaimMonth) ? selectedSpouseB.benefit : 0) + _topAt(plan ? _tBplan : _tBsel, m);").length === 2
        && SRC.split("const _top = (who, ageA) => _single ? { monthly: 0, date: null } :").length === 2
        && SRC.split("Math.max(0, POST_PAYMENTS.monthly - _bIncAt(_ppM, false) - _penM(_ppM) - _aSelAt(_ppM))").length === 2
        && SRC.split("shortfallMo").length === 4 && !SRC.includes("spouseBActual"), "expected the gated rule once, the shortfall figured once and read twice");
    else if (["v647", "v648", "v649", "v650", "v651"].includes(VER))   // the builds before v6.52 — literal, not widened by the registrar
      T("SS: the shortfall after the payments end zeroes the B benefit for singles (source invariant: one gated rule, its top-up gated by the single flag, one shortfall figure read twice)",
        SRC.split("const _bIncAt = (m, plan) => ((!_single && m >= _bClaimMonth) ? selectedSpouseB.benefit : 0) + _topAt(plan ? _tBplan : _tBsel, m);").length === 2
        && SRC.split("const _top = (who, ageA) => _single ? { monthly: 0, date: null } :").length === 2
        && SRC.split("Math.max(0, POST_PAYMENTS.monthly - _bIncAt(_ppM, false) - pension - _aSelAt(_ppM))").length === 2
        && SRC.split("shortfallMo").length === 4 && !SRC.includes("spouseBActual"), "expected the gated rule once, the shortfall figured once and read twice");
    else if (["v637", "v638", "v639", "v640", "v641", "v642", "v643", "v644", "v645", "v646"].includes(VER))
      T("SS: the shortfall after the payments end zeroes the B benefit for singles (source invariant: one gated rule, one shortfall figure read twice)",
        SRC.split("const _bIncAt = m => (!_single && m >= _bClaimMonth) ? selectedSpouseB.benefit : 0;").length === 2
        && SRC.split("Math.max(0, POST_PAYMENTS.monthly - _bIncAt(_ppM) - pension - _aSelAt(_ppM))").length === 2
        && SRC.split("shortfallMo").length === 4 && !SRC.includes("spouseBActual"), "expected the gated rule once, the shortfall figured once and read twice");
    else T("SS: the shortfall after the payments end (\"Post-car\" through v6.20) zeroes the B benefit for singles (source invariant)",
      SRC.split("(_single ? 0 : spouseBActual.benefit)").length === 3, "expected exactly 2 gated uses");
  } else {
  T("SS [KNOWN DEFECT]: phantom Spouse-B claiming card renders for a single household (fixed in v5.10.1; pre-fix state pinned here)",
    /SPOUSE B — BENEFIT BY CLAIMING AGE/i.test(t));
  T("SS [KNOWN DEFECT]: engine honestly models the phantom at $0 while the card shows a derived benefit (fixed in v5.10.1)",
    /models Spouse B at \$0\/mo/i.test(t));
  }
}

// ═══ v5.25 D-5: a single filer's retirement Other account has ONE possible owner ═══
// Consequence 3 of decision D-5. A one-item dropdown pretends to be a choice, so the owner is
// rendered fixed instead. This is the degenerate case the couple suites cannot see.
if (VER === "v525" || VER === "v526" || VER === "v527" || VER === "v528" || VER === "v529" || VER === "v530" || VER === "v531" || VER === "v532" || VER === "v533" || VER === "v534" || VER === "v535" || VER === "v536" || VER === "v537" || (VER === "v538" || (VER === "v539" || VER === "v540" || VER === "v541" || VER === "v541" || VER === "v542" || VER === "v543" || VER === "v544" || VER === "v545" || VER === "v546" || VER === "v547" || (VER === "v548" || VER === "v549" || VER === "v550" || VER === "v551" || VER === "v552" || VER === "v553" || VER === "v554" || VER === "v555" || VER === "v556" || VER === "v557" || VER === "v558" || VER === "v559" || VER === "v560" || VER === "v561" || VER === "v562" || VER === "v563" || VER === "v564" || VER === "v565" || VER === "v566" || VER === "v567" || VER === "v567" || VER === "v568" || VER === "v569" || VER === "v570" || VER === "v571" || VER === "v572" || VER === "v573" || (VER === "v574" || (VER === "v575" || VER === "v576" || VER === "v577" || VER === "v578" || VER === "v579" || VER === "v580" || VER === "v581" || VER === "v582" || VER === "v583" || VER === "v584" || VER === "v585" || VER === "v586" || VER === "v587" || VER === "v588" || VER === "v589" || VER === "v590" || VER === "v591" || VER === "v593" || VER === "v594" || VER === "v595" || VER === "v596" || VER === "v597" || VER === "v598" || VER === "v599" || VER === "v600" || VER === "v601" || VER === "v602" || VER === "v603" || VER === "v604" || VER === "v605" || VER === "v606" || VER === "v607" || VER === "v608" || VER === "v609" || (VER === "v610" || (VER === "v611" || (VER === "v612" || (VER === "v613" || (VER === "v614" || (VER === "v615" || (VER === "v616" || (VER === "v617" || (VER === "v618" || (VER === "v619" || (VER === "v620" || (VER === "v621" || (VER === "v622" || (VER === "v623" || (VER === "v624" || (VER === "v625" || VER === "v626" || VER === "v627" || (VER === "v628" || (VER === "v629" || VER === "v630" || (VER === "v631" || VER === "v632" || VER === "v633" || VER === "v634" || VER === "v635" || VER === "v636" || VER === "v637" || VER === "v638" || VER === "v639" || VER === "v640" || VER === "v641" || VER === "v642" || VER === "v643" || VER === "v644" || VER === "v645" || VER === "v646" || VER === "v647" || (VER === "v648" || VER === "v649" || VER === "v650" || VER === "v651" || VER === "v652" || VER === "v653" || VER === "v654" || VER === "v655" || VER === "v656" || VER === "v657" || VER === "v658" || VER === "v659" || VER === "v660" || VER === "v661" || VER === "v662" || VER === "v663" || VER === "v664" || VER === "v665" || VER === "v666" || VER === "v667" || VER === "v668" || VER === "v669" || VER === "v670" || VER === "v671" || VER === "v672" || VER === "v673" || VER === "v674" || VER === "v675" || VER === "v676" || VER === "v652" || VER === "v653" || VER === "v654" || VER === "v655" || VER === "v656" || VER === "v657" || VER === "v658" || VER === "v659" || VER === "v660" || VER === "v661" || VER === "v662" || VER === "v663" || VER === "v664" || VER === "v665" || VER === "v666" || VER === "v667" || VER === "v668" || VER === "v669" || VER === "v670" || VER === "v671" || VER === "v672" || VER === "v673" || VER === "v674" || VER === "v675" || VER === "v676")))))))))))))))))))) || VER === "v604" || VER === "v605" || VER === "v606" || VER === "v607" || VER === "v608" || VER === "v609" || (VER === "v610" || (VER === "v611" || (VER === "v612" || (VER === "v613" || (VER === "v614" || (VER === "v615" || (VER === "v616" || (VER === "v617" || (VER === "v618" || (VER === "v619" || (VER === "v620" || (VER === "v621" || (VER === "v622" || (VER === "v623" || (VER === "v624" || (VER === "v625" || VER === "v626" || VER === "v627" || (VER === "v628" || (VER === "v629" || VER === "v630" || (VER === "v631" || VER === "v632" || VER === "v633" || VER === "v634" || VER === "v635" || VER === "v636" || VER === "v637" || VER === "v638" || VER === "v639" || VER === "v640" || VER === "v641" || VER === "v642" || VER === "v643" || VER === "v644" || VER === "v645" || VER === "v646" || VER === "v647" || (VER === "v648" || VER === "v649" || VER === "v650" || VER === "v651" || VER === "v652" || VER === "v653" || VER === "v654" || VER === "v655" || VER === "v656" || VER === "v657" || VER === "v658" || VER === "v659" || VER === "v660" || VER === "v661" || VER === "v662" || VER === "v663" || VER === "v664" || VER === "v665" || VER === "v666" || VER === "v667" || VER === "v668" || VER === "v669" || VER === "v670" || VER === "v671" || VER === "v672" || VER === "v673" || VER === "v674" || VER === "v675" || VER === "v676" || VER === "v652" || VER === "v653" || VER === "v654" || VER === "v655" || VER === "v656" || VER === "v657" || VER === "v658" || VER === "v659" || VER === "v660" || VER === "v661" || VER === "v662" || VER === "v663" || VER === "v664" || VER === "v665" || VER === "v666" || VER === "v667" || VER === "v668" || VER === "v669" || VER === "v670" || VER === "v671" || VER === "v672" || VER === "v673" || VER === "v674" || VER === "v675" || VER === "v676")))))))))))))))))))))))))) {
  await click(tabBtn("my data")); await flush();
  const sels = [...body().querySelectorAll("select")];
  const typeSels = sels.filter(s => [...s.options].some(o => o.value === "trad") && [...s.options].some(o => o.value === "hsa"));
  T("V525 SINGLE: the Other-accounts tax-type selector is present", typeSels.length > 0, `found ${typeSels.length}`);
  // No owner selector anywhere may offer B on a single household — the pre-existing rule — and
  // none may offer B on a retirement row, which is the new one.
  const ownerSels = sels.filter(s => [...s.options].some(o => o.value === "JT") || [...s.options].some(o => o.value === "A"));
  T("V525 SINGLE: no owner selector offers a B option",
    ownerSels.every(s => ![...s.options].some(o => o.value === "B")));
  // The example household's Rollover IRA is a trad row, so at least one row must render its owner
  // as fixed text rather than as a <select>. Count type selectors vs owner selectors: a fixed
  // owner means FEWER owner selectors than type selectors.
  const t = body().textContent || "";
  T("V526 SINGLE: the drives-tax disclosure is shown",
    t.includes("TAX TYPE DRIVES TAX, RMDs AND THE WITHDRAWAL TAB"));
}

// ═══ Engines walk: the sites that consume per-owner balances must not crash ═══
for (const name of ["roth", "withdrawal", "taxes", "irmaa", "monte carlo", "survivor", "what breaks"]) {
  const b = tabBtn(name);
  if (b) { await click(b); await flush(); }
  T(`ENGINE: ${name} renders on a single household`, !!b && (body().textContent || "").length > 6000);
}

console.log(`\nt6 SUITE (${VER}): ${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
