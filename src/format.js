/**
 * Leitura e formatação de números no padrão brasileiro.
 */

export class InputError extends Error {
  constructor(message) {
    super(message);
    this.name = 'InputError';
  }
}

/**
 * Lê números digitados em formato brasileiro ou internacional.
 *   "1,5" → 1.5   "1.234,5" → 1234.5   "1.500" → 1500   "-40" → -40
 *   "2.5" → 2.5   "3e8" → 300000000
 */
export function parseNumber(text) {
  if (typeof text !== 'string') throw new InputError('Informe um número');
  const raw = text.replace(/\s/g, '');
  if (raw === '') throw new InputError('Informe um número');

  const sign = raw.startsWith('-') ? -1 : 1;
  const unsigned = raw.replace(/^[-+]/, '');
  if (!/^[0-9.,]+(e[-+]?\d+)?$/i.test(unsigned)) {
    throw new InputError('Use apenas números, vírgula, ponto e sinal');
  }

  const [mantissa, exponent = ''] = unsigned.toLowerCase().split('e');
  const lastComma = mantissa.lastIndexOf(',');
  const lastDot = mantissa.lastIndexOf('.');
  let normalized;

  if (lastComma !== -1 && lastDot !== -1) {
    const decimal = lastComma > lastDot ? ',' : '.';
    const thousands = decimal === ',' ? '.' : ',';
    normalized = mantissa.split(thousands).join('').replace(decimal, '.');
  } else if (lastComma !== -1) {
    if (mantissa.indexOf(',') !== lastComma) throw new InputError('Número em formato inválido');
    normalized = mantissa.replace(',', '.');
  } else if (/^\d{1,3}(\.\d{3})+$/.test(mantissa)) {
    normalized = mantissa.replace(/\./g, ''); // pontos como separador de milhar
  } else {
    normalized = mantissa;
  }

  if (!/^(\d+\.?\d*|\.\d+)$/.test(normalized)) throw new InputError('Número em formato inválido');
  const value = sign * Number(exponent ? `${normalized}e${exponent}` : normalized);
  if (!Number.isFinite(value)) throw new InputError('Número fora do intervalo suportado');
  return value;
}

/** Formata com até 10 dígitos significativos; notação científica nos extremos. */
export function formatValue(value, locale = 'pt-BR') {
  if (value === 0) return '0';
  const abs = Math.abs(value);
  if (abs >= 1e15 || abs < 1e-6) {
    const [mantissa, exponent] = value.toExponential(5).split('e');
    const trimmed = mantissa.replace(/\.?0+$/, '').replace('.', ',');
    return `${trimmed} × 10${toSuperscript(exponent.replace('+', ''))}`;
  }
  return new Intl.NumberFormat(locale, { maximumSignificantDigits: 10 }).format(value);
}

const SUPERSCRIPT = { '-': '⁻', 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹' };

function toSuperscript(text) {
  return [...text].map((char) => SUPERSCRIPT[char] ?? char).join('');
}

/** Valor em formato "cru" para copiar (sem separador de milhar). */
export function plainValue(value) {
  return String(value).replace('.', ',');
}

/** Texto explicativo da fórmula, a partir de y = a·x + b. */
export function describeRelation({ a, b }, fromSymbol, toSymbol) {
  if (a === 1 && b === 0) return 'As unidades são equivalentes';
  if (b === 0) {
    if (a >= 1) return `Multiplique o valor em ${fromSymbol} por ${formatValue(a)}`;
    const inverse = 1 / a;
    // Prefere "divida por 3,6" a "multiplique por 0,2777777778" quando o inverso é curto.
    const shortInverse = Number(inverse.toFixed(4));
    const isShort = Math.abs(inverse - shortInverse) < 1e-9 * inverse;
    return isShort
      ? `Divida o valor em ${fromSymbol} por ${formatValue(shortInverse)}`
      : `Multiplique o valor em ${fromSymbol} por ${formatValue(a)}`;
  }
  const sign = b < 0 ? '−' : '+';
  return `${toSymbol} = ${fromSymbol} × ${formatValue(a)} ${sign} ${formatValue(Math.abs(b))}`;
}
