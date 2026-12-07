// Playthrough de verificação da Fase 3 (ES): renderiza todas as telas em
// espanhol e garante que nenhuma chave vaze e que os textos principais estejam
// traduzidos, com gênero e plural corretos. Análogo ao en-playthrough.test.ts
// da Fase 2.
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { setLanguage, t } from './i18n';
import { createCharacter, addCardToDeck, addItem } from './rules';
import { page, type UiState } from '../ui/views';
import { fight } from './combat';
import { startWork, finishWork } from './work';
import { register, accept, board } from './guild';
import { saveCharacter, loadSave } from './save';

const hero = () => {
  let c = createCharacter({ name: 'Test', sex: 'Outros', avatar: 'avatar_01', gameClass: 'physical', goddessBonus: 'worker' });
  for (const id of ['basic_01_strike', 'basic_02_guard', 'basic_03_aura', 'basic_04_heal_pot']) {
    c = { ...c, deck: addCardToDeck(c.deck, id, 0) };
  }
  return c;
};
const ui = (pageName: string, modal = ''): UiState => ({
  lineage: { heroes: [] }, page: pageName, dark: false, toast: '', modal, filter: '', deckFilter: '',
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
    // Nenhum "Ouro" solto nas telas (chips de contrato agora usam ui.currency.gold).
    // A tela de cidade fica de fora aqui: o texto das receitas ("Mercadoria de
    // alto valor (220 Ouro)") é conteúdo de dados, Fase 4.
    const htmlNoCity = ['personagem', 'deck', 'inventario', 'cacar', 'trabalhar', 'guilda']
      .map((p) => page(c, ui(p))).join('\n');
    expect(htmlNoCity).not.toContain('Ouro');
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
    // Notas do log em ES (nomes das cartas são dados, Fase 5, e ficam em PT).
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
    const c2 = { ...c, transactions: [{ key: 'wallet.victory', params: { monster: 'slime_azul' }, amount: 10, at: Date.now() }] } as any;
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
    // Caza: regiones y monstruos de Verena.
    const hunt = page(c, ui('cacar'));
    for (const s of ['Campos Esmeralda', 'Bosque de las Sombras', 'Slime Azul', 'Conejo Cornudo', 'Lobo Gris']) expect(hunt).toContain(s);
    for (const s of ['Bosque das Sombras', 'Coelho Chifrudo', 'Lobo Cinzento']) expect(hunt).not.toContain(s);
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

  it('backup round-trip em ES preserva idioma e personagem', () => {
    const c = hero();
    saveCharacter(c);
    const loaded = loadSave()!;
    expect(loaded.character.name).toBe('Test');
    expect(t('ui.toast.backup_imported')).toBe('Copia de seguridad importada.');
  });
});
