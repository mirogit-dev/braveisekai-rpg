import { describe, expect, it } from 'vitest';
import { setLanguage, t } from './i18n';
import { slug } from './rules';
import { JOBS } from './work';
import { CONTRACTS, SCROLLS } from './guild';
import { DUELISTS, EXAMINERS, REGIONS } from './monsters';
import { RECIPES } from './rules';
import { heirDisplayTitle, itemName, monsterName, resolveParams } from './data-names';
import { migrate } from './save';
import { createCharacter } from './rules';
import pt from '../data/i18n/pt-BR.json';
import en from '../data/i18n/en.json';
import es from '../data/i18n/es.json';

const hero = () => createCharacter({ name: 'Teste', sex: 'Outros', avatar: 'avatar_01', gameClass: 'physical', goddessBonus: 'worker' });

// Fase 4, lote 1 — IDs estáveis: o ID é o slug do nome canônico em PT.
// Nenhum texto visível muda neste lote: os valores data.* são PT por
// enquanto, em pt-BR, en e es.

describe('unicidade de slug (IDs estáveis)', () => {
  it('monstros: 34 ids únicos (27 de regiões + 7 de exames/duelos)', () => {
    const ids = [
      ...REGIONS.flatMap((r) => r.monsters.map((m) => m.id)),
      ...EXAMINERS.map((m) => m.id),
      ...DUELISTS.map((m) => m.id),
    ];
    expect(ids).toHaveLength(34);
    expect(new Set(ids).size).toBe(34);
    expect(ids.every((id) => id === slug(monsterName(id)))).toBe(true);
  });

  it('itens: 55 ids únicos e slug(nome) === id', () => {
    const ids = new Set<string>();
    for (const j of Object.values(JOBS)) for (const item of Object.values(j.items)) ids.add(item);
    for (const r of REGIONS) for (const m of r.monsters) ids.add(m.drop);
    for (const r of RECIPES) ids.add(r.id);
    for (const s of SCROLLS) ids.add(s.item);
    expect(ids.size).toBe(55);
    expect([...ids].every((id) => id === slug(itemName(id)))).toBe(true);
  });

  it('profissões: 5 ids únicos', () => {
    const ids = Object.keys(JOBS);
    expect(ids).toHaveLength(5);
    expect(new Set(ids).size).toBe(5);
  });

  it('eventos de trabalho: 3 ids únicos por profissão (2 ruins + 1 bom)', () => {
    for (const j of Object.values(JOBS)) {
      const ids = [...j.bad.map((e) => e.id), j.good.id];
      expect(ids).toHaveLength(3);
      expect(new Set(ids).size).toBe(3);
    }
  });

  it('contratos e pergaminhos: ids únicos', () => {
    expect(new Set(CONTRACTS.map((c) => c.id)).size).toBe(CONTRACTS.length);
    expect(new Set(SCROLLS.map((s) => s.id)).size).toBe(SCROLLS.length);
  });

  it('receitas: ids únicos (slug do nome)', () => {
    const ids = RECIPES.map((r) => r.id);
    expect(new Set(ids).size).toBe(ids.length);
    expect(ids.every((id) => id === slug(itemName(id)))).toBe(true);
  });
});

describe('helpers data-names', () => {
  it('monsterName/itemName devolvem o nome em PT no idioma padrão', () => {
    expect(monsterName('slime_azul')).toBe('Slime Azul');
    expect(itemName('gel_de_slime')).toBe('Gel de Slime');
  });

  it('resolveParams resolve ids e passa nomes de jogador e cidades adiante', () => {
    expect(resolveParams({ monster: 'slime_azul', item: 'gel_de_slime', profession: 'flores', target: 'slime_azul' })).toEqual({
      monster: 'Slime Azul',
      item: 'Gel de Slime',
      profession: 'Flores',
      target: 'Slime Azul',
    });
    expect(resolveParams({ name: 'Teste', city: 'Verena' })).toEqual({ name: 'Teste', city: 'Verena' });
    expect(resolveParams({ opponent: 'minotauro_de_pedra' })).toEqual({ opponent: 'Minotauro de Pedra' });
  });

  it('heirDisplayTitle gera o título na exibição a partir de sexo + ancestral', () => {
    expect(heirDisplayTitle('Feminino', 'Teste')).toBe('Filha de Teste');
    expect(heirDisplayTitle('Masculino', 'Teste')).toBe('Filho de Teste');
    expect(heirDisplayTitle('Outros', 'Teste')).toBe('Cria de Teste');
  });
});

describe('save v4 com ids', () => {
  it('save antigo é descartado (v3 e v2 lançam)', () => {
    expect(() => migrate({ version: 3, character: hero() })).toThrow();
    expect(() => migrate({ version: 2, character: hero() })).toThrow();
  });

  it('save v4 com ids passa e mantém os ids', () => {
    const c = migrate({
      version: 4,
      character: { ...hero(), inventory: [{ id: 'gel_de_slime', category: 'drops', quantity: 2, value: 10 }] },
    }).character;
    expect(c.inventory[0].id).toBe('gel_de_slime');
  });
});

describe('identidade de render (nada visível muda)', () => {
  it('os valores data.* são PT nos 3 idiomas neste lote', () => {
    for (const lang of ['pt-BR', 'en', 'es'] as const) {
      setLanguage(lang);
      expect(t('data.monster.slime_azul')).toBe('Slime Azul');
      expect(t('data.item.gel_de_slime')).toBe('Gel de Slime');
      expect(t('data.profession.flores')).toBe('Flores');
      expect(t('data.contract.slimes')).toBe('Praga nos Campos');
      expect(t('data.goddess.wealth.name')).toBe('A Riqueza');
    }
    setLanguage('pt-BR');
  });

  it('chaves data.* existem em igual número nos 3 idiomas', () => {
    const count = (json: Record<string, unknown>) => Object.keys(json).filter((k) => k.startsWith('data.')).length;
    expect(count(pt)).toBe(183);
    expect(count(en)).toBe(183);
    expect(count(es)).toBe(183);
  });
});
