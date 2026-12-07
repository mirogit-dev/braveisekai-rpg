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
  it('os valores data.* dos lotes 5–6 seguem em PT nos 3 idiomas', () => {
    for (const lang of ['pt-BR', 'en', 'es'] as const) {
      setLanguage(lang);
      expect(t('data.profession.flores')).toBe('Flores');
      expect(t('data.contract.slimes')).toBe('Praga nos Campos');
    }
    setLanguage('pt-BR');
  });

  it('chaves data.* existem em igual número nos 3 idiomas', () => {
    const count = (json: Record<string, unknown>) => Object.keys(json).filter((k) => k.startsWith('data.')).length;
    expect(count(pt)).toBe(184);
    expect(count(en)).toBe(184);
    expect(count(es)).toBe(184);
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

// Fase 4, lote 4 — itens, receitas e pergaminhos traduzidos em EN/ES.
describe('lote 4: itens, receitas e pergaminhos por chave', () => {
  // Escopo do lote: 55 nomes de item + 6 textos de receita + 3 rótulos de
  // pergaminho + 1 chave nova (o sufixo " de" do talismã de Sorte, que em
  // EN não existe — ver o teste do getter abaixo).
  const lote4Keys = (j: Record<string, unknown>) =>
    Object.keys(j).filter(
      (k) => (k.startsWith('data.item.') && !k.startsWith('data.item_category')) || k.startsWith('data.recipe') || k.startsWith('data.scroll'),
    );

  it('varredura: em EN nenhuma chave do lote 4 fica em PT; em ES só os cognatos', () => {
    expect(lote4Keys(pt)).toHaveLength(65);
    expect(lote4Keys(pt).filter((k) => en[k as keyof typeof en] === pt[k as keyof typeof pt])).toEqual([]);
    expect(lote4Keys(pt).filter((k) => es[k as keyof typeof es] === pt[k as keyof typeof pt])).toEqual([
      'data.item.escama_de_wyvern',
      'data.item.escama_ignea',
      'data.item.fragmento_runico',
      'data.item.garra_de_yeti',
      'data.item.gel_de_slime',
      'data.item.nucleo_de_mitril',
      'data.item.pluma_de_grifo',
      'data.item.seda_ignifuga',
      'data.recipe.talisman_luck_suffix',
      'data.recipe.talisman_text',
      'data.scroll.atk.label',
      'data.scroll.xp.label',
    ]);
  });

  it('nomes de item traduzidos, pt-BR idêntico', () => {
    setLanguage('pt-BR');
    expect(t('data.item.gel_de_slime')).toBe('Gel de Slime');
    expect(t('data.item.talisma_da_furia')).toBe('Talismã da Fúria');
    expect(t('data.item.pacote_comercial_de_zarik')).toBe('Pacote Comercial de Zarik');
    setLanguage('en');
    expect(t('data.item.gel_de_slime')).toBe('Slime Gel');
    expect(t('data.item.minerio_de_mitril')).toBe('Mithril Ore');
    expect(t('data.item.talisma_da_fortuna')).toBe('Talisman of Fortune');
    expect(t('data.item.pacote_comercial_de_verena')).toBe('Verena Trade Package');
    expect(t('data.item.tonico_de_foco_marcial')).toBe('Martial Focus Tonic');
    expect(t('data.item.amuleto_da_fortuna')).toBe('Amulet of Fortune');
    setLanguage('es');
    expect(t('data.item.gel_de_slime')).toBe('Gel de Slime');
    expect(t('data.item.minerio_de_mitril')).toBe('Mineral de Mitril');
    expect(t('data.item.talisma_da_fortuna')).toBe('Talismán de la Fortuna');
    expect(t('data.item.pacote_comercial_de_verena')).toBe('Paquete Comercial de Verena');
    expect(t('data.item.tonico_de_foco_marcial')).toBe('Tónico de Enfoque Marcial');
    expect(t('data.item.amuleto_da_fortuna')).toBe('Amuleto de la Fortuna');
    setLanguage('pt-BR');
  });

  it('textos de receita resolvem no idioma ativo (getter, não no import)', () => {
    const byId = (id: string) => RECIPES.find((r) => r.id === id)!;
    setLanguage('pt-BR');
    expect(byId('pao_de_viagem').text).toBe('Recupera 20% do HP.');
    expect(byId('racao_de_viagem').text).toBe('Recupera 25% do HP e 20% da Mana.');
    expect(byId('talisma_da_furia').text).toBe('+5% ATK por 30 min.');
    expect(byId('talisma_da_fortuna').text).toBe('+5 de Sorte por 30 min.');
    expect(byId('pacote_comercial_de_verena').text).toBe('Mercadoria de alto valor (220 Ouro).');
    setLanguage('en');
    expect(byId('pao_de_viagem').text).toBe('Restores 20% of HP.');
    expect(byId('racao_de_viagem').text).toBe('Restores 25% of HP and 20% of Mana.');
    expect(byId('elixir_de_mana').text).toBe('Restores 35% of Mana.');
    expect(byId('banquete_do_heroi').text).toBe('Restores 60% of HP and Mana.');
    expect(byId('talisma_da_furia').text).toBe('+5% ATK for 30 min.');
    expect(byId('talisma_do_saber').text).toBe('+3% XP for 60 min.');
    // Sorte em EN não leva preposição: "+5 Luck", nunca "+5 de Luck".
    expect(byId('talisma_da_fortuna').text).toBe('+5 Luck for 30 min.');
    expect(byId('pacote_comercial_de_zarik').text).toBe('High-value merchandise (2400 Gold).');
    setLanguage('es');
    expect(byId('pao_de_viagem').text).toBe('Recupera un 20% del HP.');
    expect(byId('talisma_da_fortuna').text).toBe('+5 de Suerte por 30 min.');
    expect(byId('pacote_comercial_de_kaelis').text).toBe('Mercancía de alto valor (950 Oro).');
    setLanguage('pt-BR');
  });

  it('rótulos de pergaminho traduzidos', () => {
    setLanguage('en');
    expect(t('data.scroll.atk.label')).toBe('+3% ATK for 60 min');
    expect(t('data.scroll.luck.label')).toBe('+5 Luck for 60 min');
    expect(t('data.scroll.xp.label')).toBe('+2% XP for 120 min');
    setLanguage('es');
    expect(t('data.scroll.atk.label')).toBe('+3% ATK por 60 min');
    expect(t('data.scroll.luck.label')).toBe('+5 de Suerte por 60 min');
    expect(t('data.scroll.xp.label')).toBe('+2% XP por 120 min');
    setLanguage('pt-BR');
  });

  it('resolveParams traduz receita, item e efeito no idioma ativo', () => {
    setLanguage('en');
    expect(resolveParams({ recipe: 'pao_de_viagem', item: 'gel_de_slime', effect: 'talisma_da_furia' })).toEqual({
      recipe: 'Travel Bread',
      item: 'Slime Gel',
      effect: 'Talisman of Fury',
    });
    setLanguage('es');
    expect(resolveParams({ recipe: 'pao_de_viagem', item: 'gel_de_slime', effect: 'talisma_da_furia' })).toEqual({
      recipe: 'Pan de Viaje',
      item: 'Gel de Slime',
      effect: 'Talismán de la Furia',
    });
    setLanguage('pt-BR');
  });
});
