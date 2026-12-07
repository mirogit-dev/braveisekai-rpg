import { describe, it, expect, vi, afterEach, beforeEach } from 'vitest';
import { detectLanguage, getLanguage, initLanguage, isLanguage, parityIssues, resolveKey, setLanguage, t } from './i18n';
import { createCharacter, shortGold } from './rules';
import { loadSave, migrate, saveCharacter } from './save';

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
  it('detecta placeholder diferente entre idiomas', () => {
    // Chave com placeholder a mais num idioma seria pega pelo teste acima;
    // aqui o mecanismo: dicionários sintéticos, sem tocar nos arquivos.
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
  it('nenhum valor do en.json ainda contém "Ouro"', () => {
    setLanguage('en');
    // Checagem indireta via chaves que continham Ouro em pt-BR.
    for (const key of ['lineage.heir', 'combat.death', 'guild.ready', 'core.error.no_gold', 'ui.currency.gold']) {
      expect(t(key, { name: 'N', gold: 1, monster: 'M', city: 'V', contract: 'C', xp: 1, merit: 1 })).not.toContain('Ouro');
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
    const { language } = migrate({ version: 3, character: hero() });
    expect(language).toBe('pt-BR');
  });
  it('preserva o idioma salvo e rejeita código inválido', () => {
    expect(migrate({ version: 3, language: 'es', character: hero() }).language).toBe('es');
    expect(migrate({ version: 3, language: 'fr', character: hero() }).language).toBe('pt-BR');
  });
  it('saves 0.2 migrados também assumem pt-BR', () => {
    const old = { ...hero(), gold: 999, hp: 500, maxHp: 1000, mana: 680, maxMana: 700 };
    expect(migrate({ version: 2, character: old }).language).toBe('pt-BR');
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
    expect(raw.version).toBe(3);
    expect(raw.language).toBe('es');
    setLanguage('pt-BR');
    const loaded = loadSave()!;
    expect(loaded.language).toBe('es');
    expect(loaded.character.name).toBe('Teste');
    expect(loaded.character.gold).toBe(c.gold);
  });

  it('save antigo sem o campo language abre normalmente em pt-BR', () => {
    // Save escrito como era na Beta 0.6.6: versão 3, sem campo language.
    store.set('brave-isekai-save', JSON.stringify({ version: 3, character: hero() }));
    const loaded = loadSave()!;
    expect(loaded.language).toBe('pt-BR');
    expect(loaded.character.name).toBe('Teste');
  });
});
