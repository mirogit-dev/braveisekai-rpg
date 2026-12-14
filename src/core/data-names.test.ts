import { describe, expect, it } from 'vitest';
import { setLanguage, t } from './i18n';
import { createCharacter, RECIPES, slug } from './rules';
import { JOBS } from './work';
import { CONTRACTS, SCROLLS } from './guild';
import { DUELISTS, EXAMINERS, REGIONS } from './monsters';
import { heirDisplayTitle, itemName, monsterName, resolveParams } from './data-names';
import { migrate } from './save';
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
  it('os valores data.* do lote 6 seguem em PT nos 3 idiomas', () => {
    // Lote 6: os títulos de herdeiro foram traduzidos em EN/ES; só as
    // siglas neutras ATK/XP continuam idênticas ao PT nos 3 idiomas.
    // O teste usa os JSONs crus porque t() resolve o placeholder {name}.
    expect(en['data.heir_title.female']).toBe('Daughter of {name}');
    expect(en['data.heir_title.male']).toBe('Son of {name}');
    expect(en['data.heir_title.other']).toBe('Offspring of {name}');
    expect(es['data.heir_title.female']).toBe('Hija de {name}');
    expect(es['data.heir_title.male']).toBe('Hijo de {name}');
    expect(es['data.heir_title.other']).toBe('Cría de {name}');
    expect(en['data.stat.atk']).toBe('ATK');
    expect(es['data.stat.xp']).toBe('XP');
    setLanguage('pt-BR');
  });

  it('chaves data.* existem em igual número nos 3 idiomas', () => {
    const count = (json: Record<string, unknown>) => Object.keys(json).filter((k) => k.startsWith('data.')).length;
    // Fase 5: 184 + 390 chaves de carta (195 nomes + 195 efeitos).
    // Opção 2, Fase 0 (0.6.19): +18 (12 data.species.* + 6 data.element.*).
    // Opção 2, Fase 1 (0.6.20): +25 (1 data.element.luz + 24 data.waifu.*).
    // Opção 2, Fase 4 (0.6.23): +7 (4 data.contract.* + 3 data.governance.*.name).
    // Renomeação das Waifus (0.6.32): +36 (6 data.waifu.*.title, 12 data.waifu.*.lore.p* e 18 data.waifu.*.line*).
    // Skins das Waifus (0.6.36): +38 (26 data.waifu.*.skin.* — 18 de Mina/Elowen + 8 da Padrão das outras 4 — e 12 data.skin_mission.*).
    // Cartas de monstros (0.6.41): +120 (60 nomes + 60 efeitos em data.monster_card.*).
    // Trabalho em telas (0.6.46): +15 narrativas data.event.*.narrative.
    expect(count(pt)).toBe(833);
    expect(count(en)).toBe(833);
    expect(count(es)).toBe(833);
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

// Fase 4, lote 5 — contratos, profissões, eventos e benefícios de promoção traduzidos em EN/ES.
describe('lote 5: contratos, profissões, eventos e promoções por chave', () => {
  // Escopo do lote: 15 nomes de contrato + 5 profissões + 15 eventos de
  // trabalho + 6 benefícios de promoção; nenhuma chave nova.
  // Opção 2, Fase 4 (0.6.23): +4 nomes de contrato (feras, mortos, aguas,
  // demonios) — 19 nomes de contrato, 45 chaves no lote.
  const lote5Keys = (j: Record<string, unknown>) =>
    Object.keys(j).filter(
      (k) =>
        (k.startsWith('data.contract.') && !k.startsWith('data.contract_category')) ||
        k.startsWith('data.profession.') ||
        k.startsWith('data.event.') ||
        k.startsWith('data.promotion.'),
    );

  it('varredura: em EN nenhuma chave do lote 5 fica em PT; em ES só os cognatos', () => {
    expect(lote5Keys(pt)).toHaveLength(60);
    expect(lote5Keys(pt).filter((k) => en[k as keyof typeof en] === pt[k as keyof typeof pt])).toEqual([]);
    expect(lote5Keys(pt).filter((k) => es[k as keyof typeof es] === pt[k as keyof typeof pt])).toEqual([
      'data.event.algodao.good.fardo_intacto',
      'data.profession.agricultura',
      'data.profession.flores',
    ]);
  });

  it('contratos, profissões, eventos e benefícios traduzidos, pt-BR idêntico', () => {
    setLanguage('pt-BR');
    expect(t('data.contract.slimes')).toBe('Praga nos Campos');
    expect(t('data.contract.ignis')).toBe('O Flagelo de Drakkar');
    expect(t('data.profession.minerios')).toBe('Minérios');
    expect(t('data.event.minerios.bad.desmoronamento_leve')).toBe('Desmoronamento Leve');
    expect(t('data.promotion.e.benefit')).toBe('5% de desconto na Taverna e Hospedaria');
    expect(t('data.promotion.a.benefit')).toBe('Autorização para viajar a Zarik + Título Mestre de Armas');
    expect(t('data.promotion.c.benefit')).toBe('Contratos de Kaelis + 5% de desconto na Taverna e Hospedaria + Título Veterano');
    expect(t('data.promotion.d.benefit')).toBe('3º contrato simultâneo + 5% de desconto na Taverna e Hospedaria');
    expect(t('data.promotion.s.benefit')).toBe('+10% de PMG + Título Lenda Viva');
    setLanguage('en');
    expect(t('data.contract.slimes')).toBe('Plague in the Fields');
    expect(t('data.contract.ignis')).toBe('The Scourge of Drakkar');
    expect(t('data.contract.raiders')).toBe('Wanted: Raiders');
    expect(t('data.contract.bread')).toBe('Patrol Provisions');
    expect(t('data.profession.flores')).toBe('Flowers');
    expect(t('data.profession.minerios')).toBe('Ores');
    expect(t('data.profession.lenhador')).toBe('Lumberjack');
    expect(t('data.event.minerios.bad.desmoronamento_leve')).toBe('Minor Collapse');
    expect(t('data.event.flores.good.broto_raro')).toBe('Rare Sprout');
    expect(t('data.event.algodao.bad.picada_de_insetos')).toBe('Insect Bites');
    expect(t('data.promotion.a.benefit')).toBe('Permission to travel to Zarik + Title Weapons Master');
    expect(t('data.promotion.c.benefit')).toBe('Kaelis contracts + 5% discount at the Tavern and Inn + Title Veteran');
    expect(t('data.promotion.e.benefit')).toBe('5% discount at the Tavern and Inn');
    expect(t('data.promotion.d.benefit')).toBe('3rd simultaneous contract + 5% discount at the Tavern and Inn');
    expect(t('data.promotion.s.benefit')).toBe('+10% PMG + Title Living Legend');
    setLanguage('es');
    expect(t('data.contract.slimes')).toBe('Plaga en los Campos');
    expect(t('data.contract.ignis')).toBe('El Azote de Drakkar');
    expect(t('data.contract.raiders')).toBe('Se busca: Salteadores');
    expect(t('data.contract.bread')).toBe('Provisiones de la Patrulla');
    expect(t('data.profession.minerios')).toBe('Minerales');
    expect(t('data.profession.lenhador')).toBe('Leñador');
    expect(t('data.event.minerios.bad.desmoronamento_leve')).toBe('Derrumbe Leve');
    expect(t('data.event.flores.good.broto_raro')).toBe('Brote Raro');
    expect(t('data.promotion.a.benefit')).toBe('Autorización para viajar a Zarik + Título Maestro de Armas');
    expect(t('data.promotion.c.benefit')).toBe('Contratos de Kaelis + 5% de descuento en la Taberna y el Hospedaje + Título Veterano');
    expect(t('data.promotion.e.benefit')).toBe('5% de descuento en la Taberna y el Hospedaje');
    expect(t('data.promotion.d.benefit')).toBe('3.er contrato simultáneo + 5% de descuento en la Taberna y el Hospedaje');
    setLanguage('pt-BR');
  });

  it('resolveParams traduz contrato, profissão e evento (linha com efeitos) no idioma ativo', () => {
    setLanguage('en');
    expect(resolveParams({ contract: 'slimes', profession: 'minerios' })).toEqual({
      contract: 'Plague in the Fields',
      profession: 'Ores',
    });
    expect(resolveParams({ event: 'minerios.bad.desmoronamento_leve' })).toEqual({
      event: 'Minor Collapse: -7% HP, -8 Mana',
    });
    expect(resolveParams({ event: 'flores.good.broto_raro' })).toEqual({
      event: 'Rare Sprout: +2 items',
    });
    expect(resolveParams({ events: 'minerios.bad.desmoronamento_leve,minerios.bad.picareta_presa' })).toEqual({
      events: '1x Minor Collapse, 1x Stuck Pickaxe',
    });
    expect(resolveParams({ events: '' })).toEqual({ events: 'none' });
    // Legado (texto já resolvido na criação) passa direto, sem re-traduzir.
    expect(resolveParams({ event: 'Desmoronamento Leve: -7% HP, -8 Mana' })).toEqual({
      event: 'Desmoronamento Leve: -7% HP, -8 Mana',
    });
    expect(resolveParams({ events: '2x Desmoronamento Leve' })).toEqual({ events: '2x Desmoronamento Leve' });
    setLanguage('es');
    expect(resolveParams({ contract: 'slimes', profession: 'minerios' })).toEqual({
      contract: 'Plaga en los Campos',
      profession: 'Minerales',
    });
    expect(resolveParams({ event: 'minerios.bad.desmoronamento_leve' })).toEqual({
      event: 'Derrumbe Leve: -7% HP, -8 Maná',
    });
    expect(resolveParams({ events: 'minerios.bad.desmoronamento_leve,minerios.bad.desmoronamento_leve' })).toEqual({
      events: '2x Derrumbe Leve',
    });
    setLanguage('pt-BR');
    expect(resolveParams({ event: 'minerios.bad.desmoronamento_leve' })).toEqual({
      event: 'Desmoronamento Leve: -7% HP, -8 Mana',
    });
    expect(resolveParams({ events: 'minerios.bad.desmoronamento_leve,minerios.bad.picareta_presa' })).toEqual({
      events: '1x Desmoronamento Leve, 1x Picareta Presa',
    });
  });
});

// Fase 4, lote 6 — títulos de herdeiro, Deusa e polimento final dos dados.
describe('lote 6: títulos de herdeiro e varredura final', () => {
  it('heirDisplayTitle traduzido nos 3 idiomas, pt-BR idêntico', () => {
    setLanguage('pt-BR');
    expect(heirDisplayTitle('Feminino', 'Teste')).toBe('Filha de Teste');
    expect(heirDisplayTitle('Masculino', 'Teste')).toBe('Filho de Teste');
    expect(heirDisplayTitle('Outros', 'Teste')).toBe('Cria de Teste');
    setLanguage('en');
    expect(heirDisplayTitle('Feminino', 'Teste')).toBe('Daughter of Teste');
    expect(heirDisplayTitle('Masculino', 'Teste')).toBe('Son of Teste');
    expect(heirDisplayTitle('Outros', 'Teste')).toBe('Offspring of Teste');
    setLanguage('es');
    expect(heirDisplayTitle('Feminino', 'Teste')).toBe('Hija de Teste');
    expect(heirDisplayTitle('Masculino', 'Teste')).toBe('Hijo de Teste');
    expect(heirDisplayTitle('Outros', 'Teste')).toBe('Cría de Teste');
    setLanguage('pt-BR');
  });

  it('ui.create.heir_title traduzido em EN; em ES já estava', () => {
    setLanguage('en');
    expect(t('ui.create.heir_title', { name: 'Aldric' })).toBe('Title "Son/Daughter of Aldric"');
    setLanguage('es');
    expect(t('ui.create.heir_title', { name: 'Aldric' })).toBe('Título «Hijo/Hija de Aldric»');
    setLanguage('pt-BR');
    expect(t('ui.create.heir_title', { name: 'Aldric' })).toBe('Título "Filho/Filha de Aldric"');
  });

  it('Deusa, classes e títulos de rank continuam traduzidos (lote 2)', () => {
    setLanguage('en');
    expect(t('data.goddess.wealth.name')).toBe('Wealth');
    expect(t('data.goddess.divine_power.description')).toContain('true damage against monsters');
    expect(t('data.goddess.worker.description')).toContain('gold when selling');
    expect(t('data.class.magical')).toBe('Magic');
    expect(t('data.class.physical')).toBe('Physical');
    expect(t('data.class.renegade')).toBe('Renegade');
    expect(t('data.rank_title.s')).toBe('Living Legend');
    expect(t('data.rank_title.veteran')).toBe('Veteran');
    setLanguage('es');
    expect(t('data.goddess.wealth.name')).toBe('La Riqueza');
    expect(t('data.goddess.divine_power.description')).toContain('daño real contra monstruos');
    expect(t('data.class.magical')).toBe('Mágica');
    expect(t('data.class.blessed')).toBe('Bendecida');
    expect(t('data.rank_title.s')).toBe('Leyenda Viva');
    expect(t('data.rank_title.a')).toBe('Maestro de Armas');
    setLanguage('pt-BR');
  });

  it('siglas ATK/XP são neutras nos 3 idiomas', () => {
    for (const lang of ['pt-BR', 'en', 'es'] as const) {
      setLanguage(lang);
      expect(t('data.stat.atk')).toBe('ATK');
      expect(t('data.stat.xp')).toBe('XP');
    }
    setLanguage('pt-BR');
  });

  it('varredura final: em EN só as siglas ficam em PT; em ES só os cognatos', () => {
    const dataKeys = (j: Record<string, unknown>) => Object.keys(j).filter((k) => k.startsWith('data.'));
    // Fase 5: 184 + 390 chaves de carta (195 nomes + 195 efeitos).
    // Opção 2, Fase 0 (0.6.19): +18 (12 data.species.* + 6 data.element.*).
    // Opção 2, Fase 1 (0.6.20): +25 (1 data.element.luz + 24 data.waifu.*).
    // Opção 2, Fase 4 (0.6.23): +7 (4 data.contract.* + 3 data.governance.*.name).
    // Renomeação das Waifus (0.6.32): +36 (6 data.waifu.*.title, 12 data.waifu.*.lore.p* e 18 data.waifu.*.line*).
    // Skins das Waifus (0.6.36): +38 (26 data.waifu.*.skin.* — 18 de Mina/Elowen + 8 da Padrão das outras 4 — e 12 data.skin_mission.*).
    // Cartas de monstros (0.6.41): +120; em ES, 9 nomes cognatos (fim da lista).
    // Trabalho em telas (0.6.46): +15 narrativas de mini evento.
    expect(dataKeys(pt)).toHaveLength(833);
    // "Supernova" tem a mesma grafia em EN e PT (cognato legítimo).
    // Opção 2, Fase 0: "Slime", "Goblin" e "Elemental" também são iguais.
    // Opção 2, Fase 1: os 6 nomes de Waifu são nomes próprios, iguais em EN.
    // Skins (0.6.36): "Samurai" e "Cyberpunk Neon" têm a mesma grafia em EN.
    expect(dataKeys(pt).filter((k) => en[k as keyof typeof en] === pt[k as keyof typeof pt])).toEqual([
      'data.card.mage_28_supernova.name',
      'data.species.elemental',
      'data.species.goblin',
      'data.species.slime',
      'data.stat.atk',
      'data.stat.xp',
      'data.waifu.brenna.name',
      'data.waifu.elara.name',
      'data.waifu.elowen.name',
      'data.waifu.fenra.name',
      'data.waifu.kassia.name',
      'data.waifu.mina.name',
      'data.waifu.mina.skin.samurai.name',
      // Ordem da lista = ordem das chaves no JSON (as skins vivem no fim do
      // arquivo, depois dos nomes) — a varredura preserva essa ordem.
      'data.waifu.elowen.skin.cyberpunk.name',
    ]);
    // Cognatos PT/ES verificados um a um (grafia idêntica e correta em ES)
    // + as siglas neutras; qualquer outro valor igual ao PT é vazamento.
    // Fase 5: 37 nomes de carta com a mesma grafia nos dois idiomas.
    // Opção 2, Fase 0 (0.6.19): +7 — data.element.neutro e 6 espécies
    // (Constructo, Elemental, Goblin, Mítico, Planta, Slime).
    // Opção 2, Fase 1 (0.6.20): +13 — data.element.luz, 6 nomes de Waifu
    // e 6 papéis ("Serena"/"Brava"/"Equilibrada" são grafia correta em ES).
    // Opção 2, Fase 4 (0.6.23): +1 — data.governance.colapso_sismico.name
    // ("Colapso Sísmico" é grafia correta em ES).
    expect(dataKeys(pt).filter((k) => es[k as keyof typeof es] === pt[k as keyof typeof pt])).toEqual([
      'data.card.basic_01_strike.name',
      'data.card.basic_07_adrenaline.name',
      'data.card.basic_14_ambush.name',
      'data.card.bless_01_smite.name',
      'data.card.bless_03_radiant_strike.name',
      'data.card.bless_13_holy_nova.name',
      'data.card.bless_17_soothing_light.name',
      'data.card.bless_21_cleanse_aura.name',
      'data.card.bless_27_miracle_touch.name',
      'data.card.bless_28_angelic_choir.name',
      'data.card.bless_31_holy_shield.name',
      'data.card.bless_38_sacred_oath.name',
      'data.card.bless_39_light_mantle.name',
      'data.card.bless_40_celestial_vigor.name',
      'data.card.bless_41_divine_bulwark.name',
      'data.card.mage_08_lightning_arc.name',
      'data.card.mage_10_frost_nova.name',
      'data.card.mage_12_gale_cutter.name',
      'data.card.mage_17_mana_overload.name',
      'data.card.mage_18_inferno_pillar.name',
      'data.card.mage_28_supernova.name',
      'data.card.mage_30_apocalypse_nova.name',
      'data.card.mage_32_frost_armor.name',
      'data.card.mage_36_mana_shield.name',
      'data.card.mage_39_phase_shift.name',
      'data.card.mage_42_runic_fortress.name',
      'data.card.phys_01_heavy_slash.name',
      'data.card.phys_02_shield_bash.name',
      'data.card.phys_15_world_breaker.name',
      'data.card.phys_19_buckler_wall.name',
      'data.card.phys_32_tower_shield.name',
      'data.card.reneg_04_artery_slice.name',
      'data.card.reneg_07_vampiric_bite.name',
      'data.card.reneg_08_hemorrhage.name',
      'data.card.reneg_16_poison_dart.name',
      'data.card.reneg_20_acid_spit.name',
      'data.card.reneg_22_miasma.name',
      'data.card.reneg_27_hydra_venom.name',
      'data.city.kaelis.inn',
      'data.city.zarik.tavern',
      'data.class.magical',
      'data.class.physical',
      'data.class.renegade',
      'data.element.luz',
      'data.element.neutro',
      'data.event.algodao.good.fardo_intacto',
      'data.governance.colapso_sismico.name',
      'data.item.escama_de_wyvern',
      'data.item.escama_ignea',
      'data.item.fragmento_runico',
      'data.item.garra_de_yeti',
      'data.item.gel_de_slime',
      'data.item.nucleo_de_mitril',
      'data.item.pluma_de_grifo',
      'data.item.seda_ignifuga',
      'data.item_category.fabricados',
      'data.monster.bandido_renegado',
      'data.monster.examinador_de_kaelis',
      'data.monster.grifo_real',
      'data.monster.lobo_invernal',
      'data.monster.quimera_ignea',
      'data.monster.salamandra_gigante',
      'data.monster.slime_azul',
      'data.monster.wyvern_glacial',
      'data.profession.agricultura',
      'data.profession.flores',
      'data.rank_title.veteran',
      'data.recipe.talisman_luck_suffix',
      'data.recipe.talisman_text',
      'data.region.submap_01_emerald_fields',
      'data.region.submap_06_crystal_mines',
      'data.scroll.atk.label',
      'data.scroll.xp.label',
      'data.species.constructo',
      'data.species.elemental',
      'data.species.goblin',
      'data.species.mitico',
      'data.species.planta',
      'data.species.slime',
      'data.stat.atk',
      'data.stat.xp',
      'data.waifu.brenna.name',
      'data.waifu.brenna.role',
      'data.waifu.elara.name',
      'data.waifu.elara.role',
      'data.waifu.elowen.name',
      'data.waifu.elowen.role',
      'data.waifu.fenra.name',
      'data.waifu.fenra.role',
      'data.waifu.kassia.name',
      'data.waifu.kassia.role',
      'data.waifu.mina.name',
      'data.waifu.mina.role',
      // Cartas de monstros (0.6.41): nomes com grafia idêntica em ES, na
      // ordem das chaves no JSON (fim do arquivo).
      'data.monster_card.mon_morto_vivo_01_toque_gelido.name',
      'data.monster_card.mon_morto_vivo_03_dreno_de_alma.name',
      'data.monster_card.mon_constructo_02_placas_runicas.name',
      'data.monster_card.mon_constructo_03_impacto_sismico.name',
      'data.monster_card.mon_constructo_05_colapso_de_obsidiana.name',
      'data.monster_card.mon_mitico_01_aura_primordial.name',
      'data.monster_card.mon_mitico_02_rugido_ancestral.name',
      'data.monster_card.mon_mitico_05_impacto_primordial.name',
      'data.monster_card.mon_elemental_04_cataclismo_puro.name',
    ]);
  });

  it('varredura final: nenhum marcador exclusivo de PT em EN/ES (todas as chaves)', () => {
    // Palavras e grafias que só existem em PT — "Selos" é termo mantido
    // por decisão (ui.currency.seals) e fica fora da lista. As bordas usam
    // \p{L} (e não \b): no JS, letras acentuadas como ñ e í não são
    // "word characters", e \bda\b casaria com o "da" de "daño"/"Caída".
    const esMarkers =
      /(^|[^\p{L}])(Filho|Filha|Cria|Ouro|Guilda|Você|não|Não|do|da|dos|das|em|na|nas|um|uma|uns|umas|com|seu|sua|seus|suas|mais|muito|muita|muitos|também|após|quando|hoje|ontem|agora|seja|tem|vai|vem|faz|herói|Herói|monstro|missão|são|São)(?![\p{L}])|ão|ç|nh|lh/u;
    const enMarkers =
      /(^|[^\p{L}])(Filho|Filha|Cria|Ouro|Guilda|Você|não|Sorte|de|para|por|com|um|uma|monstro|contrato|missão|herói|Herói|são|São)(?![\p{L}])|ão|ç|lh/u;
    const leaks = (j: Record<string, unknown>, re: RegExp) =>
      Object.entries(j).filter(([, v]) => typeof v === 'string' && re.test(v)).map(([k]) => k);
    expect(leaks(es, esMarkers)).toEqual([]);
    expect(leaks(en, enMarkers)).toEqual([]);
    // "Selos" é mantido em EN por decisão (e "Sellos" é a grafia ES);
    // nenhum dos dois é vazamento de PT.
    expect(en['ui.currency.seals']).toBe('Selos');
    expect(es['ui.currency.seals']).toBe('Sellos');
  });
});
