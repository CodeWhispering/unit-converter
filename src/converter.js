import { CATEGORIES } from './units.js';

export class ConversionError extends Error {
  constructor(message) {
    super(message);
    this.name = 'ConversionError';
  }
}

export function getCategory(categoryKey) {
  const category = CATEGORIES[categoryKey];
  if (!category) throw new ConversionError(`Categoria desconhecida: ${categoryKey}`);
  return category;
}

export function getUnit(categoryKey, unitKey) {
  const unit = getCategory(categoryKey).units[unitKey];
  if (!unit) throw new ConversionError(`Unidade desconhecida: ${unitKey}`);
  return unit;
}

function toBase(unit, value) {
  return unit.toBase ? unit.toBase(value) : value * unit.factor;
}

function fromBase(unit, value) {
  return unit.fromBase ? unit.fromBase(value) : value / unit.factor;
}

/** Remove ruído de ponto flutuante mantendo 12 dígitos significativos. */
export function clean(value) {
  if (value === 0) return 0;
  const rounded = Number(value.toPrecision(12));
  return Object.is(rounded, -0) ? 0 : rounded;
}

/** Valida limites físicos da categoria (massa negativa, abaixo do zero absoluto…). */
export function validate(categoryKey, unitKey, value) {
  if (typeof value !== 'number' || !Number.isFinite(value)) {
    throw new ConversionError('Informe um número válido');
  }
  const category = getCategory(categoryKey);
  const unit = getUnit(categoryKey, unitKey);

  if (category.nonNegative && value < 0) {
    throw new ConversionError(`Valores de ${category.label.toLowerCase()} não podem ser negativos`);
  }
  if (category.minBase !== undefined && toBase(unit, value) < category.minBase - 1e-9) {
    const limit = clean(fromBase(unit, category.minBase));
    throw new ConversionError(`Abaixo do zero absoluto (${String(limit).replace('.', ',')} ${unit.symbol})`);
  }
}

export function convert(value, categoryKey, fromKey, toKey) {
  validate(categoryKey, fromKey, value);
  const from = getUnit(categoryKey, fromKey);
  const to = getUnit(categoryKey, toKey);
  if (fromKey === toKey) return value;
  return clean(fromBase(to, toBase(from, value)));
}

/** Converte para todas as unidades da categoria (tabela de referência). */
export function convertToAll(value, categoryKey, fromKey) {
  const category = getCategory(categoryKey);
  return Object.entries(category.units).map(([key, unit]) => ({
    key,
    unit,
    value: convert(value, categoryKey, fromKey, key),
  }));
}

/**
 * Descreve a conversão como uma relação linear y = a·x + b.
 * Todas as conversões do catálogo são lineares, inclusive as de temperatura,
 * então dois pontos (x = 0 e x = 1) bastam para obter a e b.
 */
/** Fórmula escrita à mão, quando a categoria define uma mais legível que a forma a·x + b. */
export function customFormula(categoryKey, fromKey, toKey) {
  return getCategory(categoryKey).formulas?.[`${fromKey}>${toKey}`] ?? null;
}

export function linearRelation(categoryKey, fromKey, toKey) {
  const from = getUnit(categoryKey, fromKey);
  const to = getUnit(categoryKey, toKey);
  const at = (x) => fromBase(to, toBase(from, x));
  const b = clean(at(0));
  const a = clean(at(1) - at(0));
  return { a, b };
}
