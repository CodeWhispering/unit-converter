import { describe, it, expect } from 'vitest';
import { parseHash, serializeState, defaultState } from '../src/state.js';

describe('estado na URL', () => {
  it('ida e volta preservam o estado', () => {
    const state = { category: 'temperature', value: '-12,5', from: 'c', to: 'k' };
    expect(parseHash(serializeState(state))).toEqual(state);
  });

  it('codifica caracteres especiais do valor', () => {
    expect(serializeState({ category: 'length', value: '1 000', from: 'm', to: 'km' })).toBe(
      '#/length/1%20000/m/km',
    );
  });

  it('usa o padrão quando o hash está vazio', () => {
    expect(parseHash('')).toEqual(defaultState());
  });

  it('ignora categoria inexistente', () => {
    expect(parseHash('#/luz/1/a/b')).toEqual(defaultState());
  });

  it('corrige unidades inválidas mantendo a categoria', () => {
    expect(parseHash('#/mass/5/xyz/lb')).toEqual({ category: 'mass', value: '5', from: 'kg', to: 'lb' });
  });

  it('tolera codificação malformada e valores longos demais', () => {
    expect(parseHash('#/length/%E0%A4%A/m/km').value).toBe('1');
    expect(parseHash(`#/length/${'9'.repeat(100)}/m/km`).value).toBe('1');
  });
});
