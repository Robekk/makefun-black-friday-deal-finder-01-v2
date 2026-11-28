// Deal Audit — renders the finder, wires search/filters/sort, and
// renders the cross-store comparisons. State also reads the URL query
// (?q=, ?cat=, ?store=, ?min=, ?verdict=, ?sort=) so a view can be linked.

import { DEALS, COMPARES, CHECKED_DAY } from './deals-data.js';
import { VERDICTS, verdictOf, discountPct, SORTERS } from './verdicts.js';
import { money, pctOff, el } from './format.js';

const params = new URLSearchParams(location.search);
const state = {
  q: params.get('q') || '',
  cat: params.get('cat') || 'All',
  store: params.get('store') || '',
  min: Number(params.get('min') || 0),
  verdict: params.get('verdict') || '',
  sort: params.get('sort') || 'verdict',
};

const grid = document.getElementById('grid');
const countLine = document.getElementById('result-count');
const noResults = document.getElementById('no-results');

function dealCard(deal) {
  const card = el('article', 'deal-card v-' + deal.verdict);
  const head = el('div', 'card-head');
  head.append(el('span', 'badge', verdictOf(deal).label), el('span', 'card-cat', deal.category));
  card.append(head);
  card.append(el('h3', 'card-product', deal.product));
  card.append(el('p', 'card-spec', deal.spec));
  const priceRow = el('div', 'price-row');
  priceRow.append(el('span', 'price', money(deal.price)), el('span', 'usual', money(deal.usual)), el('span', 'off', pctOff(deal)));
  card.append(priceRow);
  card.append(el('p', 'card-store', 'at ' + deal.store));
  card.append(el('p', 'card-evidence', deal.evidence));
  const foot = el('div', 'card-foot');
  const link = el('a', 'store-link', 'See it at ' + deal.store + ' →');
  link.href = deal.url;
  link.target = '_blank';
  link.rel = 'noopener';
  foot.append(link);
  foot.append(el('span', 'card-source', deal.sourceName + ' · checked ' + CHECKED_DAY));
  card.append(foot);
  return card;
}

function matches(deal) {
  if (state.cat !== 'All' && deal.category !== state.cat) return false;
  if (state.store && deal.store !== state.store) return false;
  if (state.verdict && deal.verdict !== state.verdict) return false;
  if (discountPct(deal) < state.min) return false;
  if (state.q) {
    const hay = (deal.product + ' ' + deal.spec + ' ' + deal.store + ' ' + deal.category).toLowerCase();
    if (!hay.includes(state.q.toLowerCase())) return false;
  }
  return true;
}

function render() {
  const rows = DEALS.filter(matches).sort(SORTERS[state.sort] || SORTERS.verdict);
  grid.replaceChildren(...rows.map(dealCard));
  countLine.textContent = 'Showing ' + rows.length + ' of ' + DEALS.length + ' checked deals';
  noResults.hidden = rows.length !== 0;
  const next = new URLSearchParams();
  if (state.q) next.set('q', state.q);
  if (state.cat !== 'All') next.set('cat', state.cat);
  if (state.store) next.set('store', state.store);
  if (state.min) next.set('min', String(state.min));
  if (state.verdict) next.set('verdict', state.verdict);
  if (state.sort !== 'verdict') next.set('sort', state.sort);
  history.replaceState(null, '', next.toString() ? '?' + next.toString() : location.pathname);
}

function buildChips() {
  const cats = ['All', ...new Set(DEALS.map(d => d.category))];
  const wrap = document.getElementById('category-chips');
  for (const cat of cats) {
    const n = cat === 'All' ? DEALS.length : DEALS.filter(d => d.category === cat).length;
    const chip = el('button', 'chip' + (state.cat === cat ? ' active' : ''), cat + ' · ' + n);
    chip.type = 'button';
    chip.addEventListener('click', () => {
      state.cat = cat;
      wrap.querySelectorAll('.chip').forEach(c => c.classList.toggle('active', c === chip));
      render();
    });
    wrap.append(chip);
  }
}

function buildStores() {
  const sel = document.getElementById('store');
  sel.append(el('option', '', 'All stores'));
  sel.options[0].value = '';
  for (const store of [...new Set(DEALS.map(d => d.store))].sort()) {
    const opt = el('option', '', store);
    opt.value = store;
    sel.append(opt);
  }
  sel.value = state.store;
  sel.addEventListener('change', () => { state.store = sel.value; render(); });
}

function compareCard(cmp) {
  const card = el('article', 'compare-card');
  card.append(el('h3', 'cmp-product', cmp.product));
  const list = el('ul', 'cmp-offers');
  const lowest = Math.min(...cmp.offers.map(o => o.price));
  for (const offer of cmp.offers) {
    const row = el('li', 'cmp-row' + (offer.price === lowest ? ' lowest' : ''));
    const link = el('a', 'cmp-store', offer.store);
    link.href = offer.url;
    link.target = '_blank';
    link.rel = 'noopener';
    row.append(link, el('span', 'cmp-price', money(offer.price)), el('span', 'cmp-tag', offer.tag));
    list.append(row);
  }
  card.append(list);
  card.append(el('p', 'cmp-note', cmp.note));
  return card;
}

function buildStats() {
  const storeSet = new Set(DEALS.map(d => d.store));
  for (const cmp of COMPARES) for (const offer of cmp.offers) storeSet.add(offer.store);
  const stores = storeSet.size;
  const records = DEALS.filter(d => d.verdict === 'record').length;
  const totalSaved = DEALS.reduce((sum, d) => sum + (d.usual - d.price), 0);
  const strip = document.getElementById('stats-strip');
  const items = [
    DEALS.length + ' deals checked today',
    stores + ' stores',
    COMPARES.length + ' products compared across stores',
    records + ' record lows',
    money(totalSaved) + ' of headline savings audited',
  ];
  strip.replaceChildren(...items.map(t => el('span', 'stat', t)));
}

function buildLegend() {
  const list = document.getElementById('verdict-legend');
  for (const [key, v] of Object.entries(VERDICTS)) {
    const row = el('li', 'legend-row');
    row.append(el('span', 'badge v-' + key, v.label), el('span', 'legend-text', v.blurb));
    list.append(row);
  }
}

function wire() {
  const q = document.getElementById('q');
  q.value = state.q;
  q.addEventListener('input', () => { state.q = q.value.trim(); render(); });
  const min = document.getElementById('min-discount');
  min.value = String(state.min);
  min.addEventListener('change', () => { state.min = Number(min.value); render(); });
  const verdict = document.getElementById('verdict');
  verdict.value = state.verdict;
  verdict.addEventListener('change', () => { state.verdict = verdict.value; render(); });
  const sort = document.getElementById('sort');
  sort.value = state.sort;
  sort.addEventListener('change', () => { state.sort = sort.value; render(); });
  document.getElementById('checked-day').textContent = CHECKED_DAY;
}

buildStats();
buildLegend();
document.getElementById('compares').replaceChildren(...COMPARES.map(compareCard));
buildChips();
buildStores();
wire();
render();
