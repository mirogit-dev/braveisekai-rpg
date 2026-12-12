// Correções do teste ao vivo do Pablo (12/12/2026, GDD 0.6.44):
// 1. Cartas layout A na arena quebradas no celular — nome empilhado
//    letra por letra na vertical e valor real ilegível sobre arte
//    escura (a coluna do valor espremia o nome; a cor do tema vencia a
//    herança dourada do rodapé). Rodapé em grade com o valor embaixo do
//    nome, valor dourado sobre a arte e faixa de últimas cartas com o
//    título em linha própria no celular.
// 2. Intervenção da Waifu: rolar a página mesmo que pouco travava a
//    batalha com o destaque preso na tela. Destaque sem backdrop-filter
//    e sem capturar o toque (pointer-events:none), clique pós-rolagem
//    suprimido e toques na arena ignorados durante o destaque — nada
//    abre detalhe/log/estatísticas (que pausam a reprodução) sem querer.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const css = readFileSync(new URL('../style.css', import.meta.url), 'utf8');
const main = readFileSync(new URL('../main.ts', import.meta.url), 'utf8');

describe('bug 1 — carta A da arena legível no celular', () => {
  it('rodapé em grade: nome com largura, valor na linha de baixo', () => {
    expect(css).toContain('.gcard-foot{position:absolute;left:0;right:0;bottom:0;z-index:2;display:grid;grid-template-columns:auto minmax(0,1fr)');
    expect(css).toContain('.gcard-foot .gcard-val{grid-column:2;');
    // A coluna do valor não espreme mais o nome.
    expect(css).not.toContain('.gcard-foot .gcard-val{flex:none;max-width:46%');
  });

  it('valor real dourado sobre a arte, não a cor escura do tema', () => {
    expect(css).toContain('.gcard.variant-battle .card-value{color:#ffd76e;font:inherit}');
    expect(css).toContain('.gcard-foot .card-values{align-items:flex-end}');
  });

  it('últimas cartas: título em linha própria no celular', () => {
    expect(css).toContain('.last-cards{grid-template-columns:minmax(0,1fr) minmax(0,1fr)}');
    expect(css).toContain('.last-cards-title{grid-column:1/-1}');
  });
});

describe('bug 2 — intervenção da Waifu não trava ao rolar', () => {
  it('destaque sem blur e sem capturar o toque', () => {
    const spotlight = css.match(/\.waifu-spotlight\{[^}]*\}/)?.[0] ?? '';
    expect(spotlight).toContain('pointer-events:none');
    expect(spotlight).not.toContain('backdrop-filter');
    expect(css).toContain('@keyframes spotlight-in{from{opacity:0}}');
  });

  it('clique pós-rolagem suprimido e arena ignorada durante o destaque', () => {
    expect(main).toContain("app.addEventListener('pointerdown'");
    expect(main).toContain('Math.hypot(event.clientX - pointerDownAt.x, event.clientY - pointerDownAt.y) > 12');
    expect(main).toContain("if (target.closest('#arena') && app.querySelector('.waifu-spotlight')) return;");
  });
});
