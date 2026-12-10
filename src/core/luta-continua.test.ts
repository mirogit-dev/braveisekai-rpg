// Luta contínua, Lote 2 (GDD 0.6.30): núcleo da luta contínua
// (`fightIdle.ts`) + cooldown global do chefe (12 h, um só relógio).
// Sem UI: os testes cobrem o núcleo, as guardas, o save e o cooldown.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { countItem, createCharacter, xpToNext } from './rules';
import { bossCooldownLeft, formatCooldown, huntBlock, rematchBlock } from './combat';
import { hunt } from './guild';
import { travelBlock } from './rules';
import { startWork } from './work';
import { finishFight, previewFight, progressFight, settleFight, startContinuousFight } from './fightIdle';
import { advanceTime } from './lineage';
import { migrate } from './save';
import { setLanguage } from './i18n';
import { seeded } from './work';
import { page, type UiState } from '../ui/views';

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
const ui = (pageName: string, hunt: Partial<Pick<UiState, 'huntRegion' | 'huntPrep' | 'huntConfirm'>> = {}): UiState => ({
  lineage: { heroes: [] }, page: pageName, theme: 'rebirth', toast: '', modal: '', filter: '', deckFilter: '', ...hunt,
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

describe('startContinuousFight: guardas', () => {
  it('só monstros comuns: chefe, examinador e duelista recusam', () => {
    expect(() => startContinuousFight(hero(), 'minotauro_de_pedra', 60, T0)).toThrow('não pode ser enfrentado na luta contínua');
    expect(() => startContinuousFight(hero(), 'instrutor_novato', 60, T0)).toThrow('não pode ser enfrentado na luta contínua');
    expect(() => startContinuousFight(hero(), 'mercenario_rival', 60, T0)).toThrow('não pode ser enfrentado na luta contínua');
    expect(() => startContinuousFight(hero(), 'monstro_que_nao_existe', 60, T0)).toThrow('Oponente desconhecido');
  });

  it('sem deck ou com HP abaixo de 25% recusa (piso da caça manual)', () => {
    expect(() => startContinuousFight(hero({ deck: [] }), 'slime_azul', 60, T0)).toThrow('Equipe pelo menos 1 carta');
    expect(() => startContinuousFight(hero({ hp: 200 }), 'slime_azul', 60, T0)).toThrow('HP abaixo de 25%');
  });

  it('já trabalhando ou já lutando recusa', () => {
    const working = startWork(hero(), 'flores', 60, T0);
    expect(() => startContinuousFight(working, 'slime_azul', 60, T0)).toThrow('Você já está trabalhando.');
    const fighting = startContinuousFight(hero(), 'slime_azul', 60, T0);
    expect(() => startContinuousFight(fighting, 'slime_azul', 60, T0)).toThrow('Você já está em luta contínua.');
    expect(() => startWork(fighting, 'flores', 60, T0)).toThrow('Você já está em luta contínua.');
  });

  it('fotografa deck, postura, Waifu e estado no início; duração trava em 6 h', () => {
    const h = hero({ waifu: 'mina', battlePosture: 'ambitious' });
    const f = startContinuousFight(h, 'slime_azul', 999, T0);
    expect(f.idleFight).toMatchObject({
      monster: 'slime_azul', city: 'Verena', startedAt: T0, duration: 360,
      baseHp: 1200, baseMana: 300, baseLevel: 0, baseXp: 0,
      deck: Array(20).fill('basic_01_strike'), posture: 'ambitious', waifu: 'mina',
    });
  });
});

describe('previewFight: a sequência', () => {
  it('24 lutas em 6 h contra o Slime, com o arquimago (vitórias, ouro, fim por duração)', () => {
    const f = startContinuousFight(archmage(), 'slime_azul', 360, T0);
    const r = previewFight(f, T0 + 6 * 3600_000);
    expect(r.fights).toBe(24);
    expect(r.total).toBe(24);
    expect(r.wins).toBe(24);
    expect(r.stopReason).toBe('completed');
    expect(r.done).toBe(true);
    expect(r.gold).toBe(24 * 12);
    expect(r.xp).toBe(0);
    expect(r.level).toBe(100);
    expect(r.hp).toBe(10000);
    expect(r.mana).toBeGreaterThan(0);
    // Os drops do preview batem com o inventário do personagem simulado.
    const qty = r.drops.reduce((a, d) => a + d.qty, 0);
    expect(countItem(r.character, 'gel_de_slime')).toBe(qty);
    expect(r.character.stats).toMatchObject({ fights: 24, wins: 24, goldEarned: 288 });
  });

  it('determinístico: o mesmo preview duas vezes, e depois de "recarregar" (reconstruir o personagem)', () => {
    const f = startContinuousFight(archmage(), 'slime_azul', 360, T0);
    const at = T0 + 3600_000;
    const a = previewFight(f, at);
    const b = previewFight(f, at);
    expect(JSON.stringify(a)).toBe(JSON.stringify(b));
    const reloaded = JSON.parse(JSON.stringify(f));
    expect(JSON.stringify(previewFight(reloaded, at))).toBe(JSON.stringify(a));
  });

  it('puro: o preview não muda a entrada', () => {
    const f = startContinuousFight(archmage(), 'slime_azul', 360, T0);
    const before = JSON.stringify(f);
    previewFight(f, T0 + 3600_000);
    expect(JSON.stringify(f)).toBe(before);
  });

  it('derrota para na 1ª luta e não continua (penalidade única)', () => {
    const f = startContinuousFight(hero(), 'dragao_vermelho_jovem', 360, T0);
    const r = previewFight(f, T0 + 6 * 3600_000);
    expect(r.fights).toBe(1);
    expect(r.losses).toBe(1);
    expect(r.stopReason).toBe('defeated');
    expect(r.done).toBe(true);
    expect(r.gold).toBe(-100);
    expect(r.character.gold).toBe(900);
    expect(r.character.hp).toBe(1);
    expect(r.character.city).toBe('Verena');
    expect(r.notices.map((x) => x.key)).toEqual(['combat.death']);
    expect(r.transactions).toEqual([{ key: 'wallet.defeat_penalty', amount: -100 }]);
  });

  it('Mana zerada encerra a sequência (exhausted)', () => {
    const f = startContinuousFight(archmage({ mana: 0 }), 'slime_azul', 360, T0);
    const r = previewFight(f, T0 + 15 * 60_000);
    expect(r.fights).toBe(1);
    expect(r.wins).toBe(1);
    expect(r.stopReason).toBe('exhausted');
    expect(r.done).toBe(true);
    expect(r.gold).toBe(12);
    // Mesmo 6 h depois, a sequência continua parada na 1ª luta.
    expect(previewFight(f, T0 + 6 * 3600_000).fights).toBe(1);
  });

  it('subir de nível no meio da sequência restaura HP e Mana', () => {
    const h = archmage({ level: 99, xp: xpToNext(99) - 10, hp: 5000, mana: 1000 });
    const f = startContinuousFight(h, 'slime_azul', 360, T0);
    const r = previewFight(f, T0 + 15 * 60_000);
    expect(r.levels).toBe(1);
    expect(r.level).toBe(100);
    expect(r.hp).toBe(10000);
    expect(r.mana).toBe(3500);
    expect(r.notices.map((x) => x.key)).toContain('level.up');
  });

  it('Waifu participa mas não ganha afinidade (D5)', () => {
    const f = startContinuousFight(archmage({ waifu: 'mina', waifuAffinityPoints: { mina: 500 } }), 'slime_azul', 360, T0);
    const r = previewFight(f, T0 + 15 * 60_000);
    expect(r.wins).toBe(1);
    expect(r.character.waifuAffinityPoints).toEqual({ mina: 500 });
  });
});

describe('progressFight / settleFight / finishFight', () => {
  it('progressFight aplica só HP e Mana, sem ouro nem XP, e é idempotente', () => {
    const f = startContinuousFight(archmage(), 'slime_azul', 360, T0);
    const p = progressFight(f, T0 + 15 * 60_000);
    expect(p.hp).toBe(10000);
    expect(p.mana).toBe(2500);
    expect(p.gold).toBe(1000);
    expect(p.xp).toBe(0);
    expect(p.idleFight).toBeDefined();
    expect(progressFight(p, T0 + 15 * 60_000)).toBe(p);
    const plain = hero();
    expect(progressFight(plain, T0)).toBe(plain);
  });

  it('finishFight aplica ouro, drops, contratos e notificações, e limpa o idleFight', () => {
    const h = archmage({ contracts: [{ id: 'slimes', progress: 4 }] });
    const f = startContinuousFight(h, 'slime_azul', 60, T0);
    const fin = finishFight(f, T0 + 15 * 60_000);
    expect(fin.idleFight).toBeUndefined();
    expect(fin.gold).toBe(1000 + 12);
    expect(fin.stats).toMatchObject({ fights: 1, wins: 1, goldEarned: 12 });
    expect(fin.contracts).toEqual([{ id: 'slimes', progress: 5 }]);
    expect(fin.notices.map((x) => x.key)).toContain('guild.ready');
    expect(fin.notices.map((x) => x.key)).not.toContain('fight.completed');
  });

  it('finishFight na derrota aplica a penalidade uma única vez', () => {
    const f = startContinuousFight(hero(), 'dragao_vermelho_jovem', 360, T0);
    const fin = finishFight(f, T0 + 6 * 3600_000);
    expect(fin.gold).toBe(900);
    expect(fin.hp).toBe(1);
    expect(fin.city).toBe('Verena');
    expect(fin.idleFight).toBeUndefined();
    expect(fin.stats.losses).toBe(1);
    expect(fin.notices.map((x) => x.key)).toEqual(['combat.death']);
    expect(fin.transactions.map((x) => x.amount)).toEqual([-100, 50]);
  });

  it('settleFight encerra sozinho quando acaba, e não antes', () => {
    const f = startContinuousFight(archmage(), 'slime_azul', 360, T0);
    expect(settleFight(f, T0 + 15 * 60_000).idleFight).toBeDefined();
    const done = settleFight(f, T0 + 6 * 3600_000);
    expect(done.idleFight).toBeUndefined();
    expect(done.gold).toBe(1000 + 288);
    const plain = hero();
    expect(settleFight(plain, T0)).toBe(plain);
  });
});

describe('guardas de uma atividade por vez', () => {
  it('huntBlock, startWork e travelBlock recusam com luta contínua ativa', () => {
    const f = startContinuousFight(hero(), 'slime_azul', 60, T0);
    expect(huntBlock(f)).toBe('Encerre a luta contínua antes de caçar.');
    expect(() => startWork(f, 'flores', 60, T0)).toThrow('Você já está em luta contínua.');
    expect(travelBlock(f, 'Kaelis')).toBe('Encerre a luta contínua antes de viajar.');
  });
});

describe('cooldown global do chefe (D11)', () => {
  it('lutar contra um chefe trava todos os chefes por 12 h', () => {
    const r1 = hunt(archmage(), 'minotauro_de_pedra', false, seeded(3));
    expect(r1.outcome).toBe('victory');
    expect(r1.character.bossFoughtAt).toBeDefined();
    expect(bossCooldownLeft(r1.character)).toBeGreaterThan(0);
    expect(bossCooldownLeft(r1.character)).toBeLessThanOrEqual(12 * 3600_000);
    expect(() => hunt(r1.character, 'hidra_criogenica')).toThrow('Os chefes estão descansando');
    expect(() => hunt(r1.character, 'minotauro_de_pedra')).toThrow('Os chefes estão descansando');
    expect(rematchBlock(r1.character, 'minotauro_de_pedra')).toBe('boss');
    // A luta comum não trava nem é travada pelo cooldown.
    expect(rematchBlock(r1.character, 'slime_azul')).toBe('');
  });

  it('derrota contra chefe também conta o cooldown', () => {
    const r = hunt(hero(), 'minotauro_de_pedra', false, seeded(3));
    expect(r.outcome).toBe('defeat');
    expect(r.character.bossFoughtAt).toBeDefined();
    expect(() => hunt(r.character, 'hidra_criogenica')).toThrow('Os chefes estão descansando');
  });

  it('depois de 12 h o cooldown expira e o chefe libera', () => {
    vi.spyOn(Date, 'now').mockReturnValue(T0);
    const r1 = hunt(archmage(), 'minotauro_de_pedra', false, seeded(3));
    expect(r1.character.bossFoughtAt).toBe(T0);
    vi.spyOn(Date, 'now').mockReturnValue(T0 + 12 * 3600_000 + 1000);
    expect(bossCooldownLeft(r1.character)).toBe(0);
    const r2 = hunt(r1.character, 'hidra_criogenica', false, seeded(3));
    expect(r2.outcome).toBe('victory');
    expect(formatCooldown(12 * 3600_000)).toBe('12:00:00');
    expect(formatCooldown(90 * 60_000)).toBe('1:30:00');
    expect(formatCooldown(0)).toBe('0:00:00');
  });

  it('a Caçar mostra o mesmo tempo restante no selo de todos os chefes', () => {
    vi.spyOn(Date, 'now').mockReturnValue(T0);
    const verena = page({ ...archmage(), bossFoughtAt: T0 - 60_000 }, ui('cacar', { huntRegion: 'submap_03_ancient_ruins' }));
    expect(verena).toContain('Minotauro de Pedra');
    expect(verena).toContain('Chefe em espera · 11:59:00');
    // Em cooldown não há botão de preparação para o chefe.
    expect(verena).not.toContain('data-prep-monster="minotauro_de_pedra"');
    const kaelis = page({ ...archmage(), city: 'Kaelis', bossFoughtAt: T0 - 60_000 }, ui('cacar', { huntRegion: 'submap_06_crystal_mines' }));
    expect(kaelis).toContain('Hidra Criogênica');
    expect(kaelis).toContain('Chefe em espera · 11:59:00');
  });
});

describe('save v4: idleFight e bossFoughtAt', () => {
  it('migrate preserva a luta contínua e o cooldown', () => {
    const f = startContinuousFight(archmage(), 'slime_azul', 360, T0);
    const c = migrate({ version: 4, character: { ...f, bossFoughtAt: 2_000_000 } }).character;
    expect(c.idleFight?.monster).toBe('slime_azul');
    expect(c.idleFight?.startedAt).toBe(T0);
    expect(c.idleFight?.duration).toBe(360);
    expect(c.bossFoughtAt).toBe(2_000_000);
  });

  it('migrate descarta luta contínua com monstro desconhecido e cooldown inválido', () => {
    const c = migrate({
      version: 4,
      character: { ...hero(), idleFight: { monster: 'monstro_que_nao_existe', city: 'Verena', startedAt: 1, duration: 60 }, bossFoughtAt: 'ontem' },
    }).character;
    expect(c.idleFight).toBeUndefined();
    expect(c.bossFoughtAt).toBeUndefined();
  });
});

describe('morte por idade liquida a luta contínua', () => {
  it('advanceTime liquida a luta no deathAt e a herança leva os ganhos', () => {
    // Nível 99: morte aos 90 anos (72 semanas reais depois da criação).
    const deathAtMs = T0;
    const createdAt = deathAtMs - 72 * 7 * 24 * 3600_000;
    const h = archmage({ level: 99, createdAt });
    const f = startContinuousFight(h, 'slime_azul', 360, deathAtMs - 6 * 3600_000);
    const p = advanceTime(f, deathAtMs);
    expect(p.death).toBeDefined();
    expect(p.death!.gold).toBe(1000 + 288);
    expect(p.death!.inheritance).toBe(Math.floor((1000 + 288) * 0.25));
  });
});
