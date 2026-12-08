import { describe, it, expect, vi, afterEach, beforeEach } from 'vitest';
import { detectLanguage, getLanguage, initLanguage, isLanguage, parityIssues, resolveKey, setLanguage, t } from './i18n';
import { createCharacter, shortGold } from './rules';
import { heirBenefits } from './lineage';
import { loadSave, migrate, saveCharacter } from './save';
import pt from '../data/i18n/pt-BR.json';
import en from '../data/i18n/en.json';
import es from '../data/i18n/es.json';

const hero = () => createCharacter({ name: 'Teste', sex: 'Outros', avatar: 'avatar_01', gameClass: 'physical', goddessBonus: 'worker' });

afterEach(() => {
  vi.unstubAllGlobals();
  setLanguage('pt-BR');
});

describe('paridade entre os idiomas (Fase 0)', () => {
  it('en.json e es.json têm exatamente as mesmas chaves do pt-BR.json', () => {
    for (const lang of ['en', 'es'] as const) {
      expect(parityIssues(lang)).toEqual({ missing: [], extra: [], placeholders: [] });
    }
  });
  it('resolveKey com dicionários sintéticos: placeholder ausente e fallback', () => {
    // Só exercita o mecanismo (dicionários sintéticos, sem tocar nos
    // arquivos): a detecção de placeholder divergente nos dicionários
    // reais é feita por parityIssues, testada no `it` anterior.
    const base = { 'a.b': 'Olá {name}.' };
    const other = { 'a.b': 'Hello.' };
    expect(resolveKey(other, base, 'a.b', { name: 'Lia' })).toBe('Hello.');
    expect(resolveKey({}, base, 'a.b', { name: 'Lia' })).toBe('Olá Lia.');
  });
});

describe('fallback e plural', () => {
  it('segue a cadeia idioma ativo → pt-BR → chave', () => {
    expect(resolveKey({ k: 'EN' }, { k: 'PT' }, 'k')).toBe('EN');
    expect(resolveKey({}, { k: 'PT' }, 'k')).toBe('PT');
    expect(resolveKey({}, {}, 'k.desconhecida')).toBe('k.desconhecida');
  });
  it('t() usa o idioma ativo e volta a chave quando não há tradução em nenhum idioma', () => {
    setLanguage('en');
    // Fase 2: en.json agora está traduzido; a expectativa antiga (valor em PT)
    // valia só quando o en.json era uma cópia do pt-BR.json (Fase 0).
    expect(t('guild.rotation')).toBe('The Guild board has received new contracts.');
    expect(t('chave.que.nao.existe')).toBe('chave.que.nao.existe');
  });
  it('plural one/other vence a chave base quando existe', () => {
    const dict = { 'turn.count': '{count} turnos', 'turn.count.one': '1 turno', 'turn.count.other': '{count} turnos' };
    expect(resolveKey(dict, {}, 'turn.count', { count: 1 })).toBe('1 turno');
    expect(resolveKey(dict, {}, 'turn.count', { count: 5 })).toBe('5 turnos');
    expect(resolveKey({}, { 'turn.count': '{count} turnos' }, 'turn.count', { count: 2 })).toBe('2 turnos');
  });
  it('sem forma de plural, usa a chave base', () => {
    expect(resolveKey({ 'a.b': 'x {count}' }, {}, 'a.b', { count: 1 })).toBe('x 1');
  });
});

describe('tradução para English (Fase 2)', () => {
  it('Ouro virou Gold e as chaves principais estão em inglês', () => {
    setLanguage('en');
    expect(t('ui.currency.gold')).toBe('Gold');
    expect(t('core.error.no_gold')).toBe('Not enough Gold.');
    expect(t('ui.nav.hero')).toBe('Hero');
    expect(t('ui.arena.victory')).toBe('Victory!');
    expect(t('guild.completed', { contract: 'X', gold: 10, xp: 20, merit: 5 })).toBe(
      'Contract delivered: X (+10 Gold, +20 XP, +5 PMG).',
    );
  });
  it('nenhum "Ouro" nas 5 chaves que o continham em PT (varredura total em fase6.test.ts)', () => {
    setLanguage('en');
    // Checagem por amostra, não varredura total: a varredura de "Ouro" em
    // TODOS os valores vive em fase6.test.ts ("'Ouro' e 'Guilda' não
    // aparecem em EN/ES").
    for (const key of ['lineage.heir', 'combat.death', 'guild.ready', 'core.error.no_gold', 'ui.currency.gold']) {
      expect(t(key, { name: 'N', gold: 1, monster: 'M', city: 'V', contract: 'C', xp: 1, merit: 1 })).not.toContain('Ouro');
    }
  });
});

describe('tradução para Español (Fase 3)', () => {
  it('Ouro virou Oro e as chaves principais estão em espanhol', () => {
    setLanguage('es');
    expect(t('ui.currency.gold')).toBe('Oro');
    expect(t('core.error.no_gold')).toBe('Oro insuficiente.');
    expect(t('ui.nav.hero')).toBe('Héroe');
    expect(t('ui.arena.victory')).toBe('¡Victoria!');
    expect(t('guild.completed', { contract: 'X', gold: 10, xp: 20, merit: 5 })).toBe(
      'Contrato entregado: X (+10 Oro, +20 XP, +5 PMG).',
    );
  });
  it('nenhum "Ouro" nas 5 chaves que o continham em PT (varredura total em fase6.test.ts)', () => {
    setLanguage('es');
    // Checagem por amostra, não varredura total: a varredura de "Ouro" em
    // TODOS os valores vive em fase6.test.ts ("'Ouro' e 'Guilda' não
    // aparecem em EN/ES").
    for (const key of ['lineage.heir', 'combat.death', 'guild.ready', 'core.error.no_gold', 'ui.currency.gold']) {
      expect(t(key, { name: 'N', gold: 1, monster: 'M', city: 'V', contract: 'C', xp: 1, merit: 1 })).not.toContain('Ouro');
    }
  });
  it('pontos livres, vitória, level.up e limite de contratos em ES, com concordância', () => {
    setLanguage('es');
    expect(t('ui.attr.free_points', { count: 1 })).toBe('1 punto libre');
    expect(t('ui.attr.free_points', { count: 2 })).toBe('2 puntos libres');
    expect(t('core.combat.victory_summary', { turns: 1, gold: 10, xp: 20, count: 1 })).toBe('Victoria en 1 turno: +10 Oro y +20 XP.');
    expect(t('core.combat.victory_summary', { turns: 4, gold: 10, xp: 20, count: 4 })).toBe('Victoria en 4 turnos: +10 Oro y +20 XP.');
    expect(t('level.up', { level: 2, levels: 1, cards: 3, count: 1 })).toBe('¡Subiste al nivel 2! Punto de atributo obtenido: 1. Nuevas cartas desbloqueadas: 3.');
    expect(t('level.up', { level: 2, levels: 2, cards: 3, count: 2 })).toBe('¡Subiste al nivel 2! Puntos de atributo obtenidos: 2. Nuevas cartas desbloqueadas: 3.');
    expect(t('core.error.contract_limit', { limit: 1, count: 1 })).toBe('Límite de 1 contrato activo.');
    expect(t('core.error.contract_limit', { limit: 3, count: 3 })).toBe('Límite de 3 contratos activos.');
  });
  it('título de atributos, sexo, selos e faixas de nível em ES', () => {
    setLanguage('es');
    expect(t('ui.attr.title')).toBe('Atributos');
    expect(t('ui.create.sex')).toBe('Género');
    expect(t('ui.create.sex.male')).toBe('Masculino');
    expect(t('ui.create.sex.female')).toBe('Femenino');
    expect(t('ui.create.sex.other')).toBe('Otro');
    // "Selos" é termo mantido por decisão do Pablo (07/12/2026), como PMG.
    expect(t('ui.currency.seals')).toBe('Sellos');
    expect(t('ui.hero.age_years', { age: 18 })).toBe('18 años');
    expect(t('ui.hero.lived_years', { age: 90 })).toBe('vivió 90 años');
    expect(t('ui.hero.effect_until', { date: 'x' })).toBe('hasta x');
    expect(t('ui.life.days', { days: 5 })).toBe('5 d');
    expect(t('ui.hunt.level_range', { min: 1, max: 10 })).toBe('Nv. 1–10');
    expect(t('ui.ifa.cycle_count', { cycle: 3, cycles: 12 })).toBe('3 de 12');
    expect(t('ui.guild.scrolls')).toBe('Mostrador de Sellos');
    // Nome próprio do avatar (cartas de lore, 07/12/2026): não traduz, é igual nos 3 idiomas.
    expect(t('ui.avatar.avatar_02')).toBe('Aiko');
  });
});

describe('plural .one/.other do follow-up da Fase 2', () => {
  it('pontos livres, vitória, level.up e limite de contratos em EN', () => {
    setLanguage('en');
    expect(t('ui.attr.free_points', { count: 1 })).toBe('1 free point');
    expect(t('ui.attr.free_points', { count: 2 })).toBe('2 free points');
    expect(t('core.combat.victory_summary', { turns: 1, gold: 10, xp: 20, count: 1 })).toBe('Victory in 1 turn: +10 Gold and +20 XP.');
    expect(t('core.combat.victory_summary', { turns: 4, gold: 10, xp: 20, count: 4 })).toBe('Victory in 4 turns: +10 Gold and +20 XP.');
    expect(t('level.up', { level: 2, levels: 1, cards: 3, count: 1 })).toBe('Leveled up to level 2! Attribute point gained: 1. New cards unlocked: 3.');
    expect(t('level.up', { level: 2, levels: 2, cards: 3, count: 2 })).toBe('Leveled up to level 2! Attribute points gained: 2. New cards unlocked: 3.');
    expect(t('core.error.contract_limit', { limit: 1, count: 1 })).toBe('Limit of 1 active contract.');
    expect(t('core.error.contract_limit', { limit: 3, count: 3 })).toBe('Limit of 3 active contracts.');
  });
  it('as mesmas formas em pt-BR mantêm o texto original', () => {
    setLanguage('pt-BR');
    expect(t('ui.attr.free_points', { count: 1 })).toBe('1 ponto livre');
    expect(t('ui.attr.free_points', { count: 2 })).toBe('2 pontos livres');
    expect(t('core.combat.victory_summary', { turns: 1, gold: 10, xp: 20, count: 1 })).toBe('Vitória em 1 turno: +10 Ouro e +20 XP.');
    expect(t('level.up', { level: 2, levels: 1, cards: 3, count: 1 })).toBe('Subiu para o nível 2! Ponto de atributo ganho: 1. Novas cartas liberadas: 3.');
    expect(t('core.error.contract_limit', { limit: 1, count: 1 })).toBe('Limite de 1 contrato ativo.');
  });
  it('sem count, a chave base continua valendo', () => {
    setLanguage('en');
    expect(t('ui.attr.free_points', { count: 5 })).toBe('5 free points');
    expect(t('core.combat.victory_summary', { turns: 3, gold: 10, xp: 20 })).toBe('Victory in 3 turns: +10 Gold and +20 XP.');
  });
});

describe('textos do follow-up da Fase 2', () => {
  it('título de atributos, sexo, selos e faixas de nível em EN', () => {
    setLanguage('en');
    expect(t('ui.attr.title')).toBe('Attributes');
    expect(t('ui.create.sex.male')).toBe('Male');
    expect(t('ui.create.sex.female')).toBe('Female');
    expect(t('ui.create.sex.other')).toBe('Other');
    // "Selos" é termo mantido por decisão do Pablo (07/12/2026), como PMG.
    expect(t('ui.currency.seals')).toBe('Selos');
    // Sufixo vazio intencional: em EN o talismã de Sorte não leva preposição
    // ("+5 Luck", nunca "+5 de Luck") — ver também fase6.test.ts.
    expect(t('data.recipe.talisman_luck_suffix')).toBe('');
    expect(t('ui.hero.age_years', { age: 18 })).toBe('18 years old');
    expect(t('ui.hero.lived_years', { age: 90 })).toBe('lived 90 years');
    expect(t('ui.hero.effect_until', { date: 'x' })).toBe('until x');
    expect(t('ui.life.days', { days: 5 })).toBe('5 days');
    expect(t('ui.hunt.level_range', { min: 1, max: 10 })).toBe('Lv. 1–10');
    expect(t('ui.ifa.cycle_count', { cycle: 3, cycles: 12 })).toBe('3 of 12');
  });
  it('benefícios do herdeiro traduzem em EN e ficam idênticos em PT', () => {
    const ancestor = { id: 'h1', name: 'Teste', sex: 'Masculino' as const, avatar: 'avatar_01', gameClass: 'physical' as const, level: 10, age: 90, rank: 'B' as const, gold: 1000, inheritance: 200, diedAt: 0 };
    setLanguage('en');
    expect(heirBenefits(ancestor)).toEqual([
      '250 starting Gold (50 base + 25% of the purse)',
      'Title "Son/Daughter of Teste"',
      'Starts at Rank E with 150 PMG',
      '5% permanent discount at inns',
    ]);
    setLanguage('pt-BR');
    expect(heirBenefits(ancestor)).toEqual([
      '250 Ouro iniciais (50 de base + 25% da carteira)',
      'Título "Filho/Filha de Teste"',
      'Começa no Rank E com 150 PMG',
      '5% de desconto permanente nas hospedarias',
    ]);
  });
});

describe('valores vazios ou não traduzidos em EN/ES (M-06)', () => {
  // Allowlist de valores vazios: o único é intencional — em EN o talismã
  // de Sorte não leva preposição ("+5 Luck", nunca "+5 de Luck").
  const EMPTY_ALLOWLIST = ['data.recipe.talisman_luck_suffix'];
  // "Selos" e "PMG" são termos mantidos por decisão do Pablo, mas não
  // contêm ã/õ/ç — nenhum valor em EN/ES pode conter esses caracteres.
  const PT_ONLY = /[ãõç]/u;

  it('nenhum valor vazio em EN fora do allowlist; nenhum em ES ou PT', () => {
    expect(Object.entries(en).filter(([, v]) => v === '').map(([k]) => k)).toEqual(EMPTY_ALLOWLIST);
    expect(Object.entries(es).filter(([, v]) => v === '')).toEqual([]);
    expect(Object.entries(pt).filter(([, v]) => v === '')).toEqual([]);
  });

  it('nenhum caractere só-PT (ã/õ/ç) em nenhum valor de EN/ES', () => {
    for (const dict of [en, es]) {
      expect(Object.entries(dict).filter(([, v]) => PT_ONLY.test(v)).map(([k]) => k)).toEqual([]);
    }
  });
});

describe('detecção e escolha do idioma', () => {
  it('detecta pt-*, es-* e o resto como en', () => {
    vi.stubGlobal('navigator', { language: 'pt-PT' });
    expect(detectLanguage()).toBe('pt-BR');
    vi.stubGlobal('navigator', { language: 'es-MX' });
    expect(detectLanguage()).toBe('es');
    vi.stubGlobal('navigator', { language: 'en-US' });
    expect(detectLanguage()).toBe('en');
    vi.stubGlobal('navigator', { language: 'fr-FR' });
    expect(detectLanguage()).toBe('en');
  });
  it('initLanguage prioriza escolha salva, depois o save, depois a detecção', () => {
    expect(initLanguage('es')).toBe('es');
    expect(getLanguage()).toBe('es');
    vi.stubGlobal('navigator', { language: 'es-ES' });
    expect(initLanguage(null)).toBe('es');
    expect(initLanguage('en')).toBe('en');
  });
  it('valida códigos de idioma', () => {
    expect(isLanguage('pt-BR')).toBe(true);
    expect(isLanguage('en')).toBe(true);
    expect(isLanguage('es')).toBe(true);
    expect(isLanguage('fr')).toBe(false);
    expect(isLanguage('')).toBe(false);
    expect(isLanguage(undefined)).toBe(false);
  });
});

describe('formatação por idioma', () => {
  it('shortGold usa o separador do idioma ativo', () => {
    setLanguage('pt-BR');
    expect([shortGold(1500), shortGold(12400), shortGold(1200000)]).toEqual(['1.500', '12,4k', '1,2M']);
    setLanguage('en');
    expect([shortGold(1500), shortGold(12400), shortGold(1200000)]).toEqual(['1,500', '12.4k', '1.2M']);
    setLanguage('es');
    // Em es-ES, números de 4 dígitos não levam separador de milhar (regra da RAE): 1500, não 1.500.
    expect([shortGold(1500), shortGold(12400), shortGold(1200000)]).toEqual(['1500', '12,4k', '1,2M']);
  });
});

describe('idioma no save', () => {
  it('saves antigos sem o campo assumem pt-BR', () => {
    const { language } = migrate({ version: 4, character: hero() });
    expect(language).toBe('pt-BR');
  });
  it('preserva o idioma salvo e rejeita código inválido', () => {
    expect(migrate({ version: 4, language: 'es', character: hero() }).language).toBe('es');
    expect(migrate({ version: 4, language: 'fr', character: hero() }).language).toBe('pt-BR');
  });
  it('saves de versão anterior são rejeitados (Fase 4, lote 1)', () => {
    const old = { ...hero(), gold: 999, hp: 500, maxHp: 1000, mana: 680, maxMana: 700 };
    expect(() => migrate({ version: 2, character: old })).toThrow();
    expect(() => migrate({ version: 3, character: old })).toThrow();
  });
});

describe('persistência do idioma (round-trip do save)', () => {
  const store = new Map<string, string>();
  beforeEach(() => {
    store.clear();
    vi.stubGlobal('localStorage', {
      getItem: (k: string) => store.get(k) ?? null,
      setItem: (k: string, v: string) => {
        store.set(k, v);
      },
      removeItem: (k: string) => {
        store.delete(k);
      },
    });
  });

  it('grava o idioma no save e o recupera sem perder o personagem', () => {
    setLanguage('es');
    const c = hero();
    saveCharacter(c);
    const raw = JSON.parse(store.get('brave-isekai-save')!);
    expect(raw.version).toBe(4);
    expect(raw.language).toBe('es');
    setLanguage('pt-BR');
    const loaded = loadSave()!;
    expect(loaded.language).toBe('es');
    expect(loaded.character.name).toBe('Teste');
    expect(loaded.character.gold).toBe(c.gold);
  });

  it('save antigo sem o campo language abre normalmente em pt-BR', () => {
    // Save v4 sem o campo language (só o campo é opcional).
    store.set('brave-isekai-save', JSON.stringify({ version: 4, character: hero() }));
    const loaded = loadSave()!;
    expect(loaded.language).toBe('pt-BR');
    expect(loaded.character.name).toBe('Teste');
  });
});
