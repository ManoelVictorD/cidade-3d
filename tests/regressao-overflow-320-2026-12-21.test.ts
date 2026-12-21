/**
 * Regressão 2026-12-21 (AUD-02/A149): em 320px o input de busca ia até
 * 336px (overflow 16) e em 1024px sobrepunha o botão Residencial,
 * porque o input flexível não encolhia abaixo do tamanho intrínseco.
 */
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const css = readFileSync('src/index.css', 'utf8');
describe('overflow 320px e sobreposição da busca', () => {
  it('busca e input encolhem de verdade', () => {
    expect(css).toContain('.filters .search { flex: 1 1 260px; min-width: 0; }');
    expect(css).toMatch(/\.filters input\[type="search"\] \{ min-width: 0; width: 100%; \}/);
  });
  it('celular estreito põe a busca em linha própria', () => {
    expect(css).toMatch(/@media \(max-width: 480px\) \{[\s\S]*\.filters \.search \{ flex-basis: 100%; \}/);
  });
});

describe('CLS tablet (troca de fonte)', () => {
  it('fallback métrico com size-adjust presente', () => {
    expect(css).toContain('@font-face{font-family:"Fonte Fallback"');
    expect(css).toContain('size-adjust:90%');
  });
});

describe('alvo de toque 44px (varredura semanal 2026-12-21)', () => {
  it('chips, botoes segmentados e busca tem altura minima de 44px', () => {
    expect(css).toContain('.chip,.seg button,.btn{min-height:44px}');
    expect(css).toContain('.filters input[type="search"]{min-height:44px}');
    expect(css).toContain('.play-btn{width:44px;height:44px}');
  });
});

describe('CLS 1024px (refutacao AUD-09, 2026-12-21)', () => {
  it('busca nasce em linha propria ate 1044px, igual ao layout final', () => {
    expect(css).toContain('@media (max-width:1044px){.filters .search{flex-basis:100%}}');
  });
  it('largura dos chips reservada na medida final da Inter', () => {
    expect(css).toContain('.type-chips{min-width:min(685px,100%)}');
  });
});

describe('CLS 1024px (auditoria quintupla 2026-12-21, AUD-09/AUD-04)', () => {
  it('chips em linha propria deterministica abaixo de 1240px', () => {
    // Sem isto, na troca de fonte os chips alargavam e quebravam de
    // linha em 1024px (CLS medido 0,1792, teto 0,1).
    expect(css).toMatch(
      /@media \(max-width: 1240px\) \{[\s\S]*\.filters \.type-chips \{ order: 3; flex: 1 1 100%; \}/,
    );
    expect(css).toMatch(
      /@media \(max-width: 1240px\) \{[\s\S]*\.filters \.checkline \{ order: 2; \}/,
    );
  });
});
