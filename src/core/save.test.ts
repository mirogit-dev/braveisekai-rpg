import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { CURRENT_VERSION, deleteSave, hasUnreadableSave, loadLineage, loadSave, migrate, readLineage, saveCharacter, saveLineage } from './save';
import { addGold, createCharacter, TOTAL_XP_TO_100 } from './rules';
import type { Lineage, Transaction } from './types';

const hero = () => createCharacter({ name: 'Teste', sex: 'Outros', avatar: 'avatar_01', gameClass: 'physical', goddessBonus: 'worker' });
const store = new Map<string, string>();

beforeEach(() => {
  store.clear();
  vi.stubGlobal('localStorage', {
    getItem: (k: string) => store.get(k) ?? null,
    setItem: (k: string, v: string) => { store.set(k, v); },
    removeItem: (k: string) => { store.delete(k); },
  });
});
afterEach(() => vi.unstubAllGlobals());

describe('save v4 (Fase 4, lote 1)', () => {
  it('grava save na versão 4', () => {
    saveCharacter(hero());
    const raw = JSON.parse(store.get('brave-isekai-save')!);
    expect(raw.version).toBe(4);
    expect(CURRENT_VERSION).toBe(4);
  });

  it('rejeita save v3 e v2 no migrate (incompatível, começa do zero)', () => {
    expect(() => migrate({ version: 3, character: hero() })).toThrow();
    expect(() => migrate({ version: 2, character: hero() })).toThrow();
    expect(() => migrate({})).toThrow();
  });

  it('loadSave de save antigo devolve null e guarda backup (não apaga nada)', () => {
    store.set('brave-isekai-save', JSON.stringify({ version: 3, character: hero() }));
    expect(loadSave()).toBeNull();
    expect(hasUnreadableSave()).toBe(true);
    expect(store.get('brave-isekai-save-v2-backup')).toContain('"version":3');
  });

  it('aceita save v4 com itens por id e categoria neutra', () => {
    const c = migrate({
      version: 4,
      character: { ...hero(), inventory: [{ id: 'gel_de_slime', category: 'drops', quantity: 3, value: 10 }] },
    }).character;
    expect(c.inventory).toEqual([{ id: 'gel_de_slime', category: 'drops', quantity: 3, value: 10 }]);
  });

  it('descarta item de save v4 sem id e normaliza categoria inválida', () => {
    const c = migrate({
      version: 4,
      character: {
        ...hero(),
        inventory: [
          { id: 'gel_de_slime', category: 'drops', quantity: 3, value: 10 },
          { name: 'Gel de Slime', category: 'Drops de Monstros', quantity: 1, value: 10 },
          { id: 'gel_de_slime', category: 'lixo', quantity: 1, value: 10 },
        ],
      },
    }).character;
    expect(c.inventory).toEqual([
      { id: 'gel_de_slime', category: 'drops', quantity: 3, value: 10 },
      { id: 'gel_de_slime', category: 'coletaveis', quantity: 1, value: 10 },
    ]);
  });

  it('descarta efeito com stat antigo (Sorte) ou sem effectId', () => {
    const c = migrate({
      version: 4,
      character: {
        ...hero(),
        activeEffects: [
          { effectId: 'talisma_da_furia', stat: 'ATK', value: 5, endsAt: 1 },
          { name: 'Talismã', stat: 'Sorte', value: 5, endsAt: 1 },
          { effectId: 'talisma_da_furia', stat: 'luck', value: 5, endsAt: 1 },
        ],
      },
    }).character;
    expect(c.activeEffects).toEqual([
      { effectId: 'talisma_da_furia', stat: 'ATK', value: 5, endsAt: 1 },
      { effectId: 'talisma_da_furia', stat: 'luck', value: 5, endsAt: 1 },
    ]);
  });

  it('descarta trabalho em andamento com profissão inválida', () => {
    const c = migrate({
      version: 4,
      character: { ...hero(), idle: { profession: 'Colher Flores', startedAt: 1, duration: 30, city: 'Verena' } },
    }).character;
    expect(c.idle).toBeUndefined();
    const ok = migrate({
      version: 4,
      character: { ...hero(), idle: { profession: 'flores', startedAt: 1, duration: 30, city: 'Verena' } },
    }).character;
    expect(ok.idle?.profession).toBe('flores');
  });

  it('readLineage descarta herói sem id (linha de linhagem inválida)', () => {
    expect(readLineage({ heroes: [{ name: 'A' }], lastDeath: 1 })).toEqual({ heroes: [], pending: undefined });
  });

  it('migrate limita XP acima do teto e ouro negativo (save adulterado)', () => {
    const c = migrate({ version: 4, character: { ...hero(), xp: 999_999_999, gold: -50 } }).character;
    expect(c.xp).toBe(TOTAL_XP_TO_100);
    expect(c.gold).toBe(0);
  });

  it('loadSave carrega save v4 do localStorage', () => {
    store.set('brave-isekai-save', JSON.stringify({ version: 4, character: { ...hero(), gold: 123 } }));
    const loaded = loadSave()!;
    expect(loaded.character.gold).toBe(123);
    expect(loaded.version).toBe(4);
  });
});

describe('linhagem: round-trip de persistência (M-21)', () => {
  const lineage: Lineage = {
    heroes: [
      { id: 'h1', name: 'Aldric', sex: 'Masculino', avatar: 'avatar_01', gameClass: 'physical', level: 10, age: 90, rank: 'B', gold: 1000, inheritance: 250, diedAt: 123 },
    ],
    pending: 'h1',
  };

  it('saveLineage → loadLineage preserva heróis e pendente', () => {
    saveLineage(lineage);
    expect(loadLineage()).toEqual(lineage);
  });

  it('deleteSave apaga só o save do personagem, não a linhagem', () => {
    saveCharacter(hero());
    saveLineage(lineage);
    deleteSave();
    expect(loadSave()).toBeNull();
    expect(loadLineage()).toEqual(lineage);
    expect(store.get('brave-isekai-save')).toBeUndefined();
  });

  it('loadLineage com dado corrompido devolve linhagem vazia', () => {
    store.set('brave-isekai-lineage', '{invalid json');
    expect(loadLineage()).toEqual({ heroes: [] });
    store.set('brave-isekai-lineage', JSON.stringify({ heroes: [{ name: 'Sem id' }] }));
    expect(loadLineage()).toEqual({ heroes: [], pending: undefined });
  });
});

describe('carteira com parâmetros por id (Fase 4, lote 1)', () => {
  const txs = (list: Transaction[]) => migrate({ version: 4, character: { ...hero(), transactions: list } }).character.transactions;

  it('preserva transação com parâmetros por id', () => {
    const [v] = txs([{ label: 'Vitória: Slime Azul', key: 'wallet.victory', params: { monster: 'slime_azul' }, amount: 30, at: 1 }]);
    expect(v.params).toEqual({ monster: 'slime_azul' });
  });

  it('preserva transação só com label (legado da Fase 1b)', () => {
    const [v] = txs([{ label: 'Vitória: Slime Azul', amount: 30, at: 1 }]);
    expect(v.label).toBe('Vitória: Slime Azul');
  });

  it('addGold com chave guarda chave + parâmetros e resolve o rótulo em pt-BR', () => {
    const c = addGold(hero(), 30, { key: 'wallet.victory', params: { monster: 'slime_azul' } });
    const [x] = c.transactions;
    expect(x.key).toBe('wallet.victory');
    expect(x.params).toEqual({ monster: 'slime_azul' });
    expect(x.label).toBe('Vitória: Slime Azul');
  });
});
