// Núcleo puro da luta (Luta Contínua, Lote 1 — GDD 0.6.30): `resolveFight()`
// decide tudo sem efeitos colaterais; `fight()` só aplica as notificações
// e as transações do extrato. Paridade manual obrigatória: o mesmo `rng`
// com semente dá o mesmo resultado nos dois caminhos.
import { describe, it, expect } from 'vitest';
import { countItem, createCharacter, xpToNext } from './rules';
import { fight, goldReward, resolveFight, xpReward } from './combat';
import { findMonsterById } from './monsters';
import { seeded } from './work';

const hero = () => createCharacter({ name: 'Teste', sex: 'Outros', avatar: 'avatar_01', gameClass: 'physical', goddessBonus: 'worker' });
/** Herói nível 100 com deck só de Cataclismo Supremo: vence no 1º turno. */
const archmage = (over: Partial<ReturnType<typeof hero>> = {}) => ({
  ...hero(), level: 100, hp: 10000, maxHp: 10000, mana: 3500, maxMana: 3500,
  power: 100, resistance: 100, luck: 100, deck: Array(20).fill('mage_30_apocalypse_nova'), ...over,
});
/** Personagem sem as notificações (IDs aleatórios) e sem as transações
 * (carimbo de hora): o resto tem de ser idêntico nos dois caminhos. */
const bare = (c: ReturnType<typeof hero>) => ({ ...c, notices: [], transactions: [] });

describe('resolveFight: paridade com fight()', () => {
  it('vitória: mesmo personagem, resumo, log e frames nos dois caminhos', () => {
    const h = archmage({ goddessBonus: 'wealth' });
    // O extrato do herói já traz a Bênção inicial (50): o `fight()` a
    // mantém e prefixa a transação da vitória (12) — a paridade é a
    // composição das duas listas, não só a do núcleo.
    const initialTx = h.transactions.map((x) => x.amount);
    const f = fight(h, 'slime_azul', seeded(9));
    const r = resolveFight(h, 'slime_azul', seeded(9));
    expect(f.outcome).toBe('victory');
    expect(r.outcome).toBe('victory');
    expect(r.summary).toEqual(f.summary);
    expect(r.log).toEqual(f.log);
    expect(r.frames).toEqual(f.frames);
    expect(bare(f.character)).toEqual(bare(r.character));
    expect(f.character.notices.map((x) => x.key)).toEqual(r.notices.map((x) => x.key));
    expect(f.character.transactions.map((x) => x.amount)).toEqual([...r.transactions.map((x) => x.amount), ...initialTx]);
    const slime = findMonsterById('slime_azul').monster;
    expect(r.gold).toBe(goldReward(slime));
    expect(r.xp).toBe(xpReward(slime));
  });

  it('determinístico: mesma semente dá a mesma resolução duas vezes', () => {
    const h = archmage();
    const a = resolveFight(h, 'slime_azul', seeded(7));
    const b = resolveFight(h, 'slime_azul', seeded(7));
    expect(JSON.stringify({ ...a, character: bare(a.character) })).toBe(JSON.stringify({ ...b, character: bare(b.character) }));
  });

  it('puro: a entrada não muda e nada é notificado nem registrado no núcleo', () => {
    const h = archmage({ gold: 500 });
    const before = JSON.stringify(h);
    const r = resolveFight(h, 'slime_azul', seeded(3));
    expect(JSON.stringify(h)).toBe(before);
    expect(r.character.notices).toEqual([]);
    // O núcleo não registra nada no extrato do personagem — mas o extrato
    // de entrada (Bênção inicial, 50) continua lá, intacto.
    expect(r.character.transactions).toEqual(h.transactions);
    expect(r.notices).toEqual([]);
    expect(r.transactions).toEqual([{ key: 'wallet.victory', params: { monster: 'slime_azul' }, amount: 12 }]);
  });

  it('bloqueio: sem deck, resolveFight lança como fight()', () => {
    expect(() => resolveFight(hero(), 'slime_azul', seeded(1))).toThrow('Equipe pelo menos 1 carta');
    expect(() => fight(hero(), 'slime_azul', seeded(1))).toThrow('Equipe pelo menos 1 carta');
  });
});

describe('resolveFight: vitória, drop e level-up', () => {
  it('Riqueza dropa com rng 0,8 e o núcleo traz o drop com valor 3', () => {
    const r = resolveFight(archmage({ goddessBonus: 'wealth' }), 'slime_azul', () => 0.8);
    expect(r.outcome).toBe('victory');
    expect(r.drop).toEqual({ id: 'gel_de_slime', qty: 1, value: 3 });
    expect(countItem(r.character, 'gel_de_slime')).toBe(1);
    const plain = resolveFight(archmage({ goddessBonus: 'worker' }), 'slime_azul', () => 0.8);
    expect(plain.drop).toBeUndefined();
    expect(countItem(plain.character, 'gel_de_slime')).toBe(0);
  });

  it('subir de nível restaura HP e Mana e emite o descritor level.up', () => {
    const h = archmage({ level: 99, xp: xpToNext(99) - 10, hp: 5000, mana: 1000 });
    const r = resolveFight(h, 'slime_azul', seeded(5));
    expect(r.outcome).toBe('victory');
    expect(r.levels).toBe(1);
    expect(r.character.level).toBe(100);
    expect(r.character.xp).toBe(0);
    expect(r.character.hp).toBe(r.character.maxHp);
    expect(r.character.mana).toBe(r.character.maxMana);
    expect(r.notices.map((x) => x.key)).toContain('level.up');
    const f = fight(h, 'slime_azul', seeded(5));
    expect(f.character.notices.map((x) => x.key)).toContain('level.up');
    expect(bare(f.character)).toEqual(bare(r.character));
  });
});

describe('resolveFight: derrota segue o caminho existente', () => {
  it('derrota perde 10% do ouro, HP 1, volta a Verena, sem aviso de HP baixo', () => {
    const h = { ...hero(), gold: 1000, deck: Array(20).fill('basic_01_strike') };
    const r = resolveFight(h, 'dragao_vermelho_jovem', () => 0.5);
    expect(r.outcome).toBe('defeat');
    expect(r.character.gold).toBe(900);
    expect(r.character.hp).toBe(1);
    expect(r.character.city).toBe('Verena');
    expect(r.character.stats.losses).toBe(1);
    expect(r.notices.map((x) => x.key)).toEqual(['combat.death']);
    expect(r.notices[0].params).toEqual({ monster: 'dragao_vermelho_jovem', city: 'Verena', gold: 100 });
    expect(r.transactions).toEqual([{ key: 'wallet.defeat_penalty', amount: -100 }]);
    const f = fight(h, 'dragao_vermelho_jovem', () => 0.5);
    expect(f.character.notices.map((x) => x.key)).toEqual(['combat.death']);
    expect(bare(f.character)).toEqual(bare(r.character));
  });
});

describe('resolveFight: afinidade por pontos (D5, 0.6.32)', () => {
  it('na luta manual a vitória dá +10 pontos, teto 10.000', () => {
    const h = archmage({ waifu: 'mina' });
    const r = resolveFight(h, 'slime_azul', seeded(11));
    expect(r.character.waifuAffinityPoints).toEqual({ mina: 10 });
    const capped = resolveFight(archmage({ waifu: 'mina', waifuAffinityPoints: { mina: 10000 } }), 'slime_azul', seeded(11));
    expect(capped.character.waifuAffinityPoints).toEqual({ mina: 10000 });
  });

  it('com grantAffinity: false (luta contínua) a afinidade não muda e o resto é igual', () => {
    const h = archmage({ waifu: 'mina' });
    const withAffinity = resolveFight(h, 'slime_azul', seeded(11));
    const without = resolveFight(h, 'slime_azul', seeded(11), undefined, { grantAffinity: false });
    expect(without.character.waifuAffinityPoints).toBeUndefined();
    const { waifuAffinityPoints: _a, ...restWith } = withAffinity.character;
    const { waifuAffinityPoints: _b, ...restWithout } = without.character;
    expect(restWithout).toEqual(restWith);
    expect(without.outcome).toBe(withAffinity.outcome);
    expect(without.gold).toBe(withAffinity.gold);
    expect(without.xp).toBe(withAffinity.xp);
  });
});
