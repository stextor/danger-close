// qa/ladder_v666.mjs — v6.66 (D-99; docs/SCOPE_INCOME_VIEW.md): from v6.66 the Roth tab's year table and RMD cards show the Taxes tab's figures. The suites
// that check that table against a model of their own (t23, t24, t26, t28, t70) keep their models for the rules they are about: the §86 worksheet, the claim
// dates, the prior-year-end balance, the annuity's exemption. Two things the new table does differently are written here once, from the Taxes tab's own rules.
//   1. It counts the Traditional money the plan spends. Those suites are not about spending, so on these legs they run a plan that spends nothing
//      (`noSpending`), where the draw is $0. t129 is the suite for the draw, and t95 rolls it forward.
//   2. The order of a year (`tabsYear`): the required withdrawal leaves first, then the conversion, then what is left grows. Through v6.65 the balance grew
//      first. And both spouses' money converts until the couple's last year, where the old table stopped each spouse at their own.
// An array of tags, so the registration tool widens it each release.
export const TABS_TAGS = ["v666", "v667", "v668", "v669", "v670", "v671", "v672", "v673", "v674", "v675", "v676"];
export const isTabs = VER => TABS_TAGS.includes(VER);
export function noSpending(G) { for (const r of G.EXPENSES()) r.amount = 0; G.PORTFOLIO().homeMoveCash = 0; }
// One year. a, b: each spouse's Traditional balance at the start of it (last 31 December's); nA, nB: the annuity money inside them, never converted and
// never required; rA, rB: the year's required withdrawals, figured by the caller on those opening balances; amount: the year's Roth amount; draw: the
// Traditional money the plan spends in the year, taken from both in proportion to what the required withdrawals left, annuity money at its share.
export function tabsYear({ a, b, nA = 0, nB = 0, rA = 0, rB = 0, amount, draw = 0, G = 0.045 }) {
  const qA = Math.max(0, a - nA - rA), qB = Math.max(0, b - nB - rB), conv = Math.min(amount, qA + qB), cA = qA + qB > 0 ? conv * qA / (qA + qB) : 0;
  const pA = a - rA, pB = b - rB, dA = pA + pB > 0 ? draw * pA / (pA + pB) : 0, dB = pA + pB > 0 ? draw - dA : 0;
  return { conv, a: (pA - cA - dA) * (1 + G), b: (pB - (conv - cA) - dB) * (1 + G), nA: (nA - (a > 0 ? dA * nA / a : 0)) * (1 + G), nB: (nB - (b > 0 ? dB * nB / b : 0)) * (1 + G) };
}
