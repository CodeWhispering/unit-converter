import './style.css';
import { CATEGORIES } from './units.js';
import { convert, convertToAll, linearRelation, customFormula, getUnit, ConversionError } from './converter.js';
import { parseNumber, formatValue, plainValue, describeRelation, InputError } from './format.js';
import { defaultState, parseHash, serializeState } from './state.js';

const $ = (selector) => document.querySelector(selector);
const el = {
  tabs: $('#tabs'),
  value: $('#value'),
  from: $('#from'),
  to: $('#to'),
  swap: $('#swap'),
  result: $('#result'),
  error: $('#value-error'),
  formula: $('#formula'),
  copyLink: $('#copy-link'),
  table: $('#table'),
  tableTitle: $('#table-title'),
  toast: $('#toast'),
};

let state = parseHash(location.hash);
let toastTimer;

/* ---------- Montagem ---------- */

function buildTabs() {
  const tabs = Object.entries(CATEGORIES).map(([key, category]) => {
    const tab = document.createElement('button');
    tab.type = 'button';
    tab.className = 'tab';
    tab.setAttribute('role', 'tab');
    tab.id = `tab-${key}`;
    tab.dataset.category = key;
    tab.textContent = category.shortLabel ?? category.label;
    tab.title = category.label;
    tab.setAttribute('aria-controls', 'board');
    return tab;
  });
  el.tabs.replaceChildren(...tabs);
}

function fillUnitSelects() {
  const units = Object.entries(CATEGORIES[state.category].units);
  const options = (selected) =>
    units.map(([key, unit]) => new Option(`${unit.name} (${unit.symbol})`, key, false, key === selected));
  el.from.replaceChildren(...options(state.from));
  el.to.replaceChildren(...options(state.to));
}

/* ---------- Renderização ---------- */

function syncTabs() {
  for (const tab of el.tabs.children) {
    const active = tab.dataset.category === state.category;
    tab.setAttribute('aria-selected', String(active));
    tab.tabIndex = active ? 0 : -1;
  }
}

function render({ updateHash = true } = {}) {
  const { category, from, to } = state;
  const fromUnit = getUnit(category, from);
  const toUnit = getUnit(category, to);

  el.error.textContent = '';
  el.value.removeAttribute('aria-invalid');
  el.tableTitle.textContent = `Equivalências de ${CATEGORIES[category].label.toLowerCase()}`;

  const custom = customFormula(category, from, to);
  el.formula.textContent =
    from === to ? 'As unidades são iguais' : custom ?? describeRelation(linearRelation(category, from, to), fromUnit.symbol, toUnit.symbol);

  if (updateHash) history.replaceState(null, '', serializeState(state));

  let value;
  try {
    value = parseNumber(state.value);
    const result = convert(value, category, from, to);
    el.result.textContent = `${formatValue(result)} ${toUnit.symbol}`;
    el.result.dataset.value = plainValue(result);
    renderTable(value);
  } catch (error) {
    if (!(error instanceof InputError || error instanceof ConversionError)) throw error;
    el.error.textContent = error.message;
    el.value.setAttribute('aria-invalid', 'true');
    el.result.textContent = '—';
    delete el.result.dataset.value;
    renderTable(null);
  }
}

function renderTable(value) {
  if (value === null) {
    const empty = document.createElement('li');
    empty.className = 'table__empty';
    empty.textContent = 'Corrija o valor de entrada para ver as equivalências.';
    el.table.replaceChildren(empty);
    return;
  }

  const rows = convertToAll(value, state.category, state.from).map(({ key, unit, value: converted }) => {
    const item = document.createElement('li');
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'row';
    if (key === state.from) button.classList.add('row--source');
    if (key === state.to) button.classList.add('row--target');
    button.dataset.copy = plainValue(converted);
    button.dataset.symbol = unit.symbol;

    const name = document.createElement('span');
    name.className = 'row__name';
    name.textContent = unit.name;

    const amount = document.createElement('span');
    amount.className = 'row__value';
    amount.textContent = formatValue(converted);

    const symbol = document.createElement('span');
    symbol.className = 'row__symbol';
    symbol.textContent = unit.symbol;

    button.append(name, amount, symbol);
    item.append(button);
    return item;
  });
  el.table.replaceChildren(...rows);
}

function showToast(message) {
  el.toast.textContent = message;
  el.toast.classList.add('toast--visible');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.toast.classList.remove('toast--visible'), 1800);
}

async function copy(text, message) {
  try {
    await navigator.clipboard.writeText(text);
    showToast(message);
  } catch {
    showToast('Não foi possível copiar. Selecione e copie manualmente.');
  }
}

/* ---------- Ações ---------- */

function selectCategory(category) {
  if (category === state.category) return;
  state = { ...defaultState(category), value: state.value };
  fillUnitSelects();
  syncTabs();
  render();
}

el.tabs.addEventListener('click', (event) => {
  const tab = event.target.closest('[data-category]');
  if (tab) selectCategory(tab.dataset.category);
});

// Navegação por setas entre as abas (padrão WAI-ARIA para tablist).
el.tabs.addEventListener('keydown', (event) => {
  const keys = Object.keys(CATEGORIES);
  const index = keys.indexOf(state.category);
  const moves = { ArrowRight: 1, ArrowLeft: -1, Home: -index, End: keys.length - 1 - index };
  if (!(event.key in moves)) return;
  event.preventDefault();
  const next = keys[(index + moves[event.key] + keys.length) % keys.length];
  selectCategory(next);
  document.getElementById(`tab-${next}`).focus();
  document.getElementById(`tab-${next}`).scrollIntoView({ block: 'nearest', inline: 'nearest' });
});

el.value.addEventListener('input', () => {
  state = { ...state, value: el.value.value };
  render();
});

el.from.addEventListener('change', () => {
  state = { ...state, from: el.from.value };
  render();
});

el.to.addEventListener('change', () => {
  state = { ...state, to: el.to.value };
  render();
});

el.swap.addEventListener('click', () => {
  state = { ...state, from: state.to, to: state.from };
  el.from.value = state.from;
  el.to.value = state.to;
  el.swap.classList.toggle('swap--turned');
  render();
});

el.table.addEventListener('click', (event) => {
  const row = event.target.closest('[data-copy]');
  if (row) copy(row.dataset.copy, `${row.dataset.copy} ${row.dataset.symbol} copiado`);
});

el.copyLink.addEventListener('click', () => copy(location.href, 'Link da conversão copiado'));

window.addEventListener('hashchange', () => {
  state = parseHash(location.hash);
  el.value.value = state.value;
  fillUnitSelects();
  syncTabs();
  render({ updateHash: false });
});

/* ---------- Início ---------- */

buildTabs();
el.value.value = state.value;
fillUnitSelects();
syncTabs();
render();
