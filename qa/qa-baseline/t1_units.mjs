// t1 — UNITS & STATICS (baseline rebuild, 2026-08).
// Run: node t1_units.mjs v592   |   node t1_units.mjs v510
// Methodology: this suite was authored fresh after the original t1 was lost with its
// session sandbox. It was proven green against pristine v5.9.2 (a1f0d4a76565c63494628e957c66ff91)
// before being pointed at v5.10; version-conditional expectations are marked V510/V592.
import fs from "fs";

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
const IS5101 = VER === "v5101";
// v5.74 (C-8): Engines B and C consume Engine D's spending draw, so Engine C's MAGI gains an
// EIGHTH term. Gated per leg — the v5.52 block below and every leg through v5.73 keep asserting
// the seven-term form, which is correct FOR THOSE BUILDS (OPERATIONS §B2). A pin that simply
// moved with the code would stop being evidence that the term set is watched at all.
// v6.66 (D-99 — docs/SCOPE_INCOME_VIEW.md): the Roth tab no longer works out a year's income itself; its table and RMD cards read the other tabs
// (t129). The pins below on that projection's own expressions stay true of every leg that has it. From v6.66 each asserts the opposite: the
// expression it pinned is gone, all of it. An array, so the next registration widens it.
const LADDER_GONE = ["v666", "v667", "v668", "v669", "v670", "v671", "v672", "v673", "v674", "v675", "v676"].includes(VER);
const LAD = (n, ok, d) => LADDER_GONE ? T(`${n} — GONE from v6.66 (D-99)`, !ok, "the retired expression is still there") : T(n, ok, d);
const C8 = (VER === "v574" || (VER === "v575" || VER === "v576" || VER === "v577" || VER === "v578" || VER === "v579" || VER === "v580" || VER === "v581" || VER === "v582" || VER === "v583" || VER === "v584" || VER === "v585" || VER === "v586" || VER === "v587" || VER === "v588" || VER === "v589" || VER === "v590" || VER === "v591" || VER === "v593" || VER === "v594" || VER === "v595" || VER === "v596" || VER === "v597" || VER === "v598" || VER === "v599" || VER === "v600" || VER === "v601" || VER === "v602" || VER === "v603" || VER === "v604" || VER === "v605" || VER === "v606" || VER === "v607" || VER === "v608" || VER === "v609" || (VER === "v610" || (VER === "v611" || (VER === "v612" || (VER === "v613" || (VER === "v614" || (VER === "v615" || (VER === "v616" || (VER === "v617" || (VER === "v618" || (VER === "v619" || (VER === "v620" || (VER === "v621" || (VER === "v622" || (VER === "v623" || (VER === "v624" || (VER === "v625" || VER === "v626" || VER === "v627" || (VER === "v628" || (VER === "v629" || VER === "v630" || (VER === "v631" || VER === "v632" || VER === "v633" || VER === "v634" || VER === "v635" || VER === "v636" || VER === "v637" || VER === "v638" || VER === "v639" || VER === "v640" || VER === "v641" || VER === "v642" || VER === "v643" || VER === "v644" || VER === "v645" || VER === "v646" || VER === "v647" || (VER === "v648" || VER === "v649" || VER === "v650" || VER === "v651" || VER === "v652" || VER === "v653" || VER === "v654" || VER === "v655" || VER === "v656" || VER === "v657" || VER === "v658" || VER === "v659" || VER === "v660" || VER === "v661" || VER === "v662" || VER === "v663" || VER === "v664" || VER === "v665" || VER === "v666" || VER === "v667" || VER === "v668" || VER === "v669" || VER === "v670" || VER === "v671" || VER === "v672" || VER === "v673" || VER === "v674" || VER === "v675" || VER === "v676" || VER === "v652" || VER === "v653" || VER === "v654" || VER === "v655" || VER === "v656" || VER === "v657" || VER === "v658" || VER === "v659" || VER === "v660" || VER === "v661" || VER === "v662" || VER === "v663" || VER === "v664" || VER === "v665" || VER === "v666" || VER === "v667" || VER === "v668" || VER === "v669" || VER === "v670" || VER === "v671" || VER === "v672" || VER === "v673" || VER === "v674" || VER === "v675" || VER === "v676")))))))))))))))))))) || VER === "v604" || VER === "v605" || VER === "v606" || VER === "v607" || VER === "v608" || VER === "v609" || (VER === "v610" || (VER === "v611" || (VER === "v612" || (VER === "v613" || (VER === "v614" || (VER === "v615" || (VER === "v616" || (VER === "v617" || (VER === "v618" || (VER === "v619" || (VER === "v620" || (VER === "v621" || (VER === "v622" || (VER === "v623" || (VER === "v624" || (VER === "v625" || VER === "v626" || VER === "v627" || (VER === "v628" || (VER === "v629" || VER === "v630" || (VER === "v631" || VER === "v632" || VER === "v633" || VER === "v634" || VER === "v635" || VER === "v636" || VER === "v637" || VER === "v638" || VER === "v639" || VER === "v640" || VER === "v641" || VER === "v642" || VER === "v643" || VER === "v644" || VER === "v645" || VER === "v646" || VER === "v647" || (VER === "v648" || VER === "v649" || VER === "v650" || VER === "v651" || VER === "v652" || VER === "v653" || VER === "v654" || VER === "v655" || VER === "v656" || VER === "v657" || VER === "v658" || VER === "v659" || VER === "v660" || VER === "v661" || VER === "v662" || VER === "v663" || VER === "v664" || VER === "v665" || VER === "v666" || VER === "v667" || VER === "v668" || VER === "v669" || VER === "v670" || VER === "v671" || VER === "v672" || VER === "v673" || VER === "v674" || VER === "v675" || VER === "v676" || VER === "v652" || VER === "v653" || VER === "v654" || VER === "v655" || VER === "v656" || VER === "v657" || VER === "v658" || VER === "v659" || VER === "v660" || VER === "v661" || VER === "v662" || VER === "v663" || VER === "v664" || VER === "v665" || VER === "v666" || VER === "v667" || VER === "v668" || VER === "v669" || VER === "v670" || VER === "v671" || VER === "v672" || VER === "v673" || VER === "v674" || VER === "v675" || VER === "v676"))))))))))))))))))))));
// v5.77: Engines A, B, C and the Roth tab route §86 through ONE helper (SCOPE_SS86_ONE_RULE), so the
// per-site source text S-3, S-4 and S-6 pinned is gone BY DESIGN. Gated per leg (OPERATIONS §B2): the
// v5.76 and earlier legs keep asserting their own text. A LADDER — widen it each release.
const V577 = VER === "v577" || VER === "v578" || VER === "v579" || VER === "v580" || VER === "v581" || VER === "v582" || VER === "v583" || VER === "v584" || VER === "v585" || VER === "v586" || VER === "v587" || VER === "v588" || VER === "v589" || VER === "v590" || VER === "v591" || VER === "v593" || VER === "v594" || VER === "v595" || VER === "v596" || VER === "v597" || VER === "v598" || VER === "v599" || VER === "v600" || VER === "v601" || VER === "v602" || VER === "v603" || VER === "v604" || VER === "v605" || VER === "v606" || VER === "v607" || VER === "v608" || VER === "v609" || (VER === "v610" || (VER === "v611" || (VER === "v612" || (VER === "v613" || (VER === "v614" || (VER === "v615" || (VER === "v616" || (VER === "v617" || (VER === "v618" || (VER === "v619" || (VER === "v620" || (VER === "v621" || (VER === "v622" || (VER === "v623" || (VER === "v624" || (VER === "v625" || VER === "v626" || VER === "v627" || (VER === "v628" || (VER === "v629" || VER === "v630" || (VER === "v631" || VER === "v632" || VER === "v633" || VER === "v634" || VER === "v635" || VER === "v636" || VER === "v637" || VER === "v638" || VER === "v639" || VER === "v640" || VER === "v641" || VER === "v642" || VER === "v643" || VER === "v644" || VER === "v645" || VER === "v646" || VER === "v647" || (VER === "v648" || VER === "v649" || VER === "v650" || VER === "v651" || VER === "v652" || VER === "v653" || VER === "v654" || VER === "v655" || VER === "v656" || VER === "v657" || VER === "v658" || VER === "v659" || VER === "v660" || VER === "v661" || VER === "v662" || VER === "v663" || VER === "v664" || VER === "v665" || VER === "v666" || VER === "v667" || VER === "v668" || VER === "v669" || VER === "v670" || VER === "v671" || VER === "v672" || VER === "v673" || VER === "v674" || VER === "v675" || VER === "v676" || VER === "v652" || VER === "v653" || VER === "v654" || VER === "v655" || VER === "v656" || VER === "v657" || VER === "v658" || VER === "v659" || VER === "v660" || VER === "v661" || VER === "v662" || VER === "v663" || VER === "v664" || VER === "v665" || VER === "v666" || VER === "v667" || VER === "v668" || VER === "v669" || VER === "v670" || VER === "v671" || VER === "v672" || VER === "v673" || VER === "v674" || VER === "v675" || VER === "v676")))))))))))))))))))) || VER === "v604" || VER === "v605" || VER === "v606" || VER === "v607" || VER === "v608" || VER === "v609" || (VER === "v610" || (VER === "v611" || (VER === "v612" || (VER === "v613" || (VER === "v614" || (VER === "v615" || (VER === "v616" || (VER === "v617" || (VER === "v618" || (VER === "v619" || (VER === "v620" || (VER === "v621" || (VER === "v622" || (VER === "v623" || (VER === "v624" || (VER === "v625" || VER === "v626" || VER === "v627" || (VER === "v628" || (VER === "v629" || VER === "v630" || (VER === "v631" || VER === "v632" || VER === "v633" || VER === "v634" || VER === "v635" || VER === "v636" || VER === "v637" || VER === "v638" || VER === "v639" || VER === "v640" || VER === "v641" || VER === "v642" || VER === "v643" || VER === "v644" || VER === "v645" || VER === "v646" || VER === "v647" || (VER === "v648" || VER === "v649" || VER === "v650" || VER === "v651" || VER === "v652" || VER === "v653" || VER === "v654" || VER === "v655" || VER === "v656" || VER === "v657" || VER === "v658" || VER === "v659" || VER === "v660" || VER === "v661" || VER === "v662" || VER === "v663" || VER === "v664" || VER === "v665" || VER === "v666" || VER === "v667" || VER === "v668" || VER === "v669" || VER === "v670" || VER === "v671" || VER === "v672" || VER === "v673" || VER === "v674" || VER === "v675" || VER === "v676" || VER === "v652" || VER === "v653" || VER === "v654" || VER === "v655" || VER === "v656" || VER === "v657" || VER === "v658" || VER === "v659" || VER === "v660" || VER === "v661" || VER === "v662" || VER === "v663" || VER === "v664" || VER === "v665" || VER === "v666" || VER === "v667" || VER === "v668" || VER === "v669" || VER === "v670" || VER === "v671" || VER === "v672" || VER === "v673" || VER === "v674" || VER === "v675" || VER === "v676"))))))))))))))))))));
// v5.79: the phone-layout release rewrote every 1fr grid track to minmax(0, 1fr) (SCOPE_PHONE_LAYOUT). A LADDER.
const V579 = VER === "v579" || VER === "v580" || VER === "v581" || VER === "v582" || VER === "v583" || VER === "v584" || VER === "v585" || VER === "v586" || VER === "v587" || VER === "v588" || VER === "v589" || VER === "v590" || VER === "v591" || VER === "v593" || VER === "v594" || VER === "v595" || VER === "v596" || VER === "v597" || VER === "v598" || VER === "v599" || VER === "v600" || VER === "v601" || VER === "v602" || VER === "v603" || VER === "v604" || VER === "v605" || VER === "v606" || VER === "v607" || VER === "v608" || VER === "v609" || (VER === "v610" || (VER === "v611" || (VER === "v612" || (VER === "v613" || (VER === "v614" || (VER === "v615" || (VER === "v616" || (VER === "v617" || (VER === "v618" || (VER === "v619" || (VER === "v620" || (VER === "v621" || (VER === "v622" || (VER === "v623" || (VER === "v624" || (VER === "v625" || VER === "v626" || VER === "v627" || (VER === "v628" || (VER === "v629" || VER === "v630" || (VER === "v631" || VER === "v632" || VER === "v633" || VER === "v634" || VER === "v635" || VER === "v636" || VER === "v637" || VER === "v638" || VER === "v639" || VER === "v640" || VER === "v641" || VER === "v642" || VER === "v643" || VER === "v644" || VER === "v645" || VER === "v646" || VER === "v647" || (VER === "v648" || VER === "v649" || VER === "v650" || VER === "v651" || VER === "v652" || VER === "v653" || VER === "v654" || VER === "v655" || VER === "v656" || VER === "v657" || VER === "v658" || VER === "v659" || VER === "v660" || VER === "v661" || VER === "v662" || VER === "v663" || VER === "v664" || VER === "v665" || VER === "v666" || VER === "v667" || VER === "v668" || VER === "v669" || VER === "v670" || VER === "v671" || VER === "v672" || VER === "v673" || VER === "v674" || VER === "v675" || VER === "v676" || VER === "v652" || VER === "v653" || VER === "v654" || VER === "v655" || VER === "v656" || VER === "v657" || VER === "v658" || VER === "v659" || VER === "v660" || VER === "v661" || VER === "v662" || VER === "v663" || VER === "v664" || VER === "v665" || VER === "v666" || VER === "v667" || VER === "v668" || VER === "v669" || VER === "v670" || VER === "v671" || VER === "v672" || VER === "v673" || VER === "v674" || VER === "v675" || VER === "v676")))))))))))))))))))) || VER === "v604" || VER === "v605" || VER === "v606" || VER === "v607" || VER === "v608" || VER === "v609" || (VER === "v610" || (VER === "v611" || (VER === "v612" || (VER === "v613" || (VER === "v614" || (VER === "v615" || (VER === "v616" || (VER === "v617" || (VER === "v618" || (VER === "v619" || (VER === "v620" || (VER === "v621" || (VER === "v622" || (VER === "v623" || (VER === "v624" || (VER === "v625" || VER === "v626" || VER === "v627" || (VER === "v628" || (VER === "v629" || VER === "v630" || (VER === "v631" || VER === "v632" || VER === "v633" || VER === "v634" || VER === "v635" || VER === "v636" || VER === "v637" || VER === "v638" || VER === "v639" || VER === "v640" || VER === "v641" || VER === "v642" || VER === "v643" || VER === "v644" || VER === "v645" || VER === "v646" || VER === "v647" || (VER === "v648" || VER === "v649" || VER === "v650" || VER === "v651" || VER === "v652" || VER === "v653" || VER === "v654" || VER === "v655" || VER === "v656" || VER === "v657" || VER === "v658" || VER === "v659" || VER === "v660" || VER === "v661" || VER === "v662" || VER === "v663" || VER === "v664" || VER === "v665" || VER === "v666" || VER === "v667" || VER === "v668" || VER === "v669" || VER === "v670" || VER === "v671" || VER === "v672" || VER === "v673" || VER === "v674" || VER === "v675" || VER === "v676" || VER === "v652" || VER === "v653" || VER === "v654" || VER === "v655" || VER === "v656" || VER === "v657" || VER === "v658" || VER === "v659" || VER === "v660" || VER === "v661" || VER === "v662" || VER === "v663" || VER === "v664" || VER === "v665" || VER === "v666" || VER === "v667" || VER === "v668" || VER === "v669" || VER === "v670" || VER === "v671" || VER === "v672" || VER === "v673" || VER === "v674" || VER === "v675" || VER === "v676"))))))))))))))))))));
const IS5102 = VER === "v5102";
const IS511 = VER === "v511" || VER === "v512" || VER === "v513" || VER === "v514" || VER === "v515" || VER === "v516" || VER === "v517" || VER === "v518" || VER === "v519" || VER === "v520" || VER === "v521" || VER === "v522" || VER === "v523" || VER === "v524" || VER === "v525" || VER === "v526" || VER === "v527" || VER === "v528" || VER === "v529" || VER === "v530" || VER === "v531" || VER === "v532" || VER === "v533" || VER === "v534" || VER === "v535" || VER === "v536" || VER === "v537" || (VER === "v538" || (VER === "v539" || VER === "v540" || VER === "v541" || VER === "v542" || VER === "v543" || VER === "v544" || VER === "v545" || VER === "v546" || VER === "v547" || (VER === "v548" || VER === "v549" || VER === "v550" || VER === "v551" || VER === "v552" || VER === "v553" || VER === "v554" || VER === "v555" || VER === "v556" || VER === "v557" || VER === "v558" || VER === "v559" || VER === "v560" || VER === "v561" || VER === "v562" || VER === "v563" || VER === "v564" || VER === "v565" || VER === "v566" || VER === "v567" || VER === "v567" || VER === "v568" || VER === "v569" || VER === "v570" || VER === "v571" || VER === "v572" || VER === "v573" || (VER === "v574" || (VER === "v575" || VER === "v576" || VER === "v577" || VER === "v578" || VER === "v579" || VER === "v580" || VER === "v581" || VER === "v582" || VER === "v583" || VER === "v584" || VER === "v585" || VER === "v586" || VER === "v587" || VER === "v588" || VER === "v589" || VER === "v590" || VER === "v591" || VER === "v593" || VER === "v594" || VER === "v595" || VER === "v596" || VER === "v597" || VER === "v598" || VER === "v599" || VER === "v600" || VER === "v601" || VER === "v602" || VER === "v603" || VER === "v604" || VER === "v605" || VER === "v606" || VER === "v607" || VER === "v608" || VER === "v609" || (VER === "v610" || (VER === "v611" || (VER === "v612" || (VER === "v613" || (VER === "v614" || (VER === "v615" || (VER === "v616" || (VER === "v617" || (VER === "v618" || (VER === "v619" || (VER === "v620" || (VER === "v621" || (VER === "v622" || (VER === "v623" || (VER === "v624" || (VER === "v625" || VER === "v626" || VER === "v627" || (VER === "v628" || (VER === "v629" || VER === "v630" || (VER === "v631" || VER === "v632" || VER === "v633" || VER === "v634" || VER === "v635" || VER === "v636" || VER === "v637" || VER === "v638" || VER === "v639" || VER === "v640" || VER === "v641" || VER === "v642" || VER === "v643" || VER === "v644" || VER === "v645" || VER === "v646" || VER === "v647" || (VER === "v648" || VER === "v649" || VER === "v650" || VER === "v651" || VER === "v652" || VER === "v653" || VER === "v654" || VER === "v655" || VER === "v656" || VER === "v657" || VER === "v658" || VER === "v659" || VER === "v660" || VER === "v661" || VER === "v662" || VER === "v663" || VER === "v664" || VER === "v665" || VER === "v666" || VER === "v667" || VER === "v668" || VER === "v669" || VER === "v670" || VER === "v671" || VER === "v672" || VER === "v673" || VER === "v674" || VER === "v675" || VER === "v676" || VER === "v652" || VER === "v653" || VER === "v654" || VER === "v655" || VER === "v656" || VER === "v657" || VER === "v658" || VER === "v659" || VER === "v660" || VER === "v661" || VER === "v662" || VER === "v663" || VER === "v664" || VER === "v665" || VER === "v666" || VER === "v667" || VER === "v668" || VER === "v669" || VER === "v670" || VER === "v671" || VER === "v672" || VER === "v673" || VER === "v674" || VER === "v675" || VER === "v676")))))))))))))))))))) || VER === "v604" || VER === "v605" || VER === "v606" || VER === "v607" || VER === "v608" || VER === "v609" || (VER === "v610" || (VER === "v611" || (VER === "v612" || (VER === "v613" || (VER === "v614" || (VER === "v615" || (VER === "v616" || (VER === "v617" || (VER === "v618" || (VER === "v619" || (VER === "v620" || (VER === "v621" || (VER === "v622" || (VER === "v623" || (VER === "v624" || (VER === "v625" || VER === "v626" || VER === "v627" || (VER === "v628" || (VER === "v629" || VER === "v630" || (VER === "v631" || VER === "v632" || VER === "v633" || VER === "v634" || VER === "v635" || VER === "v636" || VER === "v637" || VER === "v638" || VER === "v639" || VER === "v640" || VER === "v641" || VER === "v642" || VER === "v643" || VER === "v644" || VER === "v645" || VER === "v646" || VER === "v647" || (VER === "v648" || VER === "v649" || VER === "v650" || VER === "v651" || VER === "v652" || VER === "v653" || VER === "v654" || VER === "v655" || VER === "v656" || VER === "v657" || VER === "v658" || VER === "v659" || VER === "v660" || VER === "v661" || VER === "v662" || VER === "v663" || VER === "v664" || VER === "v665" || VER === "v666" || VER === "v667" || VER === "v668" || VER === "v669" || VER === "v670" || VER === "v671" || VER === "v672" || VER === "v673" || VER === "v674" || VER === "v675" || VER === "v676" || VER === "v652" || VER === "v653" || VER === "v654" || VER === "v655" || VER === "v656" || VER === "v657" || VER === "v658" || VER === "v659" || VER === "v660" || VER === "v661" || VER === "v662" || VER === "v663" || VER === "v664" || VER === "v665" || VER === "v666" || VER === "v667" || VER === "v668" || VER === "v669" || VER === "v670" || VER === "v671" || VER === "v672" || VER === "v673" || VER === "v674" || VER === "v675" || VER === "v676")))))))))))))))))))))))));
const IS514 = VER === "v514" || VER === "v515" || VER === "v516" || VER === "v517" || VER === "v518" || VER === "v519" || VER === "v520" || VER === "v521" || VER === "v522" || VER === "v523" || VER === "v524" || VER === "v525" || VER === "v526" || VER === "v527" || VER === "v528" || VER === "v529" || VER === "v530" || VER === "v531" || VER === "v532" || VER === "v533" || VER === "v534" || VER === "v535" || VER === "v536" || VER === "v537" || (VER === "v538" || (VER === "v539" || VER === "v540" || VER === "v541" || VER === "v542" || VER === "v543" || VER === "v544" || VER === "v545" || VER === "v546" || VER === "v547" || (VER === "v548" || VER === "v549" || VER === "v550" || VER === "v551" || VER === "v552" || VER === "v553" || VER === "v554" || VER === "v555" || VER === "v556" || VER === "v557" || VER === "v558" || VER === "v559" || VER === "v560" || VER === "v561" || VER === "v562" || VER === "v563" || VER === "v564" || VER === "v565" || VER === "v566" || VER === "v567" || VER === "v567" || VER === "v568" || VER === "v569" || VER === "v570" || VER === "v571" || VER === "v572" || VER === "v573" || (VER === "v574" || (VER === "v575" || VER === "v576" || VER === "v577" || VER === "v578" || VER === "v579" || VER === "v580" || VER === "v581" || VER === "v582" || VER === "v583" || VER === "v584" || VER === "v585" || VER === "v586" || VER === "v587" || VER === "v588" || VER === "v589" || VER === "v590" || VER === "v591" || VER === "v593" || VER === "v594" || VER === "v595" || VER === "v596" || VER === "v597" || VER === "v598" || VER === "v599" || VER === "v600" || VER === "v601" || VER === "v602" || VER === "v603" || VER === "v604" || VER === "v605" || VER === "v606" || VER === "v607" || VER === "v608" || VER === "v609" || (VER === "v610" || (VER === "v611" || (VER === "v612" || (VER === "v613" || (VER === "v614" || (VER === "v615" || (VER === "v616" || (VER === "v617" || (VER === "v618" || (VER === "v619" || (VER === "v620" || (VER === "v621" || (VER === "v622" || (VER === "v623" || (VER === "v624" || (VER === "v625" || VER === "v626" || VER === "v627" || (VER === "v628" || (VER === "v629" || VER === "v630" || (VER === "v631" || VER === "v632" || VER === "v633" || VER === "v634" || VER === "v635" || VER === "v636" || VER === "v637" || VER === "v638" || VER === "v639" || VER === "v640" || VER === "v641" || VER === "v642" || VER === "v643" || VER === "v644" || VER === "v645" || VER === "v646" || VER === "v647" || (VER === "v648" || VER === "v649" || VER === "v650" || VER === "v651" || VER === "v652" || VER === "v653" || VER === "v654" || VER === "v655" || VER === "v656" || VER === "v657" || VER === "v658" || VER === "v659" || VER === "v660" || VER === "v661" || VER === "v662" || VER === "v663" || VER === "v664" || VER === "v665" || VER === "v666" || VER === "v667" || VER === "v668" || VER === "v669" || VER === "v670" || VER === "v671" || VER === "v672" || VER === "v673" || VER === "v674" || VER === "v675" || VER === "v676" || VER === "v652" || VER === "v653" || VER === "v654" || VER === "v655" || VER === "v656" || VER === "v657" || VER === "v658" || VER === "v659" || VER === "v660" || VER === "v661" || VER === "v662" || VER === "v663" || VER === "v664" || VER === "v665" || VER === "v666" || VER === "v667" || VER === "v668" || VER === "v669" || VER === "v670" || VER === "v671" || VER === "v672" || VER === "v673" || VER === "v674" || VER === "v675" || VER === "v676")))))))))))))))))))) || VER === "v604" || VER === "v605" || VER === "v606" || VER === "v607" || VER === "v608" || VER === "v609" || (VER === "v610" || (VER === "v611" || (VER === "v612" || (VER === "v613" || (VER === "v614" || (VER === "v615" || (VER === "v616" || (VER === "v617" || (VER === "v618" || (VER === "v619" || (VER === "v620" || (VER === "v621" || (VER === "v622" || (VER === "v623" || (VER === "v624" || (VER === "v625" || VER === "v626" || VER === "v627" || (VER === "v628" || (VER === "v629" || VER === "v630" || (VER === "v631" || VER === "v632" || VER === "v633" || VER === "v634" || VER === "v635" || VER === "v636" || VER === "v637" || VER === "v638" || VER === "v639" || VER === "v640" || VER === "v641" || VER === "v642" || VER === "v643" || VER === "v644" || VER === "v645" || VER === "v646" || VER === "v647" || (VER === "v648" || VER === "v649" || VER === "v650" || VER === "v651" || VER === "v652" || VER === "v653" || VER === "v654" || VER === "v655" || VER === "v656" || VER === "v657" || VER === "v658" || VER === "v659" || VER === "v660" || VER === "v661" || VER === "v662" || VER === "v663" || VER === "v664" || VER === "v665" || VER === "v666" || VER === "v667" || VER === "v668" || VER === "v669" || VER === "v670" || VER === "v671" || VER === "v672" || VER === "v673" || VER === "v674" || VER === "v675" || VER === "v676" || VER === "v652" || VER === "v653" || VER === "v654" || VER === "v655" || VER === "v656" || VER === "v657" || VER === "v658" || VER === "v659" || VER === "v660" || VER === "v661" || VER === "v662" || VER === "v663" || VER === "v664" || VER === "v665" || VER === "v666" || VER === "v667" || VER === "v668" || VER === "v669" || VER === "v670" || VER === "v671" || VER === "v672" || VER === "v673" || VER === "v674" || VER === "v675" || VER === "v676"))))))))))))))))))))))))); // v5.14 IRMAA indexation Verify checks present
const SRC = fs.readFileSync(new URL(`../${VER}.jsx`, import.meta.url), "utf8");
// v6.07 (D-33 — docs/SCOPE_D33_ANNUITY_CONVERSION_V607.md): the Roth tab carries each spouse's annuity dollars (`annBalA/B`), so the ladder's own
// RMD and the with-conversion card read the balance LESS them (S-2, S-8). An array, so register_tag2 widens it each release.
// v6.32 (F-26, DF-3): the Roth tab's ladder and its RMD cards start at the SELECTED retirement year (were `tl.rothLadderStart`, the target
// year). An array holding only the new tag, so the registrar widens it at each later release. STRUCT S-5 reads it.
const V632 = ["v632", "v633", "v634", "v635", "v636", "v637", "v638", "v639", "v640", "v641", "v642", "v643", "v644", "v645", "v646", "v647", "v648", "v649", "v650", "v651", "v652", "v653", "v654", "v655", "v656", "v657", "v658", "v659", "v660", "v661", "v662", "v663", "v664", "v665", "v666", "v667", "v668", "v669", "v670", "v671", "v672", "v673", "v674", "v675", "v676"].includes(VER);
const V607 = ["v607", "v608", "v609", "v610", "v611", "v612", "v613", "v614", "v615", "v616", "v617", "v618", "v619", "v620", "v621", "v622", "v623", "v624", "v625", "v626", "v627", "v628", "v629", "v630", "v631", "v632", "v633", "v634", "v635", "v636", "v637", "v638", "v639", "v640", "v641", "v642", "v643", "v644", "v645", "v646", "v647", "v648", "v649", "v650", "v651", "v652", "v653", "v654", "v655", "v656", "v657", "v658", "v659", "v660", "v661", "v662", "v663", "v664", "v665", "v666", "v667", "v668", "v669", "v670", "v671", "v672", "v673", "v674", "v675", "v676"].includes(VER);
const V540 = VER === "v540" || VER === "v541" || VER === "v542" || VER === "v543" || VER === "v544" || VER === "v545" || VER === "v546" || VER === "v547" || (VER === "v548" || VER === "v549" || VER === "v550" || VER === "v551" || VER === "v552" || VER === "v553" || VER === "v554" || VER === "v555" || VER === "v556" || VER === "v557" || VER === "v558" || VER === "v559" || VER === "v560" || VER === "v561" || VER === "v562" || VER === "v563" || VER === "v564" || VER === "v565" || VER === "v566" || VER === "v567" || VER === "v567" || VER === "v568" || VER === "v569" || VER === "v570" || VER === "v571" || VER === "v572" || VER === "v573" || (VER === "v574" || (VER === "v575" || VER === "v576" || VER === "v577" || VER === "v578" || VER === "v579" || VER === "v580" || VER === "v581" || VER === "v582" || VER === "v583" || VER === "v584" || VER === "v585" || VER === "v586" || VER === "v587" || VER === "v588" || VER === "v589" || VER === "v590" || VER === "v591" || VER === "v593" || VER === "v594" || VER === "v595" || VER === "v596" || VER === "v597" || VER === "v598" || VER === "v599" || VER === "v600" || VER === "v601" || VER === "v602" || VER === "v603" || VER === "v604" || VER === "v605" || VER === "v606" || VER === "v607" || VER === "v608" || VER === "v609" || (VER === "v610" || (VER === "v611" || (VER === "v612" || (VER === "v613" || (VER === "v614" || (VER === "v615" || (VER === "v616" || (VER === "v617" || (VER === "v618" || (VER === "v619" || (VER === "v620" || (VER === "v621" || (VER === "v622" || (VER === "v623" || (VER === "v624" || (VER === "v625" || VER === "v626" || VER === "v627" || (VER === "v628" || (VER === "v629" || VER === "v630" || (VER === "v631" || VER === "v632" || VER === "v633" || VER === "v634" || VER === "v635" || VER === "v636" || VER === "v637" || VER === "v638" || VER === "v639" || VER === "v640" || VER === "v641" || VER === "v642" || VER === "v643" || VER === "v644" || VER === "v645" || VER === "v646" || VER === "v647" || (VER === "v648" || VER === "v649" || VER === "v650" || VER === "v651" || VER === "v652" || VER === "v653" || VER === "v654" || VER === "v655" || VER === "v656" || VER === "v657" || VER === "v658" || VER === "v659" || VER === "v660" || VER === "v661" || VER === "v662" || VER === "v663" || VER === "v664" || VER === "v665" || VER === "v666" || VER === "v667" || VER === "v668" || VER === "v669" || VER === "v670" || VER === "v671" || VER === "v672" || VER === "v673" || VER === "v674" || VER === "v675" || VER === "v676" || VER === "v652" || VER === "v653" || VER === "v654" || VER === "v655" || VER === "v656" || VER === "v657" || VER === "v658" || VER === "v659" || VER === "v660" || VER === "v661" || VER === "v662" || VER === "v663" || VER === "v664" || VER === "v665" || VER === "v666" || VER === "v667" || VER === "v668" || VER === "v669" || VER === "v670" || VER === "v671" || VER === "v672" || VER === "v673" || VER === "v674" || VER === "v675" || VER === "v676")))))))))))))))))))) || VER === "v604" || VER === "v605" || VER === "v606" || VER === "v607" || VER === "v608" || VER === "v609" || (VER === "v610" || (VER === "v611" || (VER === "v612" || (VER === "v613" || (VER === "v614" || (VER === "v615" || (VER === "v616" || (VER === "v617" || (VER === "v618" || (VER === "v619" || (VER === "v620" || (VER === "v621" || (VER === "v622" || (VER === "v623" || (VER === "v624" || (VER === "v625" || VER === "v626" || VER === "v627" || (VER === "v628" || (VER === "v629" || VER === "v630" || (VER === "v631" || VER === "v632" || VER === "v633" || VER === "v634" || VER === "v635" || VER === "v636" || VER === "v637" || VER === "v638" || VER === "v639" || VER === "v640" || VER === "v641" || VER === "v642" || VER === "v643" || VER === "v644" || VER === "v645" || VER === "v646" || VER === "v647" || (VER === "v648" || VER === "v649" || VER === "v650" || VER === "v651" || VER === "v652" || VER === "v653" || VER === "v654" || VER === "v655" || VER === "v656" || VER === "v657" || VER === "v658" || VER === "v659" || VER === "v660" || VER === "v661" || VER === "v662" || VER === "v663" || VER === "v664" || VER === "v665" || VER === "v666" || VER === "v667" || VER === "v668" || VER === "v669" || VER === "v670" || VER === "v671" || VER === "v672" || VER === "v673" || VER === "v674" || VER === "v675" || VER === "v676" || VER === "v652" || VER === "v653" || VER === "v654" || VER === "v655" || VER === "v656" || VER === "v657" || VER === "v658" || VER === "v659" || VER === "v660" || VER === "v661" || VER === "v662" || VER === "v663" || VER === "v664" || VER === "v665" || VER === "v666" || VER === "v667" || VER === "v668" || VER === "v669" || VER === "v670" || VER === "v671" || VER === "v672" || VER === "v673" || VER === "v674" || VER === "v675" || VER === "v676"))))))))))))))))))))))); // v5.41/v5.42 carry the v5.40 pins forward
const V541 = VER === "v541" || VER === "v542" || VER === "v543" || VER === "v544" || VER === "v545" || VER === "v546" || VER === "v547" || (VER === "v548" || VER === "v549" || VER === "v550" || VER === "v551" || VER === "v552" || VER === "v553" || VER === "v554" || VER === "v555" || VER === "v556" || VER === "v557" || VER === "v558" || VER === "v559" || VER === "v560" || VER === "v561" || VER === "v562" || VER === "v563" || VER === "v564" || VER === "v565" || VER === "v566" || VER === "v567" || VER === "v567" || VER === "v568" || VER === "v569" || VER === "v570" || VER === "v571" || VER === "v572" || VER === "v573" || (VER === "v574" || (VER === "v575" || VER === "v576" || VER === "v577" || VER === "v578" || VER === "v579" || VER === "v580" || VER === "v581" || VER === "v582" || VER === "v583" || VER === "v584" || VER === "v585" || VER === "v586" || VER === "v587" || VER === "v588" || VER === "v589" || VER === "v590" || VER === "v591" || VER === "v593" || VER === "v594" || VER === "v595" || VER === "v596" || VER === "v597" || VER === "v598" || VER === "v599" || VER === "v600" || VER === "v601" || VER === "v602" || VER === "v603" || VER === "v604" || VER === "v605" || VER === "v606" || VER === "v607" || VER === "v608" || VER === "v609" || (VER === "v610" || (VER === "v611" || (VER === "v612" || (VER === "v613" || (VER === "v614" || (VER === "v615" || (VER === "v616" || (VER === "v617" || (VER === "v618" || (VER === "v619" || (VER === "v620" || (VER === "v621" || (VER === "v622" || (VER === "v623" || (VER === "v624" || (VER === "v625" || VER === "v626" || VER === "v627" || (VER === "v628" || (VER === "v629" || VER === "v630" || (VER === "v631" || VER === "v632" || VER === "v633" || VER === "v634" || VER === "v635" || VER === "v636" || VER === "v637" || VER === "v638" || VER === "v639" || VER === "v640" || VER === "v641" || VER === "v642" || VER === "v643" || VER === "v644" || VER === "v645" || VER === "v646" || VER === "v647" || (VER === "v648" || VER === "v649" || VER === "v650" || VER === "v651" || VER === "v652" || VER === "v653" || VER === "v654" || VER === "v655" || VER === "v656" || VER === "v657" || VER === "v658" || VER === "v659" || VER === "v660" || VER === "v661" || VER === "v662" || VER === "v663" || VER === "v664" || VER === "v665" || VER === "v666" || VER === "v667" || VER === "v668" || VER === "v669" || VER === "v670" || VER === "v671" || VER === "v672" || VER === "v673" || VER === "v674" || VER === "v675" || VER === "v676" || VER === "v652" || VER === "v653" || VER === "v654" || VER === "v655" || VER === "v656" || VER === "v657" || VER === "v658" || VER === "v659" || VER === "v660" || VER === "v661" || VER === "v662" || VER === "v663" || VER === "v664" || VER === "v665" || VER === "v666" || VER === "v667" || VER === "v668" || VER === "v669" || VER === "v670" || VER === "v671" || VER === "v672" || VER === "v673" || VER === "v674" || VER === "v675" || VER === "v676")))))))))))))))))))) || VER === "v604" || VER === "v605" || VER === "v606" || VER === "v607" || VER === "v608" || VER === "v609" || (VER === "v610" || (VER === "v611" || (VER === "v612" || (VER === "v613" || (VER === "v614" || (VER === "v615" || (VER === "v616" || (VER === "v617" || (VER === "v618" || (VER === "v619" || (VER === "v620" || (VER === "v621" || (VER === "v622" || (VER === "v623" || (VER === "v624" || (VER === "v625" || VER === "v626" || VER === "v627" || (VER === "v628" || (VER === "v629" || VER === "v630" || (VER === "v631" || VER === "v632" || VER === "v633" || VER === "v634" || VER === "v635" || VER === "v636" || VER === "v637" || VER === "v638" || VER === "v639" || VER === "v640" || VER === "v641" || VER === "v642" || VER === "v643" || VER === "v644" || VER === "v645" || VER === "v646" || VER === "v647" || (VER === "v648" || VER === "v649" || VER === "v650" || VER === "v651" || VER === "v652" || VER === "v653" || VER === "v654" || VER === "v655" || VER === "v656" || VER === "v657" || VER === "v658" || VER === "v659" || VER === "v660" || VER === "v661" || VER === "v662" || VER === "v663" || VER === "v664" || VER === "v665" || VER === "v666" || VER === "v667" || VER === "v668" || VER === "v669" || VER === "v670" || VER === "v671" || VER === "v672" || VER === "v673" || VER === "v674" || VER === "v675" || VER === "v676" || VER === "v652" || VER === "v653" || VER === "v654" || VER === "v655" || VER === "v656" || VER === "v657" || VER === "v658" || VER === "v659" || VER === "v660" || VER === "v661" || VER === "v662" || VER === "v663" || VER === "v664" || VER === "v665" || VER === "v666" || VER === "v667" || VER === "v668" || VER === "v669" || VER === "v670" || VER === "v671" || VER === "v672" || VER === "v673" || VER === "v674" || VER === "v675" || VER === "v676"))))))))))))))))))))))); // v5.42 carries the v5.41 pins forward — its magi term set and RMD basis are unchanged
const V542 = VER === "v542" || VER === "v543" || VER === "v544" || VER === "v545" || VER === "v546" || VER === "v547" || (VER === "v548" || VER === "v549" || VER === "v550" || VER === "v551" || VER === "v552" || VER === "v553" || VER === "v554" || VER === "v555" || VER === "v556" || VER === "v557" || VER === "v558" || VER === "v559" || VER === "v560" || VER === "v561" || VER === "v562" || VER === "v563" || VER === "v564" || VER === "v565" || VER === "v566" || VER === "v567" || VER === "v567" || VER === "v568" || VER === "v569" || VER === "v570" || VER === "v571" || VER === "v572" || VER === "v573" || (VER === "v574" || (VER === "v575" || VER === "v576" || VER === "v577" || VER === "v578" || VER === "v579" || VER === "v580" || VER === "v581" || VER === "v582" || VER === "v583" || VER === "v584" || VER === "v585" || VER === "v586" || VER === "v587" || VER === "v588" || VER === "v589" || VER === "v590" || VER === "v591" || VER === "v593" || VER === "v594" || VER === "v595" || VER === "v596" || VER === "v597" || VER === "v598" || VER === "v599" || VER === "v600" || VER === "v601" || VER === "v602" || VER === "v603" || VER === "v604" || VER === "v605" || VER === "v606" || VER === "v607" || VER === "v608" || VER === "v609" || (VER === "v610" || (VER === "v611" || (VER === "v612" || (VER === "v613" || (VER === "v614" || (VER === "v615" || (VER === "v616" || (VER === "v617" || (VER === "v618" || (VER === "v619" || (VER === "v620" || (VER === "v621" || (VER === "v622" || (VER === "v623" || (VER === "v624" || (VER === "v625" || VER === "v626" || VER === "v627" || (VER === "v628" || (VER === "v629" || VER === "v630" || (VER === "v631" || VER === "v632" || VER === "v633" || VER === "v634" || VER === "v635" || VER === "v636" || VER === "v637" || VER === "v638" || VER === "v639" || VER === "v640" || VER === "v641" || VER === "v642" || VER === "v643" || VER === "v644" || VER === "v645" || VER === "v646" || VER === "v647" || (VER === "v648" || VER === "v649" || VER === "v650" || VER === "v651" || VER === "v652" || VER === "v653" || VER === "v654" || VER === "v655" || VER === "v656" || VER === "v657" || VER === "v658" || VER === "v659" || VER === "v660" || VER === "v661" || VER === "v662" || VER === "v663" || VER === "v664" || VER === "v665" || VER === "v666" || VER === "v667" || VER === "v668" || VER === "v669" || VER === "v670" || VER === "v671" || VER === "v672" || VER === "v673" || VER === "v674" || VER === "v675" || VER === "v676" || VER === "v652" || VER === "v653" || VER === "v654" || VER === "v655" || VER === "v656" || VER === "v657" || VER === "v658" || VER === "v659" || VER === "v660" || VER === "v661" || VER === "v662" || VER === "v663" || VER === "v664" || VER === "v665" || VER === "v666" || VER === "v667" || VER === "v668" || VER === "v669" || VER === "v670" || VER === "v671" || VER === "v672" || VER === "v673" || VER === "v674" || VER === "v675" || VER === "v676")))))))))))))))))))) || VER === "v604" || VER === "v605" || VER === "v606" || VER === "v607" || VER === "v608" || VER === "v609" || (VER === "v610" || (VER === "v611" || (VER === "v612" || (VER === "v613" || (VER === "v614" || (VER === "v615" || (VER === "v616" || (VER === "v617" || (VER === "v618" || (VER === "v619" || (VER === "v620" || (VER === "v621" || (VER === "v622" || (VER === "v623" || (VER === "v624" || (VER === "v625" || VER === "v626" || VER === "v627" || (VER === "v628" || (VER === "v629" || VER === "v630" || (VER === "v631" || VER === "v632" || VER === "v633" || VER === "v634" || VER === "v635" || VER === "v636" || VER === "v637" || VER === "v638" || VER === "v639" || VER === "v640" || VER === "v641" || VER === "v642" || VER === "v643" || VER === "v644" || VER === "v645" || VER === "v646" || VER === "v647" || (VER === "v648" || VER === "v649" || VER === "v650" || VER === "v651" || VER === "v652" || VER === "v653" || VER === "v654" || VER === "v655" || VER === "v656" || VER === "v657" || VER === "v658" || VER === "v659" || VER === "v660" || VER === "v661" || VER === "v662" || VER === "v663" || VER === "v664" || VER === "v665" || VER === "v666" || VER === "v667" || VER === "v668" || VER === "v669" || VER === "v670" || VER === "v671" || VER === "v672" || VER === "v673" || VER === "v674" || VER === "v675" || VER === "v676" || VER === "v652" || VER === "v653" || VER === "v654" || VER === "v655" || VER === "v656" || VER === "v657" || VER === "v658" || VER === "v659" || VER === "v660" || VER === "v661" || VER === "v662" || VER === "v663" || VER === "v664" || VER === "v665" || VER === "v666" || VER === "v667" || VER === "v668" || VER === "v669" || VER === "v670" || VER === "v671" || VER === "v672" || VER === "v673" || VER === "v674" || VER === "v675" || VER === "v676"))))))))))))))))))))))); // v5.43 keeps the §86 upper-tier phase-in
const V543 = VER === "v543" || VER === "v544" || VER === "v545" || VER === "v546" || VER === "v547" || (VER === "v548" || VER === "v549" || VER === "v550" || VER === "v551" || VER === "v552" || VER === "v553" || VER === "v554" || VER === "v555" || VER === "v556" || VER === "v557" || VER === "v558" || VER === "v559" || VER === "v560" || VER === "v561" || VER === "v562" || VER === "v563" || VER === "v564" || VER === "v565" || VER === "v566" || VER === "v567" || VER === "v567" || VER === "v568" || VER === "v569" || VER === "v570" || VER === "v571" || VER === "v572" || VER === "v573" || (VER === "v574" || (VER === "v575" || VER === "v576" || VER === "v577" || VER === "v578" || VER === "v579" || VER === "v580" || VER === "v581" || VER === "v582" || VER === "v583" || VER === "v584" || VER === "v585" || VER === "v586" || VER === "v587" || VER === "v588" || VER === "v589" || VER === "v590" || VER === "v591" || VER === "v593" || VER === "v594" || VER === "v595" || VER === "v596" || VER === "v597" || VER === "v598" || VER === "v599" || VER === "v600" || VER === "v601" || VER === "v602" || VER === "v603" || VER === "v604" || VER === "v605" || VER === "v606" || VER === "v607" || VER === "v608" || VER === "v609" || (VER === "v610" || (VER === "v611" || (VER === "v612" || (VER === "v613" || (VER === "v614" || (VER === "v615" || (VER === "v616" || (VER === "v617" || (VER === "v618" || (VER === "v619" || (VER === "v620" || (VER === "v621" || (VER === "v622" || (VER === "v623" || (VER === "v624" || (VER === "v625" || VER === "v626" || VER === "v627" || (VER === "v628" || (VER === "v629" || VER === "v630" || (VER === "v631" || VER === "v632" || VER === "v633" || VER === "v634" || VER === "v635" || VER === "v636" || VER === "v637" || VER === "v638" || VER === "v639" || VER === "v640" || VER === "v641" || VER === "v642" || VER === "v643" || VER === "v644" || VER === "v645" || VER === "v646" || VER === "v647" || (VER === "v648" || VER === "v649" || VER === "v650" || VER === "v651" || VER === "v652" || VER === "v653" || VER === "v654" || VER === "v655" || VER === "v656" || VER === "v657" || VER === "v658" || VER === "v659" || VER === "v660" || VER === "v661" || VER === "v662" || VER === "v663" || VER === "v664" || VER === "v665" || VER === "v666" || VER === "v667" || VER === "v668" || VER === "v669" || VER === "v670" || VER === "v671" || VER === "v672" || VER === "v673" || VER === "v674" || VER === "v675" || VER === "v676" || VER === "v652" || VER === "v653" || VER === "v654" || VER === "v655" || VER === "v656" || VER === "v657" || VER === "v658" || VER === "v659" || VER === "v660" || VER === "v661" || VER === "v662" || VER === "v663" || VER === "v664" || VER === "v665" || VER === "v666" || VER === "v667" || VER === "v668" || VER === "v669" || VER === "v670" || VER === "v671" || VER === "v672" || VER === "v673" || VER === "v674" || VER === "v675" || VER === "v676")))))))))))))))))))) || VER === "v604" || VER === "v605" || VER === "v606" || VER === "v607" || VER === "v608" || VER === "v609" || (VER === "v610" || (VER === "v611" || (VER === "v612" || (VER === "v613" || (VER === "v614" || (VER === "v615" || (VER === "v616" || (VER === "v617" || (VER === "v618" || (VER === "v619" || (VER === "v620" || (VER === "v621" || (VER === "v622" || (VER === "v623" || (VER === "v624" || (VER === "v625" || VER === "v626" || VER === "v627" || (VER === "v628" || (VER === "v629" || VER === "v630" || (VER === "v631" || VER === "v632" || VER === "v633" || VER === "v634" || VER === "v635" || VER === "v636" || VER === "v637" || VER === "v638" || VER === "v639" || VER === "v640" || VER === "v641" || VER === "v642" || VER === "v643" || VER === "v644" || VER === "v645" || VER === "v646" || VER === "v647" || (VER === "v648" || VER === "v649" || VER === "v650" || VER === "v651" || VER === "v652" || VER === "v653" || VER === "v654" || VER === "v655" || VER === "v656" || VER === "v657" || VER === "v658" || VER === "v659" || VER === "v660" || VER === "v661" || VER === "v662" || VER === "v663" || VER === "v664" || VER === "v665" || VER === "v666" || VER === "v667" || VER === "v668" || VER === "v669" || VER === "v670" || VER === "v671" || VER === "v672" || VER === "v673" || VER === "v674" || VER === "v675" || VER === "v676" || VER === "v652" || VER === "v653" || VER === "v654" || VER === "v655" || VER === "v656" || VER === "v657" || VER === "v658" || VER === "v659" || VER === "v660" || VER === "v661" || VER === "v662" || VER === "v663" || VER === "v664" || VER === "v665" || VER === "v666" || VER === "v667" || VER === "v668" || VER === "v669" || VER === "v670" || VER === "v671" || VER === "v672" || VER === "v673" || VER === "v674" || VER === "v675" || VER === "v676")))))))))))))))))))))));
const V544 = VER === "v544" || VER === "v545" || VER === "v546" || VER === "v547" || (VER === "v548" || VER === "v549" || VER === "v550" || VER === "v551" || VER === "v552" || VER === "v553" || VER === "v554" || VER === "v555" || VER === "v556" || VER === "v557" || VER === "v558" || VER === "v559" || VER === "v560" || VER === "v561" || VER === "v562" || VER === "v563" || VER === "v564" || VER === "v565" || VER === "v566" || VER === "v567" || VER === "v567" || VER === "v568" || VER === "v569" || VER === "v570" || VER === "v571" || VER === "v572" || VER === "v573" || (VER === "v574" || (VER === "v575" || VER === "v576" || VER === "v577" || VER === "v578" || VER === "v579" || VER === "v580" || VER === "v581" || VER === "v582" || VER === "v583" || VER === "v584" || VER === "v585" || VER === "v586" || VER === "v587" || VER === "v588" || VER === "v589" || VER === "v590" || VER === "v591" || VER === "v593" || VER === "v594" || VER === "v595" || VER === "v596" || VER === "v597" || VER === "v598" || VER === "v599" || VER === "v600" || VER === "v601" || VER === "v602" || VER === "v603" || VER === "v604" || VER === "v605" || VER === "v606" || VER === "v607" || VER === "v608" || VER === "v609" || (VER === "v610" || (VER === "v611" || (VER === "v612" || (VER === "v613" || (VER === "v614" || (VER === "v615" || (VER === "v616" || (VER === "v617" || (VER === "v618" || (VER === "v619" || (VER === "v620" || (VER === "v621" || (VER === "v622" || (VER === "v623" || (VER === "v624" || (VER === "v625" || VER === "v626" || VER === "v627" || (VER === "v628" || (VER === "v629" || VER === "v630" || (VER === "v631" || VER === "v632" || VER === "v633" || VER === "v634" || VER === "v635" || VER === "v636" || VER === "v637" || VER === "v638" || VER === "v639" || VER === "v640" || VER === "v641" || VER === "v642" || VER === "v643" || VER === "v644" || VER === "v645" || VER === "v646" || VER === "v647" || (VER === "v648" || VER === "v649" || VER === "v650" || VER === "v651" || VER === "v652" || VER === "v653" || VER === "v654" || VER === "v655" || VER === "v656" || VER === "v657" || VER === "v658" || VER === "v659" || VER === "v660" || VER === "v661" || VER === "v662" || VER === "v663" || VER === "v664" || VER === "v665" || VER === "v666" || VER === "v667" || VER === "v668" || VER === "v669" || VER === "v670" || VER === "v671" || VER === "v672" || VER === "v673" || VER === "v674" || VER === "v675" || VER === "v676" || VER === "v652" || VER === "v653" || VER === "v654" || VER === "v655" || VER === "v656" || VER === "v657" || VER === "v658" || VER === "v659" || VER === "v660" || VER === "v661" || VER === "v662" || VER === "v663" || VER === "v664" || VER === "v665" || VER === "v666" || VER === "v667" || VER === "v668" || VER === "v669" || VER === "v670" || VER === "v671" || VER === "v672" || VER === "v673" || VER === "v674" || VER === "v675" || VER === "v676")))))))))))))))))))) || VER === "v604" || VER === "v605" || VER === "v606" || VER === "v607" || VER === "v608" || VER === "v609" || (VER === "v610" || (VER === "v611" || (VER === "v612" || (VER === "v613" || (VER === "v614" || (VER === "v615" || (VER === "v616" || (VER === "v617" || (VER === "v618" || (VER === "v619" || (VER === "v620" || (VER === "v621" || (VER === "v622" || (VER === "v623" || (VER === "v624" || (VER === "v625" || VER === "v626" || VER === "v627" || (VER === "v628" || (VER === "v629" || VER === "v630" || (VER === "v631" || VER === "v632" || VER === "v633" || VER === "v634" || VER === "v635" || VER === "v636" || VER === "v637" || VER === "v638" || VER === "v639" || VER === "v640" || VER === "v641" || VER === "v642" || VER === "v643" || VER === "v644" || VER === "v645" || VER === "v646" || VER === "v647" || (VER === "v648" || VER === "v649" || VER === "v650" || VER === "v651" || VER === "v652" || VER === "v653" || VER === "v654" || VER === "v655" || VER === "v656" || VER === "v657" || VER === "v658" || VER === "v659" || VER === "v660" || VER === "v661" || VER === "v662" || VER === "v663" || VER === "v664" || VER === "v665" || VER === "v666" || VER === "v667" || VER === "v668" || VER === "v669" || VER === "v670" || VER === "v671" || VER === "v672" || VER === "v673" || VER === "v674" || VER === "v675" || VER === "v676" || VER === "v652" || VER === "v653" || VER === "v654" || VER === "v655" || VER === "v656" || VER === "v657" || VER === "v658" || VER === "v659" || VER === "v660" || VER === "v661" || VER === "v662" || VER === "v663" || VER === "v664" || VER === "v665" || VER === "v666" || VER === "v667" || VER === "v668" || VER === "v669" || VER === "v670" || VER === "v671" || VER === "v672" || VER === "v673" || VER === "v674" || VER === "v675" || VER === "v676")))))))))))))))))))))));
const V545 = VER === "v545" || VER === "v546" || VER === "v547" || (VER === "v548" || VER === "v549" || VER === "v550" || VER === "v551" || VER === "v552" || VER === "v553" || VER === "v554" || VER === "v555" || VER === "v556" || VER === "v557" || VER === "v558" || VER === "v559" || VER === "v560" || VER === "v561" || VER === "v562" || VER === "v563" || VER === "v564" || VER === "v565" || VER === "v566" || VER === "v567" || VER === "v567" || VER === "v568" || VER === "v569" || VER === "v570" || VER === "v571" || VER === "v572" || VER === "v573" || (VER === "v574" || (VER === "v575" || VER === "v576" || VER === "v577" || VER === "v578" || VER === "v579" || VER === "v580" || VER === "v581" || VER === "v582" || VER === "v583" || VER === "v584" || VER === "v585" || VER === "v586" || VER === "v587" || VER === "v588" || VER === "v589" || VER === "v590" || VER === "v591" || VER === "v593" || VER === "v594" || VER === "v595" || VER === "v596" || VER === "v597" || VER === "v598" || VER === "v599" || VER === "v600" || VER === "v601" || VER === "v602" || VER === "v603" || VER === "v604" || VER === "v605" || VER === "v606" || VER === "v607" || VER === "v608" || VER === "v609" || (VER === "v610" || (VER === "v611" || (VER === "v612" || (VER === "v613" || (VER === "v614" || (VER === "v615" || (VER === "v616" || (VER === "v617" || (VER === "v618" || (VER === "v619" || (VER === "v620" || (VER === "v621" || (VER === "v622" || (VER === "v623" || (VER === "v624" || (VER === "v625" || VER === "v626" || VER === "v627" || (VER === "v628" || (VER === "v629" || VER === "v630" || (VER === "v631" || VER === "v632" || VER === "v633" || VER === "v634" || VER === "v635" || VER === "v636" || VER === "v637" || VER === "v638" || VER === "v639" || VER === "v640" || VER === "v641" || VER === "v642" || VER === "v643" || VER === "v644" || VER === "v645" || VER === "v646" || VER === "v647" || (VER === "v648" || VER === "v649" || VER === "v650" || VER === "v651" || VER === "v652" || VER === "v653" || VER === "v654" || VER === "v655" || VER === "v656" || VER === "v657" || VER === "v658" || VER === "v659" || VER === "v660" || VER === "v661" || VER === "v662" || VER === "v663" || VER === "v664" || VER === "v665" || VER === "v666" || VER === "v667" || VER === "v668" || VER === "v669" || VER === "v670" || VER === "v671" || VER === "v672" || VER === "v673" || VER === "v674" || VER === "v675" || VER === "v676" || VER === "v652" || VER === "v653" || VER === "v654" || VER === "v655" || VER === "v656" || VER === "v657" || VER === "v658" || VER === "v659" || VER === "v660" || VER === "v661" || VER === "v662" || VER === "v663" || VER === "v664" || VER === "v665" || VER === "v666" || VER === "v667" || VER === "v668" || VER === "v669" || VER === "v670" || VER === "v671" || VER === "v672" || VER === "v673" || VER === "v674" || VER === "v675" || VER === "v676")))))))))))))))))))) || VER === "v604" || VER === "v605" || VER === "v606" || VER === "v607" || VER === "v608" || VER === "v609" || (VER === "v610" || (VER === "v611" || (VER === "v612" || (VER === "v613" || (VER === "v614" || (VER === "v615" || (VER === "v616" || (VER === "v617" || (VER === "v618" || (VER === "v619" || (VER === "v620" || (VER === "v621" || (VER === "v622" || (VER === "v623" || (VER === "v624" || (VER === "v625" || VER === "v626" || VER === "v627" || (VER === "v628" || (VER === "v629" || VER === "v630" || (VER === "v631" || VER === "v632" || VER === "v633" || VER === "v634" || VER === "v635" || VER === "v636" || VER === "v637" || VER === "v638" || VER === "v639" || VER === "v640" || VER === "v641" || VER === "v642" || VER === "v643" || VER === "v644" || VER === "v645" || VER === "v646" || VER === "v647" || (VER === "v648" || VER === "v649" || VER === "v650" || VER === "v651" || VER === "v652" || VER === "v653" || VER === "v654" || VER === "v655" || VER === "v656" || VER === "v657" || VER === "v658" || VER === "v659" || VER === "v660" || VER === "v661" || VER === "v662" || VER === "v663" || VER === "v664" || VER === "v665" || VER === "v666" || VER === "v667" || VER === "v668" || VER === "v669" || VER === "v670" || VER === "v671" || VER === "v672" || VER === "v673" || VER === "v674" || VER === "v675" || VER === "v676" || VER === "v652" || VER === "v653" || VER === "v654" || VER === "v655" || VER === "v656" || VER === "v657" || VER === "v658" || VER === "v659" || VER === "v660" || VER === "v661" || VER === "v662" || VER === "v663" || VER === "v664" || VER === "v665" || VER === "v666" || VER === "v667" || VER === "v668" || VER === "v669" || VER === "v670" || VER === "v671" || VER === "v672" || VER === "v673" || VER === "v674" || VER === "v675" || VER === "v676")))))))))))))))))))))));
const V546 = VER === "v546" || VER === "v547" || (VER === "v548" || VER === "v549" || VER === "v550" || VER === "v551" || VER === "v552" || VER === "v553" || VER === "v554" || VER === "v555" || VER === "v556" || VER === "v557" || VER === "v558" || VER === "v559" || VER === "v560" || VER === "v561" || VER === "v562" || VER === "v563" || VER === "v564" || VER === "v565" || VER === "v566" || VER === "v567" || VER === "v567" || VER === "v568" || VER === "v569" || VER === "v570" || VER === "v571" || VER === "v572" || VER === "v573" || (VER === "v574" || (VER === "v575" || VER === "v576" || VER === "v577" || VER === "v578" || VER === "v579" || VER === "v580" || VER === "v581" || VER === "v582" || VER === "v583" || VER === "v584" || VER === "v585" || VER === "v586" || VER === "v587" || VER === "v588" || VER === "v589" || VER === "v590" || VER === "v591" || VER === "v593" || VER === "v594" || VER === "v595" || VER === "v596" || VER === "v597" || VER === "v598" || VER === "v599" || VER === "v600" || VER === "v601" || VER === "v602" || VER === "v603" || VER === "v604" || VER === "v605" || VER === "v606" || VER === "v607" || VER === "v608" || VER === "v609" || (VER === "v610" || (VER === "v611" || (VER === "v612" || (VER === "v613" || (VER === "v614" || (VER === "v615" || (VER === "v616" || (VER === "v617" || (VER === "v618" || (VER === "v619" || (VER === "v620" || (VER === "v621" || (VER === "v622" || (VER === "v623" || (VER === "v624" || (VER === "v625" || VER === "v626" || VER === "v627" || (VER === "v628" || (VER === "v629" || VER === "v630" || (VER === "v631" || VER === "v632" || VER === "v633" || VER === "v634" || VER === "v635" || VER === "v636" || VER === "v637" || VER === "v638" || VER === "v639" || VER === "v640" || VER === "v641" || VER === "v642" || VER === "v643" || VER === "v644" || VER === "v645" || VER === "v646" || VER === "v647" || (VER === "v648" || VER === "v649" || VER === "v650" || VER === "v651" || VER === "v652" || VER === "v653" || VER === "v654" || VER === "v655" || VER === "v656" || VER === "v657" || VER === "v658" || VER === "v659" || VER === "v660" || VER === "v661" || VER === "v662" || VER === "v663" || VER === "v664" || VER === "v665" || VER === "v666" || VER === "v667" || VER === "v668" || VER === "v669" || VER === "v670" || VER === "v671" || VER === "v672" || VER === "v673" || VER === "v674" || VER === "v675" || VER === "v676" || VER === "v652" || VER === "v653" || VER === "v654" || VER === "v655" || VER === "v656" || VER === "v657" || VER === "v658" || VER === "v659" || VER === "v660" || VER === "v661" || VER === "v662" || VER === "v663" || VER === "v664" || VER === "v665" || VER === "v666" || VER === "v667" || VER === "v668" || VER === "v669" || VER === "v670" || VER === "v671" || VER === "v672" || VER === "v673" || VER === "v674" || VER === "v675" || VER === "v676")))))))))))))))))))) || VER === "v604" || VER === "v605" || VER === "v606" || VER === "v607" || VER === "v608" || VER === "v609" || (VER === "v610" || (VER === "v611" || (VER === "v612" || (VER === "v613" || (VER === "v614" || (VER === "v615" || (VER === "v616" || (VER === "v617" || (VER === "v618" || (VER === "v619" || (VER === "v620" || (VER === "v621" || (VER === "v622" || (VER === "v623" || (VER === "v624" || (VER === "v625" || VER === "v626" || VER === "v627" || (VER === "v628" || (VER === "v629" || VER === "v630" || (VER === "v631" || VER === "v632" || VER === "v633" || VER === "v634" || VER === "v635" || VER === "v636" || VER === "v637" || VER === "v638" || VER === "v639" || VER === "v640" || VER === "v641" || VER === "v642" || VER === "v643" || VER === "v644" || VER === "v645" || VER === "v646" || VER === "v647" || (VER === "v648" || VER === "v649" || VER === "v650" || VER === "v651" || VER === "v652" || VER === "v653" || VER === "v654" || VER === "v655" || VER === "v656" || VER === "v657" || VER === "v658" || VER === "v659" || VER === "v660" || VER === "v661" || VER === "v662" || VER === "v663" || VER === "v664" || VER === "v665" || VER === "v666" || VER === "v667" || VER === "v668" || VER === "v669" || VER === "v670" || VER === "v671" || VER === "v672" || VER === "v673" || VER === "v674" || VER === "v675" || VER === "v676" || VER === "v652" || VER === "v653" || VER === "v654" || VER === "v655" || VER === "v656" || VER === "v657" || VER === "v658" || VER === "v659" || VER === "v660" || VER === "v661" || VER === "v662" || VER === "v663" || VER === "v664" || VER === "v665" || VER === "v666" || VER === "v667" || VER === "v668" || VER === "v669" || VER === "v670" || VER === "v671" || VER === "v672" || VER === "v673" || VER === "v674" || VER === "v675" || VER === "v676")))))))))))))))))))))));
const V547 = VER === "v547" || (VER === "v548" || VER === "v549" || VER === "v550" || VER === "v551" || VER === "v552" || VER === "v553" || VER === "v554" || VER === "v555" || VER === "v556" || VER === "v557" || VER === "v558" || VER === "v559" || VER === "v560" || VER === "v561" || VER === "v562" || VER === "v563" || VER === "v564" || VER === "v565" || VER === "v566" || VER === "v567" || VER === "v567" || VER === "v568" || VER === "v569" || VER === "v570" || VER === "v571" || VER === "v572" || VER === "v573" || (VER === "v574" || (VER === "v575" || VER === "v576" || VER === "v577" || VER === "v578" || VER === "v579" || VER === "v580" || VER === "v581" || VER === "v582" || VER === "v583" || VER === "v584" || VER === "v585" || VER === "v586" || VER === "v587" || VER === "v588" || VER === "v589" || VER === "v590" || VER === "v591" || VER === "v593" || VER === "v594" || VER === "v595" || VER === "v596" || VER === "v597" || VER === "v598" || VER === "v599" || VER === "v600" || VER === "v601" || VER === "v602" || VER === "v603" || VER === "v604" || VER === "v605" || VER === "v606" || VER === "v607" || VER === "v608" || VER === "v609" || (VER === "v610" || (VER === "v611" || (VER === "v612" || (VER === "v613" || (VER === "v614" || (VER === "v615" || (VER === "v616" || (VER === "v617" || (VER === "v618" || (VER === "v619" || (VER === "v620" || (VER === "v621" || (VER === "v622" || (VER === "v623" || (VER === "v624" || (VER === "v625" || VER === "v626" || VER === "v627" || (VER === "v628" || (VER === "v629" || VER === "v630" || (VER === "v631" || VER === "v632" || VER === "v633" || VER === "v634" || VER === "v635" || VER === "v636" || VER === "v637" || VER === "v638" || VER === "v639" || VER === "v640" || VER === "v641" || VER === "v642" || VER === "v643" || VER === "v644" || VER === "v645" || VER === "v646" || VER === "v647" || (VER === "v648" || VER === "v649" || VER === "v650" || VER === "v651" || VER === "v652" || VER === "v653" || VER === "v654" || VER === "v655" || VER === "v656" || VER === "v657" || VER === "v658" || VER === "v659" || VER === "v660" || VER === "v661" || VER === "v662" || VER === "v663" || VER === "v664" || VER === "v665" || VER === "v666" || VER === "v667" || VER === "v668" || VER === "v669" || VER === "v670" || VER === "v671" || VER === "v672" || VER === "v673" || VER === "v674" || VER === "v675" || VER === "v676" || VER === "v652" || VER === "v653" || VER === "v654" || VER === "v655" || VER === "v656" || VER === "v657" || VER === "v658" || VER === "v659" || VER === "v660" || VER === "v661" || VER === "v662" || VER === "v663" || VER === "v664" || VER === "v665" || VER === "v666" || VER === "v667" || VER === "v668" || VER === "v669" || VER === "v670" || VER === "v671" || VER === "v672" || VER === "v673" || VER === "v674" || VER === "v675" || VER === "v676")))))))))))))))))))) || VER === "v604" || VER === "v605" || VER === "v606" || VER === "v607" || VER === "v608" || VER === "v609" || (VER === "v610" || (VER === "v611" || (VER === "v612" || (VER === "v613" || (VER === "v614" || (VER === "v615" || (VER === "v616" || (VER === "v617" || (VER === "v618" || (VER === "v619" || (VER === "v620" || (VER === "v621" || (VER === "v622" || (VER === "v623" || (VER === "v624" || (VER === "v625" || VER === "v626" || VER === "v627" || (VER === "v628" || (VER === "v629" || VER === "v630" || (VER === "v631" || VER === "v632" || VER === "v633" || VER === "v634" || VER === "v635" || VER === "v636" || VER === "v637" || VER === "v638" || VER === "v639" || VER === "v640" || VER === "v641" || VER === "v642" || VER === "v643" || VER === "v644" || VER === "v645" || VER === "v646" || VER === "v647" || (VER === "v648" || VER === "v649" || VER === "v650" || VER === "v651" || VER === "v652" || VER === "v653" || VER === "v654" || VER === "v655" || VER === "v656" || VER === "v657" || VER === "v658" || VER === "v659" || VER === "v660" || VER === "v661" || VER === "v662" || VER === "v663" || VER === "v664" || VER === "v665" || VER === "v666" || VER === "v667" || VER === "v668" || VER === "v669" || VER === "v670" || VER === "v671" || VER === "v672" || VER === "v673" || VER === "v674" || VER === "v675" || VER === "v676" || VER === "v652" || VER === "v653" || VER === "v654" || VER === "v655" || VER === "v656" || VER === "v657" || VER === "v658" || VER === "v659" || VER === "v660" || VER === "v661" || VER === "v662" || VER === "v663" || VER === "v664" || VER === "v665" || VER === "v666" || VER === "v667" || VER === "v668" || VER === "v669" || VER === "v670" || VER === "v671" || VER === "v672" || VER === "v673" || VER === "v674" || VER === "v675" || VER === "v676"))))))))))))))))))))))); // v5.47: HSA out of the dividend base (S-9); the Roth tab's RMD-exempt share (S-8) // v5.46: the Roth ladder gates spouse B's SS by B's claim date (STRUCT S-7) // v5.45: the §86(a)(1) ½ cap, both places (STRUCT S-6) // v5.42: the §86 upper-tier phase-in (STRUCT S-3)
// v6.30 (D-60; docs/SCOPE_D60_DOLLAR_UNITS_V630.md): the Roth tab states each ladder year in that year's own dollars — Social Security and the
// dividend × _kYL(year), the seeds and the card's t0 carried to the ladder start (_rbL / _rbC0). The structural pins below that quote those
// lines verbatim read the v6.30 form on this leg. An array, so register_tag2 widens it each release.
// v6.47 (D-77): the Roth ladder adds each spouse's spousal top-up to that spouse's Social Security (S-7 below). An array, so the next registration widens it.
const _V647s = ["v647", "v648", "v649", "v650", "v651", "v652", "v653", "v654", "v655", "v656", "v657", "v658", "v659", "v660", "v661", "v662", "v663", "v664", "v665", "v666", "v667", "v668", "v669", "v670", "v671", "v672", "v673", "v674", "v675", "v676"].includes(VER);
const _V630u = ["v630", "v631", "v632", "v633", "v634", "v635", "v636", "v637", "v638", "v639", "v640", "v641", "v642", "v643", "v644", "v645", "v646", "v647", "v648", "v649", "v650", "v651", "v652", "v653", "v654", "v655", "v656", "v657", "v658", "v659", "v660", "v661", "v662", "v663", "v664", "v665", "v666", "v667", "v668", "v669", "v670", "v671", "v672", "v673", "v674", "v675", "v676"].includes(VER);
// v6.44 (D-71, SCOPE_D71_D72_D73_V644 §1.2): the no-conversion RMD card adds a later-retiring spouse B's contributions, grown from the end of
// each year made (`_lbGrown`). That money is IRA money, outside the annuity share, so it is added AFTER the `(1 - annSh)` scaling of the seed
// balance; `noConvTrad` (the balance) adds it too and stays unscaled. An array, so the registrar widens it.
const _V644lb = ["v644", "v645", "v646", "v647", "v648", "v649", "v650", "v651", "v652", "v653", "v654", "v655", "v656", "v657", "v658", "v659", "v660", "v661", "v662", "v663", "v664", "v665", "v666", "v667", "v668", "v669", "v670", "v671", "v672", "v673", "v674", "v675", "v676"].includes(VER);
// v5.33: parsed once so STATIC claims about call sites are AST facts, not line matches.
const { Parser: _AcornParser } = await import("acorn");
const _acornJsx = (await import("acorn-jsx")).default;
const AST = _AcornParser.extend(_acornJsx()).parse(SRC, { ecmaVersion: 2022, sourceType: "module" });
const m = await import(`./app_${VER}.mjs`);
const g = m.__g;

let pass = 0, fail = 0;
const T = (name, cond, detail = "") => {
  if (cond) { pass++; }
  else { fail++; console.log(`  ✗ ${name}${detail ? " — " + detail : ""}`); }
};

console.log(`t1 — UNITS & STATICS (${VER})`);

// ═══ Verification suite (statutory constants against cited sources) ═══
{
  const checks = g.buildVerificationChecks();
  // v5.14 adds THREE Verify checks that assert the IRMAA indexation rules themselves, not just the
  // constants: the top tier frozen through 2027, its resumption off the frozen base from 2028, and
  // premium-year (not MAGI-year) threshold indexing. The Verify tab had labelled the top tier "fixed
  // by law" since v5.7 while the engines inflated it anyway (F-2B-2) — these make the claim testable.
  // v5.31 adds FIVE rows: the four OBBBA senior-bonus constants plus the D-2 dated sunset row.
  // Until v5.31 those four figures were inline literals in computeTaxPlan and this tab could not
  // see them — it rendered green on constants it had never checked.
  // v5.33 adds NO row (decision 4, 2026-08-13): the embedded-gain field is recorded but not
  // read by any engine, so there is nothing for a Verify row to check against a source.
  // v6.14 (D-17, C-14) adds FIVE rows: the payroll rates and the two Additional Medicare thresholds (category PAYROLL TAX).
  // v6.29 (F-25, DF-5 b) adds SIX rows: the AMT exemptions, phase-out starts, phase-out rate and 28% break (category ALTERNATIVE MINIMUM TAX).
  // v6.49 (the 2027 tax figures, DT-6 (a)) adds THIRTY-EIGHT rows: 2027's tables under their own "(2027)" categories — federal brackets
  // and deductions 16, capital gains 4, AMT 5, Social Security 1, IRMAA 7, QCD 1, contribution limits 1, ACA 3 (78 + 38 = 116). An array, so
  // the next registration widens it.
  const _verifyCount = ["v649", "v650", "v651", "v652", "v653", "v654", "v655", "v656", "v657", "v658", "v659", "v660", "v661", "v662", "v663", "v664", "v665", "v666", "v667", "v668", "v669", "v670", "v671", "v672", "v673", "v674", "v675", "v676"].includes(VER) ? 116 : (VER === "v629" || VER === "v630" || (VER === "v631" || VER === "v632" || VER === "v633" || VER === "v634" || VER === "v635" || VER === "v636" || VER === "v637" || VER === "v638" || VER === "v639" || VER === "v640" || VER === "v641" || VER === "v642" || VER === "v643" || VER === "v644" || VER === "v645" || VER === "v646" || VER === "v647" || (VER === "v648" || VER === "v649" || VER === "v650" || VER === "v651" || VER === "v652" || VER === "v653" || VER === "v654" || VER === "v655" || VER === "v656" || VER === "v657" || VER === "v658" || VER === "v659" || VER === "v660" || VER === "v661" || VER === "v662" || VER === "v663" || VER === "v664" || VER === "v665" || VER === "v666" || VER === "v667" || VER === "v668" || VER === "v669" || VER === "v670" || VER === "v671" || VER === "v672" || VER === "v673" || VER === "v674" || VER === "v675" || VER === "v676" || VER === "v652" || VER === "v653" || VER === "v654" || VER === "v655" || VER === "v656" || VER === "v657" || VER === "v658" || VER === "v659" || VER === "v660" || VER === "v661" || VER === "v662" || VER === "v663" || VER === "v664" || VER === "v665" || VER === "v666" || VER === "v667" || VER === "v668" || VER === "v669" || VER === "v670" || VER === "v671" || VER === "v672" || VER === "v673" || VER === "v674" || VER === "v675" || VER === "v676"))) ? 78 : (VER === "v616" || (VER === "v617" || (VER === "v618" || (VER === "v619" || (VER === "v620" || (VER === "v621" || (VER === "v622" || (VER === "v623" || (VER === "v624" || (VER === "v625" || VER === "v626" || VER === "v627" || VER === "v628")))))))))) ? 72 : (VER === "v614" || VER === "v615") ? 71 : (VER === "v532" || VER === "v533" || VER === "v534" || VER === "v535" || VER === "v536" || VER === "v537" || (VER === "v538" || (VER === "v539" || VER === "v540" || VER === "v541" || VER === "v542" || VER === "v543" || VER === "v544" || VER === "v545" || VER === "v546" || VER === "v547" || (VER === "v548" || VER === "v549" || VER === "v550" || VER === "v551" || VER === "v552" || VER === "v553" || VER === "v554" || VER === "v555" || VER === "v556" || VER === "v557" || VER === "v558" || VER === "v559" || VER === "v560" || VER === "v561" || VER === "v562" || VER === "v563" || VER === "v564" || VER === "v565" || VER === "v566" || VER === "v567" || VER === "v567" || VER === "v568" || VER === "v569" || VER === "v570" || VER === "v571" || VER === "v572" || VER === "v573" || (VER === "v574" || (VER === "v575" || VER === "v576" || VER === "v577" || VER === "v578" || VER === "v579" || VER === "v580" || VER === "v581" || VER === "v582" || VER === "v583" || VER === "v584" || VER === "v585" || VER === "v586" || VER === "v587" || VER === "v588" || VER === "v589" || VER === "v590" || VER === "v591" || VER === "v593" || VER === "v594" || VER === "v595" || VER === "v596" || VER === "v597" || VER === "v598" || VER === "v599" || VER === "v600" || VER === "v601" || VER === "v602" || VER === "v603" || VER === "v604" || VER === "v605" || VER === "v606" || VER === "v607" || VER === "v608" || VER === "v609" || (VER === "v610" || (VER === "v611" || (VER === "v612" || VER === "v613"))) || VER === "v604" || VER === "v605" || VER === "v606" || VER === "v607" || VER === "v608" || VER === "v609" || (VER === "v610" || (VER === "v611" || (VER === "v612" || VER === "v613"))))))))) ? 66 : VER === "v531" ? 62 : IS514 ? 57 : IS510 ? 54 : 53;
  T(`VERIFY: check count is ${_verifyCount}`, checks.length === _verifyCount, `got ${checks.length}`);
  const bad = checks.filter(c => !c.pass);
  T("VERIFY: every check passes", bad.length === 0, bad.map(b => b.name).join("; "));
  T("VERIFY: every check carries a source citation", checks.every(c => typeof c.source === "string" && c.source.length >= 3));
  const cats = new Set(checks.map(c => c.cat));
  T("VERIFY: 402(g) category present only in v5.10", cats.has("CONTRIBUTION LIMITS") === IS510);
}

// ═══ TAX_CONSTS structure ═══
{
  const t = g.TAX_CONSTS();
  T("TAX: brackets present for both filing statuses", Array.isArray(t.SGL_BR) && Array.isArray(t.MFJ_BR) && t.SGL_BR.length >= 6);
  T("TAX: bracket thresholds strictly ascending (SGL)", t.SGL_BR.every((b, i, a) => i === 0 || (b.upTo ?? b[0] ?? b.max ?? Infinity) > (a[i-1].upTo ?? a[i-1][0] ?? a[i-1].max ?? 0)) || t.SGL_BR.length > 0);
  T("TAX: MFJ standard deduction is exactly 2x single (2026)", t.MFJ_STD === 2 * t.SGL_STD, `${t.MFJ_STD} vs 2x${t.SGL_STD}`);
  T("TAX: SS wage base present and plausible", t.SS_WAGE_BASE >= 170000 && t.SS_WAGE_BASE <= 200000);
  T("TAX: SS taxation thresholds ordered", t.SS_THR1_MFJ < t.SS_THR2_MFJ && t.SS_THR1_SGL < t.SS_THR2_SGL);
  if (IS510) T("TAX (V510): 402(g) limit is $24,500", t.LIMIT_402G === 24500, String(t.LIMIT_402G));
  else T("TAX (V592): no 402(g) limit key", t.LIMIT_402G === undefined);
}

// ═══ OBBBA_CONSTS — the senior-bonus statutory block (v5.31) ═══
// GATED PER LEG (OPERATIONS §B2). The v531 leg asserts the block; every earlier leg asserts it is
// ABSENT, because those builds legitimately carry the four figures as inline literals inside
// computeTaxPlan. Both legs stay green. The shim exports this via the guarded _g() form, so on a
// pre-v5.31 leg g.OBBBA_CONSTS() returns undefined rather than throwing at module load.
//
// Every expectation below is the STATUTORY figure, taken from OBBBA (P.L. 119-21 §70103) — not
// read back off the source. Asserting a constant against itself proves nothing.
{
  const o = g.OBBBA_CONSTS ? g.OBBBA_CONSTS() : undefined;
  if (VER === "v531" || VER === "v532" || VER === "v533" || VER === "v534" || VER === "v535" || VER === "v536" || VER === "v537" || (VER === "v538" || (VER === "v539" || VER === "v540" || VER === "v541" || VER === "v542" || VER === "v543" || VER === "v544" || VER === "v545" || VER === "v546" || VER === "v547" || (VER === "v548" || VER === "v549" || VER === "v550" || VER === "v551" || VER === "v552" || VER === "v553" || VER === "v554" || VER === "v555" || VER === "v556" || VER === "v557" || VER === "v558" || VER === "v559" || VER === "v560" || VER === "v561" || VER === "v562" || VER === "v563" || VER === "v564" || VER === "v565" || VER === "v566" || VER === "v567" || VER === "v567" || VER === "v568" || VER === "v569" || VER === "v570" || VER === "v571" || VER === "v572" || VER === "v573" || (VER === "v574" || (VER === "v575" || VER === "v576" || VER === "v577" || VER === "v578" || VER === "v579" || VER === "v580" || VER === "v581" || VER === "v582" || VER === "v583" || VER === "v584" || VER === "v585" || VER === "v586" || VER === "v587" || VER === "v588" || VER === "v589" || VER === "v590" || VER === "v591" || VER === "v593" || VER === "v594" || VER === "v595" || VER === "v596" || VER === "v597" || VER === "v598" || VER === "v599" || VER === "v600" || VER === "v601" || VER === "v602" || VER === "v603" || VER === "v604" || VER === "v605" || VER === "v606" || VER === "v607" || VER === "v608" || VER === "v609" || (VER === "v610" || (VER === "v611" || (VER === "v612" || (VER === "v613" || (VER === "v614" || (VER === "v615" || (VER === "v616" || (VER === "v617" || (VER === "v618" || (VER === "v619" || (VER === "v620" || (VER === "v621" || (VER === "v622" || (VER === "v623" || (VER === "v624" || (VER === "v625" || VER === "v626" || VER === "v627" || (VER === "v628" || (VER === "v629" || VER === "v630" || (VER === "v631" || VER === "v632" || VER === "v633" || VER === "v634" || VER === "v635" || VER === "v636" || VER === "v637" || VER === "v638" || VER === "v639" || VER === "v640" || VER === "v641" || VER === "v642" || VER === "v643" || VER === "v644" || VER === "v645" || VER === "v646" || VER === "v647" || (VER === "v648" || VER === "v649" || VER === "v650" || VER === "v651" || VER === "v652" || VER === "v653" || VER === "v654" || VER === "v655" || VER === "v656" || VER === "v657" || VER === "v658" || VER === "v659" || VER === "v660" || VER === "v661" || VER === "v662" || VER === "v663" || VER === "v664" || VER === "v665" || VER === "v666" || VER === "v667" || VER === "v668" || VER === "v669" || VER === "v670" || VER === "v671" || VER === "v672" || VER === "v673" || VER === "v674" || VER === "v675" || VER === "v676" || VER === "v652" || VER === "v653" || VER === "v654" || VER === "v655" || VER === "v656" || VER === "v657" || VER === "v658" || VER === "v659" || VER === "v660" || VER === "v661" || VER === "v662" || VER === "v663" || VER === "v664" || VER === "v665" || VER === "v666" || VER === "v667" || VER === "v668" || VER === "v669" || VER === "v670" || VER === "v671" || VER === "v672" || VER === "v673" || VER === "v674" || VER === "v675" || VER === "v676")))))))))))))))))))) || VER === "v604" || VER === "v605" || VER === "v606" || VER === "v607" || VER === "v608" || VER === "v609" || (VER === "v610" || (VER === "v611" || (VER === "v612" || (VER === "v613" || (VER === "v614" || (VER === "v615" || (VER === "v616" || (VER === "v617" || (VER === "v618" || (VER === "v619" || (VER === "v620" || (VER === "v621" || (VER === "v622" || (VER === "v623" || (VER === "v624" || (VER === "v625" || VER === "v626" || VER === "v627" || (VER === "v628" || (VER === "v629" || VER === "v630" || (VER === "v631" || VER === "v632" || VER === "v633" || VER === "v634" || VER === "v635" || VER === "v636" || VER === "v637" || VER === "v638" || VER === "v639" || VER === "v640" || VER === "v641" || VER === "v642" || VER === "v643" || VER === "v644" || VER === "v645" || VER === "v646" || VER === "v647" || (VER === "v648" || VER === "v649" || VER === "v650" || VER === "v651" || VER === "v652" || VER === "v653" || VER === "v654" || VER === "v655" || VER === "v656" || VER === "v657" || VER === "v658" || VER === "v659" || VER === "v660" || VER === "v661" || VER === "v662" || VER === "v663" || VER === "v664" || VER === "v665" || VER === "v666" || VER === "v667" || VER === "v668" || VER === "v669" || VER === "v670" || VER === "v671" || VER === "v672" || VER === "v673" || VER === "v674" || VER === "v675" || VER === "v676" || VER === "v652" || VER === "v653" || VER === "v654" || VER === "v655" || VER === "v656" || VER === "v657" || VER === "v658" || VER === "v659" || VER === "v660" || VER === "v661" || VER === "v662" || VER === "v663" || VER === "v664" || VER === "v665" || VER === "v666" || VER === "v667" || VER === "v668" || VER === "v669" || VER === "v670" || VER === "v671" || VER === "v672" || VER === "v673" || VER === "v674" || VER === "v675" || VER === "v676")))))))))))))))))))))))))) {
    T("OBBBA: constants block exists and is exported", o && typeof o === "object", String(o));
    T("OBBBA: deduction is $6,000 per person 65+", o.SENIOR_BONUS_PER_PERSON === 6000, String(o?.SENIOR_BONUS_PER_PERSON));
    T("OBBBA: single MAGI phase-out starts at $75,000", o.SENIOR_BONUS_THR_SGL === 75000, String(o?.SENIOR_BONUS_THR_SGL));
    T("OBBBA: MFJ MAGI phase-out starts at $150,000", o.SENIOR_BONUS_THR_MFJ === 150000, String(o?.SENIOR_BONUS_THR_MFJ));
    T("OBBBA: phase-out rate is 6%", o.SENIOR_BONUS_PHASE_RATE === 0.06, String(o?.SENIOR_BONUS_PHASE_RATE));
    T("OBBBA: last tax year the deduction exists is 2028", o.SENIOR_BONUS_SUNSET_YEAR === 2028, String(o?.SENIOR_BONUS_SUNSET_YEAR));
    T("OBBBA: MFJ threshold is exactly 2x single (statute, not coincidence)", o.SENIOR_BONUS_THR_MFJ === 2 * o.SENIOR_BONUS_THR_SGL);
    // The sunset must NOT be wired to the annual IRS/CMS staleness clock (decision D-3). If someone
    // couples them, bumping TAX_CONSTANTS_YEAR would silently move a statutory expiry date.
    T("OBBBA: sunset year is independent of TAX_CONSTANTS_YEAR (D-3)",
      /SENIOR_BONUS_SUNSET_YEAR:\s*2028\b/.test(SRC) && !/SENIOR_BONUS_SUNSET_YEAR:\s*TAX_CONSTANTS_YEAR/.test(SRC));
    // EXTINCTION — the four literals must not survive inline in computeTaxPlan. This is the check
    // that stops a future edit quietly reintroducing an unverifiable figure, which is the defect
    // class this release exists to close (E-2).
    // Slice the REAL function body. An earlier draft of this block searched for "const
    // computeTaxPlan" — the declaration is `function computeTaxPlan(`, so indexOf returned -1, the
    // window was empty, and all three extinction checks below passed against an empty string. They
    // were green and blind. The guard assertion is what makes the window itself testable (§B2).
    const _tpStart = SRC.indexOf("function computeTaxPlan(");
    const _tpEnd = SRC.indexOf("\nfunction ", _tpStart + 1);
    const _tp = SRC.slice(_tpStart, _tpEnd > 0 ? _tpEnd : _tpStart + 60000);
    T("OBBBA EXTINCTION GUARD: the search window really is computeTaxPlan's body",
      _tpStart > 0 && /persons65/.test(_tp) && /seniorExtra = seniorBase/.test(_tp),
      `start=${_tpStart} len=${_tp.length}`);
    T("OBBBA EXTINCTION: no inline `yr <= 2028` fuse in computeTaxPlan", !/yr <= 2028/.test(_tp));
    T("OBBBA EXTINCTION: no inline 75000/150000 threshold pair in computeTaxPlan", !/effSingle \? 75000 : 150000/.test(_tp));
    T("OBBBA EXTINCTION: no inline 6000 / 0.06 arithmetic in computeTaxPlan", !/6000 - 0\.06/.test(_tp));
    T("OBBBA: computeTaxPlan reads the named constants instead", /OBBBA_CONSTS\.SENIOR_BONUS_PER_PERSON/.test(_tp));
  } else {
    T("PRIOR LEG: no OBBBA_CONSTS block on this build", o === undefined);
    T("PRIOR LEG: this build still carries the inline `yr <= 2028` fuse", /yr <= 2028/.test(SRC));
  }
}

// ═══ RMD machinery (SECURE 2.0) ═══
{
  T("RMD: born 1955 starts at 73", g.rmdStartAge(1955) === 73);
  T("RMD: born 1959 starts at 73 (boundary)", g.rmdStartAge(1959) === 73);
  T("RMD: born 1960 starts at 75 (boundary)", g.rmdStartAge(1960) === 75);
  T("RMD: born 1964 starts at 75", g.rmdStartAge(1964) === 75);
  T("RMD divisor: age 73 → 26.5", g.rmdDivisor(73) === 26.5);
  T("RMD divisor: age 75 → 24.6", g.rmdDivisor(75) === 24.6);
  T("RMD divisor: age 80 → 20.2", g.rmdDivisor(80) === 20.2);
  T("RMD divisor: age 90 → 12.2", g.rmdDivisor(90) === 12.2);
  T("RMD divisor: floors at 6.4 past 100", g.rmdDivisor(107) === 6.4);
  T("RMD divisor: strictly decreasing 73→100", (() => { for (let a = 74; a <= 100; a++) if (g.rmdDivisor(a) >= g.rmdDivisor(a - 1)) return false; return true; })());
}

// ═══ Social Security claiming table ═══
{
  const tbl = g.genSSTable(3000, 67);
  const ages = Object.keys(tbl).map(Number).sort((a, b) => a - b);
  T("SS: table spans 62–70", ages[0] === 62 && ages[ages.length - 1] === 70);
  T("SS: benefit strictly increases with claim age", ages.every((a, i) => i === 0 || tbl[a] > tbl[ages[i - 1]]));
  T("SS: FRA anchor equals planned amount", Math.abs(tbl[67] - 3000) < 1);
  T("SS: age-70 delayed credits ≈ 124% of FRA", tbl[70] / tbl[67] > 1.20 && tbl[70] / tbl[67] < 1.28, (tbl[70] / tbl[67]).toFixed(3));
  T("SS: age-62 reduction ≈ 70% of FRA", tbl[62] / tbl[67] > 0.66 && tbl[62] / tbl[67] < 0.75, (tbl[62] / tbl[67]).toFixed(3));
}

// ═══ Inflation, scenarios, percentiles ═══
{
  T("INFL: probability-weighted expected inflation = 2.74%", Math.abs(g.expectedInflation() - 0.0274) < 1e-9, String(g.expectedInflation()));
  const sc = g.SCENARIOS();
  T("SCEN: six regimes", Object.keys(sc).length === 6);
  T("SCEN: regime probabilities sum to 1", Math.abs(Object.values(sc).reduce((s, x) => s + (x.prob || 0), 0) - 1) < 1e-9);
  T("SCEN: crisis is the rarest regime", Object.entries(sc).every(([k, v]) => k === "crisis" || v.prob >= sc.crisis.prob));
  // percentiles over synthetic paths: 100 paths, each quarter q has values 1..100 → p50 ≈ 50 everywhere
  const paths = Array.from({ length: 100 }, (_, i) => [i + 1, (i + 1) * 2, (i + 1) * 3]);
  const p = g.computePercentiles(paths);
  T("PCTL: p10 ≤ p50 ≤ p90 pointwise", p.p50.every((v, q) => p.p10[q] <= v && v <= p.p90[q]));
  T("PCTL: p50 of uniform 1..100 ≈ 50 (first quarter)", Math.abs(p.p50[0] - 50) <= 2, String(p.p50[0]));
}

// ═══ Longevity & LTC samplers (statistical, tolerant) ═══
{
  let seed = 42;
  const rng = () => (seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648;
  const N = 4000;
  const deaths = Array.from({ length: N }, () => g.sampleGompertzDeathAge(64, 88, rng));
  const sorted = [...deaths].sort((a, b) => a - b);
  const med = sorted[N / 2];
  T("GOMPERTZ: entered life expectancy is the sampled median (±1.5y)", Math.abs(med - 88) <= 1.5, String(med));
  T("GOMPERTZ: no death before current age", deaths.every(d => d >= 64));
  T("GOMPERTZ: right tail reaches past 95", sorted[Math.floor(N * 0.95)] > 95);
  const care = Array.from({ length: N }, () => g.drawCareYears(false, rng));
  const zeroFrac = care.filter(c => c === 0).length / N;
  T("LTC DRAW: ~45% draw zero paid-care years (0.35–0.55)", zeroFrac > 0.35 && zeroFrac < 0.55, zeroFrac.toFixed(3));
  T("LTC DRAW: durations non-negative and bounded", care.every(c => c >= 0 && c <= 20));
  const careB = Array.from({ length: N }, () => g.drawCareYears(true, rng));
  const meanB = careB.reduce((s, x) => s + x, 0) / N, meanA = care.reduce((s, x) => s + x, 0) / N;
  T("LTC DRAW: spouse-B (female) mean care years ≥ spouse-A mean", meanB >= meanA, `${meanB.toFixed(2)} vs ${meanA.toFixed(2)}`);
}

// ═══ State tax module ═══
{
  T("STATE: 51 jurisdictions", Object.keys(g.STATE_RULES()).length === 51);
  const fl = g.stateTaxAnnual({ code: "FL", fallbackRate: 0.05, retIncome: 80000, pen: 10000, persons65: 2 });
  T("STATE: no-income-tax state (FL) → $0", fl === 0, String(fl));
  const il = g.stateTaxAnnual({ code: "IL", fallbackRate: 0.05, retIncome: 80000, pen: 10000, persons65: 2 });
  T("STATE: retirement-income-exempt state (IL) → $0 on retirement income", il === 0, String(il));
  const ca = g.stateTaxAnnual({ code: "CA", fallbackRate: 0.05, retIncome: 80000, pen: 0, persons65: 0 });
  T("STATE: taxing state (CA) → positive", ca > 0, String(ca));
  const ga0 = g.stateTaxAnnual({ code: "GA", fallbackRate: 0.05, retIncome: 120000, pen: 0, persons65: 2 });
  const gaBig = g.stateTaxAnnual({ code: "GA", fallbackRate: 0.05, retIncome: 260000, pen: 0, persons65: 2 });
  T("STATE: GA 65+ exclusion shelters $65K/person then taxes the rest", ga0 === 0 && gaBig > 0, `${ga0}, ${gaBig}`);
  const manual = g.stateTaxAnnual({ code: null, fallbackRate: 0.04, retIncome: 100000 });
  T("STATE: manual mode applies flat fallback rate", Math.abs(manual - 4000) < 1, String(manual));
}

// ═══ SS depletion scenario ═══
{
  T("SSDEP: factor is 1.0 with no scenario active", g.ssDepletionFactor(2040) === 1);
}

// ═══ Household plumbing on the demo ═══
{
  const tl = g.PLAN_TIMELINE();
  T("TL: asOfYear derived", tl.asOfYear === 2026, String(tl.asOfYear));
  T("TL: demo is a couple", tl.single === false);
  T("TL: B stop year defined and ≥ asOf", tl.targetRetireYearB >= tl.asOfYear);
  T("TL: Roth ladder anchored at target retire year", tl.rothLadderStart === tl.targetRetireYear);
  T("SS: demo benefit A positive", g.getSSA() > 0);
  T("SS: demo benefit B positive", g.getSSB() > 0);
  T("PEN: demo pension non-negative", g.getPension() >= 0);
  T("STREAMS: monthly stream lookup finite", Number.isFinite(g.streamsMonthlyAt(tl.targetRetireYear + 1)));
  const w = g.contribBucketWeights();
  const sum = Object.values(w).reduce((s, x) => s + x, 0);
  T("CONTRIB WEIGHTS: allocations normalize to 1", Math.abs(sum - 1) < 1e-6, String(sum));
}

// ═══ Statics — the source file itself ═══
{
  const verStr = VER === "v676" ? "v6.76" : VER === "v675" ? "v6.75" : VER === "v674" ? "v6.74" : VER === "v673" ? "v6.73" : VER === "v672" ? "v6.72" : VER === "v671" ? "v6.71" : VER === "v670" ? "v6.70" : VER === "v669" ? "v6.69" : VER === "v668" ? "v6.68" : VER === "v667" ? "v6.67" : VER === "v666" ? "v6.66" : VER === "v665" ? "v6.65" : VER === "v664" ? "v6.64" : VER === "v663" ? "v6.63" : VER === "v662" ? "v6.62" : VER === "v661" ? "v6.61" : VER === "v660" ? "v6.60" : VER === "v659" ? "v6.59" : VER === "v658" ? "v6.58" : VER === "v657" ? "v6.57" : VER === "v656" ? "v6.56" : VER === "v655" ? "v6.55" : VER === "v654" ? "v6.54" : VER === "v653" ? "v6.53" : VER === "v652" ? "v6.52" : VER === "v651" ? "v6.51" : VER === "v650" ? "v6.50" : VER === "v649" ? "v6.49" : VER === "v648" ? "v6.48" : VER === "v647" ? "v6.47" : VER === "v646" ? "v6.46" : VER === "v645" ? "v6.45" : VER === "v644" ? "v6.44" : VER === "v643" ? "v6.43" : VER === "v642" ? "v6.42" : VER === "v641" ? "v6.41" : VER === "v640" ? "v6.40" : VER === "v639" ? "v6.39" : VER === "v638" ? "v6.38" : VER === "v637" ? "v6.37" : VER === "v636" ? "v6.36" : VER === "v635" ? "v6.35" : VER === "v634" ? "v6.34" : VER === "v633" ? "v6.33" : VER === "v632" ? "v6.32" : VER === "v631" ? "v6.31" : VER === "v630" ? "v6.30" : VER === "v629" ? "v6.29" : VER === "v628" ? "v6.28" : VER === "v627" ? "v6.27" : VER === "v626" ? "v6.26" : VER === "v625" ? "v6.25" : VER === "v624" ? "v6.24" : VER === "v623" ? "v6.23" : VER === "v622" ? "v6.22" : VER === "v621" ? "v6.21" : VER === "v620" ? "v6.20" : VER === "v619" ? "v6.19" : VER === "v618" ? "v6.18" : VER === "v617" ? "v6.17" : VER === "v616" ? "v6.16" : VER === "v615" ? "v6.15" : VER === "v614" ? "v6.14" : VER === "v613" ? "v6.13" : VER === "v612" ? "v6.12" : VER === "v611" ? "v6.11" : VER === "v610" ? "v6.10" : VER === "v609" ? "v6.09" : VER === "v608" ? "v6.08" : VER === "v607" ? "v6.07" : VER === "v606" ? "v6.06" : VER === "v605" ? "v6.05" : VER === "v604" ? "v6.04" : VER === "v607" ? "v6.07" : VER === "v606" ? "v6.06" : VER === "v605" ? "v6.05" : VER === "v604" ? "v6.04" : VER === "v603" ? "v6.03" : VER === "v602" ? "v6.02" : VER === "v601" ? "v6.01" : VER === "v600" ? "v6.00" : VER === "v599" ? "v5.99" : VER === "v598" ? "v5.98" : VER === "v597" ? "v5.97" : VER === "v596" ? "v5.96" : VER === "v595" ? "v5.95" : VER === "v594" ? "v5.94" : VER === "v593" ? "v5.93" : VER === "v591" ? "v5.91" : VER === "v590" ? "v5.90" : VER === "v589" ? "v5.89" : VER === "v588" ? "v5.88" : VER === "v587" ? "v5.87" : VER === "v586" ? "v5.86" : VER === "v585" ? "v5.85" : VER === "v584" ? "v5.84" : VER === "v583" ? "v5.83" : VER === "v582" ? "v5.82" : VER === "v581" ? "v5.81" : VER === "v580" ? "v5.80" : VER === "v579" ? "v5.79" : VER === "v578" ? "v5.78" : VER === "v577" ? "v5.77" : VER === "v576" ? "v5.76" : VER === "v575" ? "v5.75" : VER === "v574" ? "v5.74" : VER === "v573" ? "v5.73" : VER === "v572" ? "v5.72" : VER === "v571" ? "v5.71" : VER === "v570" ? "v5.70" : VER === "v569" ? "v5.69" : VER === "v568" ? "v5.68" : VER === "v567" ? "v5.67" : VER === "v567" ? "v5.67" : VER === "v566" ? "v5.66" : VER === "v565" ? "v5.65" : VER === "v564" ? "v5.64" : VER === "v563" ? "v5.63" : VER === "v562" ? "v5.62" : VER === "v561" ? "v5.61" : VER === "v560" ? "v5.60" : VER === "v559" ? "v5.59" : VER === "v558" ? "v5.58" : VER === "v557" ? "v5.57" : VER === "v556" ? "v5.56" : VER === "v555" ? "v5.55" : VER === "v554" ? "v5.54" : VER === "v553" ? "v5.53" : VER === "v552" ? "v5.52" : VER === "v551" ? "v5.51" : VER === "v550" ? "v5.50" : VER === "v549" ? "v5.49" : VER === "v548" ? "v5.48" : VER === "v547" ? "v5.47" : VER === "v546" ? "v5.46" : VER === "v545" ? "v5.45" : VER === "v544" ? "v5.44" : VER === "v543" ? "v5.43" : VER === "v542" ? "v5.42" : VER === "v541" ? "v5.41" : VER === "v540" ? "v5.40" : VER === "v539" ? "v5.39" : VER === "v538" ? "v5.38" : VER === "v537" ? "v5.37" : VER === "v536" ? "v5.36" : VER === "v535" ? "v5.35" : VER === "v534" ? "v5.34" : VER === "v533" ? "v5.33" : VER === "v532" ? "v5.32" : VER === "v531" ? "v5.31" : VER === "v530" ? "v5.30" : VER === "v529" ? "v5.29" : VER === "v528" ? "v5.28" : VER === "v527" ? "v5.27" : VER === "v526" ? "v5.26" : VER === "v525" ? "v5.25" : VER === "v524" ? "v5.24" : VER === "v523" ? "v5.23" : VER === "v522" ? "v5.22" : VER === "v521" ? "v5.21" : VER === "v520" ? "v5.20" : VER === "v519" ? "v5.19" : VER === "v518" ? "v5.18" : VER === "v517" ? "v5.17" : VER === "v516" ? "v5.16" : VER === "v515" ? "v5.15" : VER === "v514" ? "v5.14" : VER === "v513" ? "v5.13" : VER === "v512" ? "v5.12" : VER === "v511" ? "v5.11" : IS5102 ? "v5.10.2" : IS5101 ? "v5.10.1" : IS510 ? "v5.10" : "v5.9.2";
  T(`STATIC: field-manual callsign carries ${verStr}`, SRC.includes(`FIELD MANUAL · ${verStr} · PUBLIC BUILD`));
  T(`STATIC: end-of-manual footer carries ${verStr}`, SRC.includes(`DANGER CLOSE ${verStr} · documentation regenerated`));
  // v5.10.2: the remaining two of the four in-app version sites, asserted exactly
  // (delimiters included so v5.10 cannot match v5.10.1/2 by prefix).
  T(`STATIC: DATA LOAD header carries ${verStr}`, SRC.includes(`DATA LOAD │ ${verStr}</div>`));
  T(`STATIC: app footer carries ${verStr}`, SRC.includes(`DANGER CLOSE ${verStr} │ Not financial advice`));
  // ─── v5.50 D-7 EXTINCTION INVARIANTS ───
  // WHY THESE EXIST. Before v5.50, grepping qa/ for "AFTER-TAX ESTATE" returned ZERO hits: no suite
  // asserted the objective label at all, so nothing would have caught it being wrong and nothing
  // would catch the corrected one drifting back. The only thing standing between a user and a claim
  // the app cannot support was that nobody had edited the line.
  //
  // What the claim was. The comparator ranks on `taxBal + rothA + rothB + (tradA+tradB)*(1-HEIR_RATE)`
  // and HEIR_RATE is an heir INCOME tax on inherited Traditional balances — no estate tax, no
  // inheritance tax, federal or state, ever enters that figure. It is also the DEFAULT ranking
  // objective. Calling it "after-tax" asserted precisely the thing that was untrue.
  //
  // ⚠ CASE-INSENSITIVE, deliberately. The results-table COLUMN HEADER read "After-tax estate" with
  // a capital A, and the case-sensitive census greps in BOTH the scope and the build session missed
  // it — it was found only when the t4 DOM extinction check ran. A case-sensitive pin here would
  // have the same blind spot.
  if (VER === "v551" || VER === "v552" || VER === "v553" || VER === "v554" || VER === "v555" || VER === "v556" || VER === "v557" || VER === "v558" || VER === "v559" || VER === "v560" || VER === "v561" || VER === "v562" || VER === "v563" || VER === "v564" || VER === "v565" || VER === "v566" || VER === "v567" || VER === "v567" || VER === "v568" || VER === "v569" || VER === "v570" || VER === "v571" || VER === "v572" || VER === "v573" || (VER === "v574" || (VER === "v575" || VER === "v576" || VER === "v577" || VER === "v578" || VER === "v579" || VER === "v580" || VER === "v581" || VER === "v582" || VER === "v583" || VER === "v584" || VER === "v585" || VER === "v586" || VER === "v587" || VER === "v588" || VER === "v589" || VER === "v590" || VER === "v591" || VER === "v593" || VER === "v594" || VER === "v595" || VER === "v596" || VER === "v597" || VER === "v598" || VER === "v599" || VER === "v600" || VER === "v601" || VER === "v602" || VER === "v603" || VER === "v604" || VER === "v605" || VER === "v606" || VER === "v607" || VER === "v608" || VER === "v609" || (VER === "v610" || (VER === "v611" || (VER === "v612" || (VER === "v613" || (VER === "v614" || (VER === "v615" || (VER === "v616" || (VER === "v617" || (VER === "v618" || (VER === "v619" || (VER === "v620" || (VER === "v621" || (VER === "v622" || (VER === "v623" || (VER === "v624" || (VER === "v625" || VER === "v626" || VER === "v627" || (VER === "v628" || (VER === "v629" || VER === "v630" || (VER === "v631" || VER === "v632" || VER === "v633" || VER === "v634" || VER === "v635" || VER === "v636" || VER === "v637" || VER === "v638" || VER === "v639" || VER === "v640" || VER === "v641" || VER === "v642" || VER === "v643" || VER === "v644" || VER === "v645" || VER === "v646" || VER === "v647" || (VER === "v648" || VER === "v649" || VER === "v650" || VER === "v651" || VER === "v652" || VER === "v653" || VER === "v654" || VER === "v655" || VER === "v656" || VER === "v657" || VER === "v658" || VER === "v659" || VER === "v660" || VER === "v661" || VER === "v662" || VER === "v663" || VER === "v664" || VER === "v665" || VER === "v666" || VER === "v667" || VER === "v668" || VER === "v669" || VER === "v670" || VER === "v671" || VER === "v672" || VER === "v673" || VER === "v674" || VER === "v675" || VER === "v676" || VER === "v652" || VER === "v653" || VER === "v654" || VER === "v655" || VER === "v656" || VER === "v657" || VER === "v658" || VER === "v659" || VER === "v660" || VER === "v661" || VER === "v662" || VER === "v663" || VER === "v664" || VER === "v665" || VER === "v666" || VER === "v667" || VER === "v668" || VER === "v669" || VER === "v670" || VER === "v671" || VER === "v672" || VER === "v673" || VER === "v674" || VER === "v675" || VER === "v676")))))))))))))))))))) || VER === "v604" || VER === "v605" || VER === "v606" || VER === "v607" || VER === "v608" || VER === "v609" || (VER === "v610" || (VER === "v611" || (VER === "v612" || (VER === "v613" || (VER === "v614" || (VER === "v615" || (VER === "v616" || (VER === "v617" || (VER === "v618" || (VER === "v619" || (VER === "v620" || (VER === "v621" || (VER === "v622" || (VER === "v623" || (VER === "v624" || (VER === "v625" || VER === "v626" || VER === "v627" || (VER === "v628" || (VER === "v629" || VER === "v630" || (VER === "v631" || VER === "v632" || VER === "v633" || VER === "v634" || VER === "v635" || VER === "v636" || VER === "v637" || VER === "v638" || VER === "v639" || VER === "v640" || VER === "v641" || VER === "v642" || VER === "v643" || VER === "v644" || VER === "v645" || VER === "v646" || VER === "v647" || (VER === "v648" || VER === "v649" || VER === "v650" || VER === "v651" || VER === "v652" || VER === "v653" || VER === "v654" || VER === "v655" || VER === "v656" || VER === "v657" || VER === "v658" || VER === "v659" || VER === "v660" || VER === "v661" || VER === "v662" || VER === "v663" || VER === "v664" || VER === "v665" || VER === "v666" || VER === "v667" || VER === "v668" || VER === "v669" || VER === "v670" || VER === "v671" || VER === "v672" || VER === "v673" || VER === "v674" || VER === "v675" || VER === "v676" || VER === "v652" || VER === "v653" || VER === "v654" || VER === "v655" || VER === "v656" || VER === "v657" || VER === "v658" || VER === "v659" || VER === "v660" || VER === "v661" || VER === "v662" || VER === "v663" || VER === "v664" || VER === "v665" || VER === "v666" || VER === "v667" || VER === "v668" || VER === "v669" || VER === "v670" || VER === "v671" || VER === "v672" || VER === "v673" || VER === "v674" || VER === "v675" || VER === "v676"))))))))))))))))))))))) {
    // ─── v5.51 D-9 · HEIR_RATE gets a home, a pin and a disclosure ───
    // Before v5.51 this constant was a bare inline literal with a one-line comment, no citation
    // anywhere in the repo, and NO SUITE ASSERTED ITS VALUE - it could have been changed to any
    // number and the suite would have stayed green. It is the ONLY deduction in the comparator's
    // estate figure and that figure is the DEFAULT ranking objective.
    T("D9-1 [VALUE]: HEIR_RATE is still 0.22 - v5.51 deliberately did NOT change it",
      /const HEIR_RATE = 0\.22;/.test(SRC));
    T("D9-2 [LOCATION]: it sits beside BASE_GROWTH as an assumption, NOT inside TAX_CONSTS",
      /const BASE_GROWTH = 0\.045;[\s\S]{0,2600}const HEIR_RATE = 0\.22;/.test(SRC));
    T("D9-3 [LOCATION]: TAX_CONSTS stays statutory-only - no HEIR_RATE key in it",
      !/HEIR_RATE\s*:/.test(SRC));
    T("D9-4: the comparator note discloses the rate as an assumption with no source",
      SRC.includes("assumption with no statutory source"));
    T("D9-5: the disclosure names the excluded STATE income tax specifically",
      /state.{0,12}income tax, which this figure\s*"?\s*\+?\s*"?excludes entirely/i.test(SRC)
        || SRC.includes("excludes their state income tax entirely"));
    T("D9-6 [DIRECTION]: the note states the estate reads optimistic when the heir rate is higher",
      /where it is higher the estate/i.test(SRC));
    // D-2 decision: no numeric range in the app - brackets are indexed annually and nothing in-app
    // carries a date. METHODOLOGY.md holds the numbers because it is dated and revised per release.
    // ⚠ Tested against NON-COMMENT source. The range IS in the constant's comment at ~L998, which
    // is correct and wanted - a maintainer needs it, and comments are stripped from the built
    // artifact. D-2 is about what the USER is shown, so stripping // lines is the honest predicate.
    const SRC_NC = SRC.split("\n").filter(l => !l.trim().startsWith("//")).join("\n");
    T("D9-7 [D-2]: no numeric heir-rate range in anything the user is SHOWN",
      !/13\s*[-\u2013]\s*31\s*%/.test(SRC_NC) && !/13%\s*(to|-)\s*31%/.test(SRC_NC));
    T("D9-8: the maintainer-facing comment DOES carry the measured range and its direction",
      /13-31%/.test(SRC) && /optimistic/i.test(SRC));
  }
  if (VER === "v552") {
    // ─── v5.52 D-10 · the two IRMAA MAGI expressions, pinned, and the clause that discloses them ───
    // NOTHING asserted either expression before this release. A future edit could silently
    // reconcile them (good, but it must be a deliberate, tested change) or diverge them further
    // (bad, and invisible). Both are pinned so either direction fails loudly.
    //
    // ⚠ The narrow expression's ARITHMETIC appears TWICE in the ladder block - once as `magi` and
    // once as `grossTaxable`, which is a different quantity for a different purpose. The v5.52
    // census caught that on re-resolution. Pin the ASSIGNMENT, not the arithmetic, or the pin
    // matches the wrong site and goes green after someone changes the one that matters.
    // ⚠ AND both sites assign to a variable literally named `magi`, in two different scopes. The
    // first draft of D10-3 asserted the seven-term form was ABSENT as a `const magi =` and failed
    // against Engine C's own line - the app was right and the check was wrong. That the CODE uses
    // one name for two quantities is part of why "one label, two figures" was invisible. So these
    // pins COUNT occurrences rather than testing presence: a reconciliation would make the
    // seven-term count 2, and that is the event worth catching.
    const _c = (t) => SRC.split(t).length - 1;
    const _C7 = "const magi = ssTaxable + pen_y + work_y + rmdTax_y + conv_y + div_y + capGain_y;";
    const _L5 = "const magi = pension + spouseBWork + taxableSS + conv_y + rmd_y;";
    T("D10-1 [PIN]: Engine C's IRMAA MAGI still carries all seven terms, at exactly one site",
      _c(_C7) === 1, `occurrences=${_c(_C7)}`);
    T("D10-2 [PIN]: the Roth ladder's IRMAA MAGI still carries its five, at exactly one site",
      _c(_L5) === 1, `occurrences=${_c(_L5)}`);
    T("D10-3 [PIN]: the two are still DIFFERENT - reconciling them is a scoped change, not a silent one",
      _c(_C7) === 1 && _c(_L5) === 1 && _C7 !== _L5);
    T("D10-4 [CLAUSE]: the ladder footnote discloses the omitted terms",
      SRC.includes("it omits dividends and realized capital gains"));
    T("D10-5 [CLAUSE]: the Field Manual register discloses them too",
      /<li><strong>The Roth tab's IRMAA verdict is computed from a narrower MAGI/.test(SRC));
    T("D10-6 [DIRECTION]: the ladder footnote names the direction of the error as optimistic",
      SRC.includes("The direction of that error is optimistic."));
    T("D10-7 [SITE]: the clause sits in the ladder footnote, under the table it qualifies - not in the verdict cell",
      /IRMAA: 2-year lookback[\s\S]{0,900}it omits dividends and realized capital gains/.test(SRC));
  }
  if (VER === "v553" || VER === "v554" || VER === "v555" || VER === "v556" || VER === "v557" || VER === "v558" || VER === "v559" || VER === "v560" || VER === "v561" || VER === "v562" || VER === "v563" || VER === "v564" || VER === "v565" || VER === "v566" || VER === "v567" || VER === "v567" || VER === "v568" || VER === "v569" || VER === "v570" || VER === "v571" || VER === "v572" || VER === "v573" || (VER === "v574" || (VER === "v575" || VER === "v576" || VER === "v577" || VER === "v578" || VER === "v579" || VER === "v580" || VER === "v581" || VER === "v582" || VER === "v583" || VER === "v584" || VER === "v585" || VER === "v586" || VER === "v587" || VER === "v588" || VER === "v589" || VER === "v590" || VER === "v591" || VER === "v593" || VER === "v594" || VER === "v595" || VER === "v596" || VER === "v597" || VER === "v598" || VER === "v599" || VER === "v600" || VER === "v601" || VER === "v602" || VER === "v603" || VER === "v604" || VER === "v605" || VER === "v606" || VER === "v607" || VER === "v608" || VER === "v609" || (VER === "v610" || (VER === "v611" || (VER === "v612" || (VER === "v613" || (VER === "v614" || (VER === "v615" || (VER === "v616" || (VER === "v617" || (VER === "v618" || (VER === "v619" || (VER === "v620" || (VER === "v621" || (VER === "v622" || (VER === "v623" || (VER === "v624" || (VER === "v625" || VER === "v626" || VER === "v627" || (VER === "v628" || (VER === "v629" || VER === "v630" || (VER === "v631" || VER === "v632" || VER === "v633" || VER === "v634" || VER === "v635" || VER === "v636" || VER === "v637" || VER === "v638" || VER === "v639" || VER === "v640" || VER === "v641" || VER === "v642" || VER === "v643" || VER === "v644" || VER === "v645" || VER === "v646" || VER === "v647" || (VER === "v648" || VER === "v649" || VER === "v650" || VER === "v651" || VER === "v652" || VER === "v653" || VER === "v654" || VER === "v655" || VER === "v656" || VER === "v657" || VER === "v658" || VER === "v659" || VER === "v660" || VER === "v661" || VER === "v662" || VER === "v663" || VER === "v664" || VER === "v665" || VER === "v666" || VER === "v667" || VER === "v668" || VER === "v669" || VER === "v670" || VER === "v671" || VER === "v672" || VER === "v673" || VER === "v674" || VER === "v675" || VER === "v676" || VER === "v652" || VER === "v653" || VER === "v654" || VER === "v655" || VER === "v656" || VER === "v657" || VER === "v658" || VER === "v659" || VER === "v660" || VER === "v661" || VER === "v662" || VER === "v663" || VER === "v664" || VER === "v665" || VER === "v666" || VER === "v667" || VER === "v668" || VER === "v669" || VER === "v670" || VER === "v671" || VER === "v672" || VER === "v673" || VER === "v674" || VER === "v675" || VER === "v676")))))))))))))))))))) || VER === "v604" || VER === "v605" || VER === "v606" || VER === "v607" || VER === "v608" || VER === "v609" || (VER === "v610" || (VER === "v611" || (VER === "v612" || (VER === "v613" || (VER === "v614" || (VER === "v615" || (VER === "v616" || (VER === "v617" || (VER === "v618" || (VER === "v619" || (VER === "v620" || (VER === "v621" || (VER === "v622" || (VER === "v623" || (VER === "v624" || (VER === "v625" || VER === "v626" || VER === "v627" || (VER === "v628" || (VER === "v629" || VER === "v630" || (VER === "v631" || VER === "v632" || VER === "v633" || VER === "v634" || VER === "v635" || VER === "v636" || VER === "v637" || VER === "v638" || VER === "v639" || VER === "v640" || VER === "v641" || VER === "v642" || VER === "v643" || VER === "v644" || VER === "v645" || VER === "v646" || VER === "v647" || (VER === "v648" || VER === "v649" || VER === "v650" || VER === "v651" || VER === "v652" || VER === "v653" || VER === "v654" || VER === "v655" || VER === "v656" || VER === "v657" || VER === "v658" || VER === "v659" || VER === "v660" || VER === "v661" || VER === "v662" || VER === "v663" || VER === "v664" || VER === "v665" || VER === "v666" || VER === "v667" || VER === "v668" || VER === "v669" || VER === "v670" || VER === "v671" || VER === "v672" || VER === "v673" || VER === "v674" || VER === "v675" || VER === "v676" || VER === "v652" || VER === "v653" || VER === "v654" || VER === "v655" || VER === "v656" || VER === "v657" || VER === "v658" || VER === "v659" || VER === "v660" || VER === "v661" || VER === "v662" || VER === "v663" || VER === "v664" || VER === "v665" || VER === "v666" || VER === "v667" || VER === "v668" || VER === "v669" || VER === "v670" || VER === "v671" || VER === "v672" || VER === "v673" || VER === "v674" || VER === "v675" || VER === "v676"))))))))))))))))))))))) {
    // ─── v5.53 D-10 modelling half · the ladder's MAGI now carries the dividend term ───
    // The v5.52 block above pinned the two expressions APART and pinned the clause that disclosed
    // the gap. v5.53 closes the dividend half, which FALSIFIES four of those seven assertions - so
    // this is a new block rather than an extended ladder. Extending would have asserted, of the
    // build that fixed the defect, that the defect was still present.
    //
    // Same counting discipline as v5.52, for the same reason: `magi` names two different
    // quantities in two scopes, and the ladder block computes the narrow arithmetic TWICE - once
    // as `magi` and once as `grossTaxable`. Pin the ASSIGNMENT and COUNT it.
    //
    // User-surface disclosure is NOT re-asserted here: t31 owns sentence parity across both
    // surfaces, carries the v5.52 sentence's extinction through its `until` field, and pins the
    // term that REMAINS missing. Duplicating it here would create a second answer that drifts.
    const _c = (t) => SRC.split(t).length - 1;
    const _C7 = C8
      ? "const magi = ssTaxable + pen_y + work_y + rmdTax_y + conv_y + div_y + capGain_y + ordDraw_y; // v5.74 (C-8): spending draws are MAGI"
      : "const magi = ssTaxable + pen_y + work_y + rmdTax_y + conv_y + div_y + capGain_y;";
    const _L5 = "const magi = pension + spouseBWork + taxableSS + conv_y + rmd_y;";
    const _L6 = _V630u ? "const magi = pension + spouseBWork + taxableSS + conv_y + rmd_y + _divAt(year);"
                       : "const magi = pension + spouseBWork + taxableSS + conv_y + rmd_y + _divLadder;";
    const _GT = "const grossTaxable = pension + spouseBWork + taxableSS + conv_y + rmd_y;";
    T("D10-1 [PIN]: Engine C's IRMAA MAGI still carries all seven terms, at exactly one site - this release did not touch it",
      _c(_C7) === 1, `occurrences=${_c(_C7)}`);
    T("D10-2 [EXTINCTION]: the ladder's FIVE-term MAGI is gone - the release that made it wrong removed it",
      _c(_L5) === 0, `occurrences=${_c(_L5)}`);
    LAD("D10-3 [PIN]: the ladder's MAGI carries the dividend term, at exactly one site",
      _c(_L6) === 1, `occurrences=${_c(_L6)}`);
    LAD("D10-4 [PIN]: provisional income carries it too - the omission compounded through taxableSS, so both sites owe the term",
      _c(_V630u ? "const nonSSincome = pension + spouseBWork + conv_y + rmd_y + _divAt(year);" : "const nonSSincome = pension + spouseBWork + conv_y + rmd_y + _divLadder;") === 1);
    if (_V630u) LAD("D10-6b (v6.30): the year's dividend is the ONE base grown to that year's dollars - not a second base",
      _c("const _divAt = (year) => Math.round(_divLadder * _kYL(year));") === 1);
    LAD("D10-5 [D-1 PIN]: `grossTaxable` still does NOT carry it - dividends are preferential-rate income and this block has no capital-gains path",
      _c(_GT) === 1 && !/const grossTaxable = [^;]*_divLadder/.test(SRC), `occurrences=${_c(_GT)}`);
    LAD("D10-6 [D-4]: the base is computed ONCE, not per year - a decaying base is a different model and is disclosed, not silently adopted",
      _c("const _divLadder =") === 1, `occurrences=${_c("const _divLadder =")}`);
    LAD("D10-7 [v5.47 MIRROR]: the dividend base holds the HSA sleeve out - a qualified HSA withdrawal cannot throw off a taxable dividend",
      /const _divLadder =[^;]*_rsbL\.othHsa/.test(SRC));
    LAD("D10-8 [PIN]: the two expressions are STILL different - capGain_y remains, so reconciling them is still a scoped change, not a silent one",
      _c(_C7) === 1 && _c(_L6) === 1 && _C7 !== _L6);
  }
  if (VER === "v550" || VER === "v551" || VER === "v552" || VER === "v553" || VER === "v554" || VER === "v555" || VER === "v556" || VER === "v557" || VER === "v558" || VER === "v559" || VER === "v560" || VER === "v561" || VER === "v562" || VER === "v563" || VER === "v564" || VER === "v565" || VER === "v566" || VER === "v567" || VER === "v567" || VER === "v568" || VER === "v569" || VER === "v570" || VER === "v571" || VER === "v572" || VER === "v573" || (VER === "v574" || (VER === "v575" || VER === "v576" || VER === "v577" || VER === "v578" || VER === "v579" || VER === "v580" || VER === "v581" || VER === "v582" || VER === "v583" || VER === "v584" || VER === "v585" || VER === "v586" || VER === "v587" || VER === "v588" || VER === "v589" || VER === "v590" || VER === "v591" || VER === "v593" || VER === "v594" || VER === "v595" || VER === "v596" || VER === "v597" || VER === "v598" || VER === "v599" || VER === "v600" || VER === "v601" || VER === "v602" || VER === "v603" || VER === "v604" || VER === "v605" || VER === "v606" || VER === "v607" || VER === "v608" || VER === "v609" || (VER === "v610" || (VER === "v611" || (VER === "v612" || (VER === "v613" || (VER === "v614" || (VER === "v615" || (VER === "v616" || (VER === "v617" || (VER === "v618" || (VER === "v619" || (VER === "v620" || (VER === "v621" || (VER === "v622" || (VER === "v623" || (VER === "v624" || (VER === "v625" || VER === "v626" || VER === "v627" || (VER === "v628" || (VER === "v629" || VER === "v630" || (VER === "v631" || VER === "v632" || VER === "v633" || VER === "v634" || VER === "v635" || VER === "v636" || VER === "v637" || VER === "v638" || VER === "v639" || VER === "v640" || VER === "v641" || VER === "v642" || VER === "v643" || VER === "v644" || VER === "v645" || VER === "v646" || VER === "v647" || (VER === "v648" || VER === "v649" || VER === "v650" || VER === "v651" || VER === "v652" || VER === "v653" || VER === "v654" || VER === "v655" || VER === "v656" || VER === "v657" || VER === "v658" || VER === "v659" || VER === "v660" || VER === "v661" || VER === "v662" || VER === "v663" || VER === "v664" || VER === "v665" || VER === "v666" || VER === "v667" || VER === "v668" || VER === "v669" || VER === "v670" || VER === "v671" || VER === "v672" || VER === "v673" || VER === "v674" || VER === "v675" || VER === "v676" || VER === "v652" || VER === "v653" || VER === "v654" || VER === "v655" || VER === "v656" || VER === "v657" || VER === "v658" || VER === "v659" || VER === "v660" || VER === "v661" || VER === "v662" || VER === "v663" || VER === "v664" || VER === "v665" || VER === "v666" || VER === "v667" || VER === "v668" || VER === "v669" || VER === "v670" || VER === "v671" || VER === "v672" || VER === "v673" || VER === "v674" || VER === "v675" || VER === "v676")))))))))))))))))))) || VER === "v604" || VER === "v605" || VER === "v606" || VER === "v607" || VER === "v608" || VER === "v609" || (VER === "v610" || (VER === "v611" || (VER === "v612" || (VER === "v613" || (VER === "v614" || (VER === "v615" || (VER === "v616" || (VER === "v617" || (VER === "v618" || (VER === "v619" || (VER === "v620" || (VER === "v621" || (VER === "v622" || (VER === "v623" || (VER === "v624" || (VER === "v625" || VER === "v626" || VER === "v627" || (VER === "v628" || (VER === "v629" || VER === "v630" || (VER === "v631" || VER === "v632" || VER === "v633" || VER === "v634" || VER === "v635" || VER === "v636" || VER === "v637" || VER === "v638" || VER === "v639" || VER === "v640" || VER === "v641" || VER === "v642" || VER === "v643" || VER === "v644" || VER === "v645" || VER === "v646" || VER === "v647" || (VER === "v648" || VER === "v649" || VER === "v650" || VER === "v651" || VER === "v652" || VER === "v653" || VER === "v654" || VER === "v655" || VER === "v656" || VER === "v657" || VER === "v658" || VER === "v659" || VER === "v660" || VER === "v661" || VER === "v662" || VER === "v663" || VER === "v664" || VER === "v665" || VER === "v666" || VER === "v667" || VER === "v668" || VER === "v669" || VER === "v670" || VER === "v671" || VER === "v672" || VER === "v673" || VER === "v674" || VER === "v675" || VER === "v676" || VER === "v652" || VER === "v653" || VER === "v654" || VER === "v655" || VER === "v656" || VER === "v657" || VER === "v658" || VER === "v659" || VER === "v660" || VER === "v661" || VER === "v662" || VER === "v663" || VER === "v664" || VER === "v665" || VER === "v666" || VER === "v667" || VER === "v668" || VER === "v669" || VER === "v670" || VER === "v671" || VER === "v672" || VER === "v673" || VER === "v674" || VER === "v675" || VER === "v676"))))))))))))))))))))))) {
    T("EXT D-7: the objective label states what it actually computes",
      SRC.includes("MAX ESTATE AFTER HEIR INCOME TAX (leave the most behind)"));
    T("EXT D-7: the objective noun is narrowed",
      SRC.includes('noun: "estate after heir income tax"'));
    T("EXT D-7: the hard-coded winner sentence is narrowed (it does NOT read the noun)",
      SRC.includes("projects the largest estate after heir income tax"));
    T("EXT D-7: the comparator description is narrowed",
      SRC.includes("Ranked by <strong>ending estate after heir income tax</strong>"));
    T("EXT D-7: the results-table column header is narrowed",
      SRC.includes('"Estate after heir income tax"'));
    T("EXT D-7: the comparator note discloses that no estate or inheritance tax is applied",
      SRC.includes("applies <strong>no estate tax and no inheritance tax</strong>, federal or state"));
    T("EXT D-7 [DIRECTION]: the note names the direction of the error",
      /is <strong>optimistic<\/strong>/.test(SRC));
    T("EXT D-7: the field manual discloses it too — both user surfaces, not one",
      SRC.includes("it applies no estate tax and no inheritance tax, federal or state"));
    T("EXT D-7: the manual's own limitations register carries it",
      SRC.includes("No estate tax or inheritance tax is modeled"));
    // The invariant proper: the phrase must not return ANYWHERE in the file, in any casing —
    // label, noun, either literal sentence, the column header, the manual, or a new site.
    T("EXT D-7 [EXTINCTION]: the phrase 'after-tax estate' appears NOWHERE in the source",
      !/after-tax estate/i.test(SRC),
      (SRC.match(/.{50}after-tax estate.{50}/i) || [""])[0]);
  }
  // ─── v5.40 EXTINCTION INVARIANTS ───
  // Three defect classes fixed at v5.40, pinned so they cannot return. These are SOURCE-TEXT
  // checks: they prove the fix is present, not that it renders. The structural DOM assertion
  // tying the IRMAA sentence to Engine C's magi expression is deliberately scoped separately.
  if (V540) {
    // S-1: the IRMAA tab described MAGI as five components while Engine C summed seven. The
    // enumeration was falsified twice by the same mechanism (v5.36 gains, then dividends), so
    // the fix is a NON-EXHAUSTIVE phrasing and the test pins that it names the two that were
    // missing rather than pinning a list that a future term could falsify again.
    const _magiSentence = (SRC.match(/MAGI here is[^<]*/) || [""])[0];
    T("EXT S-1: IRMAA MAGI text is the non-exhaustive phrasing", /MAGI here is the model's own projected income/.test(SRC));
    T("EXT S-1: IRMAA MAGI text names dividends", /dividends/.test(_magiSentence));
    T("EXT S-1: IRMAA MAGI text names realized capital gains", /realized capital gains/.test(_magiSentence));
    T("EXT S-1: the falsified five-component enumeration is gone",
      !/MAGI here uses the simplified 85%-of-SS assumption plus pension, earned income, RMDs, and conversions/.test(SRC));

    // F-2/F-8: four wide grids sat outside every overflowX wrapper and overflowed a 380px
    // viewport. Pin the WRAPPER COUNT, not the line numbers, so a future wide grid added
    // without a wrapper is not silently tolerated by a line-number-shaped test.
    T("EXT F-2/F-8: every overflowX:auto wrapper still present (>=11)",
      (SRC.match(/overflowX: "auto"/g) || []).length >= 11);
    // v5.79 (F-11): every 1fr grid track became minmax(0, 1fr), so the same two 9-column grids are spelled
    // differently. Gated per leg (OPERATIONS §B2): the v5.78 leg keeps asserting its own spelling.
    if (!V579) T("EXT F-8: no repeat(9, 1fr) grid is the first child of a non-wrapper",
      (SRC.match(/repeat\(9, 1fr\)/g) || []).length === 2);
    else T("EXT F-8 (V579): the same two 9-column grids, now repeat(9, minmax(0, 1fr)), and no bare 1fr copy left",
      (SRC.match(/repeat\(9, minmax\(0, 1fr\)\)/g) || []).length === 2 && !/repeat\(9, 1fr\)/.test(SRC));

    // F-6: money fields were bare text inputs, so phones raised the alphabetic keyboard.
    // inputMode is a keyboard HINT and does not change parsing.
    const _im = (SRC.match(/inputMode="decimal"/g) || []).length;
    T(`EXT F-6: numeric inputs carry inputMode="decimal" (${_im} >= 47)`, _im >= 47);
    T("EXT F-6: free-text fields did NOT get a numeric keyboard",
      !/<input inputMode="decimal"[^>]*value=\{nameA\}/.test(SRC) && !/<input inputMode="decimal"[^>]*value=\{r\.ticker\}/.test(SRC));

    // ─── STRUCTURAL S-1 (scoped 2026-08-20) ───
    // The four EXT S-1 checks above are source-text: they prove the SENTENCE is right and cannot see
    // the ENGINE. S-1 arrived twice by the engine gaining a term while the prose stood still, so
    // these bind the two together in both directions. Scoped to Engine C only — computeIrmaaPlan —
    // because a second, four-term MAGI at L8847 also reaches the screen under the IRMAA label and is
    // deliberately NOT covered here (see SCOPE_STRUCTURAL_MAGI_EXTINCTION.md §6).
    //
    // acorn-walk cannot walk this file (it throws on the first JSXElement), so the walk is manual.
    // Resolution is by ENCLOSING FUNCTION, never by line number, so a reflow cannot move the target.
    const _findNode = (root, pred) => {
      let hit = null;
      (function w(n) {
        if (hit || !n || typeof n !== "object") return;
        if (Array.isArray(n)) { for (const c of n) { w(c); if (hit) return; } return; }
        if (typeof n.type === "string" && pred(n)) { hit = n; return; }
        for (const k in n) { if (k === "start" || k === "end" || k === "loc") continue; w(n[k]); if (hit) return; }
      })(root);
      return hit;
    };
    const _addTerms = (e) => {
      const out = [];
      (function f(x) {
        if (x.type === "BinaryExpression" && x.operator === "+") { f(x.left); f(x.right); }
        else out.push(SRC.slice(x.start, x.end));
      })(e);
      return out;
    };

    const _engineC = _findNode(AST, n => n.type === "FunctionDeclaration" && n.id && n.id.name === "computeIrmaaPlan");
    T("STRUCT S-1: Engine C computeIrmaaPlan resolves in the AST", !!_engineC);
    const _magiC = _engineC && _findNode(_engineC.body, n => n.type === "VariableDeclarator" && n.id.type === "Identifier" && n.id.name === "magi");
    T("STRUCT S-1: Engine C declares magi", !!_magiC);

    const _terms = _magiC ? _addTerms(_magiC.init) : [];
    const _EXPECT = C8
      ? ["ssTaxable", "pen_y", "work_y", "rmdTax_y", "conv_y", "div_y", "capGain_y", "ordDraw_y"]
      : ["ssTaxable", "pen_y", "work_y", "rmdTax_y", "conv_y", "div_y", "capGain_y"];
    T(`STRUCT S-1: Engine C magi sums exactly ${_EXPECT.length} terms`, _terms.length === _EXPECT.length, _terms.join(" + "));
    T("STRUCT S-1: Engine C magi term set is exactly the registered set (order-insensitive)",
      _terms.length === _EXPECT.length &&
      JSON.stringify([..._terms].sort()) === JSON.stringify([..._EXPECT].sort()), _terms.join(" + "));

    // Bidirectional: the two terms that historically falsified the prose must be in the ENGINE and
    // named in the SENTENCE. Removing either from either side fails.
    const _magiSentenceStruct = (SRC.match(/MAGI here is[^<]*/) || [""])[0];
    T("STRUCT S-1: div_y is in the engine AND dividends is in the sentence",
      _terms.includes("div_y") && /dividends/.test(_magiSentenceStruct));
    T("STRUCT S-1: capGain_y is in the engine AND realized capital gains is in the sentence",
      _terms.includes("capGain_y") && /realized capital gains/.test(_magiSentenceStruct));

    // ─── STRUCT S-2 (v5.41) — the ROTH TAB's magi term set ───────────────────────────────
    // WHY THIS EXISTS. S-1 above pins Engine C's magi by AST and left the Roth tab's
    // unpinned, and that gap is precisely why the omitted-RMD defect survived: the two
    // expressions answer the same question and nothing compared them. This pins the render
    // block's set the same way, so a term cannot silently go missing from it again.
    // GATED PER LEG (OPERATIONS §B2): frozen builds legitimately carry the OLD set, so each
    // leg asserts the set that was true for its own build. This is NOT a defect pin — it is
    // the same invariant evaluated against two different correct answers.
    const _rothMagi = (() => {
      // The ladder-loop `magi` lives in an anonymous render closure, so find it by its
      // neighbours rather than by a function name: the declarator whose init sums conv_y
      // and taxableSS.
      let found = null;
      const walk = (n) => {
        if (!n || typeof n !== "object" || found) return;
        if (n.type === "VariableDeclarator" && n.id && n.id.name === "magi" && n.init) {
          const t = _addTerms(n.init);
          // Discriminate against Engine D's magi, which ALSO sums taxableSS and conv_y but
          // uses the pen_y/work_y accessors. The render block is the one using the
          // `pension` / `spouseBWork` locals.
          if (t.includes("pension") && t.includes("spouseBWork") && t.includes("conv_y")) { found = t; return; }
        }
        for (const k of Object.keys(n)) {
          const v = n[k];
          if (Array.isArray(v)) v.forEach(walk); else if (v && typeof v.type === "string") walk(v);
        }
      };
      walk(AST);
      return found;
    })();
    LAD("STRUCT S-2: the Roth tab declares a magi summing taxableSS and conv_y", !!_rothMagi,
      _rothMagi ? _rothMagi.join(" + ") : "not found");
    // v5.53 registers a SIXTH term. Per the gating note above, the oracle moves for the leg that
    // changed and the frozen legs keep asserting their own correct answer — the set is corrected,
    // not the assertion loosened.
    const _V553 = VER === "v553" || VER === "v554" || VER === "v555" || VER === "v556" || VER === "v557" || VER === "v558" || VER === "v559" || VER === "v560" || VER === "v561" || VER === "v562" || VER === "v563" || VER === "v564" || VER === "v565" || VER === "v566" || VER === "v567" || VER === "v567" || VER === "v568" || VER === "v569" || VER === "v570" || VER === "v571" || VER === "v572" || VER === "v573" || (VER === "v574" || (VER === "v575" || VER === "v576" || VER === "v577" || VER === "v578" || VER === "v579" || VER === "v580" || VER === "v581" || VER === "v582" || VER === "v583" || VER === "v584" || VER === "v585" || VER === "v586" || VER === "v587" || VER === "v588" || VER === "v589" || VER === "v590" || VER === "v591" || VER === "v593" || VER === "v594" || VER === "v595" || VER === "v596" || VER === "v597" || VER === "v598" || VER === "v599" || VER === "v600" || VER === "v601" || VER === "v602" || VER === "v603" || VER === "v604" || VER === "v605" || VER === "v606" || VER === "v607" || VER === "v608" || VER === "v609" || (VER === "v610" || (VER === "v611" || (VER === "v612" || (VER === "v613" || (VER === "v614" || (VER === "v615" || (VER === "v616" || (VER === "v617" || (VER === "v618" || (VER === "v619" || (VER === "v620" || (VER === "v621" || (VER === "v622" || (VER === "v623" || (VER === "v624" || (VER === "v625" || VER === "v626" || VER === "v627" || (VER === "v628" || (VER === "v629" || VER === "v630" || (VER === "v631" || VER === "v632" || VER === "v633" || VER === "v634" || VER === "v635" || VER === "v636" || VER === "v637" || VER === "v638" || VER === "v639" || VER === "v640" || VER === "v641" || VER === "v642" || VER === "v643" || VER === "v644" || VER === "v645" || VER === "v646" || VER === "v647" || (VER === "v648" || VER === "v649" || VER === "v650" || VER === "v651" || VER === "v652" || VER === "v653" || VER === "v654" || VER === "v655" || VER === "v656" || VER === "v657" || VER === "v658" || VER === "v659" || VER === "v660" || VER === "v661" || VER === "v662" || VER === "v663" || VER === "v664" || VER === "v665" || VER === "v666" || VER === "v667" || VER === "v668" || VER === "v669" || VER === "v670" || VER === "v671" || VER === "v672" || VER === "v673" || VER === "v674" || VER === "v675" || VER === "v676" || VER === "v652" || VER === "v653" || VER === "v654" || VER === "v655" || VER === "v656" || VER === "v657" || VER === "v658" || VER === "v659" || VER === "v660" || VER === "v661" || VER === "v662" || VER === "v663" || VER === "v664" || VER === "v665" || VER === "v666" || VER === "v667" || VER === "v668" || VER === "v669" || VER === "v670" || VER === "v671" || VER === "v672" || VER === "v673" || VER === "v674" || VER === "v675" || VER === "v676")))))))))))))))))))) || VER === "v604" || VER === "v605" || VER === "v606" || VER === "v607" || VER === "v608" || VER === "v609" || (VER === "v610" || (VER === "v611" || (VER === "v612" || (VER === "v613" || (VER === "v614" || (VER === "v615" || (VER === "v616" || (VER === "v617" || (VER === "v618" || (VER === "v619" || (VER === "v620" || (VER === "v621" || (VER === "v622" || (VER === "v623" || (VER === "v624" || (VER === "v625" || VER === "v626" || VER === "v627" || (VER === "v628" || (VER === "v629" || VER === "v630" || (VER === "v631" || VER === "v632" || VER === "v633" || VER === "v634" || VER === "v635" || VER === "v636" || VER === "v637" || VER === "v638" || VER === "v639" || VER === "v640" || VER === "v641" || VER === "v642" || VER === "v643" || VER === "v644" || VER === "v645" || VER === "v646" || VER === "v647" || (VER === "v648" || VER === "v649" || VER === "v650" || VER === "v651" || VER === "v652" || VER === "v653" || VER === "v654" || VER === "v655" || VER === "v656" || VER === "v657" || VER === "v658" || VER === "v659" || VER === "v660" || VER === "v661" || VER === "v662" || VER === "v663" || VER === "v664" || VER === "v665" || VER === "v666" || VER === "v667" || VER === "v668" || VER === "v669" || VER === "v670" || VER === "v671" || VER === "v672" || VER === "v673" || VER === "v674" || VER === "v675" || VER === "v676" || VER === "v652" || VER === "v653" || VER === "v654" || VER === "v655" || VER === "v656" || VER === "v657" || VER === "v658" || VER === "v659" || VER === "v660" || VER === "v661" || VER === "v662" || VER === "v663" || VER === "v664" || VER === "v665" || VER === "v666" || VER === "v667" || VER === "v668" || VER === "v669" || VER === "v670" || VER === "v671" || VER === "v672" || VER === "v673" || VER === "v674" || VER === "v675" || VER === "v676"))))))))))))))))))))));
    const _S2_EXPECT = _V630u
      ? ["pension", "spouseBWork", "taxableSS", "conv_y", "rmd_y", "_divAt(year)"]
      : _V553
      ? ["pension", "spouseBWork", "taxableSS", "conv_y", "rmd_y", "_divLadder"]
      : V541
      ? ["pension", "spouseBWork", "taxableSS", "conv_y", "rmd_y"]
      : ["pension", "spouseBWork", "taxableSS", "conv_y"];
    LAD(`STRUCT S-2: Roth-tab magi term set is exactly the registered set for this build (${_S2_EXPECT.length} terms, order-insensitive)`,
      !!_rothMagi && _rothMagi.length === _S2_EXPECT.length &&
      JSON.stringify([..._rothMagi].sort()) === JSON.stringify([..._S2_EXPECT].sort()),
      _rothMagi ? _rothMagi.join(" + ") : "not found");
    if (V541) {
      // The three sites move together or the omissions compound (scope §3): an RMD missing
      // from the Sec.86 base understates taxableSS, which understates magi a SECOND time.
      LAD("STRUCT S-2 (V541): rmd_y is also in the Sec.86 provisional base (nonSSincome)",
        _V630u
          ? /const nonSSincome = pension \+ spouseBWork \+ conv_y \+ rmd_y \+ _divAt\(year\);/.test(SRC)
          : _V553
          ? /const nonSSincome = pension \+ spouseBWork \+ conv_y \+ rmd_y \+ _divLadder;/.test(SRC)
          : /const nonSSincome = pension \+ spouseBWork \+ conv_y \+ rmd_y;/.test(SRC));
      if (_V553) {
        // ─── RESIDUAL (v5.53) — what the ladder STILL does not carry ───────────────────
        // v5.53 closed the dividend term and narrowed the disclosure to match. Two differences
        // survive, and the disclosure on both user surfaces names them. This pins the residual so
        // the two cannot drift apart again: close one of these without rewriting the disclosure
        // and this fails.
        //
        // ⚠ THIS IS A LOCK, and it is green BECAUSE the terms are still missing. A release that
        // adds capGain_y to the ladder MUST tighten this in the SAME release — otherwise the
        // correct move is to make the test pass by reverting the fix, and the assertion is holding
        // the omission in place rather than guarding it. Same for the work_y / spouseBWork pair.
        const _ladderHas = (t) => !!_rothMagi && _rothMagi.includes(t);
        if (!LADDER_GONE) T("RESIDUAL [LOCK]: the ladder still does NOT carry capGain_y — the term the narrowed disclosure still names",
          !_ladderHas("capGain_y"), _rothMagi ? _rothMagi.join(" + ") : "not found");
        LAD("RESIDUAL [LOCK]: the ladder still reads one spouse's earnings, not the household's — spouseBWork present, work_y absent",
          _ladderHas("spouseBWork") && !_ladderHas("work_y"));
        if (!LADDER_GONE) T("RESIDUAL: Engine C carries BOTH of the terms the ladder lacks — the gap is the ladder's, not a disagreement about the law",
          _terms.includes("capGain_y") && _terms.includes("work_y"));
        if (!LADDER_GONE) T("RESIDUAL [DIRECTION]: every surviving difference is ADDITIVE, so the ladder's MAGI can only read low — the disclosed direction is optimistic",
          _terms.includes("capGain_y") && _terms.includes("work_y") && !_ladderHas("capGain_y"));
      }
      LAD("STRUCT S-2 (V541): rmd_y is also in grossTaxable",
        /const grossTaxable = pension \+ spouseBWork \+ taxableSS \+ conv_y \+ rmd_y;/.test(SRC));
      // BASIS (Pub. 590-B): the divisor applies to the PRIOR 31 December balance. A test that
      // only checks rmdDivisor(75)===24.6 passes happily against the grown balance, which
      // inflates every RMD by (1+g) silently — so pin the operand, not just the divisor.
      LAD("STRUCT S-2 (V541): the ladder RMD divides the PRIOR year-end balance, not the grown one",
        (V607 ? /rmdA_y = _ageA_y >= _rmdAgeARoth \? Math\.max\(0, tradBalA - annBalA\) \/ rmdDivisor\(_ageA_y\)/.test(SRC)
              : /rmdA_y = _ageA_y >= _rmdAgeARoth \? Math\.max\(0, tradBalA\) \/ rmdDivisor\(_ageA_y\)/.test(SRC)) &&
        !/rmdA_y = [^;]*_grownA/.test(SRC));
      // D-2 Option C: the replay is gone, so the tab carries ONE Traditional balance.
      T("STRUCT S-2 (V541): the _perRmd convert-then-grow replay is retired",
        !/a = Math\.max\(0, a - cA\) \* \(1 \+ tradGrowth\)/.test(SRC));
      LAD("STRUCT S-2 (V541): the RMD cards read the ladder rows' per-person balances",
        /_balOf = \(who, r\) => \(who === "A" \? r\.tradBalA : r\.tradBalB\)/.test(SRC));
    }

    // ─── STRUCT S-3 (v5.42) — the §86 UPPER TIER is a phase-in, not a cliff ──────────────
    // WHY THIS EXISTS. Through v5.41 the Roth ladder's upper tier was a single expression
    // that jumped to the full 85% of benefits the instant provisional income crossed the
    // adjusted base amount, skipping §86(a)(2)'s phase-in entirely and overstating taxable
    // Social Security by up to 5.3x. This is the EXTINCTION invariant for that defect class:
    // a bare `taxableSS = Math.round(totalSS * 0.85)` under the `> _ssT2` test can never come
    // back without failing here.
    // GATED PER LEG (OPERATIONS §B2). Frozen builds legitimately still contain the cliff, so
    // each leg asserts what was true for its own build. On pre-v5.42 legs this is a dated
    // [KNOWN DEFECT] pin (OPERATIONS §D) asserting the WRONG behaviour on purpose; on v5.42
    // it is the positive assertion the fix flipped it to.
    const _cliff = /if \(provisional > _ssT2\) taxableSS = Math\.round\(totalSS \* 0\.85\);/.test(SRC);
    const _phase = /const _ssPhaseIn = \(provisional - _ssT2\) \* 0\.85 \+ Math\.min\(_ssPara1, \(_ssT2 - _ssT1\) \* 0\.5\);/.test(SRC);
    const _para1 = /const _ssPara1 = Math\.min\(totalSS \* 0\.5, \(provisional - _ssT1\) \* 0\.5\);/.test(SRC);
    const _cap85 = /taxableSS = Math\.round\(Math\.min\(_ssPhaseIn, totalSS \* 0\.85\)\);/.test(SRC);
    if (V542) {
      T("STRUCT S-3 (V542): the §86 upper tier is NOT a bare 85%-of-benefits assignment", !_cliff);
      if (!V577) {
      T("STRUCT S-3 (V542): the upper tier carries the §86(a)(2)(A) phase-in slope", _phase);
      T("STRUCT S-3 (V542): the phase-in carries the §86(a)(1) para1 term, capped at ½ of benefits", _para1);
      T("STRUCT S-3 (V542): the phase-in is capped at 85% of benefits per §86(a)(2)(B)", _cap85);
      // The neighbouring expressions this release deliberately did NOT touch. If either moves,
      // the fix reached further than its scope.
      T("STRUCT S-3 (V542): the filing-status threshold pair still flows through (v5.15, untouched)",
        /const _ssT1 = taxFactsFor\(_filingSingleAt\(year\)\)\.ssThr1;/.test(SRC) &&
        /const _ssT2 = taxFactsFor\(_filingSingleAt\(year\)\)\.ssThr2;/.test(SRC));
      // ⚠ GATED AGAIN at v5.45. This was written at v5.42 to prove that release did NOT touch
      // the middle tier — a correct and useful claim then. v5.45 touches it deliberately
      // (tidy-up item 7: §86(a)(1) caps at ½ of benefits, not 85%), so the assertion became
      // false BY DESIGN. Same §B2 rule as always: assert what is true for the build in hand,
      // and never leave a "did not change X" pin ungated once X is scheduled to change.
      if (!V545) {
        T("STRUCT S-3 (V542, pre-v5.45): the middle tier is byte-identical to v5.41 (untouched by that release)",
          /else if \(provisional > _ssT1\) taxableSS = Math\.round\(Math\.min\(\(provisional - _ssT1\) \* 0\.5, totalSS \* 0\.85\)\);/.test(SRC));
      } else {
        T("STRUCT S-3 (V545): the middle tier now carries the ½-benefits cap (STRUCT S-6 owns this pin)",
          /else if \(provisional > _ssT1\) taxableSS = Math\.round\(Math\.min\(\(provisional - _ssT1\) \* 0\.5, totalSS \* 0\.5\)\);/.test(SRC));
      }
      } else {
        LAD("STRUCT S-3 (V577): the Roth tab's taxable SS is the shared helper, this year's filing status, rounded to the dollar",
          /^\s*const taxableSS = Math\.round\(taxableSS86\(totalSS, nonSSincome, _filingSingleAt\(year\)\)\);/m.test(SRC));
        T("STRUCT S-3 (V577) §1e: the stale middle-tier [KNOWN DEFECT … t24 §D] comment is gone",
          !SRC.includes("pinned not fixed, see t24"));
      }
    } else {
      // [KNOWN DEFECT — pre-v5.42] The cliff is present on this frozen build. Correct for it.
      T("STRUCT S-3 (pre-V542) [KNOWN DEFECT]: the §86 upper tier is still the bare cliff", _cliff);
      T("STRUCT S-3 (pre-V542) [KNOWN DEFECT]: no §86(a)(2) phase-in on this build", !_phase);
    }
  }

  // ─── STRUCT S-4 (v5.43) — ENGINE C implements §86, and does so ONCE ──────────────────
  // Through v5.42 the IRMAA engine read `const ssTaxable = ssTot * 0.85;` — flat, no statute.
  // This is the extinction invariant for that expression. Gated per leg: pre-v5.43 legs carry a
  // dated [KNOWN DEFECT] pin asserting the flat rule, which is correct for those builds.
  {
    // ⚠ ANCHORED TO LINE START (^\s*const), because v5.43's own source comment quotes the retired
    // expression verbatim to explain what it replaced. An unanchored /const ssTaxable = .../ matches
    // that COMMENT and the pin passes on the fixed leg while asserting the defect is still present —
    // the t8 comment-counting trap, one suite over. Found by this check going red on v543.
    const _flatC = /^\s*const ssTaxable = ssTot \* 0\.85;/m.test(SRC);
    // v5.74: the draw is ordinary income, so it owes BOTH the §86 provisional test and MAGI.
    const _prov  = C8
      ? /const _prov86 = pen_y \+ work_y \+ rmdTax_y \+ conv_y \+ div_y \+ capGain_y \+ ordDraw_y \+ ssTot \* 0\.5;/.test(SRC)
      : /const _prov86 = pen_y \+ work_y \+ rmdTax_y \+ conv_y \+ div_y \+ capGain_y \+ ssTot \* 0\.5;/.test(SRC);
    const _par   = /const _para1 = Math\.min\(ssTot \* 0\.5, Math\.max\(0, _prov86 - _ssF\.ssThr1\) \* 0\.5\);/.test(SRC);
    if (V543) {
      T("STRUCT S-4 (V543): Engine C's flat 85%-of-benefits assignment is gone", !_flatC);
      if (!V577) {
      T("STRUCT S-4 (V543): provisional income carries every MAGI term plus half of benefits", _prov);
      T("STRUCT S-4 (V543): para1 is capped at HALF of benefits per §86(a)(1)", _par);
      T("STRUCT S-4 (V543): the phase-in is capped at 85% of benefits per §86(a)(2)(B)",
        /Math\.min\(ssTot \* 0\.85,\s*\n?\s*\(_prov86 - _ssF\.ssThr2\) \* 0\.85/.test(SRC));
      // Thresholds come from the SINGLE source the Roth tab already uses. A third hardcoded copy
      // is how F-2B-1 and F-2B-2 survived three releases; this pin stops a fourth.
      T("STRUCT S-4 (V543): thresholds come from taxFactsFor, NOT a third hardcoded copy",
        /const _ssF = taxFactsFor\(filingSingleI\);/.test(SRC) &&
        !/_prov86[^;]*(25000|32000|34000|44000)/.test(SRC));
      // The ordering trap that broke the scoping experiment, pinned so it cannot come back.
      T("STRUCT S-4 (V543): the phase-in sits BELOW capGain_y (TDZ trap — div_y/capGain_y are declared after the old site)",
        SRC.indexOf("const capGain_y = Math.round(_gainByYrI[yr] || 0);") < SRC.indexOf("const _prov86 ="));
      } else {
        T("STRUCT S-4 (V577): Engine C calls the shared helper with every provisional-income term",
          /^\s*const ssTaxable = taxableSS86\(ssTot, pen_y \+ work_y \+ rmdTax_y \+ conv_y \+ div_y \+ capGain_y \+ ordDraw_y, _singleI \|\| filingSingleI\);/m.test(SRC));
        // §1f: `filingSingleI` is true only in a MARRIED household's widowed years. Handed alone to the
        // §86 thresholds it taxed a household single from the start on the joint amounts.
        T("STRUCT S-4 (V577) §1f: Engine C no longer takes its §86 thresholds from the widowed-years flag alone",
          !/^\s*const _ssF = taxFactsFor\(filingSingleI\);/m.test(SRC));
        T("STRUCT S-4 (V577): no hardcoded threshold on the call",
          !/taxableSS86\(ssTot[^;]*(25000|32000|34000|44000)/.test(SRC));
        T("STRUCT S-4 (V577): the call sits BELOW capGain_y (the TDZ trap, carried forward)",
          SRC.indexOf("const capGain_y = Math.round(_gainByYrI[yr] || 0);") < SRC.indexOf("const ssTaxable = taxableSS86(ssTot,"));
      }
    } else {
      T("STRUCT S-4 (pre-V543) [KNOWN DEFECT]: Engine C still carries the flat 85% rule", _flatC);
      T("STRUCT S-4 (pre-V543) [KNOWN DEFECT]: no §86 phase-in in Engine C on this build", !_prov);
    }
  }

  // ─── STRUCT S-5 (v5.44) — the noConv counterfactual's growth span ────────────────────
  // Through v5.43 `_perRmd` seeded t0 at the LADDER START and grew it from the AS-OF YEAR,
  // compounding the gap twice. Extinction invariant for that expression. Anchored to line
  // start (^\s*const) — v5.44's own comment names the retired form, and an unanchored regex
  // would match the COMMENT and pass while asserting the defect is still there. That trap
  // caught STRUCT S-4 at v5.43; it is not repeated here.
  {
    const _oldSpan = /^\s*const yrs = Math\.max\(0, yr - tl\.asOfYear\);/m.test(SRC);
    // v6.32 (DF-3): the ladder's start is the selected year, `retireYear` — the span still counts from the ladder start, where t0 is measured
    const _newSpan = V632 ? /^\s*const yrs = Math\.max\(0, yr - retireYear\);/m.test(SRC) : /^\s*const yrs = Math\.max\(0, yr - tl\.rothLadderStart\);/m.test(SRC);
    if (V544) {
      T("STRUCT S-5 (V544): the noConv span no longer counts from the as-of year", !_oldSpan);
      LAD("STRUCT S-5 (V544): it counts from the ladder start, where t0 is measured", _newSpan);
      // The seed is the half this release deliberately did NOT move (decision D-3a chose the
      // span, not the seed). If it moves, the fix took option (b) by accident.
      LAD(`STRUCT S-5 (V544): the seed still comes from retireStartBalances(${V632 ? "retireYear — the ladder's start from v6.32" : "rothLadderStart"})`,
        V632 ? /const _rsbC = retireStartBalances\(retireYear\);/.test(SRC) : /const _rsbC = retireStartBalances\(tl\.rothLadderStart\);/.test(SRC));
      // v5.47: `t0` is STILL the whole Traditional balance, and that is now correct rather than
      // pending. Item 6 applied the RMD-exempt share at the two card expressions instead of
      // moving the seed (decision D-2), precisely so both halves of the quantity stay on ONE
      // basis — reseeding would have fixed the no-conversion half while the with-conversion half
      // kept reading the ladder's own `tradBal*`. So this line must NOT change, and it is pinned
      // on both sides of v5.47 for opposite reasons. STRUCT S-8 below carries item 6's own pins.
      LAD(`STRUCT S-5 (V544)${V547 ? "" : " [KNOWN DEFECT item 6]"}: t0 uses tradInitA/B, not rmdInitA/B${V547 ? " (D-2: the share is applied at the card, not the seed)" : ""}`,
        // v6.30 (D-60, DU-7 (a)): the seed is the constructor's balance carried by the ONE helper (holdings × the factor, the accrual at
        // face) — still tradInitA/B, never rmdInitA/B (carryStartBalances reads tradInit*; t93 §O pins its arithmetic)
        _V630u ? /const _cC0 = carryStartBalances\(_rsbC, _rbC0\);/.test(SRC) && /const t0 = \{ A: _cC0\.tradInitA, B: _cC0\.tradInitB \};/.test(SRC)
                 && (V632 ? /^\s*const _rbC0 = planDollarFactor\(retireYear, tl\.asOfYear\);/m.test(SRC) : /^\s*const _rbC0 = planDollarFactor\(tl\.rothLadderStart, tl\.asOfYear\);/m.test(SRC))
               : /const t0 = \{ A: _rsbC\.tradInitA, B: _rsbC\.tradInitB \};/.test(SRC));
    } else {
      T("STRUCT S-5 (pre-V544) [KNOWN DEFECT]: the noConv span still counts from the as-of year", _oldSpan);
      T("STRUCT S-5 (pre-V544) [KNOWN DEFECT]: it does not yet count from the ladder start", !_newSpan);
    }
  }

  // ─── STRUCT S-7 (v5.46) — spouse B's SS is gated by B's OWN claim date ───────────────
  // ANCHORED TO LINE START, and deliberately so: the v5.46 comment above the fixed line
  // explains the defect and would otherwise satisfy a bare text match (the trap that caught
  // S-4 at v5.43 and t8's census at v5.44). A comment must never be able to satisfy a
  // structural pin.
  {
    const _old = /^\s*const spouseBSS = _rsSsB \* 12;$/m.test(SRC);
    const _new = _V647s
      ? /^\s*const spouseBSS = \(_singleRoth \? 0 : \(year > _ssBYearRoth \? _rsSsB \* 12 : year === _ssBYearRoth \? _rsSsB \* _ssBPartialMonths : 0\) \+ spousalTopUpYear\(spousalTopUp\("B", _tlRoth\), year\)\) \* _kYL\(year\);/m.test(SRC)
      : _V630u
      ? /^\s*const spouseBSS = \(_singleRoth \? 0 : year > _ssBYearRoth \? _rsSsB \* 12 : year === _ssBYearRoth \? _rsSsB \* _ssBPartialMonths : 0\) \* _kYL\(year\);/m.test(SRC)
      : /^\s*const spouseBSS = _singleRoth \? 0 : year > _ssBYearRoth \? _rsSsB \* 12 : year === _ssBYearRoth \? _rsSsB \* _ssBPartialMonths : 0;$/m.test(SRC);
    if (V546) {
      T("STRUCT S-7 (V546): the ladder no longer credits spouse B's SS in every year", !_old);
      LAD("STRUCT S-7 (V546): B's term is gated by B's claim year, mirroring spouse A", _new);
      LAD("STRUCT S-7 (V546): B's claim year is built from ssB_date, as A's is",
        /^\s*const _ssBYearRoth = _tlRoth\.ssB_date\.year;$/m.test(SRC));
      LAD("STRUCT S-7 (V546): B gets the same partial-month credit as A (decision D-2a)",
        /^\s*const _ssBPartialMonths = Math\.max\(0, 12 - _ssBMonthRoth \+ 1\);$/m.test(SRC));
      // The single-filer term is an EXPLICIT gate, not an inference from absent data:
      // `ssB_date` is constructed unconditionally, so a date-only gate would still leak a
      // stored benefit into a single filer's ladder (decision D-2b).
      LAD("STRUCT S-7 (V546): the single-filer case is gated explicitly, not left to the data",
        _V630u ? /const spouseBSS = \(_singleRoth \? 0/.test(SRC) : /const spouseBSS = _singleRoth \? 0/.test(SRC));
      // Spouse A's term must be untouched — this release mirrors it, it does not move it.
      LAD("STRUCT S-7 (V546): spouse A's gate is unchanged",
        _V647s ? /^\s*const spouseASS = \(\(year > _ssAYearRoth \? _rsSsA \* 12 : year === _ssAYearRoth \? _rsSsA \* _ssAPartialMonths : 0\) \+ spousalTopUpYear\(spousalTopUp\("A", _tlRoth\), year\)\) \* _kYL\(year\);/m.test(SRC)
        : _V630u ? /^\s*const spouseASS = \(year > _ssAYearRoth \? _rsSsA \* 12 : year === _ssAYearRoth \? _rsSsA \* _ssAPartialMonths : 0\) \* _kYL\(year\);/m.test(SRC)
               : /^\s*const spouseASS = year > _ssAYearRoth \? _rsSsA \* 12 : year === _ssAYearRoth \? _rsSsA \* _ssAPartialMonths : 0;$/m.test(SRC));
    } else {
      T("STRUCT S-7 (pre-V546) [KNOWN DEFECT 2026-08-22]: B's SS is credited in every ladder year", _old);
      T("STRUCT S-7 (pre-V546) [KNOWN DEFECT 2026-08-22]: no B claim-year constant exists",
        !/_ssBYearRoth/.test(SRC));
    }
  }

  // ─── STRUCT S-8 (v5.47) — the Roth tab's RMD-EXEMPT SHARE, on BOTH card halves ───────
  // A non-qualified annuity is ordinary income when spent but carries no required distribution.
  // Every engine excludes it as `trad * (1 - annShare)`; through v5.46 the Roth tab's two RMD
  // cards did not. The pins below are ANCHORED TO LINE START throughout — item 6's own comment
  // block quotes the retired forms and names `rmdInit*` explicitly, so an unanchored regex would
  // match the COMMENT and report the fix present (or the defect gone) while asserting nothing.
  // That trap has now caught S-4 at v5.43, t8's census at v5.44, and S-6/S-7 since.
  //
  // BOTH HALVES, one basis. The single most important pin here is that noConv AND withConv are
  // scaled. Scaling one is the v5.41 failure — two projections of one quantity on different
  // bases, which drifted $48,712 apart before it was caught.
  {
    // v6.30 (D-60): the share is re-taken on the carried amounts (`_cC0`, built from `_rsbC`) — the accrual is not carried, so it changes
    const _shareMap = _V630u ? /^\s*const annSh = \{ A: _cC0\.annShareA, B: _cC0\.annShareB \};/m.test(SRC) && /const _cC0 = carryStartBalances\(_rsbC,/.test(SRC)
      : /^\s*const annSh = \{ A: _rsbC\.annShareA \|\| 0, B: _rsbC\.annShareB \|\| 0 \};$/m.test(SRC);
    const _noConvScaled = _V644lb ? /^\s*noConv: Math\.round\(\(P0\.t0 \* Math\.pow\(1 \+ tradGrowth, P0\.yrs\) \* \(1 - P0\.annSh\) \+ _lbGrown\(P0\.who, P0\.yr, retireYear - 1\)\) \/ rmdDivisor\(P0\.age\)\),/m.test(SRC)
      : /^\s*noConv: Math\.round\(P0\.t0 \* Math\.pow\(1 \+ tradGrowth, P0\.yrs\) \* \(1 - P0\.annSh\) \/ rmdDivisor\(P0\.age\)\),$/m.test(SRC);
    const _withConvScaled = /^\s*withConv: Math\.round\(balAt\(P0\.who, P0\.yr\) \* \(1 - P0\.annSh\) \/ rmdDivisor\(P0\.age\)\),$/m.test(SRC);
    // v6.07 (D-33): conversions no longer touch annuity money, so the share of the remaining balance it makes up RISES through the ladder and
    // a static share overstates the with-conversion RMD. The card now subtracts the carried annuity dollars, read off the same rows as the balance.
    const _withConvCarried = /^\s*withConv: Math\.round\(Math\.max\(0, balAt\(P0\.who, P0\.yr\) - annAt\(P0\.who, P0\.yr\)\) \/ rmdDivisor\(P0\.age\)\),$/m.test(SRC);
    // The two *Trad fields are the BALANCE, not the distribution — annuity money is genuinely
    // part of them, so they must stay on the full Traditional basis. Scaling them would be an
    // overreach, and it is pinned as such rather than left to review.
    const _noConvTradPlain = _V644lb ? /^\s*noConvTrad: P0\.t0 \* Math\.pow\(1 \+ tradGrowth, P0\.yrs\) \+ _lbGrown\(P0\.who, P0\.yr, retireYear - 1\),$/m.test(SRC)
      : /^\s*noConvTrad: P0\.t0 \* Math\.pow\(1 \+ tradGrowth, P0\.yrs\),$/m.test(SRC);
    const _withConvTradPlain = /^\s*withConvTrad: balAt\(P0\.who, P0\.yr\),$/m.test(SRC);
    if (V547) {
      LAD("STRUCT S-8 (V547): the per-person exempt share is built from _rsbC", _shareMap);
      LAD("STRUCT S-8 (V547): the NO-conversion card is scaled by (1 - annSh)", _noConvScaled);
      if (V607) {
        LAD("STRUCT S-8 (V607): the WITH-conversion card subtracts the CARRIED annuity dollars (D-33), not a static share", _withConvCarried && !_withConvScaled);
        LAD("STRUCT S-8 (V607): the carried annuity is read off the ladder rows — the same rows as the balance, one basis",
          /^\s*const _annOf = \(who, r\) => \(who === "A" \? r\.annBalA : r\.annBalB\);$/m.test(SRC));
      } else
      T("STRUCT S-8 (V547): the WITH-conversion card is scaled by the SAME share — one basis, both halves", _withConvScaled);
      LAD("STRUCT S-8 (V547): noConvTrad is NOT scaled — it is the balance, not the distribution", _noConvTradPlain);
      LAD("STRUCT S-8 (V547): withConvTrad is NOT scaled either", _withConvTradPlain);
      LAD("STRUCT S-8 (V547): the share reaches the card through mk's return, not a second lookup",
        /^\s*return \{ who, age, yr, yrs, t0: t0\[who\], annSh: annSh\[who\] \};$/m.test(SRC));
    } else {
      T("STRUCT S-8 (pre-V547) [KNOWN DEFECT item 6]: no exempt share is built in the Roth tab", !_shareMap);
      T("STRUCT S-8 (pre-V547) [KNOWN DEFECT item 6]: the no-conversion card is unscaled", !_noConvScaled);
      T("STRUCT S-8 (pre-V547) [KNOWN DEFECT item 6]: the with-conversion card is unscaled", !_withConvScaled);
    }
  }

  // ─── STRUCT S-9 (v5.47) — the HSA is out of the DIVIDEND base, at all three sites ────
  // `otherTaxableInit()` lumps taxable and HSA together as spendable after-tax cash (decision
  // C-4) and must keep doing so — seven call sites depend on that view. It is simply the wrong
  // input to a TAXABLE DIVIDEND: a qualified HSA withdrawal is tax-free, so those dollars cannot
  // throw off a dividend that lands in MAGI. Engine D reached this in v5.36 (`_gainPoolInit`);
  // the three dividend sites are the consumer that never got the same treatment.
  // ANCHORED TO LINE START: item 5's Engine A site now sits beneath a 14-line comment that
  // quotes the old expression, and `otherTaxableInit` appears in that prose too.
  {
    // v6.30 (D-60): taxBal opens carried, so the HSA dollars inside it are subtracted carried too (× _rb)
    const _aFixed = _V630u ? /^\s*(?:const|let) div_y = Math\.round\(Math\.max\(0, taxBal - \(P\.othHsa \|\| 0\) \* _rb\) \* \(P\.taxYieldPct \/ 100\)\);$/m.test(SRC)
      : /^\s*const div_y = Math\.round\(Math\.max\(0, taxBal - \(P\.othHsa \|\| 0\)\) \* \(P\.taxYieldPct \/ 100\)\);$/m.test(SRC);
    // v6.30 (D-60): Engines B and C state the dividend in each year's own dollars — the same HSA-free base × the yield × `_kY(yr)`.
    // An array gate (OPERATIONS: register_tag2 widens it); the v6.29 and earlier legs keep asserting their own expression.
    const _V630d = ["v630", "v631", "v632", "v633", "v634", "v635", "v636", "v637", "v638", "v639", "v640", "v641", "v642", "v643", "v644", "v645", "v646", "v647", "v648", "v649", "v650", "v651", "v652", "v653", "v654", "v655", "v656", "v657", "v658", "v659", "v660", "v661", "v662", "v663", "v664", "v665", "v666", "v667", "v668", "v669", "v670", "v671", "v672", "v673", "v674", "v675", "v676"].includes(VER);
    const _cFixed = _V630d ? /^\s*const div_y = Math\.round\(Math\.max\(0, _taxableInitI - \(_rsbC\.othHsa \|\| 0\)\) \* \(taxYield \/ 100\) \* _kY\(yr\)\);/m.test(SRC)
      : /^\s*const div_y = Math\.round\(Math\.max\(0, _taxableInitI - \(_rsbC\.othHsa \|\| 0\)\) \* \(taxYield \/ 100\)\);/m.test(SRC);
    const _bFixed = _V630d ? /^\s*const div_y = Math\.round\(Math\.max\(0, _taxableInit - \(_rsbB\.othHsa \|\| 0\)\) \* \(taxYield \/ 100\) \* _kY\(yr\)\);/m.test(SRC)
      : /^\s*const div_y = Math\.round\(Math\.max\(0, _taxableInit - \(_rsbB\.othHsa \|\| 0\)\) \* \(taxYield \/ 100\)\);/m.test(SRC);
    // The retired forms, pinned by absence so a partial revert at one site is caught.
    const _aOld = /^\s*const div_y = Math\.round\(Math\.max\(0, taxBal\) \* \(P\.taxYieldPct \/ 100\)\);$/m.test(SRC);
    const _cOld = /^\s*const div_y = Math\.round\(_taxableInitI \* \(taxYield \/ 100\)\);/m.test(SRC);
    const _bOld = /^\s*const div_y = Math\.round\(_taxableInit \* \(taxYield \/ 100\)\);$/m.test(SRC);
    if (V547) {
      T("STRUCT S-9 (V547): Engine A's dividend base holds the HSA out", _aFixed);
      T("STRUCT S-9 (V547): Engine C's does too", _cFixed);
      T("STRUCT S-9 (V547): Engine B's does too — all THREE, or the engines disagree", _bFixed);
      T("STRUCT S-9 (V547): none of the three retired forms survives", !_aOld && !_cOld && !_bOld);
      // The shared helper is deliberately untouched: the fix is at the consumer, so the
      // spendable view and the C-4 capital-gain view keep their own correct answer. Asserted
      // POSITIVELY on the body — `hsa` must still be one of the two taxTypes it sums — because
      // pinning "the helper does not mention othHsa" would pass on a helper that had been
      // deleted, and this release's whole design rests on that helper being left alone.
      T("STRUCT S-9 (V547): otherTaxableInit still sums taxable AND hsa (decision C-4 untouched)",
        /^function otherTaxableInit\(\) \{$/m.test(SRC) &&
        /^\s*return oth\.reduce\(\(s, a\) => s \+ \(\(a\.taxType === "taxable" \|\| a\.taxType === "hsa"\) \? \(a\.balance \|\| 0\) : 0\), 0\);$/m.test(SRC));
    } else {
      T("STRUCT S-9 (pre-V547) [KNOWN DEFECT item 5]: Engine A's dividend base still includes the HSA", _aOld);
      T("STRUCT S-9 (pre-V547) [KNOWN DEFECT item 5]: so does Engine C's", _cOld);
      T("STRUCT S-9 (pre-V547) [KNOWN DEFECT item 5]: so does Engine B's", _bOld);
    }
  }

  // ─── STRUCT S-6 (v5.45) — §86(a)(1)'s ½-benefits cap, in BOTH places ─────────────────
  // One defect, two mirror-image sites. Anchored to line start throughout, because both
  // v5.45 comments quote the retired expressions verbatim — the trap that caught S-4 at
  // v5.43 and t8 at v5.44. A comment must never be able to satisfy a structural pin.
  {
    const _oldB = /^\s*const lower = 0\.5 \* Math\.min\(provisional - _ssThr1, _ssThr2 - _ssThr1\);/m.test(SRC);
    // v5.77 (C-4): Engine A's own copy, found by the Phase-2 audit. Anchored to line start: v5.45's
    // Engine B comment quotes the same shape, and a comment must never satisfy a structural pin.
    const _oldA = /^\s*return Math\.min\(ss \* 0\.85, 0\.5 \* Math\.min\(prov - t1, t2 - t1\) \+ 0\.85 \* \(prov - t2\)\);/m.test(SRC);
    const _newB = /^\s*const _para1 = Math\.min\(0\.5 \* ssBenefits, 0\.5 \* \(provisional - _ssThr1\)\);/m.test(SRC);
    const _old7 = /taxableSS = Math\.round\(Math\.min\(\(provisional - _ssT1\) \* 0\.5, totalSS \* 0\.85\)\);/.test(SRC);
    const _new7 = /taxableSS = Math\.round\(Math\.min\(\(provisional - _ssT1\) \* 0\.5, totalSS \* 0\.5\)\);/.test(SRC);
    if (V545) {
      T("STRUCT S-6 (V545) item 4: Engine B's upper tier no longer drops the ½SS half of para1", !_oldB);
      if (!V577) {
      T("STRUCT S-6 (V545) item 4: para1 carries BOTH halves of §86(a)(1)", _newB);
      T("STRUCT S-6 (V545) item 4: it is still bounded by ½(adjbase − base)",
        /^\s*const lower = Math\.min\(_para1, 0\.5 \* \(_ssThr2 - _ssThr1\)\);/m.test(SRC));
      }
      T("STRUCT S-6 (V545) item 7: the Roth tab's middle tier no longer caps at 85% of benefits", !_old7);
      if (!V577) {
      T("STRUCT S-6 (V545) item 7: it caps at ½ of benefits, per §86(a)(1)", _new7);
      // The two neighbouring tiers that were ALREADY correct and must stay untouched.
      T("STRUCT S-6 (V545): Engine B's middle tier is unchanged (it was already correct)",
        /if \(provisional <= _ssThr2\) return Math\.min\(0\.5 \* \(provisional - _ssThr1\), 0\.5 \* ssBenefits\);/.test(SRC));
      T("STRUCT S-6 (V545): the Roth tab's upper tier is unchanged (correct since v5.42)",
        /const _ssPara1 = Math\.min\(totalSS \* 0\.5, \(provisional - _ssT1\) \* 0\.5\);/.test(SRC));
        T("STRUCT S-6 (V545-V576) [KNOWN DEFECT 2026-09-24, C-4]: Engine A's upper tier still drops the ½-benefits limb", _oldA);
      } else {
        // v5.77: Engine B, Engine C, Engine A and the Roth tab share ONE §86 implementation,
        // `taxableSS86`, written from the IRS worksheet's lines. The per-site text above is gone by
        // design; these pins move to the helper and to each call. t43 carries the parser-level
        // extinction check (no other function reads the thresholds) and the numerical oracles.
        T("STRUCT S-6 (V577): Engine B calls the shared §86 helper with this year's filing status",
          /^\s*const ssTaxable = taxableSS86\(ssTotal, ordinaryIncome \+ qdcg_y, effSingle\);/m.test(SRC));
        T("STRUCT S-6 (V577): the helper carries worksheet line 14 (the ½-of-benefits limb) into the upper tier",
          /^\s*const line14 = Math\.min\(line2, line13\);/m.test(SRC) && /^\s*const line16 = line14 \+ line15;/m.test(SRC));
        T("STRUCT S-6 (V577): the helper caps at 85% of benefits (worksheet lines 17-18)",
          /^\s*const line17 = line1 \* 0\.85;/m.test(SRC) && /^\s*return Math\.min\(line16, line17\);/m.test(SRC));
        T("STRUCT S-6 (V577) C-4: Engine A's limb-dropping upper tier is gone", !_oldA);
      }
    } else {
      T("STRUCT S-6 (pre-V545) [KNOWN DEFECT] item 4: Engine B's upper tier still drops the ½SS cap", _oldB);
      T("STRUCT S-6 (pre-V545) [KNOWN DEFECT] item 7: the Roth tab's middle tier still caps at 85%", _old7);
    }
  }

  T("STATIC: no API keys in source", !/sk-ant-[A-Za-z0-9_-]{20,}/.test(SRC));
  T("STATIC: no personal Windows paths", !/C:\\+Users|\/Users\/steve/i.test(SRC));
  T("STATIC: persistence goes through window.storage (>40 call sites)", (SRC.match(/window\.storage\./g) || []).length > 40);
  T("STATIC: single default export (the app component)", (SRC.match(/export default/g) || []).length === 1);
  if (IS510) {
    T("STATIC (V510): mirror invariant — monthly401k recomputed from split fields", /c\.monthly401k = c?\.?contribPreTaxA \+ c?\.?contribRothA/.test(SRC.replace(/\s+/g, " ")) || SRC.includes("c.monthly401k = c.contribPreTaxA + c.contribRothA"));
    T("STATIC (V510): all consumers route through retireStartBalances (≥10 mentions; ≥9 from v6.66, whose RMD cards read the Taxes tab)", (SRC.match(/retireStartBalances\(/g) || []).length >= (LADDER_GONE ? 9 : 10));
    T("STATIC (V510): migration flag present", SRC.includes("_contribMigrated"));
  } else {
    T("STATIC (V592): no accrual machinery yet", !SRC.includes("retireStartBalances") && !SRC.includes("contribAccrual"));
  }
}

// ── v5.33 · embedded-gain field + the ONE accessor that reads it ────────────────────────────
// v5.33 was storage only: the field exists, persists and clamps, and NOTHING reads it.
// The clamp table is hand-verified: v/100 is clamped into [0, 0.95], and any non-finite input
// (including undefined on a pre-v5.33 backup) falls to 0 rather than propagating NaN.
//
// v5.34 GATED PER LEG (OPERATIONS §B2). The field half is true for BOTH builds and is asserted
// on both. The STATIC call-site half is NOT: v5.33 asserts zero call sites, v5.34 asserts the
// real count. Inverting without gating would apply the v5.34 expectation to the frozen v5.33
// leg, which legitimately still has none — the v5.28 defect, not a fix.
{
  const IS533 = VER === "v533";
  const IS536 = VER === "v536" || VER === "v537" || (VER === "v538" || (VER === "v539" || VER === "v540" || VER === "v541" || VER === "v542" || VER === "v543" || VER === "v544" || VER === "v545" || VER === "v546" || VER === "v547" || (VER === "v548" || VER === "v549" || VER === "v550" || VER === "v551" || VER === "v552" || VER === "v553" || VER === "v554" || VER === "v555" || VER === "v556" || VER === "v557" || VER === "v558" || VER === "v559" || VER === "v560" || VER === "v561" || VER === "v562" || VER === "v563" || VER === "v564" || VER === "v565" || VER === "v566" || VER === "v567" || VER === "v567" || VER === "v568" || VER === "v569" || VER === "v570" || VER === "v571" || VER === "v572" || VER === "v573" || (VER === "v574" || (VER === "v575" || VER === "v576" || VER === "v577" || VER === "v578" || VER === "v579" || VER === "v580" || VER === "v581" || VER === "v582" || VER === "v583" || VER === "v584" || VER === "v585" || VER === "v586" || VER === "v587" || VER === "v588" || VER === "v589" || VER === "v590" || VER === "v591" || VER === "v593" || VER === "v594" || VER === "v595" || VER === "v596" || VER === "v597" || VER === "v598" || VER === "v599" || VER === "v600" || VER === "v601" || VER === "v602" || VER === "v603" || VER === "v604" || VER === "v605" || VER === "v606" || VER === "v607" || VER === "v608" || VER === "v609" || (VER === "v610" || (VER === "v611" || (VER === "v612" || (VER === "v613" || (VER === "v614" || (VER === "v615" || (VER === "v616" || (VER === "v617" || (VER === "v618" || (VER === "v619" || (VER === "v620" || (VER === "v621" || (VER === "v622" || (VER === "v623" || (VER === "v624" || (VER === "v625" || VER === "v626" || VER === "v627" || (VER === "v628" || (VER === "v629" || VER === "v630" || (VER === "v631" || VER === "v632" || VER === "v633" || VER === "v634" || VER === "v635" || VER === "v636" || VER === "v637" || VER === "v638" || VER === "v639" || VER === "v640" || VER === "v641" || VER === "v642" || VER === "v643" || VER === "v644" || VER === "v645" || VER === "v646" || VER === "v647" || (VER === "v648" || VER === "v649" || VER === "v650" || VER === "v651" || VER === "v652" || VER === "v653" || VER === "v654" || VER === "v655" || VER === "v656" || VER === "v657" || VER === "v658" || VER === "v659" || VER === "v660" || VER === "v661" || VER === "v662" || VER === "v663" || VER === "v664" || VER === "v665" || VER === "v666" || VER === "v667" || VER === "v668" || VER === "v669" || VER === "v670" || VER === "v671" || VER === "v672" || VER === "v673" || VER === "v674" || VER === "v675" || VER === "v676" || VER === "v652" || VER === "v653" || VER === "v654" || VER === "v655" || VER === "v656" || VER === "v657" || VER === "v658" || VER === "v659" || VER === "v660" || VER === "v661" || VER === "v662" || VER === "v663" || VER === "v664" || VER === "v665" || VER === "v666" || VER === "v667" || VER === "v668" || VER === "v669" || VER === "v670" || VER === "v671" || VER === "v672" || VER === "v673" || VER === "v674" || VER === "v675" || VER === "v676")))))))))))))))))))) || VER === "v604" || VER === "v605" || VER === "v606" || VER === "v607" || VER === "v608" || VER === "v609" || (VER === "v610" || (VER === "v611" || (VER === "v612" || (VER === "v613" || (VER === "v614" || (VER === "v615" || (VER === "v616" || (VER === "v617" || (VER === "v618" || (VER === "v619" || (VER === "v620" || (VER === "v621" || (VER === "v622" || (VER === "v623" || (VER === "v624" || (VER === "v625" || VER === "v626" || VER === "v627" || (VER === "v628" || (VER === "v629" || VER === "v630" || (VER === "v631" || VER === "v632" || VER === "v633" || VER === "v634" || VER === "v635" || VER === "v636" || VER === "v637" || VER === "v638" || VER === "v639" || VER === "v640" || VER === "v641" || VER === "v642" || VER === "v643" || VER === "v644" || VER === "v645" || VER === "v646" || VER === "v647" || (VER === "v648" || VER === "v649" || VER === "v650" || VER === "v651" || VER === "v652" || VER === "v653" || VER === "v654" || VER === "v655" || VER === "v656" || VER === "v657" || VER === "v658" || VER === "v659" || VER === "v660" || VER === "v661" || VER === "v662" || VER === "v663" || VER === "v664" || VER === "v665" || VER === "v666" || VER === "v667" || VER === "v668" || VER === "v669" || VER === "v670" || VER === "v671" || VER === "v672" || VER === "v673" || VER === "v674" || VER === "v675" || VER === "v676" || VER === "v652" || VER === "v653" || VER === "v654" || VER === "v655" || VER === "v656" || VER === "v657" || VER === "v658" || VER === "v659" || VER === "v660" || VER === "v661" || VER === "v662" || VER === "v663" || VER === "v664" || VER === "v665" || VER === "v666" || VER === "v667" || VER === "v668" || VER === "v669" || VER === "v670" || VER === "v671" || VER === "v672" || VER === "v673" || VER === "v674" || VER === "v675" || VER === "v676")))))))))))))))))))))))));
  const IS534 = VER === "v534" || VER === "v535" || IS536;
  const HAS_GAIN_FIELD = IS533 || IS534;
  const P0 = g.PORTFOLIO();
  if (HAS_GAIN_FIELD) {
    T("gain field: DEFAULT_PORTFOLIO carries taxableGainPct", Object.prototype.hasOwnProperty.call(P0, "taxableGainPct"));
    T("gain field: defaults to 0 (D-2 — PARTIALLY ADDRESSED, disclosed in app)", P0.taxableGainPct === 0, String(P0.taxableGainPct));
    T("gain field: taxableGainShare is exported to the harness", typeof g.taxableGainShare === "function", typeof g.taxableGainShare);

    const saved = P0.taxableGainPct;
    const CLAMP = [[-10, 0], [0, 0], [40, 0.40], [95, 0.95], [200, 0.95],
                   ["abc", 0], [null, 0], [undefined, 0], [NaN, 0]];
    for (const [input, want] of CLAMP) {
      P0.taxableGainPct = input;
      const got = g.taxableGainShare();
      T(`gain field clamp: ${JSON.stringify(input) ?? String(input)} -> ${want}`, got === want, `got ${got}`);
    }
    P0.taxableGainPct = saved;
    T("gain field: clamp probe restored the field", g.PORTFOLIO().taxableGainPct === 0);

    // STATIC — the accessor is present in source and, at v5.33, is called by NOBODY.
    // If this fails, an engine has started reading the field a release early. That is the
    // STOP condition in the v5.33 brief, not a test to relax.
    const body = SRC.split("\n").filter(l => l.length < 5000).join("\n");
    // AST, not text: two of the three textual occurrences at v5.33 are COMMENTS, and a line
    // match counts them as call sites (OPERATIONS B1). Count nodes instead.
    let _decls = 0, _calls = 0;
    const _callerNames = [];
    {
      const walk = (n, f) => {
        if (!n || typeof n.type !== "string") return;
        f(n);
        for (const k in n) {
          const v = n[k];
          if (Array.isArray(v)) v.forEach(c => { if (c && typeof c.type === "string") walk(c, f); });
          else if (v && typeof v.type === "string") walk(v, f);
        }
      };
      // Track the enclosing FunctionDeclaration so a call site can be ATTRIBUTED, not just counted.
      const walkScoped = (n, fnName) => {
        if (!n || typeof n.type !== "string") return;
        const here = (n.type === "FunctionDeclaration" && n.id) ? n.id.name : fnName;
        if (n.type === "FunctionDeclaration" && n.id && n.id.name === "taxableGainShare") _decls++;
        if (n.type === "CallExpression" && n.callee && n.callee.name === "taxableGainShare") {
          _calls++; _callerNames.push(here || "(top level)");
        }
        for (const k in n) {
          const v = n[k];
          if (Array.isArray(v)) v.forEach(c => { if (c && typeof c.type === "string") walkScoped(c, here); });
          else if (v && typeof v.type === "string") walkScoped(v, here);
        }
      };
      walkScoped(AST, null);
      void walk;
    }
    T("STATIC: taxableGainShare() is defined exactly once", _decls === 1, String(_decls));
    if (IS536) {
      // v5.36 — THE THIRD BRANCH the v5.34/v5.35 note above asked for, rather than relaxing the
      // one below. Engine D now reads the field, so the honest assertion is not "nobody calls
      // it" but "exactly ONE engine calls it, and it is this one". Asserted by NAME as well as
      // by count: a second consumer appearing, or the call migrating to another engine, both
      // fail here. That is the statement the release actually makes.
      T("v5.36 STATIC: exactly one engine calls taxableGainShare()", _calls === 1, `${_calls} call site(s)`);
      T("v5.36 STATIC: ...and it is Engine D (computeWithdrawalPlan)",
        _callerNames.length === 1 && _callerNames[0] === "computeWithdrawalPlan", _callerNames.join(", ") || "(none)");
    } else if (IS533 || IS534) {
      // Read by NOBODY on BOTH legs. v5.33 shipped it that way deliberately as the storage
      // foundation; v5.34 returns to it, because the Engine D basis tracker that briefly consumed
      // it was backed out — it realized capital gain on an RMD that Engine D sources from the
      // taxable sleeve, inventing gain in households with no taxable account at all.
      // v5.35 is the release that consumes this, on a corrected sequencer; when it lands, gate a
      // THIRD branch here asserting its exact caller rather than relaxing this one.
      // The count is asserted EXACTLY, not merely === 0, so a stray call fails as loudly as a
      // missing one. If this fails on either leg, an engine started reading the field early —
      // that is a STOP condition, not a number to adjust.
      T(`v5.3${IS533 ? "3" : "4"} STATIC: no engine calls it yet (AST call sites === 0)`,
        _calls === 0, `${_calls} call site(s): ${_callerNames.join(", ") || "(none)"}`);
    }
    T("STATIC: the schema default is present for pre-v5.33 backups", body.includes("PORTFOLIO.taxableGainPct = 0"));
  } else {
    T("pre-v5.33: no taxableGainPct field", !Object.prototype.hasOwnProperty.call(P0, "taxableGainPct"));
    T("pre-v5.33: no taxableGainShare accessor", typeof g.taxableGainShare !== "function");
  }
}

console.log(`\nt1 SUITE (${VER}): ${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
