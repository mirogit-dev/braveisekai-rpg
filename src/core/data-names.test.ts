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
  it('os valores data.* dos lotes 4–6 seguem em PT nos 3 idiomas', () => {
    for (const lang of ['pt-BR', 'en', 'es'] as const) {
      setLanguage(lang);
      expect(t('data.item.gel_de_slime')).toBe('Gel de Slime');
      expect(t('data.profession.flores')).toBe('Flores');
      expect(t('data.contract.slimes')).toBe('Praga nos Campos');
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

// Fase 4, lote 2 — categorias e enums de exibição traduzidos em EN/ES.
describe('lote 2: categorias e enums por chave', () => {
  it('categorias de item e de contrato traduzidas, pt-BR idêntico', () => {
    setLanguage('pt-BR');
    expect(t('data.item_category.coletaveis')).toBe('Coletáveis');
    expect(t('data.item_category.drops')).toBe('Drops de Monstros');
    expect(t('data.contract_category.duelo_escolta')).toBe('Duelo & Escolta');
    expect(t('data.contract_category.cacada_elite')).toBe('Caçada de Elite');
    setLanguage('en');
    expect(t('data.item_category.coletaveis')).toBe('Collectibles');
    expect(t('data.item_category.drops')).toBe('Monster Drops');
    expect(t('data.item_category.fabricados')).toBe('Crafted');
    expect(t('data.contract_category.subjugacao')).toBe('Subjugation');
    expect(t('data.contract_category.suprimentos')).toBe('Supplies');
    expect(t('data.contract_category.duelo_escolta')).toBe('Duel & Escort');
    expect(t('data.contract_category.cacada_elite')).toBe('Elite Hunt');
    setLanguage('es');
    expect(t('data.item_category.coletaveis')).toBe('Coleccionables');
    expect(t('data.item_category.drops')).toBe('Botines de Monstruos');
    expect(t('data.contract_category.subjugacao')).toBe('Subyugación');
    expect(t('data.contract_category.suprimentos')).toBe('Suministros');
    expect(t('data.contract_category.duelo_escolta')).toBe('Duelo y Escolta');
    expect(t('data.contract_category.cacada_elite')).toBe('Caza de Élite');
    setLanguage('pt-BR');
  });

  it('títulos de rank, classes, bênçãos da Deusa e stat Sorte traduzidos', () => {
    setLanguage('en');
    expect(t('data.rank_title.s')).toBe('Living Legend');
    expect(t('data.rank_title.a')).toBe('Weapons Master');
    expect(t('data.rank_title.veteran')).toBe('Veteran');
    expect(t('data.class.magical')).toBe('Magic');
    expect(t('data.class.blessed')).toBe('Blessed');
    expect(t('data.goddess.wealth.name')).toBe('Wealth');
    expect(t('data.goddess.divine_power.name')).toBe('Divine Power');
    expect(t('data.goddess.worker.name')).toBe('The Worker');
    expect(t('data.goddess.wealth.description')).toContain('gold from Guild contracts');
    expect(t('data.stat.luck')).toBe('Luck');
    setLanguage('es');
    expect(t('data.rank_title.s')).toBe('Leyenda Viva');
    expect(t('data.rank_title.a')).toBe('Maestro de Armas');
    expect(t('data.class.blessed')).toBe('Bendecida');
    expect(t('data.goddess.wealth.name')).toBe('La Riqueza');
    expect(t('data.goddess.divine_power.name')).toBe('El Poder Divino');
    expect(t('data.goddess.worker.name')).toBe('El Trabajador');
    expect(t('data.goddess.wealth.description')).toContain('oro en contratos del Gremio');
    expect(t('data.stat.luck')).toBe('Suerte');
    setLanguage('pt-BR');
    expect(t('data.goddess.wealth.name')).toBe('A Riqueza');
    expect(t('data.stat.luck')).toBe('Sorte');
  });
});

// Fase 4, lote 3 — monstros, regiões e cidades traduzidos em EN/ES.
describe('lote 3: monstros, regiões e cidades por chave', () => {
  it('monstros traduzidos, pt-BR idêntico; chefes traduzem como o resto', () => {
    setLanguage('pt-BR');
    expect(t('data.monster.slime_azul')).toBe('Slime Azul');
    expect(t('data.monster.ignis_dragao_imperador')).toBe('Ignis, Dragão Imperador');
    setLanguage('en');
    expect(t('data.monster.slime_azul')).toBe('Blue Slime');
    expect(t('data.monster.lobo_cinzento')).toBe('Gray Wolf');
    expect(t('data.monster.hidra_criogenica')).toBe('Cryogenic Hydra');
    expect(t('data.monster.ignis_dragao_imperador')).toBe('Ignis, Emperor Dragon');
    expect(t('data.monster.comandante_da_guilda')).toBe('Guild Commander');
    expect(t('data.monster.cacadora_de_recompensas')).toBe('Bounty Huntress');
    setLanguage('es');
    expect(t('data.monster.slime_azul')).toBe('Slime Azul');
    expect(t('data.monster.lobo_cinzento')).toBe('Lobo Gris');
    expect(t('data.monster.hidra_criogenica')).toBe('Hidra Criogénica');
    expect(t('data.monster.ignis_dragao_imperador')).toBe('Ignis, Dragón Emperador');
    expect(t('data.monster.comandante_da_guilda')).toBe('Comandante del Gremio');
    expect(t('data.monster.cacadora_de_recompensas')).toBe('Cazadora de Recompensas');
    setLanguage('pt-BR');
  });

  it('regiões traduzidas; em EN valem os nomes originais dos IDs', () => {
    setLanguage('pt-BR');
    expect(t('data.region.submap_02_whisper_woods')).toBe('Bosque das Sombras');
    expect(t('data.region.submap_07_crimson_ashlands')).toBe('Planície de Cinzas');
    setLanguage('en');
    expect(t('data.region.submap_01_emerald_fields')).toBe('Emerald Fields');
    expect(t('data.region.submap_02_whisper_woods')).toBe('Whisper Woods');
    expect(t('data.region.submap_05_gale_canyon')).toBe('Gale Canyon');
    expect(t('data.region.submap_07_crimson_ashlands')).toBe('Crimson Ashlands');
    setLanguage('es');
    expect(t('data.region.submap_01_emerald_fields')).toBe('Campos Esmeralda');
    expect(t('data.region.submap_02_whisper_woods')).toBe('Bosque de las Sombras');
    expect(t('data.region.submap_07_crimson_ashlands')).toBe('Llanura de Cenizas');
    setLanguage('pt-BR');
  });

  it('cidades: descrição, taverna e hospedaria traduzidas; nomes próprios ficam', () => {
    setLanguage('en');
    expect(t('data.city.verena.desc')).toBe('City of the Sanctuary. Goddess Temple, tavern, inn, market and Guild (Ranks F–D).');
    expect(t('data.city.verena.tavern')).toBe('The Golden Boar');
    expect(t('data.city.verena.inn')).toBe("Moon's Rest");
    expect(t('data.city.kaelis.tavern')).toBe('Frozen Chalice');
    expect(t('data.city.zarik.desc')).toBe('Fortress of the Abyssal Frontier. Requires level 71 and Guild Rank A.');
    setLanguage('es');
    expect(t('data.city.verena.desc')).toBe('Ciudad del Santuario. Templo de la Diosa, taberna, hospedaje, mercado y Gremio (Rangos F–D).');
    expect(t('data.city.verena.tavern')).toBe('El Jabalí Dorado');
    expect(t('data.city.kaelis.inn')).toBe('Torre Azul');
    expect(t('data.city.zarik.tavern')).toBe('Brasa Viva');
    setLanguage('pt-BR');
  });
});
