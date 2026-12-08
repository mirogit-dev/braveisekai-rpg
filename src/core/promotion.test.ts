// Promoção de Rank e exame (A-07) e taxas/limites da Guilda (M-19) — achados da auditoria.
import { describe, it, expect } from 'vitest';
import { createCharacter } from './rules';
import { accept, abandon, board, buyScroll, claim, contractLimit, hunt, nextPromotion, PROMOTIONS, recordKill, refreshBoard, refreshFee, register, ROTATION_MS } from './guild';
import type { Character } from './types';

const hero = () => createCharacter({ name: 'Teste', sex: 'Outros', avatar: 'avatar_01', gameClass: 'physical', goddessBonus: 'worker' });
/** Herói nível 100 com deck só de Cataclismo Supremo: vence qualquer exame no 1º turno. */
const archmage = (over: Partial<Character> = {}) => ({
  ...hero(), level: 100, hp: 10000, maxHp: 10000, mana: 3500, maxMana: 3500,
  power: 100, resistance: 100, luck: 100, deck: Array(20).fill('mage_30_apocalypse_nova'), ...over,
});
const prevRank = { E: 'F', D: 'E', C: 'D', B: 'C', A: 'B', S: 'A' } as const;
/** Encontra uma rotação em que o contrato dos slimes está no mural. */
const slimesAt = (c: Character) =>
  Array.from({ length: 60 }, (_, i) => i * ROTATION_MS).find((now) => board(c, now).some((e) => e.contract.id === 'slimes'))!;
/** Herói com o contrato dos slimes aceito e os 5 abates feitos, pronto para claim. */
const slimesDone = (c: Character, at: number) => {
  let n = accept(c, 'slimes', at);
  for (let i = 0; i < 5; i++) n = recordKill(n, 'slime_azul');
  return n;
};

describe('PROMOTIONS e nextPromotion (A-07)', () => {
  it('PROMOTIONS segue a tabela do GDD (E nv 10/150 … S nv 85/12000)', () => {
    expect(PROMOTIONS).toEqual({
      E: { level: 10, merit: 150, exam: 'instrutor_novato' },
      D: { level: 22, merit: 500, exam: 'javali_blindado_alfa' },
      C: { level: 36, merit: 1200, exam: 'examinador_de_kaelis' },
      B: { level: 50, merit: 2800, exam: 'grifo_real' },
      A: { level: 65, merit: 5500, exam: 'comandante_da_guilda' },
      S: { level: 85, merit: 12000, exam: 'dragao_vermelho_jovem' },
    });
  });
  it('nextPromotion indica o próximo Rank, o exame e se está liberado', () => {
    const base = { ...hero(), guildRank: 'F' as const, guildMerit: 0, level: 1 };
    expect(nextPromotion(base)).toMatchObject({ rank: 'E', level: 10, merit: 150, exam: 'instrutor_novato', ready: false });
    expect(nextPromotion({ ...base, level: 10, guildMerit: 150 })?.ready).toBe(true);
    expect(nextPromotion({ ...base, level: 10, guildMerit: 149 })?.ready).toBe(false);
    expect(nextPromotion({ ...base, level: 9, guildMerit: 150 })?.ready).toBe(false);
    expect(nextPromotion({ ...hero(), guildRank: 'Sem registro' })).toBeUndefined();
    expect(nextPromotion({ ...hero(), guildRank: 'S' })).toBeUndefined();
  });
});

describe('exame de promoção (A-07)', () => {
  it.each([
    ['E', 'instrutor_novato', 150],
    ['D', 'javali_blindado_alfa', 500],
    ['C', 'examinador_de_kaelis', 1200],
    ['B', 'grifo_real', 2800],
    ['A', 'comandante_da_guilda', 5500],
    ['S', 'dragao_vermelho_jovem', 12000],
  ] as const)('exame de Rank %s: vitória promove e avisa', (rank, exam, merit) => {
    const c = archmage({ guildRank: prevRank[rank], guildMerit: merit });
    const r = hunt(c, exam, true, () => 0.5);
    expect(r.outcome).toBe('victory');
    expect(r.character.guildRank).toBe(rank);
    expect(r.character.notices.some((n) => n.key === 'guild.promoted' && n.params?.rank === rank)).toBe(true);
    expect(r.summary.join('\n')).toContain(`Promovido ao Rank ${rank}!`);
  });
  it('exame travado: sem requisito, com exame errado ou sem registro', () => {
    const c = archmage({ guildRank: 'F', guildMerit: 149 });
    expect(() => hunt(c, 'instrutor_novato', true)).toThrow('Exame ainda não liberado.');
    expect(() => hunt({ ...c, guildMerit: 150 }, 'javali_blindado_alfa', true)).toThrow('Exame ainda não liberado.');
    expect(() => hunt({ ...hero(), guildRank: 'Sem registro' }, 'instrutor_novato', true)).toThrow('Exame ainda não liberado.');
  });
  it('exame sem vitória não promove', () => {
    const c = { ...hero(), level: 10, guildRank: 'F' as const, guildMerit: 150, hp: 2080, maxHp: 2080, mana: 300, maxMana: 300, deck: ['basic_02_guard'] };
    const r = hunt(c, 'instrutor_novato', true, () => 0.5);
    expect(['defeat', 'draw']).toContain(r.outcome);
    expect(r.character.guildRank).toBe('F');
    expect(r.character.notices.some((n) => n.key === 'guild.promoted')).toBe(false);
  });
});

describe('taxas e limites da Guilda (M-19)', () => {
  it('refreshFee: Verena 30, Kaelis 150, Zarik 600, × nº da atualização', () => {
    expect(refreshFee({ ...hero(), city: 'Verena', guildRank: 'F' })).toBe(30);
    expect(refreshFee({ ...hero(), city: 'Kaelis', guildRank: 'F' })).toBe(150);
    expect(refreshFee({ ...hero(), city: 'Zarik', guildRank: 'F' })).toBe(600);
    const c = { ...hero(), city: 'Kaelis' as const, guildRank: 'F' as const, gold: 10000 };
    const r1 = refreshBoard(c, 0);
    expect(refreshFee(r1, 0)).toBe(300);
    const r2 = refreshBoard(r1, 0);
    expect(refreshFee(r2, 0)).toBe(450);
    expect(refreshFee(r2, ROTATION_MS)).toBe(150); // nova rotação zera a contagem
  });
  it('contractLimit: 2 contratos até o Rank E, 3 a partir do Rank D', () => {
    expect(contractLimit({ ...hero(), guildRank: 'Sem registro' })).toBe(2);
    expect(contractLimit({ ...hero(), guildRank: 'F' })).toBe(2);
    expect(contractLimit({ ...hero(), guildRank: 'E' })).toBe(2);
    expect(contractLimit({ ...hero(), guildRank: 'D' })).toBe(3);
    expect(contractLimit({ ...hero(), guildRank: 'S' })).toBe(3);
  });
  it('register só em Verena e a partir do nível 1', () => {
    expect(() => register({ ...hero(), city: 'Kaelis', level: 5 })).toThrow('O registro é feito em Verena.');
    expect(() => register({ ...hero(), level: 0 })).toThrow('O registro exige nível 1.');
    expect(register({ ...hero(), level: 1 })).toMatchObject({ guildRank: 'F', guildMerit: 0 });
  });
  it('abandon remove o contrato sem penalidade e ignora id desconhecido', () => {
    const base = register({ ...hero(), level: 1 });
    const id = board(base, 0)[0].contract.id;
    const c = accept(base, id, 0);
    expect(c.contracts).toHaveLength(1);
    expect(abandon(c, id).contracts).toEqual([]);
    expect(abandon(c, 'inexistente').contracts).toHaveLength(1);
  });
  it('claim exige aceite e objetivo concluído', () => {
    const c = register({ ...hero(), level: 1 });
    expect(() => claim(c, 'slimes')).toThrow('Aceite o contrato primeiro.');
    const at = slimesAt(c);
    const a = accept(c, 'slimes', at);
    expect(() => claim(a, 'slimes', at)).toThrow('Objetivo ainda não concluído.');
  });
  it('claim com Riqueza dá +12% de ouro (60 → 67)', () => {
    const base = { ...hero(), level: 1, guildRank: 'F' as const, gold: 50 };
    const at = slimesAt(base);
    expect(claim(slimesDone({ ...base, goddessBonus: 'worker' }, at), 'slimes', at).gold).toBe(110);
    expect(claim(slimesDone({ ...base, goddessBonus: 'wealth' }, at), 'slimes', at).gold).toBe(117);
  });
  it('claim no Rank S dá +10% de mérito (15 → 16)', () => {
    const base = { ...hero(), level: 1, guildRank: 'S' as const, gold: 50 };
    const at = slimesAt(base);
    const c = claim(slimesDone(base, at), 'slimes', at);
    expect(c.guildMerit).toBe(16);
    expect(c.gold).toBe(110);
  });
  it('buyScroll recusa sem selos e ativa o efeito por 60 minutos', () => {
    expect(() => buyScroll({ ...hero(), seals: 14 }, 'atk')).toThrow('Selos insuficientes.');
    const c = buyScroll({ ...hero(), seals: 15 }, 'atk', 0);
    expect(c.seals).toBe(0);
    expect(c.activeEffects).toEqual([{ effectId: 'atk', stat: 'ATK', value: 3, endsAt: 3600000 }]);
  });
});
