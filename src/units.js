/**
 * Catálogo de unidades.
 *
 * Cada categoria tem uma unidade-base. Unidades lineares declaram `factor`
 * (quantas unidades-base cabem em 1 unidade). Unidades com deslocamento,
 * como temperatura, declaram `toBase` e `fromBase`.
 *
 * Fatores exatos por definição internacional quando existem
 * (ex.: 1 polegada = 0,0254 m; 1 libra = 0,45359237 kg).
 */

export const CATEGORIES = {
  length: {
    label: 'Comprimento',
    base: 'm',
    units: {
      mm: { name: 'Milímetro', symbol: 'mm', factor: 0.001 },
      cm: { name: 'Centímetro', symbol: 'cm', factor: 0.01 },
      m: { name: 'Metro', symbol: 'm', factor: 1 },
      km: { name: 'Quilômetro', symbol: 'km', factor: 1000 },
      in: { name: 'Polegada', symbol: 'in', factor: 0.0254 },
      ft: { name: 'Pé', symbol: 'ft', factor: 0.3048 },
      yd: { name: 'Jarda', symbol: 'yd', factor: 0.9144 },
      mi: { name: 'Milha', symbol: 'mi', factor: 1609.344 },
      nmi: { name: 'Milha náutica', symbol: 'nmi', factor: 1852 },
    },
  },
  mass: {
    label: 'Massa',
    base: 'kg',
    nonNegative: true,
    units: {
      mg: { name: 'Miligrama', symbol: 'mg', factor: 1e-6 },
      g: { name: 'Grama', symbol: 'g', factor: 0.001 },
      kg: { name: 'Quilograma', symbol: 'kg', factor: 1 },
      t: { name: 'Tonelada', symbol: 't', factor: 1000 },
      oz: { name: 'Onça', symbol: 'oz', factor: 0.028349523125 },
      lb: { name: 'Libra', symbol: 'lb', factor: 0.45359237 },
      st: { name: 'Stone', symbol: 'st', factor: 6.35029318 },
      arroba: { name: 'Arroba', symbol: '@', factor: 15 },
    },
  },
  temperature: {
    label: 'Temperatura',
    base: 'c',
    // Zero absoluto, expresso na unidade-base (°C).
    minBase: -273.15,
    formulas: {
      'c>f': '°F = °C × 9/5 + 32',
      'f>c': '°C = (°F − 32) × 5/9',
      'c>k': 'K = °C + 273,15',
      'k>c': '°C = K − 273,15',
      'f>k': 'K = (°F − 32) × 5/9 + 273,15',
      'k>f': '°F = (K − 273,15) × 9/5 + 32',
    },
    units: {
      c: { name: 'Celsius', symbol: '°C', toBase: (v) => v, fromBase: (v) => v },
      f: { name: 'Fahrenheit', symbol: '°F', toBase: (v) => ((v - 32) * 5) / 9, fromBase: (v) => (v * 9) / 5 + 32 },
      k: { name: 'Kelvin', symbol: 'K', toBase: (v) => v - 273.15, fromBase: (v) => v + 273.15 },
    },
  },
  volume: {
    label: 'Volume',
    base: 'l',
    nonNegative: true,
    units: {
      ml: { name: 'Mililitro', symbol: 'mL', factor: 0.001 },
      l: { name: 'Litro', symbol: 'L', factor: 1 },
      m3: { name: 'Metro cúbico', symbol: 'm³', factor: 1000 },
      tsp: { name: 'Colher de chá (EUA)', symbol: 'tsp', factor: 0.00492892159375 },
      tbsp: { name: 'Colher de sopa (EUA)', symbol: 'tbsp', factor: 0.01478676478125 },
      floz: { name: 'Onça líquida (EUA)', symbol: 'fl oz', factor: 0.0295735295625 },
      cup: { name: 'Xícara (EUA)', symbol: 'cup', factor: 0.2365882365 },
      gal: { name: 'Galão (EUA)', symbol: 'gal', factor: 3.785411784 },
      galuk: { name: 'Galão imperial', symbol: 'gal UK', factor: 4.54609 },
    },
  },
  area: {
    label: 'Área',
    base: 'm2',
    nonNegative: true,
    units: {
      cm2: { name: 'Centímetro quadrado', symbol: 'cm²', factor: 1e-4 },
      m2: { name: 'Metro quadrado', symbol: 'm²', factor: 1 },
      ha: { name: 'Hectare', symbol: 'ha', factor: 10000 },
      km2: { name: 'Quilômetro quadrado', symbol: 'km²', factor: 1e6 },
      ft2: { name: 'Pé quadrado', symbol: 'ft²', factor: 0.09290304 },
      ac: { name: 'Acre', symbol: 'ac', factor: 4046.8564224 },
      alqsp: { name: 'Alqueire paulista', symbol: 'alq. SP', factor: 24200 },
      alqmg: { name: 'Alqueire mineiro', symbol: 'alq. MG', factor: 48400 },
    },
  },
  speed: {
    label: 'Velocidade',
    base: 'ms',
    units: {
      ms: { name: 'Metro por segundo', symbol: 'm/s', factor: 1 },
      kmh: { name: 'Quilômetro por hora', symbol: 'km/h', factor: 1 / 3.6 },
      mph: { name: 'Milha por hora', symbol: 'mph', factor: 0.44704 },
      kn: { name: 'Nó', symbol: 'kn', factor: 1852 / 3600 },
      fts: { name: 'Pé por segundo', symbol: 'ft/s', factor: 0.3048 },
    },
  },
  time: {
    label: 'Tempo',
    base: 's',
    nonNegative: true,
    units: {
      ms: { name: 'Milissegundo', symbol: 'ms', factor: 0.001 },
      s: { name: 'Segundo', symbol: 's', factor: 1 },
      min: { name: 'Minuto', symbol: 'min', factor: 60 },
      h: { name: 'Hora', symbol: 'h', factor: 3600 },
      d: { name: 'Dia', symbol: 'd', factor: 86400 },
      wk: { name: 'Semana', symbol: 'sem', factor: 604800 },
      yr: { name: 'Ano (365 dias)', symbol: 'a', factor: 31536000 },
    },
  },
  data: {
    label: 'Dados digitais',
    shortLabel: 'Dados',
    base: 'B',
    nonNegative: true,
    units: {
      bit: { name: 'Bit', symbol: 'bit', factor: 0.125 },
      B: { name: 'Byte', symbol: 'B', factor: 1 },
      kB: { name: 'Quilobyte', symbol: 'kB', factor: 1e3 },
      MB: { name: 'Megabyte', symbol: 'MB', factor: 1e6 },
      GB: { name: 'Gigabyte', symbol: 'GB', factor: 1e9 },
      TB: { name: 'Terabyte', symbol: 'TB', factor: 1e12 },
      KiB: { name: 'Kibibyte', symbol: 'KiB', factor: 1024 },
      MiB: { name: 'Mebibyte', symbol: 'MiB', factor: 1024 ** 2 },
      GiB: { name: 'Gibibyte', symbol: 'GiB', factor: 1024 ** 3 },
      TiB: { name: 'Tebibyte', symbol: 'TiB', factor: 1024 ** 4 },
    },
  },
  pressure: {
    label: 'Pressão',
    base: 'pa',
    units: {
      pa: { name: 'Pascal', symbol: 'Pa', factor: 1 },
      kpa: { name: 'Quilopascal', symbol: 'kPa', factor: 1000 },
      bar: { name: 'Bar', symbol: 'bar', factor: 1e5 },
      atm: { name: 'Atmosfera', symbol: 'atm', factor: 101325 },
      psi: { name: 'Libra por pol²', symbol: 'psi', factor: 6894.757293168 },
      mmhg: { name: 'Milímetro de mercúrio', symbol: 'mmHg', factor: 133.322387415 },
    },
  },
  energy: {
    label: 'Energia',
    base: 'j',
    units: {
      j: { name: 'Joule', symbol: 'J', factor: 1 },
      kj: { name: 'Quilojoule', symbol: 'kJ', factor: 1000 },
      cal: { name: 'Caloria', symbol: 'cal', factor: 4.184 },
      kcal: { name: 'Quilocaloria', symbol: 'kcal', factor: 4184 },
      wh: { name: 'Watt-hora', symbol: 'Wh', factor: 3600 },
      kwh: { name: 'Quilowatt-hora', symbol: 'kWh', factor: 3.6e6 },
      btu: { name: 'BTU', symbol: 'BTU', factor: 1055.05585262 },
    },
  },
};

/** Unidades padrão ao abrir cada categoria. */
export const DEFAULT_PAIRS = {
  length: ['km', 'mi'],
  mass: ['kg', 'lb'],
  temperature: ['c', 'f'],
  volume: ['l', 'gal'],
  area: ['ha', 'alqsp'],
  speed: ['kmh', 'mph'],
  time: ['h', 'min'],
  data: ['GB', 'GiB'],
  pressure: ['psi', 'bar'],
  energy: ['kwh', 'kcal'],
};
