// Playthrough de verificação da Fase 3 (ES): renderiza todas as telas em
// espanhol e garante que nenhuma chave vaze e que os textos principais estejam
// traduzidos, com gênero e plural corretos. Análogo ao en-playthrough.test.ts
// da Fase 2.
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
  setLanguage('es');
});
afterEach(() => { vi.unstubAllGlobals(); setLanguage('pt-BR'); });

describe('playthrough ES (Fase 3)', () => {
  it('todas as telas renderizam em espanhol, sem chaves vazando', () => {
    const c = hero();
    const html = ['personagem', 'deck', 'inventario', 'cidade', 'cacar', 'trabalhar', 'guilda']
      .map((p) => page(c, ui(p))).join('\n');
    expect(html).not.toMatch(/ui\.[a-z._]+|core\.[a-z._]+|wallet\.[a-z._]+/);
    for (const s of ['Héroe', 'Tu Deck', 'Inventario', 'Trabajar', 'Gremio', 'Estadísticas', 'Tiempo de vida']) {
      expect(html).toContain(s);
    }
    // "Primer paso" só aparece com o deck vazio.
    expect(page({ ...c, deck: [] }, ui('personagem'))).toContain('Primer paso');
    expect(page({ ...c, deck: [] }, ui('personagem'))).toContain('Monta tu deck para poder cazar.');
    // Nenhum "Ouro" solto nas telas (chips de contrato usam ui.currency.gold;
    // a tela de cidade entra aqui desde o lote 4: o texto do pacote da
    // oficina agora é "Mercancía de alto valor (220 Oro)").
    expect(html).not.toContain('Ouro');
    expect(html).not.toContain('Carteira');
    expect(html).not.toContain('Notificações');
    // Título de atributos, sexo/idade, "Nv." e efeitos em ES. "Atributos" é a
    // tradução correta em ES (cognato do PT), então não se testa a ausência.
    expect(html).toContain('Atributos');
    expect(html).toContain('Otro · 18 años');
    expect(html).not.toContain('anos');
    expect(html).toContain('Nv. 1–10');
    expect(html).not.toContain('Lv. ');
    const withEffect = { ...c, activeEffects: [{ effectId: 'talisma_da_furia', value: 5, stat: 'ATK' as const, endsAt: Date.now() + 1000 }] };
    expect(page(withEffect, ui('personagem'))).toContain('hasta ');
    expect(page(withEffect, ui('personagem'))).not.toContain('até ');
  });

  it('criação em espanhol: opções de sexo traduzidas, valor guardado segue em PT', () => {
    const html = page(null, ui('personagem'));
    expect(html).toContain('Género');
    expect(html).toContain('<option value="Masculino">Masculino</option>');
    expect(html).toContain('<option value="Feminino">Femenino</option>');
    expect(html).toContain('<option value="Outros">Otro</option>');
    expect(html).not.toContain('>Feminino<');
    expect(html).not.toContain('>Outros<');
  });

  it('plural .one/.other em espanhol, com concordância', () => {
    expect(t('ui.attr.free_points', { count: 1 })).toBe('1 punto libre');
    expect(t('ui.attr.free_points', { count: 0 })).toBe('0 puntos libres');
    expect(t('ui.attr.free_points', { count: 3 })).toBe('3 puntos libres');
    expect(t('core.combat.victory_summary', { turns: 1, gold: 10, xp: 20, count: 1 })).toBe('Victoria en 1 turno: +10 Oro y +20 XP.');
    expect(t('core.combat.victory_summary', { turns: 3, gold: 10, xp: 20, count: 3 })).toBe('Victoria en 3 turnos: +10 Oro y +20 XP.');
    expect(t('level.up', { level: 2, levels: 1, cards: 0, count: 1 })).toBe('¡Subiste al nivel 2! Punto de atributo obtenido: 1. Nuevas cartas desbloqueadas: 0.');
    expect(t('core.error.contract_limit', { limit: 1, count: 1 })).toBe('Límite de 1 contrato activo.');
  });

  it('criação, carteira, notificações e ajustes em espanhol', () => {
    const html = page(null, ui('personagem'))
      + page(hero(), ui('personagem', 'wallet'))
      + page(hero(), ui('personagem', 'notices'))
      + page(hero(), ui('personagem', 'settings'));
    expect(html).toContain('¡Has sido invocado!');
    expect(html).toContain('Cartera');
    expect(html).toContain('Notificaciones');
    expect(html).toContain('Ajustes');
    expect(html).toContain('Exportar copia de seguridad');
    expect(html).not.toContain('Carteira');
    // Abas de categoria usam as chaves ui.notices.cat_* (não os valores em PT).
    for (const s of ['Todas', 'Trabajo', 'Gremio y Caza', 'Personaje', 'Sistema']) expect(html).toContain(s);
    expect(html).not.toContain('Trabalho');
    expect(html).not.toContain('Guilda & Caça');
  });

  it('caça gera log e resumo de combate em espanhol', () => {
    const c = hero();
    const r = fight(c, 'slime_azul', () => 0.5);
    const log = r.log.join('\n');
    const summary = r.summary.join('\n');
    // Notas do log em ES (na Fase 5 os nomes das cartas traduzem na exibição; o que fica em PT é o `effect` do cards.json, lido pelo parser).
    expect(log).toMatch(/barrera de \d+|curó \d+ HP|\d+ de daño/);
    expect(log).not.toContain('barreira de');
    expect(summary).toMatch(/Victoria en \d+ turnos|Derrota|Huiste|Empate tras 50 turnos/);
    expect(summary).not.toContain('Vitória em');
    expect(t('core.combat.victory_summary', { turns: 3, gold: 10, xp: 20 })).toBe('Victoria en 3 turnos: +10 Oro y +20 XP.');
  });

  it('trabalho e guilda em espanhol; extrato da carteira re-traduz', () => {
    let c = { ...hero(), level: 1 };
    c = startWork(c, 'flores', 15 * 60_000, Date.now());
    c = finishWork(c, Date.now() + 16 * 60_000);
    expect(c.notices.some((n) => /Trabajo (completado|terminado)/.test(t(n.key, n.params ?? {})))).toBe(true);
    c = register(c);
    const b = board(c);
    expect(b.length).toBeGreaterThan(0);
    c = accept(c, b[0].contract.id);
    expect(c.contracts.length).toBe(1);
    // Mural: chips de recompensa usam ui.currency.gold / ui.currency.seals.
    const guildHtml = page(c, ui('guilda'));
    expect(guildHtml).toContain(' Oro</span>');
    expect(guildHtml).not.toContain('Ouro');
    // Extrato: transação de vitória renderizada em ES.
    const c2 = { ...c, transactions: [{ label: 'Vitória: Slime Azul', key: 'wallet.victory', params: { monster: 'slime_azul' }, amount: 10, at: Date.now() }] };
    const html = page(c2, ui('personagem', 'wallet'));
    expect(html).toContain('Victoria: Slime Azul');
  });

  it('lote 2: categorias e enums traduzidos em tela, classe CSS por ID neutro', () => {
    let c = hero();
    c = addItem(c, 'flor_de_orvalho', 'coletaveis', 2, 5);
    c = addItem(c, 'gel_de_slime', 'drops', 3, 10);
    c = addItem(c, 'pao_de_viagem', 'fabricados', 1, 20);
    const inv = page(c, ui('inventario'));
    for (const s of ['Coleccionables', 'Botines de Monstruos', 'Fabricados']) expect(inv).toContain(s);
    for (const s of ['Coletáveis', 'Drops de Monstros']) expect(inv).not.toContain(s);
    // A classe CSS do medalhão deriva do ID neutro da categoria, não do nome traduzido.
    expect(inv).toContain('class="item drops"');
    expect(inv).toContain('class="item coletaveis"');
    expect(inv).toContain('class="item fabricados"');
    // Criação: rótulos de classe e bênçãos da Deusa.
    const create = page(null, ui('personagem'));
    for (const s of ['Mágica', 'Física', 'Bendecida', 'Renegada']) expect(create).toContain(s);
    for (const s of ['La Riqueza', 'El Poder Divino', 'El Trabajador']) expect(create).toContain(s);
    expect(create).toContain('contratos del Gremio');
    for (const s of ['Abençoada', 'A Riqueza', 'O Poder Divino']) expect(create).not.toContain(s);
    // Ficha: título de rank e stat Sorte.
    const ranked = { ...c, guildRank: 'S' as const, activeEffects: [{ effectId: 'amuleto_da_fortuna', value: 5, stat: 'luck' as const, endsAt: Date.now() + 1000 }] };
    const heroHtml = page(ranked, ui('personagem'));
    expect(heroHtml).toContain('Leyenda Viva');
    expect(heroHtml).not.toContain('Lenda Viva');
    expect(heroHtml).toContain('+5 Suerte');
    expect(heroHtml).not.toContain('Sorte');
    // Mural: categorias de contrato.
    const g = register({ ...hero(), level: 1 });
    const guildHtml = page(g, ui('guilda'));
    expect(guildHtml).toMatch(/Subyugación|Suministros|Duelo y Escolta|Caza de Élite/);
    expect(guildHtml).not.toContain('Subjugação');
    expect(guildHtml).not.toContain('Suprimentos');
    expect(guildHtml).not.toContain('Duelo & Escolta');
    expect(guildHtml).not.toContain('Caçada de Elite');
  });

  it('lote 3: monstruos, regiones y ciudades traducidos en pantalla', () => {
    const c = hero();
    // Caza en pantallas (0.6.33): la lista trae las regiones; la pantalla de la región trae los monstruos.
    const hunt = page(c, ui('cacar'));
    for (const s of ['Campos Esmeralda', 'Bosque de las Sombras']) expect(hunt).toContain(s);
    for (const s of ['Bosque das Sombras', 'Slime Azul', 'Blue Slime']) expect(hunt).not.toContain(s);
    const region = page(c, { ...ui('cacar'), huntRegion: 'submap_01_emerald_fields' });
    for (const s of ['Slime Azul', 'Conejo Cornudo', 'Lobo Gris']) expect(region).toContain(s);
    for (const s of ['Coelho Chifrudo', 'Lobo Cinzento', 'Blue Slime']) expect(region).not.toContain(s);
    // Ciudad: descripción, taberna y hospedaje de Verena.
    const city = page(c, ui('cidade'));
    for (const s of ['Ciudad del Santuario', 'El Jabalí Dorado', 'Descanso de la Luna']) expect(city).toContain(s);
    for (const s of ['Cidade do Santuário', 'O Javali Dourado', 'Descanso da Lua']) expect(city).not.toContain(s);
    // Combate: nombre del monstruo en el registro.
    const r = fight(c, 'slime_azul', () => 0.5);
    expect(r.log.join('\n')).toContain('Slime Azul');
    expect(r.log.join('\n')).not.toContain('Blue Slime');
    // Examen: oponente examinador traducido en el texto del examen.
    const g = register({ ...hero(), level: 1 });
    const guildHtml = page(g, ui('guilda'));
    expect(guildHtml).toContain('Instructor Novato');
    expect(guildHtml).not.toContain('Instrutor Novato');
    // Claves directas: jefe y región.
    expect(t('data.monster.ignis_dragao_imperador')).toBe('Ignis, Dragón Emperador');
    expect(t('data.region.submap_07_crimson_ashlands')).toBe('Llanura de Cenizas');
    expect(t('data.region.submap_02_whisper_woods')).toBe('Bosque de las Sombras');
  });

  it('lote 4: ítems, recetas y pergaminos traducidos en pantalla', () => {
    let c = hero();
    c = addItem(c, 'flor_de_orvalho', 'coletaveis', 2, 5);
    c = addItem(c, 'gel_de_slime', 'drops', 3, 10);
    c = addItem(c, 'talisma_da_furia', 'fabricados', 1, 70);
    const inv = page(c, ui('inventario'));
    for (const s of ['Flor de Rocío', 'Gel de Slime', 'Talismán de la Furia']) expect(inv).toContain(s);
    for (const s of ['Flor-de-Orvalho', 'Talismã da Fúria']) expect(inv).not.toContain(s);
    // Taller (pantalla de ciudad): nombres, textos de comida/talismán/paquete e ingredientes.
    const city = page(c, ui('cidade'));
    for (const s of ['Pan de Viaje', 'Recupera un 20% del HP.', 'Ración de Viaje', 'Talismán de la Furia', '+5% ATK por 30 min.', 'Talismán de la Fortuna', '+5 de Suerte por 30 min.', 'Paquete Comercial de Verena', 'Mercancía de alto valor (220 Oro).', 'Trigo Dorado', 'Flor de Rocío']) expect(city).toContain(s);
    for (const s of ['Pão de Viagem', 'Recupera 20% do HP.', 'Talismã da Fúria', 'Mercadoria de alto valor', 'Ouro']) expect(city).not.toContain(s);
    // Mostrador de Sellos (gremio): nombre del ítem y etiqueta del pergamino.
    const g = register({ ...hero(), level: 1, seals: 30 });
    const guildHtml = page(g, ui('guilda'));
    for (const s of ['Tónico de Enfoque Marcial', '+3% ATK por 60 min', 'Pergamino de Sabiduría', '+2% XP por 120 min', 'Amuleto de la Fortuna', '+5 de Suerte por 60 min']) expect(guildHtml).toContain(s);
    for (const s of ['Tônico de Foco Marcial', 'Pergaminho de Sabedoria', 'Amuleto da Fortuna', 'Sorte']) expect(guildHtml).not.toContain(s);
    // Comprar pergamino: efecto activo con el nombre traducido en la ficha.
    const withScroll = buyScroll({ ...hero(), seals: 30 }, 'atk');
    const scrollHtml = page(withScroll, ui('personagem'));
    expect(scrollHtml).toContain('Tónico de Enfoque Marcial');
    expect(scrollHtml).toContain('+3 ATK');
    expect(scrollHtml).not.toContain('Tônico de Foco Marcial');
    // Fabricar, usar y vender en ES; el extracto re-traduce el nombre de la receta y del ítem.
    let d = { ...hero(), gold: 100 };
    d = addItem(d, 'trigo_dourado', 'coletaveis', 3, 5);
    d = craft(d, 'pao_de_viagem');
    expect(d.inventory.find((x) => x.id === 'pao_de_viagem')?.quantity).toBe(1);
    const wallet = page(d, ui('personagem', 'wallet'));
    expect(wallet).toContain('Taller: Pan de Viaje');
    expect(wallet).not.toContain('Pão de Viagem');
    d = { ...d, hp: 10 };
    d = consumeItem(d, 'pao_de_viagem');
    expect(d.hp).toBeGreaterThan(10);
    expect(d.inventory.find((x) => x.id === 'pao_de_viagem')).toBeUndefined();
    d = addItem(d, 'gel_de_slime', 'drops', 2, 10);
    d = sellItem(d, 'gel_de_slime', 1);
    const wallet2 = page(d, ui('personagem', 'wallet'));
    expect(wallet2).toContain('Venta: 1x Gel de Slime');
    // Talismán fabricado y usado: efecto activo con el nombre traducido en la ficha.
    let e = { ...hero(), gold: 100 };
    e = addItem(e, 'presa_de_lobo', 'drops', 2, 5);
    e = addItem(e, 'minerio_de_cobre', 'coletaveis', 5, 5);
    e = craft(e, 'talisma_da_furia');
    e = consumeItem(e, 'talisma_da_furia');
    const heroHtml = page(e, ui('personagem'));
    expect(heroHtml).toContain('Talismán de la Furia');
    expect(heroHtml).toContain('+5 ATK');
    expect(heroHtml).not.toContain('Talismã da Fúria');
  });

  it('backup round-trip em ES preserva idioma e personagem', () => {
    const c = hero();
    saveCharacter(c);
    const loaded = loadSave()!;
    expect(loaded.character.name).toBe('Test');
    expect(t('ui.toast.backup_imported')).toBe('Copia de seguridad importada.');
  });
});

// Fase 4, lote 5 — contratos, profesiones y eventos traducidos en ES.
describe('playthrough ES (Fase 4, lote 5)', () => {
  const PT_CONTRACTS = [
    'Praga nos Campos', 'Encomenda da Forja', 'Ameaça nas Ruínas', 'Colheita sob Gelo',
    'Estrada Segura', 'O Flagelo de Drakkar', 'Uivos no Vale', 'Mantimentos da Patrulha',
    'Batedores no Bosque', 'Pegadas na Neve', 'Cinzas Inquietas', 'Coração sob o Gelo',
    'Escolta da Caravana', 'Procurado: Salteadores', 'Duelo na Fronteira',
    'Feras à Solta', 'Mortos que Andam', 'Maré Hostil', 'Filhos do Abismo',
  ];

  it('lote 5: tablón, examen y pantalla de trabajo traducidos, sin filtrar PT', () => {
    const g = register({ ...hero(), level: 1 });
    const b = board(g);
    const guildHtml = page(g, ui('guilda'));
    // Tablón: cada contrato del tablón aparece con el nombre traducido.
    for (const e of b) expect(guildHtml).toContain(contractName(e.contract.id));
    for (const s of PT_CONTRACTS) expect(guildHtml).not.toContain(s);
    // Examen: beneficio de promoción traducido en el texto del examen.
    expect(guildHtml).toContain('5% de descuento en la Taberna y el Hospedaje');
    expect(guildHtml).not.toContain('5% de desconto na Taverna e Hospedaria');
    // Pantalla de trabajo: profesiones traducidas (Flores y Agricultura
    // son cognatos legítimos, idénticos en PT y ES).
    const workHtml = page(g, ui('trabalhar'));
    for (const s of ['Flores', 'Minerales', 'Agricultura', 'Leñador', 'Algodón']) expect(workHtml).toContain(s);
    for (const s of ['Minérios', 'Lenhador', 'Algodão']) expect(workHtml).not.toContain(s);
  });

  it('lote 5: aceptar y entregar contrato en ES; extracto y avisos se re-traducen', () => {
    let d = { ...hero(), level: 1, gold: 1000 };
    d = register(d);
    // Busca un contrato de entrega en el tablón (actualiza hasta que aparezca).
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
    expect(wallet).toContain(`Contrato: ${contractName(x.id)}`);
    expect(wallet).not.toContain('Encomenda da Forja');
    expect(wallet).not.toContain('Mantimentos da Patrulha');
    const notices = page(d, ui('personagem', 'notices'));
    expect(notices).toContain(`Objetivo completado: ${contractName(x.id)}.`);
    expect(notices).toContain(`Contrato entregado: ${contractName(x.id)}`);
    expect(notices).not.toContain('Objective completed');
    expect(notices).not.toContain('Contract delivered');
    expect(notices).not.toContain('Contrato entregue');
  });

  it('lote 5: minievento del trabajo traducido en el aviso y en el resumen', () => {
    const c0 = { ...hero(), mana: 200, luck: 0 };
    // Semilla cuyo primer ciclo tiene el evento malo con daño de HP
    // (Derrumbe Leve): el evento es determinístico a partir de ahí.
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
    // El parámetro guarda el ID; la línea solo se resuelve al renderizar.
    expect(note.params?.event).toBe('minerios.bad.desmoronamento_leve');
    const notices = page(after, ui('personagem', 'notices'));
    expect(notices).toContain('Minievento (Minerales): Derrumbe Leve: -7% HP, -8 Maná.');
    expect(notices).not.toContain('Desmoronamento Leve');
    expect(notices).not.toContain('Minérios');
    // Informe final: la profesión se traduce y el resumen de eventos se re-traduce.
    // (2 de 8 ciclos: el trabajo se termina, no se completa.)
    const done = finishWork(resolveWorkEvent(after, 'bold'), s + 2 * CYCLE_MS + 7000);
    const doneNotices = page(done, ui('personagem', 'notices'));
    expect(doneNotices).toContain('Trabajo terminado (Minerales):');
    expect(doneNotices).toMatch(/Eventos: \d+x Derrumbe Leve/);
    expect(doneNotices).not.toContain('Desmoronamento Leve');
  });
});

// Fase 4, lote 6 — títulos de heredero, Diosa y pulido final de los datos.
describe('playthrough ES (Fase 4, lote 6)', () => {
  const ancestor = (over: Partial<Hero> = {}): Hero => ({
    id: 'h1', name: 'Aldric', sex: 'Masculino', avatar: 'avatar_01', gameClass: 'physical',
    level: 10, age: 90, rank: 'B', gold: 1000, inheritance: 250, diedAt: Date.now(), ...over,
  });
  const successor = (sex: 'Masculino' | 'Feminino' | 'Outros') =>
    createSuccessor({ name: 'Bram', sex, avatar: 'avatar_01', gameClass: 'magical', goddessBonus: 'wealth' }, ancestor());

  it('lote 6: título de heredero traducido en la ficha, en el Libro de los Héroes y en la creación', () => {
    // Ficha del héroe: el título se genera en la exhibición a partir de
    // {heirSex, ancestorName} — nunca hay texto en PT guardado en la partida.
    const male = page(successor('Masculino'), ui('personagem'));
    expect(male).toContain('Hijo de Aldric');
    expect(male).not.toContain('Filho de Aldric');
    const female = page(successor('Feminino'), ui('personagem'));
    expect(female).toContain('Hija de Aldric');
    expect(female).not.toContain('Filha de Aldric');
    const other = page(successor('Outros'), ui('personagem'));
    expect(other).toContain('Cría de Aldric');
    expect(other).not.toContain('Cria de Aldric');
    // Libro de los Héroes (pantalla del gremio): héroe con antecesor.
    const g = register({ ...hero(), level: 1 });
    const book = page(g, { ...ui('guilda'), lineage: { heroes: [ancestor({ name: 'Bram', heirSex: 'Feminino', heirAncestor: 'Mira' })] } });
    expect(book).toContain('Libro de los Héroes');
    expect(book).toContain('Bram · Hija de Mira');
    expect(book).not.toContain('Filha de Mira');
    // Creación con sucesor pendiente: beneficios del heredero traducidos.
    const create = page(null, { ...ui('personagem'), lineage: { heroes: [ancestor()], pending: 'h1' } });
    expect(create).toContain('Crear un sucesor de Aldric');
    expect(create).toContain('300 Oro iniciales (50 de base + 25% de la cartera)');
    expect(create).toContain('Título «Hijo/Hija de Aldric»');
    expect(create).toContain('Empieza en el Rango E con 150 PMG');
    expect(create).toContain('5% de descuento permanente en las posadas');
    expect(create).not.toContain('Filho/Filha de Aldric');
    // Aviso de herencia traducido en el idioma activo.
    const notices = page(successor('Masculino'), ui('personagem', 'notices'));
    expect(notices).toContain('El linaje continúa. Herencia de Aldric: 250 Oro.');
    expect(notices).not.toContain('A linhagem continua');
  });

  it('lote 6: cambiar de idioma en mitad del juego re-traduce el título de heredero', () => {
    const s = successor('Masculino');
    setLanguage('es');
    expect(page(s, ui('personagem'))).toContain('Hijo de Aldric');
    setLanguage('en');
    expect(page(s, ui('personagem'))).toContain('Son of Aldric');
    expect(page(s, ui('personagem', 'notices'))).toContain('The lineage continues. Inheritance from Aldric: 250 Gold.');
    setLanguage('pt-BR');
    expect(page(s, ui('personagem'))).toContain('Filho de Aldric');
    setLanguage('es');
  });

  it('lote 6: partida v4 con heredero conserva sexo/antecesor y se re-traduce al cargar', () => {
    const s = successor('Feminino');
    saveCharacter(s);
    const loaded = loadSave()!;
    expect(loaded.character.heirSex).toBe('Feminino');
    expect(loaded.character.heirAncestor).toBe('Aldric');
    const html = page(loaded.character, ui('personagem'));
    expect(html).toContain('Hija de Aldric');
    expect(html).not.toContain('Filha de Aldric');
  });

  it('lote 6: Diosa, clases y títulos de rango re-confirmados en pantalla', () => {
    // Creación: clases y bendiciones de la Diosa (lote 2) siguen traducidas.
    const create = page(null, ui('personagem'));
    for (const s of ['Mágica', 'Física', 'Bendecida', 'Renegada']) expect(create).toContain(s);
    for (const s of ['La Riqueza', 'El Poder Divino', 'El Trabajador']) expect(create).toContain(s);
    expect(create).toContain('oro en contratos del Gremio');
    for (const s of ['Abençoada', 'A Riqueza', 'O Poder Divino', 'O Trabalhador']) expect(create).not.toContain(s);
    // Ficha: título de rango, clase y bendición de la Diosa.
    const ranked = { ...hero(), guildRank: 'S' as const, goddessBonus: 'divine_power' as const };
    const heroHtml = page(ranked, ui('personagem'));
    expect(heroHtml).toContain('Leyenda Viva');
    expect(heroHtml).toContain('Física');
    expect(heroHtml).toContain('El Poder Divino');
    expect(heroHtml).not.toContain('Lenda Viva');
    expect(heroHtml).not.toContain('Living Legend');
    expect(heroHtml).not.toContain('Divine Power');
  });
});
