// Luta contínua, Lote 3 (GDD 0.6.30): UI em Caçar, IFA de luta (e duplo
// com Clone), notificações finais e encerrar manual. O núcleo já foi
// testado no Lote 2; aqui entra só o que o Lote 3 acrescenta.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { addItem, createCharacter } from './rules';
import { huntBlock, rematchBlock } from './combat';
import { startWork } from './work';
import { fightStartBlock, finishFight, settleFight, startContinuousFight, type FightPreview } from './fightIdle';
import { createClone, settleClonePreparing } from './clone';
import { activityKeys, fightWarn, ifaFightStatus } from '../ui/ifa';
import { noticeText, resolveParams } from './data-names';
import { setLanguage, t } from './i18n';
import { page, type UiState } from '../ui/views';
import type { Notice } from './types';

const T0 = 1_700_000_000_000;
const hero = (over: Partial<ReturnType<typeof createCharacter>> = {}) => ({
  ...createCharacter({ name: 'Teste', sex: 'Outros', avatar: 'avatar_01', gameClass: 'physical', goddessBonus: 'worker' }),
  deck: Array(20).fill('basic_01_strike'), hp: 1200, maxHp: 1200, mana: 300, maxMana: 300, gold: 1000, ...over,
});
/** Herói nível 100 com deck só de Cataclismo Supremo: vence no 1º turno. */
const archmage = (over: Partial<ReturnType<typeof hero>> = {}) => ({
  ...hero(), level: 100, hp: 10000, maxHp: 10000, mana: 3500, maxMana: 3500,
  power: 100, resistance: 100, luck: 100, deck: Array(20).fill('mage_30_apocalypse_nova'), ...over,
});
/** Herói com os materiais do Clone de Verena na bolsa (5 flores + 5 cobre). */
const stocked = (over: Partial<ReturnType<typeof hero>> = {}) => {
  let h = hero(over);
  h = addItem(h, 'flor_de_orvalho', 'coletaveis', 5, 5);
  h = addItem(h, 'minerio_de_cobre', 'coletaveis', 5, 5);
  return h;
};
/** Clone pronto em T0 (preparo feito às T0 − 2 min, pronto às T0). */
const withClone = (over: Partial<ReturnType<typeof hero>> = {}) => {
  const h = stocked(over);
  const created = createClone(h, T0 - 2 * 60_000);
  return settleClonePreparing(created, T0);
};
const ui = (pageName: string, modal = '', hunt: Partial<Pick<UiState, 'huntRegion' | 'huntPrep' | 'huntConfirm'>> = {}): UiState => ({
  lineage: { heroes: [] }, page: pageName, theme: 'rebirth', toast: '', modal, filter: '', deckFilter: '', ...hunt,
});
const fakeNotice = (over: Partial<Notice>): Notice => ({
  id: 'n1', key: 'fight.completed', category: 'guild', priority: 2, read: false, at: T0, ...over,
});
/** Preview fabricado (só os campos que `fightWarn` lê importam). */
const fakePreview = (over: Partial<FightPreview> = {}): FightPreview => ({
  fights: 0, total: 24, wins: 0, losses: 0, draws: 0, fled: 0,
  gold: 0, xp: 0, levels: 0, drops: [], hp: 1200, mana: 300, level: 0,
  done: false, stopReason: 'running', character: hero(), notices: [], transactions: [], ...over,
});

beforeEach(() => {
  setLanguage('pt-BR');
  const store = new Map<string, string>();
  vi.stubGlobal('localStorage', {
    getItem: (k: string) => store.get(k) ?? null,
    setItem: (k: string, v: string) => { store.set(k, v); },
    removeItem: (k: string) => { store.delete(k); },
  });
});
afterEach(() => { vi.unstubAllGlobals(); vi.restoreAllMocks(); setLanguage('pt-BR'); });

describe('finishFight: notificação final única da sequência', () => {
  it('duração cumprida: fight.completed (guilda, prioridade 2, ação Caçar)', () => {
    const f = startContinuousFight(archmage(), 'slime_azul', 360, T0);
    const fin = settleFight(f, T0 + 6 * 3600_000);
    expect(fin.idleFight).toBeUndefined();
    const n = fin.notices[0];
    expect(n).toMatchObject({ key: 'fight.completed', category: 'guild', priority: 2, action: 'cacar' });
    expect(n.params).toMatchObject({ monster: 'slime_azul', fights: 24, wins: 24, losses: 0, draws: 0, gold: 288, xp: 0 });
    expect(typeof n.params!.drops).toBe('string');
    expect(t(n.key, resolveParams(n.params))).toBe('Luta contínua concluída (Slime Azul): 24 lutas, 24 vitórias, 288 de ouro, 0 de XP.');
  });

  it('Mana zerada: fight.exhausted (prioridade 3)', () => {
    const f = startContinuousFight(archmage({ mana: 0 }), 'slime_azul', 360, T0);
    const fin = settleFight(f, T0 + 15 * 60_000);
    expect(fin.idleFight).toBeUndefined();
    expect(fin.notices[0]).toMatchObject({ key: 'fight.exhausted', category: 'guild', priority: 3, action: 'cacar' });
    expect(t(fin.notices[0].key, resolveParams(fin.notices[0].params))).toContain('parada por falta de Mana (Slime Azul)');
  });

  it('encerramento manual: fight.stopped (prioridade 2) e limpa a luta', () => {
    const f = startContinuousFight(archmage(), 'slime_azul', 60, T0);
    const fin = finishFight(f, T0 + 15 * 60_000, true);
    expect(fin.idleFight).toBeUndefined();
    expect(fin.gold).toBe(1000 + 12);
    expect(fin.notices[0]).toMatchObject({ key: 'fight.stopped', category: 'guild', priority: 2, action: 'cacar' });
    expect(fin.notices[0].params).toMatchObject({ fights: 1, wins: 1 });
  });

  it('derrota: só a combat.death normal, sem notificação final duplicada (D7)', () => {
    const f = startContinuousFight(hero(), 'dragao_vermelho_jovem', 360, T0);
    const fin = finishFight(f, T0 + 6 * 3600_000);
    expect(fin.notices.map((x) => x.key)).toEqual(['combat.death']);
    expect(fin.notices.some((x) => x.key.startsWith('fight.'))).toBe(false);
  });

  it('encerramento automático com a sequência em andamento não emite notificação final', () => {
    const f = startContinuousFight(archmage(), 'slime_azul', 60, T0);
    const fin = finishFight(f, T0 + 15 * 60_000);
    expect(fin.notices.some((x) => x.key.startsWith('fight.'))).toBe(false);
  });
});

describe('fightStartBlock: guardas da UI de início', () => {
  it('já trabalhando ou já lutando recusa (com as mensagens do núcleo)', () => {
    const working = startWork(hero(), 'flores', 60, T0);
    expect(fightStartBlock(working, T0)).toBe('Você já está trabalhando.');
    const fighting = startContinuousFight(hero(), 'slime_azul', 60, T0);
    expect(fightStartBlock(fighting, T0)).toBe('Você já está em luta contínua.');
  });

  it('durante o preparo do Clone recusa', () => {
    const preparing = createClone(stocked(), T0);
    expect(fightStartBlock(preparing, T0)).toBe('O clone ainda está em preparo.');
  });

  it('com o trabalho do clone rodando, o herói pode lutar (segunda fila)', () => {
    const c = withClone();
    const workingFirst = startWork(c, 'flores', 360, T0);
    expect(workingFirst.idle?.owner).toBe('clone');
    expect(fightStartBlock(workingFirst, T0)).toBe('');
    expect(() => startContinuousFight(workingFirst, 'slime_azul', 360, T0)).not.toThrow();
  });

  it('sem deck ou com HP abaixo de 25% recusa (piso da caça manual)', () => {
    expect(fightStartBlock(hero({ deck: [] }), T0)).toBe('Equipe pelo menos 1 carta no menu Deck.');
    expect(fightStartBlock(hero({ hp: 200 }), T0)).toBe('HP abaixo de 25%. Descanse antes de lutar.');
  });
});

describe('huntBlock consciente do Clone (Lote 3)', () => {
  it('com o trabalho do clone rodando, a caça manual é liberada', () => {
    vi.spyOn(Date, 'now').mockReturnValue(T0);
    const c = withClone();
    const workingFirst = startWork(c, 'flores', 360, T0);
    expect(huntBlock(workingFirst)).toBe('');
    expect(rematchBlock(workingFirst, 'slime_azul')).toBe('');
  });

  it('com o trabalho do herói rodando, a caça continua travada', () => {
    const working = startWork(hero(), 'flores', 60, T0);
    expect(huntBlock(working)).toBe('Encerre o trabalho antes de caçar.');
  });
});

describe('activityKeys e ifaFightStatus', () => {
  it('sem atividade, uma e duas atividades', () => {
    expect(activityKeys(hero())).toEqual([]);
    expect(activityKeys(startContinuousFight(hero(), 'slime_azul', 60, T0))).toEqual(['fight:slime_azul']);
    expect(activityKeys(startWork(hero(), 'flores', 60, T0))).toEqual(['work:flores']);
    const c = withClone();
    const both = startWork(startContinuousFight(c, 'slime_azul', 360, T0), 'flores', 360, T0);
    expect(activityKeys(both)).toEqual(['work:flores', 'fight:slime_azul']);
  });

  it('ifaFightStatus: lutas, ouro, XP, HP/Mana e o aviso de Mana projetado', () => {
    const f = startContinuousFight(archmage(), 'slime_azul', 360, T0);
    const s = ifaFightStatus(f, T0 + 15 * 60_000);
    expect(s).toMatchObject({ fight: 2, fights: 24, done: 1, wins: 1, gold: 12, xp: 0, hp: 10000, mana: 2500, maxHp: 10000, maxMana: 3500, stopReason: 'running', finished: false });
    // Cataclismo custa 1000 de Mana por luta: 3500 → 2500 → a sequência para
    // por exaustão na 4ª luta (1 + teto(2500/1000)).
    expect(s.warn).toEqual({ kind: 'mana', at: T0 + 4 * 15 * 60_000, fight: 4, fights: 24 });
  });
});

describe('fightWarn: projeção pela média (sem simular o futuro)', () => {
  const fighting = () => startContinuousFight(hero(), 'slime_azul', 360, T0);

  it('Mana: projeta a luta em que a Mana acaba', () => {
    const c = fighting();
    expect(fightWarn(c, fakePreview({ fights: 1, mana: 200 }))).toEqual({ kind: 'mana', at: T0 + 3 * 15 * 60_000, fight: 3, fights: 24 });
  });

  it('HP: projeta a luta em que o HP acaba', () => {
    const c = fighting();
    expect(fightWarn(c, fakePreview({ fights: 2, hp: 300, mana: 300 }))).toEqual({ kind: 'hp', at: T0 + 3 * 15 * 60_000, fight: 3, fights: 24 });
  });

  it('vale o aviso mais próximo (Mana ou HP)', () => {
    const c = fighting();
    // Mana para na 10ª luta; HP, na 3ª — vence o HP.
    expect(fightWarn(c, fakePreview({ fights: 2, mana: 240, hp: 300 }))).toEqual({ kind: 'hp', at: T0 + 3 * 15 * 60_000, fight: 3, fights: 24 });
  });

  it('sem parada projetada antes do fim, sequência pronta ou sem luta: null', () => {
    const c = fighting();
    expect(fightWarn(c, fakePreview({ fights: 1, mana: 290 }))).toBeNull();
    expect(fightWarn(c, fakePreview({ fights: 1, mana: 200, done: true, stopReason: 'completed' }))).toBeNull();
    expect(fightWarn(c, fakePreview({ fights: 0 }))).toBeNull();
  });
});

describe('resolveParams: drops e noticeText com o marcador Clone', () => {
  it('drops "id:qty" viram "3× Gel de Slime · 1× Escama de Wyvern"', () => {
    expect(resolveParams({ drops: 'gel_de_slime:3,escama_de_wyvern:1' }).drops).toBe('3× Gel de Slime · 1× Escama de Wyvern');
    expect(resolveParams({ drops: '' }).drops).toBe('nenhum');
  });

  it('noticeText prefixa "Clone · " só no trabalho do clone', () => {
    const base = { profession: 'flores', item: 'flor_de_orvalho', amount: 2, bonus: 0, xp: 15, mana: 2, hp: 0, events: '' };
    expect(noticeText(fakeNotice({ key: 'work.completed', params: { ...base, owner: 'clone' } }))).toContain('Clone · Trabalho concluído');
    expect(noticeText(fakeNotice({ key: 'work.completed', params: base }))).not.toContain('Clone');
    expect(noticeText(fakeNotice({ params: { monster: 'slime_azul', fights: 24, wins: 24, gold: 288, xp: 0 } }))).toBe('Luta contínua concluída (Slime Azul): 24 lutas, 24 vitórias, 288 de ouro, 0 de XP.');
  });
});

describe('Caçar: UI da luta contínua (render)', () => {
  it('com a sequência em andamento: placar + encerrar', () => {
    const f = startContinuousFight(archmage(), 'slime_azul', 360, T0);
    const html = page(f, ui('cacar'));
    expect(html).toContain('Luta contínua em andamento');
    expect(html).toContain('data-action="stop-fight"');
    expect(html).toContain('id="fight-timer"');
    expect(html).toContain('Próxima luta em');
    expect(html).toContain('Encerrar luta contínua');
  });

  it('com a preparação aberta: reconhecimento, duração e o aviso sem parada', () => {
    const html = page(hero(), ui('cacar', '', { huntPrep: { monster: 'slime_azul', mode: 'continuous', duration: 360 } }));
    expect(html).toContain('Preparar luta');
    expect(html).toContain('<b>Slime Azul</b>');
    expect(html).toContain('fc-head');
    expect(html).toContain('fc-tiles two');
    expect(html).toContain('id="fight-duration"');
    expect(html).toContain('data-prep-continue');
    expect(html).toContain('Sem parada de segurança');
    expect(html).not.toContain('data-action="start-fight"');
  });

  it('na confirmação da contínua: resumo e o botão de início', () => {
    const html = page(hero(), ui('cacar', '', { huntPrep: { monster: 'slime_azul', mode: 'continuous', duration: 60 }, huntConfirm: true }));
    expect(html).toContain('Confirmar luta');
    expect(html).toContain('Luta contínua · 1 hora');
    expect(html).toContain('data-action="confirm-fight"');
    expect(html).toContain('Começar luta contínua');
  });

  it('cada monstro comum tem os botões de preparação; chefe não tem luta contínua', () => {
    const html = page(hero(), ui('cacar', '', { huntRegion: 'submap_01_emerald_fields' }));
    expect(html).toContain('data-prep-monster="slime_azul"');
    expect(html).toContain('data-prep-mode="continuous"');
    expect(html).toContain('Luta contínua');
    const boss = page(archmage(), ui('cacar', '', { huntRegion: 'submap_03_ancient_ruins' }));
    expect(boss).toContain('data-prep-monster="minotauro_de_pedra"');
    expect(boss).not.toContain('data-prep-monster="minotauro_de_pedra" data-prep-mode="continuous"');
  });

  it('modal de notificações: resumo da luta e o botão de ação Caçar', () => {
    const c = { ...hero(), notices: [fakeNotice({ action: 'cacar', params: { monster: 'slime_azul', fights: 24, wins: 24, losses: 0, draws: 0, gold: 288, xp: 0, drops: 'gel_de_slime:3', hp: 10000, mana: 2500 } })] };
    const html = page(c, ui('personagem', 'notices'));
    expect(html).toContain('Luta contínua concluída (Slime Azul): 24 lutas, 24 vitórias, 288 de ouro, 0 de XP.');
    expect(html).toContain('Vitórias: 24 · Derrotas: 0 · Empates: 0');
    expect(html).toContain('Drops: 3× Gel de Slime');
    expect(html).toContain('data-goto="cacar"');
  });

  it('modal de notificações: trabalho do clone marcado com "Clone · "', () => {
    const c = { ...hero(), notices: [fakeNotice({ key: 'work.completed', params: { profession: 'flores', item: 'flor_de_orvalho', amount: 2, bonus: 0, xp: 15, mana: 2, hp: 0, events: '', owner: 'clone' } })] };
    const html = page(c, ui('personagem', 'notices'));
    expect(html).toContain('Clone · Trabalho concluído');
  });
});
