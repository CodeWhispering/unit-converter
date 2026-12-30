![Conversor de Unidades](.github/banner.png)

# Conversor de Unidades

[![Testes](https://github.com/CodeWhispering/unit-converter/actions/workflows/testes.yml/badge.svg)](https://github.com/CodeWhispering/unit-converter/actions/workflows/testes.yml)

Conversor de unidades com **10 grandezas e 72 unidades**, fórmula explicada para cada conversão, tabela de equivalências e **links compartilháveis**.

![Conversor de unidades — desktop](screenshots/desktop.png)

## O problema

Converter unidades no dia a dia (receitas americanas, tamanho de arquivos, área de terreno em alqueires, pressão de pneu em psi) costuma exigir buscas separadas e raramente mostra *como* a conversão é feita. Este app converte entre todas as unidades de uma grandeza de uma vez, explica a fórmula e permite compartilhar uma conversão por link.

## Funcionalidades

- **10 grandezas**: comprimento, massa, temperatura, volume, área, velocidade, tempo, dados digitais, pressão e energia
- Unidades brasileiras: **alqueire paulista**, **alqueire mineiro** e **arroba**
- Dados digitais com prefixos decimais (kB, MB, GB) **e** binários (KiB, MiB, GiB), mostrando por que um "HD de 1 TB" aparece como ~931 GiB
- **Fórmula explicada** para cada par: "Divida o valor em km/h por 3,6", "°F = °C × 9/5 + 32"
- **Tabela de equivalências**: o valor em todas as unidades da grandeza; clique para copiar
- **Link compartilhável**: o estado fica na URL (`#/length/10/km/mi`), e "Copiar link" coloca no clipboard
- Validação física: massa, volume, área, tempo e dados não aceitam valores negativos; temperatura não aceita valores abaixo do **zero absoluto**, em qualquer escala
- Entrada flexível: `1,5`, `1.234,5`, `2.5`, `-40`, `3e8`
- Até 10 dígitos significativos e notação científica legível nos extremos (`2,5 × 10⁻⁹`)
- Abas acessíveis com navegação por setas (padrão WAI-ARIA *tablist*)
- Responsivo

## Tecnologias

- **JavaScript (ES Modules)**, sem framework
- **Vite** e **Vitest**
- Clipboard API, History API (`replaceState`) e Intl API
- HTML5 e CSS3

## Como as conversões funcionam

Cada grandeza tem uma **unidade-base**. Unidades proporcionais declaram um `factor` (quantas unidades-base valem 1 unidade). Unidades com deslocamento, como as de temperatura, declaram `toBase` e `fromBase`:

```js
// src/units.js
in: { name: 'Polegada', symbol: 'in', factor: 0.0254 },        // 1 in = 0,0254 m
f:  { name: 'Fahrenheit', symbol: '°F',
      toBase: (v) => ((v - 32) * 5) / 9, fromBase: (v) => (v * 9) / 5 + 32 },
```

A conversão sempre passa pela unidade-base: `origem → base → destino`. Como todas as relações são lineares (`y = a·x + b`), o app calcula `a` e `b` com dois pontos (x = 0 e x = 1) e gera a explicação da fórmula automaticamente para qualquer par.

Os fatores são exatos por definição internacional quando existem (polegada, libra, galão americano, atmosfera).

## Estrutura

```
unit-converter/
├── index.html
├── public/favicon.svg
├── src/
│   ├── units.js       # Catálogo de grandezas e unidades (dados)
│   ├── converter.js   # Conversão, validação física e relação linear (puro)
│   ├── format.js      # Leitura de números, formatação e texto da fórmula (puro)
│   ├── state.js       # Serialização do estado na URL (puro)
│   ├── main.js        # Interface
│   └── style.css
├── tests/
└── screenshots/
```

## Instalação

> **No Windows:** dois cliques em `iniciar.bat` instalam as dependências (só na primeira vez) e abrem o projeto.

Requisitos: **Node.js 20+** e npm.

```bash
git clone https://github.com/CodeWhispering/unit-converter.git
cd unit-converter
npm install
```

## Execução

```bash
npm run dev       # http://localhost:5173
npm run build
npm run preview
```

## Testes

```bash
npm test
```

São testados mais de 30 valores de referência conhecidos (1 in = 2,54 cm, 100 °C = 212 °F, −40 °C = −40 °F, 1 alqueire paulista = 2,42 ha…), a **reversibilidade** de todas as combinações de unidades de todas as grandezas, as validações físicas, a leitura de números, a formatação, o texto das fórmulas e a ida e volta do estado na URL, incluindo hashes malformados.

## Exemplos de uso

| Entrada | Conversão | Resultado | Fórmula exibida |
|---|---|---|---|
| `42,195` | km → mi | `26,21875746 mi` | Multiplique o valor em km por 0,6213711922 |
| `36,5` | °C → °F | `97,7 °F` | °F = °C × 9/5 + 32 |
| `12` | ha → alq. SP | `4,958677686 alq. SP` | Divida o valor em ha por 2,42 |
| `500` | GiB → GB | `536,870912 GB` | Multiplique o valor em GiB por 1,073741824 |
| `-300` | °C → °F | erro: abaixo do zero absoluto (-273,15 °C) | — |

Link direto para uma conversão: `http://localhost:5173/#/temperature/36,5/c/f`

## Capturas de tela

| Mobile | Validação |
|---|---|
| ![Mobile](screenshots/mobile.png) | ![Erro](screenshots/error-state.png) |

## Licença

MIT
