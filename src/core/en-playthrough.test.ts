// Playthrough de verificação da Fase 2 (EN): renderiza todas as telas em
// inglês e garante que nenhuma chave vaze e que os textos principais estejam
// traduzidos. Follow-up da Fase 2: as lacunas da Fase 1 (título "Atributos",
// opções de sexo, chips "{gold} Ouro", rótulos "Selos", literais soltos e
// plural .one/.other) estão cobertas aqui — ver o log de desenvolvimento.
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { setLanguage, t } from './i18n';
import { createCharacter, addCardToDeck, addItem, craft, consumeItem, sellItem } from './rules';
import { page, type UiState } from '../ui/views';
import { fight } from './combat';
import { startWork, finishWork, progressWork, previewWork, resolveWorkEvent, CYCLE_MS } from './work';
import { register, accept, board, buyScroll, checkDeliveries, claim, refreshBoard } from './guild';
import { contractName } from './data-names';
import { saveCharacter, loadSave } from './save';
import { createSuccessor } from './lineage';
import type { Hero } from './types';

const hero = () => {
  let c = createCharacter({ name: 'Test', sex: 'Outros', avatar: 'avatar_01', gameClass: 'physical', goddessBonus: 'worker' });
  for (const id of ['basic_01_strike', 'basic_02_guard', 'basic_03_aura', 'basic_04_heal_pot']) {
    c = { ...c, deck: addCardToDeck(c.deck, id, 0) };
  }
  return c;
};
const ui = (pageName: string, modal = ''): UiState => ({
  lineage: { heroes: [] }, page: pageName, theme: 'rebirth', toast: '', modal, filter: '', deckFilter: '',
});

beforeEach(() => {
  const store = new Map<string, string>();
  vi.stubGlobal('localStorage', {
    getItem: (k: string) => store.get(k) ?? null,
    setItem: (k: string, v: string) => { store.set(k, v); },
    removeItem: (k: string) => { store.delete(k); },
  });
  setLanguage('en');
});
afterEach(() => { vi.unstubAllGlobals(); setLanguage('pt-BR'); });

describe('playthrough EN (Fase 2)', () => {
  it('todas as telas renderizam em inglês, sem chaves vazando', () => {
    const c = hero();
    const html = ['personagem', 'deck', 'inventario', 'cidade', 'cacar', 'trabalhar', 'guilda']
      .map((p) => page(c, ui(p))).join('\n');
    expect(html).not.toMatch(/ui\.[a-z._]+|core\.[a-z._]+|wallet\.[a-z._]+/);
    for (const s of ['Hero', 'Your Deck', 'Inventory', 'Work', 'Guild', 'Statistics', 'Lifespan']) {
      expect(html).toContain(s);
    }
    // "First step" só aparece com o deck vazio.
    expect(page({ ...c, deck: [] }, ui('personagem'))).toContain('First step');
    expect(page({ ...c, deck: [] }, ui('personagem'))).toContain('Build your deck so you can hunt.');
    // Nenhum "Ouro" solto nas telas (chips de contrato usam ui.currency.gold;
    // a tela de cidade entra aqui desde o lote 4: o texto do pacote da
    // oficina agora é "High-value merchandise (220 Gold)").
    expect(html).not.toContain('Ouro');
    expect(html).not.toContain('Carteira');
    expect(html).not.toContain('Notificações');
    // Follow-up da Fase 2: título de atributos, sexo/idade, "Nv." e efeitos em EN.
    expect(html).toContain('Attributes');
    expect(html).not.toContain('Atributos');
    expect(html).toContain('Other · 18 years old');
    expect(html).not.toContain('anos');
    expect(html).not.toContain('Nv.');
    expect(html).toContain('Lv. 1–10');
    const withEffect = { ...c, activeEffects: [{ effectId: 'talisma_da_furia', value: 5, stat: 'ATK' as const, endsAt: Date.now() + 1000 }] };
    expect(page(withEffect, ui('personagem'))).toContain('until');
    expect(page(withEffect, ui('personagem'))).not.toContain('até ');
  });

  it('criação em inglês: opções de sexo traduzidas, valor guardado segue em PT', () => {
    const html = page(null, ui('personagem'));
    expect(html).toContain('Gender');
    expect(html).toContain('<option value="Masculino">Male</option>');
    expect(html).toContain('<option value="Feminino">Female</option>');
    expect(html).toContain('<option value="Outros">Other</option>');
    expect(html).not.toContain('>Masculino<');
    expect(html).not.toContain('>Feminino<');
  });

  it('plural .one/.other em inglês', () => {
    expect(t('ui.attr.free_points', { count: 1 })).toBe('1 free point');
    expect(t('ui.attr.free_points', { count: 0 })).toBe('0 free points');
    expect(t('ui.attr.free_points', { count: 3 })).toBe('3 free points');
    expect(t('core.combat.victory_summary', { turns: 1, gold: 10, xp: 20, count: 1 })).toBe('Victory in 1 turn: +10 Gold and +20 XP.');
    expect(t('core.combat.victory_summary', { turns: 3, gold: 10, xp: 20, count: 3 })).toBe('Victory in 3 turns: +10 Gold and +20 XP.');
    expect(t('level.up', { level: 2, levels: 1, cards: 0, count: 1 })).toBe('Leveled up to level 2! Attribute point gained: 1. New cards unlocked: 0.');
    expect(t('core.error.contract_limit', { limit: 1, count: 1 })).toBe('Limit of 1 active contract.');
  });

  it('criação, carteira, notificações e ajustes em inglês', () => {
    const html = page(null, ui('personagem'))
      + page(hero(), ui('personagem', 'wallet'))
      + page(hero(), ui('personagem', 'notices'))
      + page(hero(), ui('personagem', 'settings'));
    expect(html).toContain('You have been summoned!');
    expect(html).toContain('Wallet');
    expect(html).toContain('Notifications');
    expect(html).toContain('Settings');
    expect(html).toContain('Export backup');
    expect(html).not.toContain('Ajustes');
    // Abas de categoria usam as chaves ui.notices.cat_* (não os valores em PT).
    for (const s of ['All', 'Work', 'Guild & Hunting', 'Character', 'System']) expect(html).toContain(s);
    expect(html).not.toContain('Trabalho');
    expect(html).not.toContain('Guilda & Caça');
    expect(html).not.toContain('Todas');
  });

  it('caça gera log e resumo de combate em inglês', () => {
    const c = hero();
    const r = fight(c, 'slime_azul', () => 0.5);
    const log = r.log.join('\n');
    const summary = r.summary.join('\n');
    // Notas do log em EN (na Fase 5 os nomes das cartas traduzem na exibição; o que fica em PT é o `effect` do cards.json, lido pelo parser).
    expect(log).toMatch(/barrier of \d+|healed \d+ HP|\d+ damage/);
    expect(log).not.toContain('barreira de');
    expect(summary).toMatch(/Victory in \d+ turns|Defeat|You fled|Draw after 50 turns/);
    expect(summary).not.toContain('Vitória em');
    expect(t('core.combat.victory_summary', { turns: 3, gold: 10, xp: 20 })).toBe('Victory in 3 turns: +10 Gold and +20 XP.');
  });

  it('trabalho e guilda em inglês; extrato da carteira re-traduz', () => {
    let c = { ...hero(), level: 1 };
    c = startWork(c, 'flores', 15 * 60_000, Date.now());
    c = finishWork(c, Date.now() + 16 * 60_000);
    expect(c.notices.some((n) => /Work (completed|ended)/.test(t(n.key, n.params ?? {})))).toBe(true);
    c = register(c);
    const b = board(c);
    expect(b.length).toBeGreaterThan(0);
    c = accept(c, b[0].contract.id);
    expect(c.contracts.length).toBe(1);
    // Mural: chips de recompensa usam ui.currency.gold / ui.currency.seals.
    const guildHtml = page(c, ui('guilda'));
    expect(guildHtml).toContain(' Gold</span>');
    expect(guildHtml).not.toContain('Ouro');
    // Extrato: transação de vitória renderizada em EN.
    const c2 = { ...c, transactions: [{ label: 'Vitória: Slime Azul', key: 'wallet.victory', params: { monster: 'slime_azul' }, amount: 10, at: Date.now() }] };
    const html = page(c2, ui('personagem', 'wallet'));
    expect(html).toContain('Victory: Blue Slime');
  });

  it('lote 2: categorias e enums traduzidos em tela, classe CSS por ID neutro', () => {
    let c = hero();
    c = addItem(c, 'flor_de_orvalho', 'coletaveis', 2, 5);
    c = addItem(c, 'gel_de_slime', 'drops', 3, 10);
    c = addItem(c, 'pao_de_viagem', 'fabricados', 1, 20);
    const inv = page(c, ui('inventario'));
    for (const s of ['Collectibles', 'Monster Drops', 'Crafted']) expect(inv).toContain(s);
    for (const s of ['Coletáveis', 'Drops de Monstros', 'Fabricados']) expect(inv).not.toContain(s);
    // A classe CSS do medalhão deriva do ID neutro da categoria, não do nome traduzido.
    expect(inv).toContain('class="item drops"');
    expect(inv).toContain('class="item coletaveis"');
    expect(inv).toContain('class="item fabricados"');
    // Criação: rótulos de classe e bênçãos da Deusa.
    const create = page(null, ui('personagem'));
    for (const s of ['Magic', 'Physical', 'Blessed', 'Renegade']) expect(create).toContain(s);
    for (const s of ['Wealth', 'Divine Power', 'The Worker']) expect(create).toContain(s);
    expect(create).toContain('Guild contracts');
    for (const s of ['Mágica', 'Física', 'Abençoada', 'Renegada', 'A Riqueza', 'O Poder Divino']) expect(create).not.toContain(s);
    // Ficha: título de rank e stat Sorte.
    const ranked = { ...c, guildRank: 'S' as const, activeEffects: [{ effectId: 'amuleto_da_fortuna', value: 5, stat: 'luck' as const, endsAt: Date.now() + 1000 }] };
    const heroHtml = page(ranked, ui('personagem'));
    expect(heroHtml).toContain('Living Legend');
    expect(heroHtml).not.toContain('Lenda Viva');
    expect(heroHtml).toContain('+5 Luck');
    expect(heroHtml).not.toContain('Sorte');
    // Mural: categorias de contrato.
    const g = register({ ...hero(), level: 1 });
    const guildHtml = page(g, ui('guilda'));
    expect(guildHtml).toMatch(/Subjugation|Supplies|Duel & Escort|Elite Hunt/);
    expect(guildHtml).not.toContain('Subjugação');
    expect(guildHtml).not.toContain('Suprimentos');
    expect(guildHtml).not.toContain('Duelo & Escolta');
    expect(guildHtml).not.toContain('Caçada de Elite');
  });

  it('lote 3: monstros, regiões e cidades traduzidos em tela', () => {
    const c = hero();
    // Caça em telas (0.6.33): a lista traz as regiões; a tela da região traz os monstros.
    const hunt = page(c, ui('cacar'));
    for (const s of ['Emerald Fields', 'Whisper Woods']) expect(hunt).toContain(s);
    for (const s of ['Campos Esmeralda', 'Bosque das Sombras', 'Blue Slime', 'Slime Azul']) expect(hunt).not.toContain(s);
    const region = page(c, { ...ui('cacar'), huntRegion: 'submap_01_emerald_fields' });
    for (const s of ['Blue Slime', 'Horned Rabbit', 'Gray Wolf']) expect(region).toContain(s);
    for (const s of ['Slime Azul', 'Coelho Chifrudo', 'Lobo Cinzento']) expect(region).not.toContain(s);
    // Cidade: descrição, taverna e hospedaria de Verena.
    const city = page(c, ui('cidade'));
    for (const s of ['City of the Sanctuary', 'The Golden Boar', "Moon's Rest"]) expect(city).toContain(s);
    for (const s of ['Cidade do Santuário', 'O Javali Dourado', 'Descanso da Lua']) expect(city).not.toContain(s);
    // Combate: nome do monstro no log (o resumo de vitória não traz o nome).
    const r = fight(c, 'slime_azul', () => 0.5);
    expect(r.log.join('\n')).toContain('Blue Slime');
    expect(r.log.join('\n')).not.toContain('Slime Azul');
    // Exame: oponente examinador traduzido no texto do exame.
    const g = register({ ...hero(), level: 1 });
    const guildHtml = page(g, ui('guilda'));
    expect(guildHtml).toContain('Novice Instructor');
    expect(guildHtml).not.toContain('Instrutor Novato');
    // Chaves diretas: chefe e região com nome original em inglês.
    expect(t('data.monster.ignis_dragao_imperador')).toBe('Ignis, Emperor Dragon');
    expect(t('data.region.submap_07_crimson_ashlands')).toBe('Crimson Ashlands');
    expect(t('data.region.submap_02_whisper_woods')).toBe('Whisper Woods');
  });

  it('lote 4: itens, receitas e pergaminhos traduzidos em tela', () => {
    let c = hero();
    c = addItem(c, 'flor_de_orvalho', 'coletaveis', 2, 5);
    c = addItem(c, 'gel_de_slime', 'drops', 3, 10);
    c = addItem(c, 'talisma_da_furia', 'fabricados', 1, 70);
    const inv = page(c, ui('inventario'));
    for (const s of ['Dew Flower', 'Slime Gel', 'Talisman of Fury']) expect(inv).toContain(s);
    for (const s of ['Flor-de-Orvalho', 'Gel de Slime', 'Talismã da Fúria']) expect(inv).not.toContain(s);
    // Oficina (tela de cidade): nomes, textos de comida/talismã/pacote e ingredientes.
    const city = page(c, ui('cidade'));
    for (const s of ['Travel Bread', 'Restores 20% of HP.', 'Travel Rations', 'Talisman of Fury', '+5% ATK for 30 min.', 'Talisman of Fortune', '+5 Luck for 30 min.', 'Verena Trade Package', 'High-value merchandise (220 Gold).', 'Golden Wheat', 'Dew Flower']) expect(city).toContain(s);
    for (const s of ['Pão de Viagem', 'Recupera 20% do HP.', 'Talismã da Fúria', 'Mercadoria de alto valor', 'Ouro']) expect(city).not.toContain(s);
    // Balcão de Selos (guilda): nome do item e rótulo do pergaminho.
    const g = register({ ...hero(), level: 1, seals: 30 });
    const guildHtml = page(g, ui('guilda'));
    for (const s of ['Martial Focus Tonic', '+3% ATK for 60 min', 'Scroll of Wisdom', '+2% XP for 120 min', 'Amulet of Fortune', '+5 Luck for 60 min']) expect(guildHtml).toContain(s);
    for (const s of ['Tônico de Foco Marcial', 'Pergaminho de Sabedoria', 'Amuleto da Fortuna', 'Sorte']) expect(guildHtml).not.toContain(s);
    // Comprar pergaminho: efeito ativo com o nome traduzido na ficha.
    const withScroll = buyScroll({ ...hero(), seals: 30 }, 'atk');
    const scrollHtml = page(withScroll, ui('personagem'));
    expect(scrollHtml).toContain('Martial Focus Tonic');
    expect(scrollHtml).toContain('+3 ATK');
    expect(scrollHtml).not.toContain('Tônico de Foco Marcial');
    // Fabricar, usar e vender em EN; o extrato re-traduz o nome da receita e do item.
    let d = { ...hero(), gold: 100 };
    d = addItem(d, 'trigo_dourado', 'coletaveis', 3, 5);
    d = craft(d, 'pao_de_viagem');
    expect(d.inventory.find((x) => x.id === 'pao_de_viagem')?.quantity).toBe(1);
    const wallet = page(d, ui('personagem', 'wallet'));
    expect(wallet).toContain('Workshop: Travel Bread');
    expect(wallet).not.toContain('Pão de Viagem');
    d = { ...d, hp: 10 };
    d = consumeItem(d, 'pao_de_viagem');
    expect(d.hp).toBeGreaterThan(10);
    expect(d.inventory.find((x) => x.id === 'pao_de_viagem')).toBeUndefined();
    d = addItem(d, 'gel_de_slime', 'drops', 2, 10);
    d = sellItem(d, 'gel_de_slime', 1);
    const wallet2 = page(d, ui('personagem', 'wallet'));
    expect(wallet2).toContain('Sale: 1x Slime Gel');
    expect(wallet2).not.toContain('Gel de Slime');
    // Talismã fabricado e usado: efeito ativo com o nome traduzido na ficha.
    let e = { ...hero(), gold: 100 };
    e = addItem(e, 'presa_de_lobo', 'drops', 2, 5);
    e = addItem(e, 'minerio_de_cobre', 'coletaveis', 5, 5);
    e = craft(e, 'talisma_da_furia');
    e = consumeItem(e, 'talisma_da_furia');
    const heroHtml = page(e, ui('personagem'));
    expect(heroHtml).toContain('Talisman of Fury');
    expect(heroHtml).toContain('+5 ATK');
    expect(heroHtml).not.toContain('Talismã da Fúria');
  });

  it('backup round-trip em EN preserva idioma e personagem', () => {
    const c = hero();
    saveCharacter(c);
    const loaded = loadSave()!;
    expect(loaded.character.name).toBe('Test');
    expect(t('ui.toast.backup_imported')).toBe('Backup imported.');
  });
});

// Fase 4, lote 5 — contratos, profissões e eventos traduzidos em EN.
describe('playthrough EN (Fase 4, lote 5)', () => {
  const PT_CONTRACTS = [
    'Praga nos Campos', 'Encomenda da Forja', 'Ameaça nas Ruínas', 'Colheita sob Gelo',
    'Estrada Segura', 'O Flagelo de Drakkar', 'Uivos no Vale', 'Mantimentos da Patrulha',
    'Batedores no Bosque', 'Pegadas na Neve', 'Cinzas Inquietas', 'Coração sob o Gelo',
    'Escolta da Caravana', 'Procurado: Salteadores', 'Duelo na Fronteira',
    'Feras à Solta', 'Mortos que Andam', 'Maré Hostil', 'Filhos do Abismo',
  ];

  it('lote 5: mural, exame e tela de trabalho traduzidos, sem vazar PT', () => {
    const g = register({ ...hero(), level: 1 });
    const b = board(g);
    const guildHtml = page(g, ui('guilda'));
    // Mural: cada contrato do mural aparece com o nome traduzido.
    for (const e of b) expect(guildHtml).toContain(contractName(e.contract.id));
    for (const s of PT_CONTRACTS) expect(guildHtml).not.toContain(s);
    // Exame: benefício de promoção traduzido no texto do exame.
    expect(guildHtml).toContain('5% discount at the Tavern and Inn');
    expect(guildHtml).not.toContain('5% de desconto na Taverna e Hospedaria');
    // Tela de trabalho: profissões traduzidas.
    const workHtml = page(g, ui('trabalhar'));
    for (const s of ['Flowers', 'Ores', 'Agriculture', 'Lumberjack', 'Cotton']) expect(workHtml).toContain(s);
    for (const s of ['Flores', 'Minérios', 'Agricultura', 'Lenhador', 'Algodão']) expect(workHtml).not.toContain(s);
  });

  it('lote 5: aceitar e entregar contrato em EN; extrato e notificações re-traduzem', () => {
    let d = { ...hero(), level: 1, gold: 1000 };
    d = register(d);
    // Procura um contrato de entrega no mural (atualiza até aparecer).
    let entry;
    for (let i = 0; i < 10 && !entry; i++) {
      entry = board(d).find((x) => x.contract.kind === 'deliver');
      if (!entry) d = refreshBoard(d);
    }
    expect(entry).toBeDefined();
    const x = entry!.contract;
    d = addItem(d, x.target, x.target === 'pao_de_viagem' ? 'fabricados' : 'coletaveis', x.amount, 5);
    d = accept(d, x.id);
    d = checkDeliveries(d);
    d = claim(d, x.id);
    const wallet = page(d, ui('personagem', 'wallet'));
    expect(wallet).toContain(`Contract: ${contractName(x.id)}`);
    expect(wallet).not.toContain('Contrato:');
    const notices = page(d, ui('personagem', 'notices'));
    expect(notices).toContain(`Objective completed: ${contractName(x.id)}.`);
    expect(notices).toContain(`Contract delivered: ${contractName(x.id)}`);
    expect(notices).not.toContain('Objetivo concluído');
    expect(notices).not.toContain('Contrato entregue');
  });

  it('lote 5: mini evento do trabalho traduzido na notificação e no resumo', () => {
    const c0 = { ...hero(), mana: 200, luck: 0 };
    // Semente cujo primeiro ciclo tem o evento ruim com dano de HP
    // (Desmoronamento Leve): o evento é determinístico a partir daí.
    let s = 0;
    for (let i = 0; i < 5000; i++) {
      const t0 = 1_700_000_000_000 + i;
      const w = startWork(c0, 'minerios', 120, t0);
      const r = previewWork(w, t0 + CYCLE_MS);
      if (r.pendingEvent?.kind === 'bad') { s = t0; break; }
    }
    expect(s).not.toBe(0);
    const after = progressWork(startWork(c0, 'minerios', 120, s), s + CYCLE_MS + 1000);
    const note = after.notices[0];
    expect(note.key).toBe('work.event_pending');
    // O parâmetro guarda o ID; a linha só é resolvida na renderização.
    expect(note.params?.event).toBe('minerios.bad.desmoronamento_leve');
    const notices = page(after, ui('personagem', 'notices'));
    expect(notices).toContain('Mini event (Ores): Minor Collapse: -7% HP, -8 Mana.');
    expect(notices).not.toContain('Desmoronamento Leve');
    expect(notices).not.toContain('Minérios');
    // Relatório final: a profissão traduz e o resumo de eventos re-traduz.
    // (2 de 8 ciclos: o trabalho é encerrado, não concluído.)
    const done = finishWork(resolveWorkEvent(after, 'bold'), s + 2 * CYCLE_MS + 7000);
    const doneNotices = page(done, ui('personagem', 'notices'));
    expect(doneNotices).toContain('Work ended (Ores):');
    expect(doneNotices).toMatch(/Events: \d+x Minor Collapse/);
    expect(doneNotices).not.toContain('Desmoronamento Leve');
  });
});

// Fase 4, lote 6 — títulos de herdeiro, Deusa e polimento final dos dados.
describe('playthrough EN (Fase 4, lote 6)', () => {
  const ancestor = (over: Partial<Hero> = {}): Hero => ({
    id: 'h1', name: 'Aldric', sex: 'Masculino', avatar: 'avatar_01', gameClass: 'physical',
    level: 10, age: 90, rank: 'B', gold: 1000, inheritance: 250, diedAt: Date.now(), ...over,
  });
  const successor = (sex: 'Masculino' | 'Feminino' | 'Outros') =>
    createSuccessor({ name: 'Bram', sex, avatar: 'avatar_01', gameClass: 'magical', goddessBonus: 'wealth' }, ancestor());

  it('lote 6: título de herdeiro traduzido na ficha, no Livro dos Heróis e na criação', () => {
    // Ficha do herói: o título é gerado na exibição a partir de
    // {heirSex, ancestorName} — nunca há texto PT gravado no save.
    const male = page(successor('Masculino'), ui('personagem'));
    expect(male).toContain('Son of Aldric');
    expect(male).not.toContain('Filho de Aldric');
    const female = page(successor('Feminino'), ui('personagem'));
    expect(female).toContain('Daughter of Aldric');
    expect(female).not.toContain('Filha de Aldric');
    const other = page(successor('Outros'), ui('personagem'));
    expect(other).toContain('Offspring of Aldric');
    expect(other).not.toContain('Cria de Aldric');
    // Livro dos Heróis (tela da guilda): herói com ancestral.
    const g = register({ ...hero(), level: 1 });
    const book = page(g, { ...ui('guilda'), lineage: { heroes: [ancestor({ name: 'Bram', heirSex: 'Feminino', heirAncestor: 'Mira' })] } });
    expect(book).toContain('Book of Heroes');
    expect(book).toContain('Bram · Daughter of Mira');
    expect(book).not.toContain('Filha de Mira');
    // Criação com sucessor pendente: benefícios do herdeiro traduzidos.
    const create = page(null, { ...ui('personagem'), lineage: { heroes: [ancestor()], pending: 'h1' } });
    expect(create).toContain('Create a successor of Aldric');
    expect(create).toContain('300 starting Gold (50 base + 25% of the purse)');
    expect(create).toContain('Title &quot;Son/Daughter of Aldric&quot;');
    expect(create).toContain('Starts at Rank E with 150 PMG');
    expect(create).toContain('5% permanent discount at inns');
    expect(create).not.toContain('Filho/Filha de Aldric');
    // Notificação de herança traduzida no idioma ativo.
    const notices = page(successor('Masculino'), ui('personagem', 'notices'));
    expect(notices).toContain('The lineage continues. Inheritance from Aldric: 250 Gold.');
    expect(notices).not.toContain('A linhagem continua');
  });

  it('lote 6: troca de idioma no meio do jogo re-traduz o título de herdeiro', () => {
    const s = successor('Masculino');
    setLanguage('en');
    expect(page(s, ui('personagem'))).toContain('Son of Aldric');
    setLanguage('es');
    expect(page(s, ui('personagem'))).toContain('Hijo de Aldric');
    expect(page(s, ui('personagem', 'notices'))).toContain('El linaje continúa. Herencia de Aldric: 250 Oro.');
    setLanguage('pt-BR');
    expect(page(s, ui('personagem'))).toContain('Filho de Aldric');
    setLanguage('en');
  });

  it('lote 6: save v4 com herdeiro preserva sexo/ancestral e re-traduz ao carregar', () => {
    const s = successor('Feminino');
    saveCharacter(s);
    const loaded = loadSave()!;
    expect(loaded.character.heirSex).toBe('Feminino');
    expect(loaded.character.heirAncestor).toBe('Aldric');
    const html = page(loaded.character, ui('personagem'));
    expect(html).toContain('Daughter of Aldric');
    expect(html).not.toContain('Filha de Aldric');
  });

  it('lote 6: Deusa, classes e títulos de rank re-confirmados em tela', () => {
    // Criação: classes e bênçãos da Deusa (lote 2) continuam traduzidas.
    const create = page(null, ui('personagem'));
    for (const s of ['Magic', 'Physical', 'Blessed', 'Renegade']) expect(create).toContain(s);
    for (const s of ['Wealth', 'Divine Power', 'The Worker']) expect(create).toContain(s);
    expect(create).toContain('gold from Guild contracts');
    for (const s of ['Mágica', 'Física', 'Abençoada', 'Renegada', 'A Riqueza', 'O Poder Divino', 'O Trabalhador']) expect(create).not.toContain(s);
    // Ficha: título de rank, classe e bênção da Deusa.
    const ranked = { ...hero(), guildRank: 'S' as const, goddessBonus: 'divine_power' as const };
    const heroHtml = page(ranked, ui('personagem'));
    expect(heroHtml).toContain('Living Legend');
    expect(heroHtml).toContain('Physical');
    expect(heroHtml).toContain('Divine Power');
    expect(heroHtml).not.toContain('Lenda Viva');
    expect(heroHtml).not.toContain('O Poder Divino');
  });
});
