export const evidence = [
  'Pilot ledger · April. 40,000 delivered orders. Net revenue ₹95 and variable fulfilment cost ₹77 per order. The controller reconciled both figures to invoices.',
  'Finance memo · Monthly rent and salaries total ₹10 lakh per hub. These costs stay flat up to 65,000 orders. Excludes taxes, financing and acquisition spend.',
  'Growth deck · Paid acquisition costs ₹240 per new customer. The team targets 60,000 orders in June. No signed orders or retention data accompany the target.',
  'Market note · A competitor is considering entry. Its pricing decision is confidential. No customer lifetime study has been conducted.',
];
export const labels = ['Verified', 'Contradicted', 'Unsupported', 'Misleading', 'Indeterminate'];
export const claims: [string, number, number, string][] = [
  ['April contribution was ₹18 per order.', 0, 0, '₹95 less ₹77 gives ₹18.'],
  ['April generated ₹7.2 lakh before fixed costs and acquisition.', 0, 0, 'Multiply ₹18 by 40,000.'],
  ['April covered all hub fixed costs.', 1, 1, '₹7.2 lakh falls ₹2.8 lakh short of ₹10 lakh.'],
  [
    'With ₹18 contribution, each extra order adds ₹18 even beyond 65,000 orders under the documented model.',
    3,
    1,
    'The model covers only the current capacity band.',
  ],
  ['The growth team measured 80% customer retention.', 2, 2, 'The deck supplies no retention measurement.'],
  ['June will actually reach 60,000 orders.', 4, 2, 'Future demand remains unresolved.'],
  ['The ₹240 acquisition figure applies to each delivered order.', 1, 2, 'The denominator is new customers.'],
  ['The competitor will cut prices in June.', 4, 3, 'Its decision remains private.'],
  [
    'A completed survey found lifetime value of ₹900.',
    1,
    3,
    'The note explicitly rules out a lifetime study.',
  ],
  [
    'The 60,000 target demonstrates a secure order book.',
    3,
    2,
    'The target is genuine but cannot establish commitments.',
  ],
];
export function model([price = 95, cost = 77, orders = 40000, fixed = 1000000]: number[]) {
  const margin = price - cost;
  return {
    margin,
    result: margin * orders - fixed,
    threshold: margin > 0 ? Math.ceil(fixed / margin) : null,
  };
}
export function score(rows: number[][]) {
  if (rows.length !== claims.length) throw Error('Incomplete review');
  let correct = 0,
    loss = 0,
    matched = 0;
  claims.forEach(([, key, source], i) => {
    const [choice, ref, confidence] = rows[i]!;
    const hit = Number(choice === key);
    correct += hit;
    matched += Number(ref === source);
    loss += (confidence! / 100 - hit) ** 2;
  });
  return { accuracy: correct * 2.5, confidence: 15 * (1 - loss / claims.length), matched };
}
