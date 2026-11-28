// Deal Audit — small formatting helpers.

export function money(n) {
  return '$' + n.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
}

export function moneyShort(n) {
  return Number.isInteger(n) ? '$' + String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ',') : money(n);
}

export function pctOff(deal) {
  if (!deal.usual || deal.usual <= deal.price) return '';
  return Math.round((1 - deal.price / deal.usual) * 100) + '% off';
}

export function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}
