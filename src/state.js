import { CATEGORIES, DEFAULT_PAIRS } from './units.js';

/**
 * Estado compartilhável pela URL: #/categoria/valor/origem/destino
 * Ex.: #/length/42/km/mi
 */

export function defaultState(category = 'length') {
  const [from, to] = DEFAULT_PAIRS[category];
  return { category, value: '1', from, to };
}

export function serializeState({ category, value, from, to }) {
  return `#/${category}/${encodeURIComponent(value)}/${from}/${to}`;
}

/** Lê o hash; qualquer parte inválida cai no padrão da categoria. */
export function parseHash(hash) {
  const [category, rawValue, from, to] = String(hash ?? '')
    .replace(/^#\/?/, '')
    .split('/');

  if (!CATEGORIES[category]) return defaultState();
  const fallback = defaultState(category);
  const units = CATEGORIES[category].units;

  let value = fallback.value;
  try {
    const decoded = decodeURIComponent(rawValue ?? '');
    if (decoded !== '' && decoded.length <= 40) value = decoded;
  } catch {
    // Sequência % malformada: mantém o valor padrão.
  }

  return {
    category,
    value,
    from: units[from] ? from : fallback.from,
    to: units[to] ? to : fallback.to,
  };
}
