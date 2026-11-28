// Deal Audit — the verdict scale.
// Every deal carries one verdict, earned from the evidence in its card:
// a tracked price history, the store's own page, or a named deals source.

export const VERDICTS = {
  record:  { label: 'RECORD LOW',    score: 5, blurb: 'The lowest price ever tracked on it.' },
  strong:  { label: 'STRONG DEAL',   score: 4, blurb: 'A deep, verified cut well below the usual price.' },
  repeat:  { label: 'REPEAT LOW',    score: 3, blurb: 'Good price, but it only matches an earlier sale.' },
  routine: { label: 'ROUTINE SALE',  score: 2, blurb: 'A real cut that is nothing special — it comes around often.' },
  caution: { label: 'CHECK THE MATH', score: 1, blurb: 'The headline discount leans on a shaky "usual" price.' },
};

export function verdictOf(deal) {
  return VERDICTS[deal.verdict] || VERDICTS.routine;
}

export function discountPct(deal) {
  if (!deal.usual || deal.usual <= deal.price) return 0;
  return Math.round((1 - deal.price / deal.usual) * 100);
}

export function savings(deal) {
  return Math.max(0, deal.usual - deal.price);
}

// Default shopper order: verdict first, then the size of the cut.
export function byVerdict(a, b) {
  const d = verdictOf(b).score - verdictOf(a).score;
  if (d !== 0) return d;
  return discountPct(b) - discountPct(a);
}

export function byDiscount(a, b) {
  return discountPct(b) - discountPct(a) || savings(b) - savings(a);
}

export function bySavings(a, b) {
  return savings(b) - savings(a);
}

export function byPrice(a, b) {
  return a.price - b.price;
}

export const SORTERS = {
  verdict: byVerdict,
  discount: byDiscount,
  savings: bySavings,
  price: byPrice,
};
