// Fase 5 — cartas: nomes e textos de exibição dos efeitos em EN/ES.
// O `effect` de cards.json continua em PT e é o que o parser lê
// (src/core/effects.ts); a exibição usa `data.card.<id>.name/.effect`.
// O combate não muda: o parser e o cardKind continuam lendo o PT.
import { describe, it, expect, afterEach } from 'vitest';
import { setLanguage, t } from './i18n';
import { ALL_CARDS, createCharacter } from './rules';
import { cardEffectText, cardName } from './data-names';
import { fight } from './combat';
import { seeded } from './work';
import { page, type UiState } from '../ui/views';
import pt from '../data/i18n/pt-BR.json';
import en from '../data/i18n/en.json';
import es from '../data/i18n/es.json';

const dicts = { 'pt-BR': pt, en, es } as const;
type Dict = Record<string, string>;

/** Números normalizados: separador de milhar (`.` em PT/ES, `,` em EN) e
 * decimal (`,` em PT/ES, `.` em EN) somem; o valor tem que ser idêntico.
 * O padrão exige dígito após o separador, para o ordinal "1.er" (ES)
 * contar como 1 e não como "1.". */
const nums = (s: string) =>
  [...s.matchAll(/\d+(?:[.,]\d+)*/g)].map(([x]) => {
    if (/,/.test(x) && /\.\d{3}$/.test(x)) return x.replace(/\./g, '').replace(',', '.');
    if (/\.\d{3}$/.test(x)) return x.replace(/\./g, '');
    if (/,\d{3}$/.test(x)) return x.replace(/,/g, '');
    return x.replace(',', '.');
  });

afterEach(() => setLanguage('pt-BR'));

describe('cartas: chaves data.card.* nos 3 idiomas (Fase 5)', () => {
  it('as 195 cartas têm nome e efeito em pt-BR, en e es, sem faltar nem sobrar', () => {
    expect(ALL_CARDS).toHaveLength(195);
    expect(new Set(ALL_CARDS.map((c) => c.id)).size).toBe(195);
    for (const c of ALL_CARDS) {
      for (const [lang, d] of Object.entries(dicts)) {
        const dict = d as Dict;
        expect(dict[`data.card.${c.id}.name`], `${c.id} name ${lang}`).toBeTruthy();
        expect(dict[`data.card.${c.id}.effect`], `${c.id} effect ${lang}`).toBeTruthy();
      }
    }
    // Nenhuma outra chave data.card.* além das 390 por idioma.
    for (const d of Object.values(dicts)) {
      expect(Object.keys(d as Dict).filter((k) => k.startsWith('data.card.'))).toHaveLength(390);
    }
  });

  it('pt-BR é idêntico ao cards.json (nada visível muda em PT)', () => {
    for (const c of ALL_CARDS) {
      expect((pt as Dict)[`data.card.${c.id}.name`]).toBe(c.name);
      expect((pt as Dict)[`data.card.${c.id}.effect`]).toBe(c.effect);
    }
  });

  it('os números dos efeitos traduzidos são os mesmos do PT', () => {
    for (const c of ALL_CARDS) {
      const base = nums(c.effect);
      expect(nums((en as Dict)[`data.card.${c.id}.effect`])).toEqual(base);
      expect(nums((es as Dict)[`data.card.${c.id}.effect`])).toEqual(base);
    }
  });

  it('nenhum efeito em EN/ES ficou em PT (verbos e nomes de status)', () => {
    // EN não usa nenhum verbo/nome de status em PT; ES não usa os que
    // diferem do espanhol (Poder/Resistencia sem acento são iguais e ficam).
    const ptOnlyEn = ['Causa', 'Concede', 'Restaura', 'Bloqueia', 'Absorve', 'Poder', 'Resistência', 'Sorte', 'Queimadura', 'Sangramento', 'Envenenamento'];
    const ptOnlyEs = ['Causa', 'Concede', 'Resistência', 'Sorte', 'Queimadura', 'Sangramento', 'Envenenamento'];
    for (const c of ALL_CARDS) {
      for (const w of ptOnlyEn) expect((en as Dict)[`data.card.${c.id}.effect`]).not.toContain(w);
      for (const w of ptOnlyEs) expect((es as Dict)[`data.card.${c.id}.effect`]).not.toContain(w);
      for (const d of [en, es]) {
        expect((d as Dict)[`data.card.${c.id}.name`]).not.toContain('Ouro');
        expect((d as Dict)[`data.card.${c.id}.effect`]).not.toContain('Ouro');
        expect((d as Dict)[`data.card.${c.id}.effect`]).not.toContain('Guilda');
      }
    }
  });

  it('helpers cardName/cardEffectText resolvem no idioma ativo', () => {
    setLanguage('en');
    expect(cardName('basic_01_strike')).toBe('Basic Strike');
    expect(cardEffectText('basic_01_strike')).toBe('Deals 35 + (Power × 10) physical damage.');
    expect(cardName('mage_30_apocalypse_nova')).toBe('Supreme Cataclysm');
    expect(cardEffectText('reneg_15_eclipse_cataclysm')).toBe(
      'Supreme renegade strike: deals 1,800 + (Power × 10) damage, applies Bleed (400/turn for 3 turns) and heals 30% of the damage.',
    );
    setLanguage('es');
    expect(cardName('basic_02_guard')).toBe('Postura de Guardia');
    expect(cardEffectText('basic_02_guard')).toBe('Otorga 45 + (Resistencia × 10) de defensa física simple en el turno.');
    expect(cardName('bless_15_divine_excalibur')).toBe('Juicio de la Diosa');
    setLanguage('pt-BR');
    expect(cardName('basic_01_strike')).toBe('Golpe Básico');
    expect(cardEffectText('basic_01_strike')).toBe('Causa 35 + (Poder × 10) de dano físico simples.');
  });
});

describe('cartas renderizadas em EN/ES (deck, arena, mão)', () => {
  const hero = () => {
    const c = createCharacter({ name: 'Test', sex: 'Outros', avatar: 'avatar_01', gameClass: 'physical', goddessBonus: 'worker' });
    return { ...c, deck: ['basic_01_strike', 'basic_02_guard', 'basic_04_heal_pot', 'phys_01_heavy_slash'] };
  };
  const ui = (pageName: string, modal = '', replay?: UiState['replay']): UiState => ({
    lineage: { heroes: [] }, page: pageName, theme: 'rebirth', toast: '', modal, filter: '', deckFilter: 'todas', replay,
  });

  it('deck em EN mostra nome traduzido e o efeito na folha de detalhes; em PT continua igual', () => {
    // Desde os 3 layouts simples (0.6.43) a frente da carta não carrega o
    // texto do efeito: ele mora na folha de detalhes ao tocar na carta.
    setLanguage('en');
    const html = page(hero(), { ...ui('deck'), cardDetail: { id: 'basic_01_strike' } });
    expect(html).toContain('Basic Strike');
    expect(html).toContain('Deals 35 + (Power × 10) physical damage.');
    expect(html).toContain('Guard Stance');
    expect(html).not.toContain('Golpe Básico');
    expect(html).not.toContain('Postura de Guarda');
    expect(html).not.toContain('Causa 35');
    setLanguage('es');
    const htmlEs = page(hero(), { ...ui('deck'), cardDetail: { id: 'basic_02_guard' } });
    expect(htmlEs).toContain('Postura de Guardia');
    expect(htmlEs).toContain('Otorga 45 + (Resistencia × 10) de defensa física simple en el turno.');
    expect(htmlEs).not.toContain('Guard Stance');
    setLanguage('pt-BR');
    const htmlPt = page(hero(), { ...ui('deck'), cardDetail: { id: 'basic_01_strike' } });
    expect(htmlPt).toContain('Golpe Básico');
    expect(htmlPt).toContain('Causa 35 + (Poder × 10) de dano físico simples.');
  });

  it('arena em EN: a carta jogada (mão) e o log usam o nome traduzido', () => {
    setLanguage('en');
    const c = { ...hero(), power: 6, resistance: 4 };
    const r = fight(c, 'slime_azul', seeded(1));
    const frameIdx = r.frames.findIndex((f) => f.card);
    expect(frameIdx).toBeGreaterThanOrEqual(0);
    const replay: UiState['replay'] = { monster: 'slime_azul', avatar: c.avatar, summary: r.summary, outcome: r.outcome, frames: r.frames, start: r.start, step: frameIdx + 1 };
    const playedId = r.frames[frameIdx].card!;
    // Nome na carta da arena; efeito/fórmula na folha de detalhes (0.6.43).
    const html = page(c, { ...ui('cacar', 'combat', replay), cardDetail: { id: playedId } });
    expect(html).toContain(cardName(playedId));
    expect(html).toContain(cardEffectText(playedId));
    expect(html).not.toContain('Golpe Básico');
    // O log da luta também usa o nome traduzido.
    const logText = r.frames.map((f) => f.text).join('\n');
    expect(logText).toMatch(/Basic Strike|Guard Stance|Healing Potion|Heavy Slash/);
    expect(logText).not.toContain('Golpe Básico');
  });

  it('o combate continua funcionando: o parser lê o PT e o herói vence o Slime', () => {
    // Mesmo teste de regressão de regras, agora com a exibição traduzida
    // ligada: o parser (effects.ts) não foi tocado e lê card.effect em PT.
    setLanguage('en');
    const c = { ...hero(), power: 6, resistance: 4, deck: [...Array(5).fill('basic_01_strike'), ...Array(3).fill('phys_01_heavy_slash'), ...Array(2).fill('basic_02_guard')] };
    const wins = Array.from({ length: 200 }, (_, i) => fight(c, 'slime_azul', seeded(i))).filter((r) => r.outcome === 'victory').length;
    expect(wins).toBeGreaterThan(180);
    expect(t('data.card.basic_01_strike.name')).toBe('Basic Strike');
  });
});
