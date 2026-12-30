import { describe, it, expect } from 'vitest';
import {
  convert,
  convertToAll,
  linearRelation,
  customFormula,
  validate,
  clean,
  ConversionError,
} from '../src/converter.js';
import { CATEGORIES, DEFAULT_PAIRS } from '../src/units.js';

describe('valores de referência', () => {
  it.each([
    // [valor, categoria, de, para, esperado]
    [1, 'length', 'in', 'cm', 2.54],
    [1, 'length', 'mi', 'km', 1.609344],
    [1, 'length', 'ft', 'in', 12],
    [1, 'length', 'nmi', 'm', 1852],
    [1, 'mass', 'lb', 'kg', 0.45359237],
    [1, 'mass', 'kg', 'g', 1000],
    [16, 'mass', 'oz', 'lb', 1],
    [1, 'mass', 'arroba', 'kg', 15],
    [100, 'temperature', 'c', 'f', 212],
    [32, 'temperature', 'f', 'c', 0],
    [-40, 'temperature', 'c', 'f', -40],
    [0, 'temperature', 'k', 'c', -273.15],
    [98.6, 'temperature', 'f', 'c', 37],
    [1, 'volume', 'gal', 'l', 3.785411784],
    [1, 'volume', 'm3', 'l', 1000],
    [1, 'volume', 'cup', 'tbsp', 16],
    [1, 'area', 'ha', 'm2', 10000],
    [1, 'area', 'alqsp', 'ha', 2.42],
    [1, 'area', 'alqmg', 'alqsp', 2],
    [36, 'speed', 'kmh', 'ms', 10],
    [1, 'speed', 'kn', 'kmh', 1.852],
    [1, 'time', 'd', 'h', 24],
    [90, 'time', 'min', 'h', 1.5],
    [1, 'data', 'B', 'bit', 8],
    [1, 'data', 'GiB', 'MiB', 1024],
    [1, 'data', 'GB', 'MB', 1000],
    [1, 'pressure', 'atm', 'pa', 101325],
    [1, 'pressure', 'bar', 'kpa', 100],
    [1, 'energy', 'kcal', 'cal', 1000],
    [1, 'energy', 'kwh', 'kj', 3600],
  ])('%s %s: %s → %s = %s', (value, category, from, to, expected) => {
    expect(convert(value, category, from, to)).toBe(expected);
  });

  it('converte 1 TB em GiB (decimal vs. binário)', () => {
    expect(convert(1, 'data', 'TB', 'GiB')).toBeCloseTo(931.3225746, 6);
  });

  it('é reversível', () => {
    for (const [category, { units }] of Object.entries(CATEGORIES)) {
      const keys = Object.keys(units);
      for (const from of keys) {
        for (const to of keys) {
          const there = convert(123.456, category, from, to);
          expect(convert(there, category, to, from)).toBeCloseTo(123.456, 6);
        }
      }
    }
  });

  it('devolve o mesmo valor quando as unidades são iguais', () => {
    expect(convert(7.5, 'length', 'm', 'm')).toBe(7.5);
  });
});

describe('validação', () => {
  it('rejeita massa, volume, área, tempo e dados negativos', () => {
    for (const category of ['mass', 'volume', 'area', 'time', 'data']) {
      const unit = Object.keys(CATEGORIES[category].units)[0];
      expect(() => validate(category, unit, -1)).toThrow(ConversionError);
    }
  });

  it('aceita valores negativos onde fazem sentido', () => {
    expect(convert(-5, 'length', 'm', 'cm')).toBe(-500);
    expect(convert(-10, 'temperature', 'c', 'f')).toBe(14);
  });

  it('bloqueia temperaturas abaixo do zero absoluto, em qualquer escala', () => {
    expect(() => convert(-300, 'temperature', 'c', 'f')).toThrow(/zero absoluto \(-273,15 °C\)/);
    expect(() => convert(-1, 'temperature', 'k', 'c')).toThrow(/zero absoluto \(0 K\)/);
    expect(() => convert(-500, 'temperature', 'f', 'c')).toThrow(/zero absoluto \(-459,67 °F\)/);
    expect(convert(-459.67, 'temperature', 'f', 'k')).toBe(0);
  });

  it('rejeita valores não numéricos', () => {
    expect(() => convert(NaN, 'length', 'm', 'cm')).toThrow('Informe um número válido');
    expect(() => convert(Infinity, 'length', 'm', 'cm')).toThrow(ConversionError);
  });

  it('rejeita categoria ou unidade desconhecida', () => {
    expect(() => convert(1, 'luz', 'm', 'cm')).toThrow(/Categoria desconhecida/);
    expect(() => convert(1, 'length', 'm', 'parsec')).toThrow(/Unidade desconhecida/);
  });
});

describe('convertToAll', () => {
  it('gera uma linha por unidade da categoria', () => {
    const rows = convertToAll(1, 'length', 'm');
    expect(rows).toHaveLength(Object.keys(CATEGORIES.length.units).length);
    expect(rows.find((row) => row.key === 'cm').value).toBe(100);
  });
});

describe('linearRelation', () => {
  it('descreve conversões proporcionais', () => {
    expect(linearRelation('length', 'in', 'cm')).toEqual({ a: 2.54, b: 0 });
  });

  it('descreve conversões com deslocamento', () => {
    expect(linearRelation('temperature', 'c', 'f')).toEqual({ a: 1.8, b: 32 });
    expect(linearRelation('temperature', 'c', 'k')).toEqual({ a: 1, b: 273.15 });
  });

  it('tem fórmula legível para todos os pares de temperatura', () => {
    const keys = Object.keys(CATEGORIES.temperature.units);
    for (const from of keys) {
      for (const to of keys) {
        if (from !== to) expect(customFormula('temperature', from, to)).toEqual(expect.any(String));
      }
    }
    expect(customFormula('length', 'm', 'cm')).toBeNull();
  });
});

describe('catálogo', () => {
  it('todos os pares padrão existem', () => {
    for (const [category, [from, to]] of Object.entries(DEFAULT_PAIRS)) {
      expect(CATEGORIES[category].units).toHaveProperty(from);
      expect(CATEGORIES[category].units).toHaveProperty(to);
    }
  });

  it('a unidade-base de cada categoria tem fator 1', () => {
    for (const category of Object.values(CATEGORIES)) {
      const base = category.units[category.base];
      if (base.factor !== undefined) expect(base.factor).toBe(1);
      else expect(base.toBase(5)).toBe(5);
    }
  });

  it('clean remove ruído de ponto flutuante', () => {
    expect(clean(0.1 + 0.2)).toBe(0.3);
    expect(Object.is(clean(-0), 0)).toBe(true);
  });
});
