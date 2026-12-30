import { describe, it, expect } from 'vitest';
import { parseNumber, formatValue, plainValue, describeRelation, InputError } from '../src/format.js';

describe('parseNumber', () => {
  it.each([
    ['1', 1],
    ['1,5', 1.5],
    ['2.5', 2.5],
    ['1.234,5', 1234.5],
    ['1,234.5', 1234.5],
    ['1.500', 1500],
    ['-40', -40],
    ['+3', 3],
    [' 12 ', 12],
    ['3e8', 300000000],
    ['1,5e-3', 0.0015],
    ['.25', 0.25],
    ['10.', 10],
  ])('"%s" → %s', (input, expected) => {
    expect(parseNumber(input)).toBe(expected);
  });

  it('rejeita vazio', () => {
    expect(() => parseNumber('')).toThrow('Informe um número');
  });

  it('rejeita texto', () => {
    expect(() => parseNumber('dez')).toThrow(InputError);
    expect(() => parseNumber('1-2')).toThrow(InputError);
  });

  it('rejeita formatos quebrados', () => {
    expect(() => parseNumber('1,2,3')).toThrow('Número em formato inválido');
    expect(() => parseNumber('1..2')).toThrow(InputError);
    expect(() => parseNumber('-')).toThrow(InputError);
  });

  it('rejeita números que estouram o intervalo', () => {
    expect(() => parseNumber('1e999')).toThrow('Número fora do intervalo suportado');
  });
});

describe('formatValue', () => {
  it('usa o padrão brasileiro', () => {
    expect(formatValue(1609.344)).toBe('1.609,344');
    expect(formatValue(-0.5)).toBe('-0,5');
    expect(formatValue(0)).toBe('0');
  });

  it('limita a 10 dígitos significativos', () => {
    expect(formatValue(1 / 3)).toBe('0,3333333333');
  });

  it('usa notação científica legível nos extremos', () => {
    expect(formatValue(1e18)).toBe('1 × 10¹⁸');
    expect(formatValue(2.5e-9)).toBe('2,5 × 10⁻⁹');
  });
});

describe('plainValue', () => {
  it('troca o ponto decimal por vírgula, sem milhar', () => {
    expect(plainValue(1609.344)).toBe('1609,344');
  });
});

describe('describeRelation', () => {
  it('multiplicação simples', () => {
    expect(describeRelation({ a: 2.54, b: 0 }, 'in', 'cm')).toBe('Multiplique o valor em in por 2,54');
  });

  it('divisão quando o inverso é um número curto', () => {
    expect(describeRelation({ a: 1 / 3.6, b: 0 }, 'km/h', 'm/s')).toBe('Divida o valor em km/h por 3,6');
    expect(describeRelation({ a: 0.001, b: 0 }, 'g', 'kg')).toBe('Divida o valor em g por 1.000');
  });

  it('relação com deslocamento', () => {
    expect(describeRelation({ a: 1, b: -273.15 }, 'K', '°C')).toBe('°C = K × 1 − 273,15');
  });

  it('unidades equivalentes', () => {
    expect(describeRelation({ a: 1, b: 0 }, 'm', 'm')).toBe('As unidades são equivalentes');
  });
});
