// Opção 2, Fase 4 — Governança automática dos chefes + contratos por
// espécie/elemento (GDD 0.6.23).
import { afterEach, describe, expect, it, vi } from 'vitest';
import { CARD_BY_ID, createCharacter } from './rules';
import { buildMonster, fight, makeFighter, simulate, triggerGovernance, type Fighter } from './combat';
import { GOVERNANCE_BY_MONSTER } from './governance';
import { governanceName } from './data-names';
import { accept, board, categoryOf, claim, contractById, progressOf, recordKill, register, ROTATION_MS } from './guild';
import { findMonsterById, REGIONS } from './monsters';
import { setLanguage } from './i18n';
import { contractTargetLine, page, type UiState } from '../ui/views';
import type { Character } from './types';

const hero = () => createCharacter({ name: 'Teste', sex: 'Outros', avatar: 'avatar_01', gameClass: 'physical', goddessBonus: 'worker' });
const member = (over: Partial<Character> = {}) => register({ ...hero(), level: 1, ...over });
/** Herói nível 100 com deck só de Cataclismo Supremo: vence qualquer luta no 1º turno. */
const archmage = (over: Partial<Character> = {}) => ({
  ...hero(), level: 100, hp: 10000, maxHp: 10000, mana: 3500, maxMana: 3500,
  power: 100, resistance: 100, luck: 100, deck: Array(20).fill('mage_30_apocalypse_nova'), ...over,
});
/** Lutador controlado: poder/resistência/sorte explícitos, sem mods. */
const dummy = (over: Partial<Fighter> = {}) =>
  makeFighter({ name: 'Alvo', hp: 5000, maxHp: 5000, mana: 5000, maxMana: 5000, power: 0, resistance: 0, luck: 0, deck: [], ...over });
const bossFighter = (monsterId: string) => {
  const { monster, region } = findMonsterById(monsterId);
  return buildMonster(monster, region, 20, () => 0.5);
};
/** Encontra uma rotação em que o contrato está no mural. */
const contractAt = (c: Character, id: string) =>
  Array.from({ length: 120 }, (_, i) => i * ROTATION_MS).find((now) => board(c, now).some((e) => e.contract.id === id))!;
const ui = (pageName: string): UiState => ({ lineage: { heroes: [] }, page: pageName, theme: 'rebirth', toast: '', modal: '', filter: '', deckFilter: 'livres' });

afterEach(() => setLanguage('pt-BR'));

describe('GOVERNANCE_BY_MONSTER: só os 3 chefes têm Governança', () => {
  it('os 3 chefes de REGIONS têm Governança; nenhum outro monstro tem', () => {
    const bosses = REGIONS.flatMap((r) => r.monsters).filter((m) => m.boss).map((m) => m.id).sort();
    expect(bosses).toEqual(['hidra_criogenica', 'ignis_dragao_imperador', 'minotauro_de_pedra']);
    expect(Object.keys(GOVERNANCE_BY_MONSTER).sort()).toEqual(bosses);
    expect(GOVERNANCE_BY_MONSTER).toEqual({
      minotauro_de_pedra: { id: 'colapso_sismico', damage: 730, magic: false },
      hidra_criogenica: { id: 'diluvio_glacial', damage: 965, magic: true, weaken: { power: 25, resistance: 25, turns: 3 } },
      ignis_dragao_imperador: { id: 'decreto_do_imperador', damage: 1300, magic: true, burn: { perTurn: 100, turns: 3 } },
    });
  });
  it('nomes das Governanças traduzidos nos 3 idiomas', () => {
    expect(governanceName('colapso_sismico')).toBe('Colapso Sísmico');
    expect(governanceName('diluvio_glacial')).toBe('Dilúvio Glacial');
    expect(governanceName('decreto_do_imperador')).toBe('Decreto do Imperador');
    setLanguage('en');
    expect(governanceName('colapso_sismico')).toBe('Seismic Collapse');
    expect(governanceName('diluvio_glacial')).toBe('Glacial Deluge');
    expect(governanceName('decreto_do_imperador')).toBe("Emperor's Decree");
    setLanguage('es');
    expect(governanceName('colapso_sismico')).toBe('Colapso Sísmico');
    expect(governanceName('diluvio_glacial')).toBe('Diluvio Glacial');
    expect(governanceName('decreto_do_imperador')).toBe('Decreto del Emperador');
  });
});

describe('triggerGovernance: valores exatos, 1x por luta', () => {
  it('Minotauro: 730 de dano físico, sem efeito extra', () => {
    const boss = bossFighter('minotauro_de_pedra');
    const player = dummy();
    const log: string[] = [];
    triggerGovernance(boss, player, 8, log);
    expect(player.hp).toBe(5000 - 730);
    expect(player.mods).toEqual([]);
    expect(player.dots).toEqual([]);
    expect(log).toEqual(['T8 Minotauro de Pedra: Colapso Sísmico causou 730 de dano.']);
    expect(boss.governanceUsed).toBe(true);
  });
  it('Hidra: 965 de dano −25% de Poder/Resistência por 3 turnos', () => {
    const boss = bossFighter('hidra_criogenica');
    const player = dummy();
    const log: string[] = [];
    triggerGovernance(boss, player, 8, log);
    expect(player.hp).toBe(5000 - 965);
    expect(player.mods).toEqual([
      { target: 'foe', stat: 'power', value: -25, flat: false, turns: 4 },
      { target: 'foe', stat: 'resistance', value: -25, flat: false, turns: 4 },
    ]);
    expect(log).toEqual(['T8 Hidra Criogênica: Dilúvio Glacial causou 965 de dano e reduziu o Poder e a Resistência de Alvo.']);
  });
  it('Ignis: 1300 de dano + Queimadura Abissal de 100/turno por 3 turnos', () => {
    const boss = bossFighter('ignis_dragao_imperador');
    const player = dummy();
    const log: string[] = [];
    triggerGovernance(boss, player, 8, log);
    expect(player.hp).toBe(5000 - 1300);
    expect(player.dots).toEqual([{ kind: 'burn', perTurn: 100, turns: 3, stacks: 1 }]);
    expect(log).toEqual(['T8 Ignis, Dragão Imperador: Decreto do Imperador causou 1300 de dano e aplicou Queimadura Abissal.']);
  });
  it('não dispara antes do turno 8', () => {
    const boss = bossFighter('minotauro_de_pedra');
    const player = dummy();
    const log: string[] = [];
    triggerGovernance(boss, player, 7, log);
    expect(player.hp).toBe(5000);
    expect(log).toEqual([]);
    expect(boss.governanceUsed).toBeFalsy();
  });
  it('não dispara para monstro comum nem para chefe sem Governança na tabela', () => {
    const log: string[] = [];
    const wolf = buildMonster(findMonsterById('lobo_cinzento').monster, undefined, 20, () => 0.5);
    const player = dummy();
    triggerGovernance(wolf, player, 8, log);
    expect(player.hp).toBe(5000);
    expect(log).toEqual([]);
    const fakeBoss = dummy({ name: 'Chefe Falso', boss: true, monsterId: 'lobo_cinzento' });
    triggerGovernance(fakeBoss, player, 8, log);
    expect(player.hp).toBe(5000);
    expect(log).toEqual([]);
  });
  it('dispara uma única vez por luta', () => {
    const boss = bossFighter('minotauro_de_pedra');
    const player = dummy();
    const log: string[] = [];
    triggerGovernance(boss, player, 8, log);
    triggerGovernance(boss, player, 9, log);
    expect(player.hp).toBe(5000 - 730);
    expect(log).toHaveLength(1);
  });
  it('a postura do herói se aplica ao dano da Governança (Cauteloso −15%, Ambicioso +15%)', () => {
    const boss = bossFighter('minotauro_de_pedra');
    const cautious = dummy({ takenMul: 0.85 });
    triggerGovernance(boss, cautious, 8, []);
    expect(cautious.hp).toBe(5000 - 620); // 730 × 0,85 = 620,5 → 620
    const ambitious = dummy({ takenMul: 1.15 });
    triggerGovernance(bossFighter('minotauro_de_pedra'), ambitious, 8, []);
    expect(ambitious.hp).toBe(5000 - 839); // 730 × 1,15 = 839,5 → 839
  });
});

describe('Governança no loop de simulate', () => {
  it('Minotauro usa a Governança no turno 8, uma única vez', () => {
    const player = makeFighter({ name: 'Herói', hp: 5000, maxHp: 5000, mana: 5000, maxMana: 5000, power: 10, resistance: 10, luck: 0, deck: Array(20).fill(CARD_BY_ID.get('basic_01_strike')!) });
    const boss = bossFighter('minotauro_de_pedra');
    const r = simulate(player, boss, () => 0.5);
    expect(r.turns).toBeGreaterThanOrEqual(8);
    expect(r.log.join(' ').match(/Colapso Sísmico/g)).toHaveLength(1);
  });
  it('chefe morto antes do turno 8 não usa a Governança', () => {
    const r = fight(archmage(), 'minotauro_de_pedra', () => 0.5);
    expect(r.outcome).toBe('victory');
    expect(r.log.join(' ')).not.toContain('Colapso Sísmico');
  });
  it('monstro comum não usa Governança mesmo com luta longa (empate em 50 turnos)', () => {
    const player = makeFighter({ name: 'Herói', hp: 10000, maxHp: 10000, mana: 5000, maxMana: 5000, power: 0, resistance: 0, luck: 0, deck: Array(20).fill(CARD_BY_ID.get('basic_02_guard')!) });
    const foe = buildMonster(findMonsterById('lobo_cinzento').monster, undefined, 20, () => 0.5);
    const r = simulate(player, foe, () => 0.5);
    expect(r.turns).toBe(50);
    const text = r.log.join(' ');
    expect(text).not.toContain('Colapso Sísmico');
    expect(text).not.toContain('Dilúvio Glacial');
    expect(text).not.toContain('Decreto do Imperador');
  });
});

describe('recordKill casa por espécie/elemento (Fase 4)', () => {
  it('contrato de espécie conta qualquer monstro da espécie, não de outra', () => {
    const base = member();
    const at = contractAt(base, 'feras');
    let c = accept(base, 'feras', at);
    c = recordKill(c, 'lobo_cinzento'); // Fera
    expect(progressOf(c, 'feras')).toBe(1);
    c = recordKill(c, 'slime_azul'); // Slime, não Fera
    expect(progressOf(c, 'feras')).toBe(1);
    c = recordKill(c, 'cao_infernal'); // Fera
    c = recordKill(c, 'coelho_chifrudo'); // Fera
    expect(progressOf(c, 'feras')).toBe(3);
  });
  it('contrato de elemento conta qualquer monstro do elemento, não de outro', () => {
    const base = { ...member(), city: 'Kaelis' as const, guildRank: 'C' as const };
    const at = contractAt(base, 'aguas');
    let c = accept(base, 'aguas', at);
    c = recordKill(c, 'lobo_invernal'); // Água
    expect(progressOf(c, 'aguas')).toBe(1);
    c = recordKill(c, 'lobo_cinzento'); // Vento
    expect(progressOf(c, 'aguas')).toBe(1);
    c = recordKill(c, 'yeti_das_neves'); // Água
    expect(progressOf(c, 'aguas')).toBe(2);
  });
  it('contrato de Mortos-Vivos conta Esqueleto e Arquilich, não Goblin', () => {
    const base = { ...member(), guildRank: 'D' as const };
    const at = contractAt(base, 'mortos');
    let c = accept(base, 'mortos', at);
    c = recordKill(c, 'esqueleto_guardiao');
    expect(progressOf(c, 'mortos')).toBe(1);
    c = recordKill(c, 'goblin_batedor');
    expect(progressOf(c, 'mortos')).toBe(1);
    c = recordKill(c, 'arquilich_abissal');
    expect(progressOf(c, 'mortos')).toBe(2);
  });
  it('contrato de Demônios conta Cavaleiro e General, não Quimera', () => {
    const base = { ...member(), city: 'Zarik' as const, guildRank: 'B' as const };
    const at = contractAt(base, 'demonios');
    let c = accept(base, 'demonios', at);
    c = recordKill(c, 'cavaleiro_do_abismo');
    expect(progressOf(c, 'demonios')).toBe(1);
    c = recordKill(c, 'quimera_ignea'); // Mítico/Fogo, não Demônio
    expect(progressOf(c, 'demonios')).toBe(1);
    c = recordKill(c, 'general_demonio');
    expect(progressOf(c, 'demonios')).toBe(2);
  });
  it('contrato por nome exato continua igual (não casa outra espécie, teto no amount)', () => {
    const base = member();
    const at = contractAt(base, 'slimes');
    let c = accept(base, 'slimes', at);
    for (let i = 0; i < 5; i++) c = recordKill(c, 'slime_azul');
    expect(progressOf(c, 'slimes')).toBe(5);
    c = recordKill(c, 'coelho_chifrudo');
    expect(progressOf(c, 'slimes')).toBe(5);
  });
  it('contrato de espécie completa e resgata', () => {
    const base = member();
    const at = contractAt(base, 'feras');
    let c = accept(base, 'feras', at);
    for (const id of ['lobo_cinzento', 'coelho_chifrudo', 'javali_blindado', 'lobo_invernal', 'cao_infernal', 'lobo_cinzento']) c = recordKill(c, id);
    expect(progressOf(c, 'feras')).toBe(6);
    const goldBefore = c.gold;
    c = claim(c, 'feras', at);
    expect(c.gold).toBe(goldBefore + 130);
    expect(c.contracts).toEqual([]);
    expect(c.guildMerit).toBe(30);
  });
  it('categoria dos contratos novos é Subjugação; as antigas não mudam', () => {
    expect(categoryOf(contractById('feras'))).toBe('subjugacao');
    expect(categoryOf(contractById('mortos'))).toBe('subjugacao');
    expect(categoryOf(contractById('aguas'))).toBe('subjugacao');
    expect(categoryOf(contractById('demonios'))).toBe('subjugacao');
    expect(categoryOf(contractById('slimes'))).toBe('subjugacao');
    expect(categoryOf(contractById('ruins'))).toBe('cacada_elite');
    expect(categoryOf(contractById('rival'))).toBe('duelo_escolta');
    expect(categoryOf(contractById('forge'))).toBe('suprimentos');
  });
});

describe('exibição do alvo por espécie/elemento (Fase 4)', () => {
  it('contractTargetLine mostra espécie/elemento no idioma ativo', () => {
    expect(contractTargetLine(contractById('feras'))).toBe('Derrotar 6× Fera');
    expect(contractTargetLine(contractById('aguas'))).toBe('Derrotar 4× monstros de Água');
    expect(contractTargetLine(contractById('mortos'))).toBe('Derrotar 3× Morto-Vivo');
    expect(contractTargetLine(contractById('slimes'))).toBe('Derrotar 5× Slime Azul');
    setLanguage('en');
    expect(contractTargetLine(contractById('feras'))).toBe('Defeat 6× Beast');
    expect(contractTargetLine(contractById('aguas'))).toBe('Defeat 4× Water monsters');
    expect(contractTargetLine(contractById('slimes'))).toBe('Defeat 5× Blue Slime');
    setLanguage('es');
    expect(contractTargetLine(contractById('feras'))).toBe('Derrotar 6× Bestia');
    expect(contractTargetLine(contractById('aguas'))).toBe('Derrotar 4× monstruos de Agua');
    expect(contractTargetLine(contractById('slimes'))).toBe('Derrotar 5× Slime Azul');
  });
  it('mural renderiza a linha por espécie quando o contrato está no mural', () => {
    const base = member();
    const at = contractAt(base, 'feras');
    const nowSpy = vi.spyOn(Date, 'now').mockReturnValue(at);
    try {
      const html = page(base, ui('guilda'));
      expect(html).toContain('Feras à Solta');
      expect(html).toContain('Derrotar 6× Fera');
    } finally {
      nowSpy.mockRestore();
    }
  });
});
