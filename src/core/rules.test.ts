import { existsSync, readFileSync } from 'node:fs';
import { artSlots } from '../data/art-slots';
import { ART_READY } from '../data/art';
import { resolveParams } from './data-names';
import { t } from './i18n';
import { describe, it, expect } from 'vitest';
import { addCardToDeck, addEffect, addItem, addXp, ALL_CARDS, attributeCap, CARD_BY_ID, consumeItem, craft, createCharacter, clearReadNotices, getCardsForClass, notice, rankTitle, serviceCost, shortGold, spendAttributePoint, xpToNext, TOTAL_XP_TO_100 } from './rules';
import { parseEffect } from './effects';
import { activityKey, clock, ifaStatus } from '../ui/ifa';
import { finishWork, previewWork, progressWork, resolveWorkEvent, seeded, startWork, CYCLE_MS, TIERS } from './work';
import { buildMonster, fight, makeFighter, playCard, playerFighter, xpReward } from './combat';
import { findMonsterById, REGIONS } from './monsters';
import { accept, board, categoryOf, checkDeliveries, claim, hunt, recordKill, refreshBoard, refreshFee, register, BOARD_SIZE, ROTATION_MS } from './guild';
import { milestones } from './events';
import { migrate, readLineage } from './save';
import { advanceTime, createSuccessor, heirTitle, pendingAncestor, recordDeath, YEAR_MS } from './lineage';

const hero = () => createCharacter({ name: 'Teste', sex: 'Outros', avatar: 'avatar_01', gameClass: 'physical', goddessBonus: 'worker' });
/** Resolve todos os eventos pendentes (ousada/guardar) para testes que assumem o turno completo. */
const decided = (c: ReturnType<typeof hero>, now = Date.now()) => {
  let n = c;
  for (let i = 0; i < 40; i++) {
    const r = previewWork(n, now);
    if (!r.pendingEvent) return n;
    n = resolveWorkEvent(n, r.pendingEvent.kind === 'bad' ? 'bold' : 'keep');
  }
  throw Error('eventos demais');
};
const effect = (id: string) => parseEffect(CARD_BY_ID.get(id)!);
const dummy = () => makeFighter({ name: 'Alvo', hp: 5000, maxHp: 5000, mana: 5000, maxMana: 5000, power: 10, resistance: 0, luck: 0, deck: [] });

describe('deck', () => {
  it('aceita cartas de nível 0', () => { expect(addCardToDeck([], 'basic_01_strike', 0)).toEqual(['basic_01_strike']); });
  it('limita a 20 cartas', () => { expect(() => addCardToDeck(Array(20).fill('basic_01_strike'), 'basic_02_guard', 0)).toThrow('20 cartas'); });
  it('limita a 5 cópias', () => { expect(() => addCardToDeck(Array(5).fill('basic_01_strike'), 'basic_01_strike', 0)).toThrow('5 cópias'); });
  it('respeita o nível da carta', () => { expect(() => addCardToDeck([], 'phys_02_shield_bash', 0)).toThrow('nível'); });
  it('tem 195 cartas e 60 por classe', () => {
    expect(new Set(ALL_CARDS.map((c) => c.id)).size).toBe(195);
    for (const c of ['magical', 'physical', 'blessed', 'renegade'] as const) expect(getCardsForClass(c)).toHaveLength(60);
  });
});

describe('leitura das cartas', () => {
  it('toda carta produz algum efeito', () => {
    const empty = ALL_CARDS.filter((c) => {
      const e = parseEffect(c);
      return c.id !== 'basic_15_smoke_bomb' && !(e.damage || e.shield || e.heal || e.mana || e.counter || e.agony || e.dot || e.dodge || e.drain || e.mods.length);
    });
    expect(empty.map((c) => c.id)).toEqual([]);
  });
  it('defesa não vira ataque', () => {
    for (const id of ['basic_02_guard', 'phys_16_iron_guard', 'mage_31_mana_veil', 'bless_31_holy_shield']) {
      expect(effect(id).damage).toBeUndefined();
      expect(effect(id).shield).toBeDefined();
    }
  });
  it('lê múltiplos golpes e milhares', () => {
    expect(effect('phys_06_whirlwind').damage).toEqual({ base: 150, per: 5, scale: 'power', hits: 2 });
    expect(effect('mage_24_starfall').damage?.hits).toBe(4);
    expect(effect('mage_30_apocalypse_nova').damage?.base).toBe(3000);
  });
  it('reduz vários atributos de uma vez', () => { expect(effect('mage_16_blizzard').mods.map((m) => m.stat)).toEqual(['power', 'resistance']); });
  it('separa cura, dano contínuo e modificadores', () => {
    expect(effect('bless_16_minor_heal').heal).toMatchObject({ base: 140, perRes: 5 });
    expect(effect('mage_05_fireball').dot).toMatchObject({ kind: 'burn', perTurn: 40, turns: 2 });
    expect(effect('basic_10_armor_break').mods[0]).toMatchObject({ target: 'foe', stat: 'resistance', value: -15 });
    expect(effect('basic_07_adrenaline').mods[0]).toMatchObject({ target: 'self', stat: 'power', value: 15 });
    expect(effect('mage_17_mana_overload').mods[0]).toMatchObject({ target: 'self', value: -15 });
    expect(effect('reneg_45_lord_of_curses').mods.map((m) => m.target)).toEqual(['foe', 'foe', 'foe']);
  });
});

describe('combate', () => {
  it('Golpe Básico usa 35 + Poder × 10', () => {
    const a = dummy(), b = dummy();
    playCard(a, b, CARD_BY_ID.get('basic_01_strike')!, 1, () => 0.99, []);
    expect(b.hp).toBe(5000 - 135);
  });
  it('sem Mana vira Golpe Exausto', () => {
    const a = { ...dummy(), mana: 0 }, b = dummy();
    playCard(a, b, CARD_BY_ID.get('mage_01_spark')!, 1, () => 0.99, []);
    expect(b.hp).toBe(5000 - 65);
  });
  it('monstro usa o mesmo tamanho de deck e cartas do seu nível', () => {
    for (const region of REGIONS) for (const m of region.monsters) {
      const f = buildMonster(m, region, 12, seeded(m.level));
      expect(f.deck).toHaveLength(12);
      expect(f.deck.every((c) => c && c.level <= m.level)).toBe(true);
    }
    expect(findMonsterById('minotauro_de_pedra').monster.boss).toBe(true);
  });
  it('herói inicial vence o Slime na maioria das lutas', () => {
    const c = { ...hero(), power: 6, resistance: 4, deck: [...Array(5).fill('basic_01_strike'), ...Array(3).fill('phys_01_heavy_slash'), ...Array(2).fill('basic_02_guard')] };
    const wins = Array.from({ length: 200 }, (_, i) => fight(c, 'slime_azul', seeded(i))).filter((r) => r.outcome === 'victory').length;
    expect(wins).toBeGreaterThan(180);
  });
  it('derrota tira 10% do ouro e devolve a Verena', () => {
    const c = { ...hero(), gold: 200, hp: 400, deck: ['basic_02_guard'] };
    const r = fight(c, 'minotauro_de_pedra', seeded(1));
    expect(r.outcome).toBe('defeat');
    expect(r.character).toMatchObject({ gold: 180, hp: 1, city: 'Verena' });
  });
  it('Poder Divino dá +20% contra chefes e +15% contra monstros comuns', () => {
    const c = { ...hero(), goddessBonus: 'divine_power' as const };
    expect(playerFighter(c, findMonsterById('minotauro_de_pedra').monster).damageBonus).toBe(20);
    expect(playerFighter(c, findMonsterById('slime_azul').monster).damageBonus).toBe(15);
    expect(playerFighter({ ...hero(), goddessBonus: 'wealth' }, findMonsterById('minotauro_de_pedra').monster).damageBonus).toBe(0);
  });
});

describe('curva de XP (rebalanceamento Beta 0.7)', () => {
  /** Dias até o nível 100 lutando só contra monstros comuns do próprio nível
   * (sem chefes, contratos ou talismã: o piso da progressão). */
  const daysTo100 = (fightsPerDay: number, workDay: boolean) => {
    let c = hero();
    let days = 0;
    while (c.level < 100) {
      days++;
      for (let i = 0; i < fightsPerDay && c.level < 100; i++) c = addXp(c, xpReward({ ...findMonsterById('slime_azul').monster, level: c.level })).character;
      if (workDay && c.level < 100) {
        const tier = c.level < 36 ? TIERS.Verena : c.level < 71 ? TIERS.Kaelis : TIERS.Zarik;
        c = addXp(c, 24 * tier.xp).character;
      }
      if (days > 2000) throw Error('simulação não convergiu');
    }
    return days;
  };

  it('xpToNext achatada: total 0→100 é 3.590.500 XP', () => {
    expect(xpToNext(0)).toBe(100);
    expect(xpToNext(50)).toBe(28100);
    expect(xpToNext(99)).toBe(104050);
    expect(Array.from({ length: 100 }, (_, l) => xpToNext(l)).reduce((a, b) => a + b, 0)).toBe(3590500);
    expect(TOTAL_XP_TO_100).toBe(3590500);
  });

  it('20 lutas/dia levam ao 100 em ~6 meses (meio da meta de 4–8 meses do GDD)', () => {
    const days = daysTo100(20, false);
    expect(days).toBeGreaterThanOrEqual(120);
    expect(days).toBeLessThanOrEqual(240);
  });

  it('ritmo moderado (10 lutas/dia + 6 h de trabalho) chega ao 100 dentro da vida do herói', () => {
    const fast = daysTo100(20, false);
    const slow = daysTo100(10, true);
    expect(slow).toBeGreaterThan(fast);
    expect(slow).toBeLessThan(504); // 18→90 anos; na curva antiga o herói morria antes do 100
  });
});

describe('trabalho idle', () => {
  it('cobra 2 de Mana por ciclo em Verena e para em 6 h', () => {
    const c = startWork({ ...hero(), luck: 100 }, 'minerios', 360, 1000);
    const r = previewWork(decided(c, 1000 + CYCLE_MS * 100), 1000 + CYCLE_MS * 100);
    expect(r.cycles).toBe(24);
    expect(c.mana - r.mana).toBeGreaterThanOrEqual(48);
  });
  it('resultado não muda ao recarregar e não mata', () => {
    const c = startWork(hero(), 'minerios', 360, 7777);
    const end = 7777 + CYCLE_MS * 24;
    expect(previewWork(c, end)).toEqual(previewWork(c, end));
    expect(finishWork(decided(c, end), end).hp).toBeGreaterThanOrEqual(1);
  });
  it('começar com HP ≤ 30% é recusado (trava de HP, 0.6.18)', () => {
    expect(() => startWork({ ...hero(), hp: 5 }, 'minerios', 360, 7777)).toThrow('HP abaixo de 30%');
  });
  it('encerrar cedo não dá itens de ciclo incompleto', () => {
    const c = startWork(hero(), 'flores', 360, 0);
    expect(finishWork(c, CYCLE_MS - 1).inventory).toEqual([]);
  });
});

describe('guilda', () => {
  it('contrato exige objetivo e só paga uma vez por rotação', () => {
    const base = register({ ...hero(), level: 1 });
    const at = Array.from({ length: 60 }, (_, i) => i * ROTATION_MS).find((now) => board(base, now).some((e) => e.contract.id === 'slimes'))!;
    let c = accept(base, 'slimes', at);
    expect(() => claim(c, 'slimes', at)).toThrow('Objetivo');
    for (let i = 0; i < 5; i++) c = recordKill(c, 'slime_azul');
    c = claim(c, 'slimes', at);
    expect(c.gold).toBe(110);
    expect(() => accept(c, 'slimes', at)).toThrow('rotação');
  });
  it('aceitar acima do limite informa o limite e a quantidade atual de contratos', () => {
    const base = register({ ...hero(), level: 1 });
    const ids = board(base, 0).slice(0, 3).map((e) => e.contract.id);
    expect(ids).toHaveLength(3);
    let c = accept(base, ids[0], 0);
    c = accept(c, ids[1], 0);
    expect(() => accept(c, ids[2], 0)).toThrow('Limite de 2 contratos ativos');
  });
});

describe('save e personagem', () => {
  it('save de versão anterior é incompatível e começa do zero (decisão do Pablo, Fase 4)', () => {
    // Save v3 da Beta 0.6.6 e save v0.2: ambos rejeitados; nada é migrado.
    const old = { ...hero(), gold: 999, hp: 500, maxHp: 1000, mana: 680, maxMana: 700, idle: { profession: 'flores', startedAt: 5, duration: 30 } };
    expect(() => migrate({ version: 3, character: old })).toThrow();
    expect(() => migrate({ version: 2, character: old })).toThrow();
    expect(migrate({ version: 4, character: { ...old, gold: 999 } }).character.gold).toBe(999);
  });
  it('rejeita arquivo inválido', () => { expect(() => migrate({})).toThrow(); });
  it('HP e Mana seguem a classe no nível 100 e são restaurados ao subir (M-17)', () => {
    // Sem o hp/mana aqui, o teste passaria mesmo sem a restauração.
    const hurt = { ...hero(), hp: 10, mana: 5 };
    const maxed = addXp(hurt, 1e9).character;
    expect(maxed).toMatchObject({ level: 100, maxHp: 10000, maxMana: 3500 });
    expect(maxed.hp).toBe(maxed.maxHp);
    expect(maxed.mana).toBe(maxed.maxMana);
  });
  it('limpar lidas mantém não lidas', () => { expect(clearReadNotices(notice(hero(), 'x', 'system', 3)).notices).toHaveLength(1); });
  it('abrevia o ouro', () => { expect([shortGold(1500), shortGold(12400), shortGold(1200000)]).toEqual(['1.500', '12,4k', '1,2M']); });
});

describe('atributos e restauração ao subir de nível (M-17)', () => {
  it('spendAttributePoint gasta 1 ponto livre por atributo', () => {
    const c = spendAttributePoint(hero(), 'power');
    expect(c).toMatchObject({ power: 1, freeAttributePoints: 9 });
    expect(spendAttributePoint(spendAttributePoint(c, 'luck'), 'resistance')).toMatchObject({ luck: 1, resistance: 1, freeAttributePoints: 7 });
  });
  it('attributeCap é nível + 10, até 100', () => {
    expect([attributeCap(0), attributeCap(50), attributeCap(89), attributeCap(90), attributeCap(100)]).toEqual([10, 60, 99, 100, 100]);
  });
  it('não gasta sem ponto livre nem acima do teto', () => {
    expect(() => spendAttributePoint({ ...hero(), freeAttributePoints: 0 }, 'power')).toThrow('Sem pontos livres.');
    expect(() => spendAttributePoint({ ...hero(), power: 10 }, 'power')).toThrow('Limite do atributo para seu nível atingido.');
  });
  it('subir de nível restaura HP e Mana mesmo sem chegar ao 100', () => {
    const hurt = { ...hero(), hp: 50, mana: 10 };
    const up = addXp(hurt, xpToNext(0)).character;
    expect(up.level).toBe(1);
    expect(up.hp).toBe(up.maxHp);
    expect(up.mana).toBe(up.maxMana);
  });
});

describe('idade e linhagem', () => {
  const born = () => ({ ...hero(), createdAt: 0 });
  it('envelhece um ano por semana e avisa', () => {
    const r = advanceTime(born(), YEAR_MS * 2 + 5).character!;
    expect(r.age).toBe(20);
    expect(r.notices[0]).toMatchObject({ key: 'age.birthday', params: { age: 20, left: 70 } });
    expect(advanceTime(r, YEAR_MS * 2 + 9).character).toBe(r);
  });
  it('alerta aos 80 e vira crítico a partir de 85', () => {
    expect(advanceTime(born(), YEAR_MS * 62).character!.notices[0]).toMatchObject({ key: 'age.warning', priority: 2 });
    expect(advanceTime(born(), YEAR_MS * 71).character!.notices[0]).toMatchObject({ key: 'age.warning', priority: 3, params: { left: 1 } });
  });
  it('morre aos 90, mas vive até 120 no nível 100', () => {
    expect(advanceTime(born(), YEAR_MS * 72 - 1).death).toBeUndefined();
    expect(advanceTime({ ...born(), gold: 1001 }, YEAR_MS * 72).death).toMatchObject({ age: 90, inheritance: 250 });
    expect(advanceTime({ ...born(), level: 100 }, YEAR_MS * 72).death).toBeUndefined();
    expect(advanceTime({ ...born(), level: 100 }, YEAR_MS * 102).death).toMatchObject({ age: 120 });
  });
  it('sucessor herda ouro; Rank B dá Rank E e desconto', () => {
    const hall = recordDeath({ heroes: [] }, advanceTime({ ...born(), gold: 1000, guildRank: 'B' }, YEAR_MS * 80).death!);
    const heir = createSuccessor({ name: 'Lia', sex: 'Feminino', avatar: 'avatar_02', gameClass: 'blessed', goddessBonus: 'wealth' }, pendingAncestor(hall)!);
    expect(heir).toMatchObject({ gold: 300, guildRank: 'E', guildMerit: 150, heirSex: 'Feminino', heirAncestor: 'Teste', age: 18, level: 0 });
    expect(heirTitle('Feminino', 'Teste')).toBe('Filha de Teste');
    expect(serviceCost(heir, 100, true)).toBe(90);
    expect(serviceCost(heir, 100)).toBe(95);
    expect(readLineage(JSON.parse(JSON.stringify(hall)))).toEqual(hall);
  });
});

describe('beta 0.6', () => {
  const member = () => ({ ...register({ ...hero(), level: 20 }), guildRank: 'E' as const, gold: 1000 });
  it('fabrica talismã, ativa o efeito e não deixa usar pacote', () => {
    let c = addItem(addItem({ ...hero(), gold: 100 }, 'presa_de_lobo', 'drops', 2, 16), 'minerio_de_cobre', 'coletaveis', 5, 5);
    c = consumeItem(craft(c, 'talisma_da_furia'), 'talisma_da_furia', 0);
    expect(c.activeEffects).toEqual([{ effectId: 'talisma_da_furia', stat: 'ATK', value: 5, endsAt: 30 * 60_000 }]);
    expect(c.stats.crafted).toBe(1);
    expect(() => consumeItem(c, 'pacote_comercial_de_verena')).toThrow('venda');
  });
  it('mural tem tamanho exato, variedade e atualização paga crescente', () => {
    const c = member();
    const list = board(c, 0);
    // Tamanho exato (não só ≤): um mural vazio passava no teste antigo.
    expect(list).toHaveLength(BOARD_SIZE);
    expect(new Set(list.map((e) => e.contract.id)).size).toBe(BOARD_SIZE);
    expect(new Set(list.map((e) => categoryOf(e.contract))).size).toBe(4);
    // Só contratos da cidade e do Rank permitido (Verena, até D no Rank E).
    expect(list.every((e) => e.contract.city === 'Verena' && ['F', 'E', 'D'].includes(e.contract.rank))).toBe(true);
    const r = refreshBoard({ ...c, contractsDone: { slimes: 0 } }, 0);
    expect(r).toMatchObject({ gold: 970, contractsDone: { slimes: 0 } });
    expect(refreshFee(r, 0)).toBe(60);
    expect(refreshFee(r, ROTATION_MS)).toBe(30);
  });
  it('duelo exige contrato ativo', () => {
    expect(() => hunt({ ...member(), deck: ['basic_01_strike'] }, 'mercenario_rival')).toThrow('contrato');
  });
  it('conta estatísticas de luta', () => {
    const r = hunt({ ...hero(), power: 10, deck: ['basic_01_strike'] }, 'slime_azul', false, seeded(3));
    expect(r.character.stats.fights).toBe(1);
  });
  it('avisa exame, rotação, versão e backup uma única vez', () => {
    const c = { ...member(), level: 22, guildMerit: 600, createdAt: 0, boardWindow: 0, seenVersion: 'x' };
    const n = milestones(c, 8 * 24 * 3600_000);
    expect(n.notices.map((x) => x.key).sort()).toEqual(['guild.exam', 'guild.rotation', 'system.backup', 'system.updated']);
    expect(milestones(n, 8 * 24 * 3600_000)).toBe(n);
  });
  it('títulos de Rank', () => { expect(['E', 'C', 'A', 'S'].map((r) => rankTitle(r as 'E'))).toEqual(['', 'Veterano', 'Mestre de Armas', 'Lenda Viva']); });
});

describe('artes', () => {
  it('todo espaço tem ID único e ficha no LOG_images.txt', () => {
    const log = readFileSync(new URL('../../LOG_images.txt', import.meta.url), 'utf8');
    const ids = artSlots.all().map((s) => s.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const id of ids) expect(log).toContain(`ARQUIVO: ${id}.webp`);
  });
  it('toda arte marcada como entregue existe e tem espaço', () => {
    const ids = new Set(artSlots.all().map((s) => s.id));
    for (const id of ART_READY) {
      expect(ids.has(id)).toBe(true);
      expect(existsSync(new URL(`../../public/art/${id}.webp`, import.meta.url))).toBe(true);
    }
  });
});

describe('beta 0.6.1', () => {
  const H = 3600_000;
  const worker = () => ({ ...hero(), level: 20, mana: 400, maxMana: 400 });
  it('efeito ativo no início do trabalho vale só enquanto dura, mesmo depois de expirar', () => {
    // Semente 4885: 8 ciclos de Flores sem mini evento, para o XP medir só o efeito.
    const c = startWork(addEffect(worker(), 'talisma_do_saber', 'XP', 100, 60, 4885), 'flores', 120, 4885);
    const done = previewWork({ ...c, activeEffects: [] }, 4885 + 2 * H);
    expect(done.xp).toBe(4 * 30 + 4 * 15);
  });
  it('efeito usado no meio do trabalho não é retroativo', () => {
    const c = addEffect(startWork(worker(), 'flores', 120, 4885), 'talisma_do_saber', 'XP', 100, 600, 4885 + H);
    expect(previewWork(c, 4885 + 2 * H).xp).toBe(4 * 15 + 4 * 30);
  });
  it('gastar ponto de Sorte durante o trabalho não refaz os sorteios', () => {
    const c = startWork(worker(), 'minerios', 360, 5);
    expect(previewWork({ ...c, luck: 100 }, 6 * H + 5)).toEqual(previewWork(c, 6 * H + 5));
  });
  it('não gasta comida durante o trabalho nem de barriga cheia', () => {
    const c = addItem(hero(), 'pao_de_viagem', 'fabricados', 1, 18);
    expect(() => consumeItem(c, 'pao_de_viagem')).toThrow('cheios');
    expect(() => consumeItem(startWork(c, 'flores', 60, 0), 'pao_de_viagem')).toThrow('trabalho');
  });
  it('avisa uma vez quando um contrato de entrega fica pronto', () => {
    const base = { ...register({ ...hero(), level: 5 }), contracts: [{ id: 'forge', progress: 0 }] };
    const n = checkDeliveries(addItem(base, 'minerio_de_cobre', 'coletaveis', 15, 5));
    expect(n.notices[0].key).toBe('guild.ready');
    expect(checkDeliveries(n)).toBe(n);
    expect(checkDeliveries(base)).toBe(base);
  });
  it('save importado com campos corrompidos não quebra o jogo', () => {
    const { character: c } = migrate({ version: 4, character: { name: 'X', gameClass: 'physical', level: 999, inventory: 'oi', notices: [null, { key: 'a', id: '\"><b>' }], deck: 5, idle: { profession: 'toString' } } });
    expect(c).toMatchObject({ level: 100, hp: 10000, maxHp: 10000, inventory: [], deck: [], goddessBonus: 'wealth', idle: undefined });
    expect(c.notices[0].id).toMatch(/^[\w-]+$/);
  });
});

describe('Indicador Flutuante de Atividade', () => {
  it('acompanha o estado real do trabalho', () => {
    const c = createCharacter({ name: 'Ifa', sex: 'Masculino', avatar: 'x', gameClass: 'physical', goddessBonus: 'worker' });
    expect(activityKey(null)).toBe('');
    expect(activityKey(c)).toBe('');
    const working = startWork({ ...c, mana: 100 }, 'minerios', 60);
    expect(activityKey(working)).toBe('work:minerios');
    expect(activityKey(finishWork(working))).toBe('');
  });

  it('mostra tempo, ciclo e aviso de exaustão com os mesmos números do relatório', () => {
    const c = createCharacter({ name: 'Ifa', sex: 'Masculino', avatar: 'x', gameClass: 'physical', goddessBonus: 'worker' });
    const t0 = 1_700_000_000_000;
    const ok = startWork({ ...c, mana: 500 }, 'minerios', 60, t0);
    const a = ifaStatus(ok, t0 + 20 * 60_000);
    expect(a.elapsed).toBe(20 * 60_000);
    expect(a.left).toBe(40 * 60_000);
    expect(a.cycle).toBe(2);
    expect(a.cycles).toBe(4);
    expect(a.warn).toBeNull();
    const low = startWork({ ...c, mana: 3 }, 'minerios', 360, t0);
    const b = ifaStatus(low, t0 + 5 * 60_000);
    expect(b.warn).not.toBeNull();
    expect(b.warn!.cycle).toBeLessThan(b.warn!.cycles);
    expect(clock(3_725_000)).toBe('1:02:05');
    expect(clock(65_000)).toBe('01:05');
  });

  it('o aviso de Mana não revela sorteios futuros (igual para qualquer semente)', () => {
    const c = createCharacter({ name: 'Ifa', sex: 'Masculino', avatar: 'x', gameClass: 'physical', goddessBonus: 'worker' });
    const warns = new Set<string>();
    for (let i = 0; i < 300; i++) {
      const t0 = 1_700_000_000_000 + i * 977;
      // No instante do início nenhum evento ocorreu ainda: o aviso depende só de Mana e custo por ciclo.
      warns.add(JSON.stringify(ifaStatus(startWork({ ...c, mana: 20 }, 'minerios', 360, t0), t0 + 1000).warn?.cycle));
    }
    expect(warns.size).toBe(1);
  });
});

describe('Mini eventos com escolha (0.6.18)', () => {
  const base = createCharacter({ name: 'Ev', sex: 'Masculino', avatar: 'x', gameClass: 'physical', goddessBonus: 'worker' });
  const c0 = { ...base, mana: 200, luck: 0 };
  // Procura um início cujo primeiro ciclo tenha evento ruim, para testar a pausa e a decisão.
  const findStart = () => {
    for (let i = 0; i < 5000; i++) {
      const s = 1_700_000_000_000 + i;
      const w = startWork(c0, 'minerios', 120, s);
      const r = previewWork(w, s + CYCLE_MS);
      if (r.pendingEvent?.kind === 'bad') return s;
    }
    throw Error('sem semente');
  };
  it('o evento pausa o trabalho sem aplicar o dano e avisa uma só vez', () => {
    const s = findStart();
    const w = startWork(c0, 'minerios', 120, s);
    const before = progressWork(w, s + CYCLE_MS - 1000);
    expect(before.mana).toBe(c0.mana);
    expect(before.notices.length).toBe(c0.notices.length);
    const after = progressWork(w, s + CYCLE_MS + 1000);
    expect(after.hp).toBe(c0.hp);
    expect(after.mana).toBe(c0.mana);
    expect(after.notices).toHaveLength(1);
    const note = after.notices[0];
    expect(note.key).toBe('work.event_pending');
    // Fase 4, lote 5: o parâmetro guarda o ID do evento (plano § 3.5) e a
    // linha com os efeitos só é resolvida na renderização, no idioma ativo.
    expect(note.params?.event).toMatch(/^minerios\.(bad|good)\./);
    expect(t(note.key, resolveParams(note.params ?? {}))).toMatch(/Mana|HP/);
    expect(previewWork(after, s + CYCLE_MS + 1000).pendingEvent?.kind).toBe('bad');
    // Idempotente: sem segunda notificação nem mudança de HP/Mana.
    expect(progressWork(after, s + CYCLE_MS + 2000)).toBe(after);
  });
  it('segura perde menos HP e menos XP que ousada, e o trabalho retoma', () => {
    const s = findStart();
    const safe = resolveWorkEvent(progressWork(startWork(c0, 'minerios', 120, s), s + CYCLE_MS + 1000), 'safe');
    const bold = resolveWorkEvent(progressWork(startWork(c0, 'minerios', 120, s), s + CYCLE_MS + 1000), 'bold');
    const rs = previewWork(safe, s + 2 * CYCLE_MS);
    const rb = previewWork(bold, s + 2 * CYCLE_MS);
    expect(rs.cycles).toBeGreaterThanOrEqual(1);
    expect(rb.cycles).toBeGreaterThanOrEqual(1);
    expect(rs.hp).toBeGreaterThan(rb.hp);
    expect(rs.xp).toBeLessThan(rb.xp);
    expect(rs.events).toEqual(rb.events);
    expect(() => resolveWorkEvent(progressWork(startWork(c0, 'minerios', 120, s), s + CYCLE_MS + 1000), 'keep')).toThrow('Escolha inválida');
  });
  it('trabalho antigo, sem HP/Mana de partida, é adotado sem perder nada', () => {
    const s = findStart();
    const legacy = { ...startWork(c0, 'minerios', 120, s) };
    legacy.idle = { ...legacy.idle!, baseHp: undefined, baseMana: undefined, notified: undefined };
    const n = progressWork(legacy, s + CYCLE_MS + 1000);
    expect(n.idle!.baseMana).toBe(c0.mana);
    expect(n.idle!.baseHp).toBe(c0.hp);
    const done = finishWork(resolveWorkEvent(n, 'bold'), s + 2 * CYCLE_MS);
    expect(done.mana).toBeLessThan(c0.mana);
  });
});
