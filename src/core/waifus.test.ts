// Opção 2, Fase 1 (GDD 0.6.20): Waifu como companheira — desbloqueio, passiva,
// intervenção 1x por luta (HP < 30% ou turno 8), afinidade e round-trip de save.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { CARD_BY_ID, addCardToDeck, createCharacter } from './rules';
import { register } from './guild';
import { fight, makeFighter, playerFighter, simulate, type Fighter } from './combat';
import { findMonsterById } from './monsters';
import { loadSave, migrate, saveCharacter } from './save';
import { setLanguage, t } from './i18n';
import { WAIFUS, affinityOf, affinityScale, clearWaifu, isWaifuUnlocked, selectWaifu } from './waifus';
import { waifuDescription, waifuIntervention, waifuName, waifuPassive, waifuRole, waifuUnlock } from './data-names';
import { page, type UiState } from '../ui/views';

const hero = () => {
  let c = createCharacter({ name: 'Teste', sex: 'Outros', avatar: 'avatar_01', gameClass: 'physical', goddessBonus: 'worker' });
  for (const id of ['basic_01_strike', 'basic_02_guard', 'basic_03_aura', 'basic_04_heal_pot']) {
    c = { ...c, deck: addCardToDeck(c.deck, id, 0) };
  }
  return c;
};
const registered = () => register({ ...hero(), level: 1 });
const ui = (pageName: string, deckTab?: 'cards' | 'preparation' | 'companion'): UiState => ({ lineage: { heroes: [] }, page: pageName, theme: 'rebirth', toast: '', modal: '', filter: '', deckFilter: '', deckTab });
const slime = findMonsterById('slime_azul').monster;
const strike = CARD_BY_ID.get('basic_01_strike')!;
const fighterWith = (waifu: Fighter['waifu'], hp = 100): Fighter =>
  makeFighter({ name: 'Teste', hp, maxHp: 100, mana: 100, maxMana: 100, power: 5, resistance: 5, luck: 5, deck: Array(20).fill(strike), waifu });
const enemy = (hp = 1000): Fighter =>
  makeFighter({ name: 'Inimigo', hp, maxHp: hp, mana: 100, maxMana: 100, power: 5, resistance: 5, luck: 5, deck: Array(20).fill(strike) });
const store = new Map<string, string>();

beforeEach(() => {
  setLanguage('pt-BR');
  store.clear();
  vi.stubGlobal('localStorage', {
    getItem: (k: string) => store.get(k) ?? null,
    setItem: (k: string, v: string) => { store.set(k, v); },
    removeItem: (k: string) => { store.delete(k); },
  });
});
afterEach(() => { vi.unstubAllGlobals(); setLanguage('pt-BR'); });

describe('catálogo e desbloqueio', () => {
  it('são 6 Waifus, com papel, classe, cidade e gatilho (elemento fica só nos dados)', () => {
    expect(WAIFUS).toHaveLength(6);
    expect(WAIFUS.map((w) => w.id)).toEqual(['elena', 'sylphie', 'ignis_lia', 'morgana', 'freya', 'kaelen']);
    expect(WAIFUS.find((w) => w.id === 'elena')).toMatchObject({ role: 'serena', gameClass: 'blessed', element: 'luz', city: 'Verena', trigger: 'lowHp' });
    expect(WAIFUS.find((w) => w.id === 'ignis_lia')).toMatchObject({ role: 'brava', gameClass: 'magical', element: 'fogo', trigger: 'turn8' });
    expect(WAIFUS.find((w) => w.id === 'sylphie')).toMatchObject({ gameClass: 'magical' });
    expect(WAIFUS.find((w) => w.id === 'morgana')).toMatchObject({ gameClass: 'renegade' });
    expect(WAIFUS.find((w) => w.id === 'freya')).toMatchObject({ gameClass: 'blessed' });
    expect(WAIFUS.find((w) => w.id === 'kaelen')).toMatchObject({ gameClass: 'physical' });
  });

  it('Elena desbloqueia ao se registrar na Guilda (Rank F)', () => {
    expect(isWaifuUnlocked(hero(), 'elena')).toBe(false);
    expect(isWaifuUnlocked(registered(), 'elena')).toBe(true);
  });

  it('Ignis-Lia desbloqueia no Rank D', () => {
    const c = registered();
    expect(isWaifuUnlocked(c, 'ignis_lia')).toBe(false);
    expect(isWaifuUnlocked({ ...c, guildRank: 'E' }, 'ignis_lia')).toBe(false);
    expect(isWaifuUnlocked({ ...c, guildRank: 'D' }, 'ignis_lia')).toBe(true);
    expect(isWaifuUnlocked({ ...c, guildRank: 'S' }, 'ignis_lia')).toBe(true);
  });

  it('Sylphie e Freya desbloqueiam ao chegar a Kaelis (nível 36)', () => {
    const c = registered();
    expect(isWaifuUnlocked({ ...c, level: 35 }, 'sylphie')).toBe(false);
    expect(isWaifuUnlocked({ ...c, level: 36 }, 'sylphie')).toBe(true);
    expect(isWaifuUnlocked({ ...c, level: 36 }, 'freya')).toBe(true);
  });

  it('Morgana e Kaelen desbloqueiam ao chegar a Zarik (nível 71 + Rank A)', () => {
    const c = registered();
    expect(isWaifuUnlocked({ ...c, level: 71, guildRank: 'B' }, 'morgana')).toBe(false);
    expect(isWaifuUnlocked({ ...c, level: 70, guildRank: 'A' }, 'morgana')).toBe(false);
    expect(isWaifuUnlocked({ ...c, level: 71, guildRank: 'A' }, 'morgana')).toBe(true);
    expect(isWaifuUnlocked({ ...c, level: 71, guildRank: 'A' }, 'kaelen')).toBe(true);
  });

  it('ID desconhecido nunca desbloqueia', () => {
    expect(isWaifuUnlocked(registered(), 'nao_existe')).toBe(false);
  });
});

describe('escolha e afinidade', () => {
  it('selectWaifu lança erro traduzido se a Waifu estiver bloqueada', () => {
    expect(() => selectWaifu(hero(), 'elena')).toThrow(t('core.error.waifu_locked'));
    expect(() => selectWaifu(registered(), 'morgana')).toThrow(t('core.error.waifu_locked'));
    expect(() => selectWaifu(registered(), 'nao_existe')).toThrow(t('core.error.waifu_unknown'));
  });

  it('selectWaifu define a ativa com afinidade 1 e a troca preserva a afinidade', () => {
    const c = selectWaifu(registered(), 'elena');
    expect(c.waifu).toBe('elena');
    expect(affinityOf(c, 'elena')).toBe(1);
    const d = selectWaifu({ ...c, waifuAffinity: { elena: 4 }, guildRank: 'D' }, 'ignis_lia');
    expect(d.waifu).toBe('ignis_lia');
    expect(affinityOf(d, 'elena')).toBe(4);
    expect(affinityOf(d, 'ignis_lia')).toBe(1);
  });

  it('affinityOf usa o padrão 1 e prende ao intervalo 1–5', () => {
    const c = registered();
    expect(affinityOf(c, 'elena')).toBe(1);
    expect(affinityOf({ ...c, waifuAffinity: { elena: 9 } }, 'elena')).toBe(5);
    expect(affinityOf({ ...c, waifuAffinity: { elena: 0 } }, 'elena')).toBe(1);
  });

  it('affinityScale: ×1,00 no nível 1 e ×1,20 no nível 5', () => {
    expect(affinityScale(1)).toBe(1);
    expect(affinityScale(3)).toBeCloseTo(1.1);
    expect(affinityScale(5)).toBeCloseTo(1.2);
  });
});

describe('remover companheira', () => {
  it('clearWaifu zera a ativa e preserva a afinidade', () => {
    const c = { ...selectWaifu(registered(), 'elena'), waifuAffinity: { elena: 4 } };
    const d = clearWaifu(c);
    expect(d.waifu).toBeUndefined();
    expect(d.waifuAffinity).toEqual({ elena: 4 });
    expect(affinityOf(d, 'elena')).toBe(4);
  });

  it('clearWaifu sem companheira não muda nada (idempotente)', () => {
    const c = registered();
    expect(clearWaifu(c)).toBe(c);
    expect(clearWaifu(c).waifu).toBeUndefined();
  });

  it('depois de remover, a Waifu pode ser escolhida de novo com a afinidade de antes', () => {
    const c = { ...selectWaifu(registered(), 'elena'), waifuAffinity: { elena: 3 } };
    const d = selectWaifu(clearWaifu(c), 'elena');
    expect(d.waifu).toBe('elena');
    expect(affinityOf(d, 'elena')).toBe(3);
  });

  it('sem companheira não há passiva nem bônus de crítico', () => {
    const f = playerFighter(clearWaifu(selectWaifu(registered(), 'elena')), slime);
    expect(f.mods).toEqual([]);
    expect(f.critDamageBonus).toBe(0);
    expect(f.waifu).toBeUndefined();
  });
});

describe('passiva no playerFighter', () => {
  it('Elena +10% cura, Sylphie +5 Sorte, Ignis-Lia +5% dano (mods longos)', () => {
    const elena = playerFighter(selectWaifu(registered(), 'elena'), slime);
    expect(elena.mods).toContainEqual(expect.objectContaining({ stat: 'healing', value: 10, flat: true, turns: 999 }));
    const sylphie = playerFighter({ ...registered(), level: 36, waifu: 'sylphie' }, slime);
    expect(sylphie.mods).toContainEqual(expect.objectContaining({ stat: 'luck', value: 5, flat: true }));
    const ignis = playerFighter({ ...registered(), guildRank: 'D', waifu: 'ignis_lia' }, slime);
    expect(ignis.mods).toContainEqual(expect.objectContaining({ stat: 'damage', value: 5, flat: true }));
  });

  it('Morgana +10% dano crítico vai para critDamageBonus (não é mod)', () => {
    const f = playerFighter({ ...registered(), level: 71, guildRank: 'A', waifu: 'morgana' }, slime);
    expect(f.critDamageBonus).toBe(10);
    expect(f.mods).toEqual([]);
  });

  it('Freya +5% Resistência e Kaelen +5% Poder (mods percentuais)', () => {
    const freya = playerFighter({ ...registered(), level: 36, waifu: 'freya' }, slime);
    expect(freya.mods).toContainEqual(expect.objectContaining({ stat: 'resistance', value: 5, flat: false }));
    const kaelen = playerFighter({ ...registered(), level: 71, guildRank: 'A', waifu: 'kaelen' }, slime);
    expect(kaelen.mods).toContainEqual(expect.objectContaining({ stat: 'power', value: 5, flat: false }));
  });

  it('sem companheira não há mods nem bônus de crítico; waifu carrega nível e afinidade', () => {
    const f = playerFighter(registered(), slime);
    expect(f.mods).toEqual([]);
    expect(f.critDamageBonus).toBe(0);
    expect(f.waifu).toBeUndefined();
    const g = playerFighter({ ...selectWaifu(registered(), 'elena'), level: 12, waifuAffinity: { elena: 3 } }, slime);
    expect(g.waifu).toEqual({ id: 'elena', affinity: 3, level: 12 });
  });
});

describe('intervenção 1x por luta', () => {
  it('Elena cura 25% do HP máx com HP < 30% e só uma vez', () => {
    const p = fighterWith({ id: 'elena', affinity: 1, level: 10 }, 20);
    const r = simulate(p, enemy(), () => 0.5);
    const line = t('core.combat.waifu_heal', { turn: 1, name: 'Teste', waifu: 'Elena', amount: 25 });
    expect(r.log).toContain(line);
    expect(r.log.filter((l) => l.includes('Elena'))).toHaveLength(1);
    // O quadro da intervenção (turno 1) mostra o HP já curado: 20 + 25 = 45.
    const frame = r.frames.find((f) => f.turn === 1 && f.side === 'player' && f.text.includes('Elena'));
    expect(frame?.hp[0]).toBe(45);
  });

  it('Sylphie concede HoT de 8% do HP máx/turno com HP < 30%', () => {
    const p = fighterWith({ id: 'sylphie', affinity: 1, level: 10 }, 20);
    const r = simulate(p, enemy(), () => 0.5);
    const line = t('core.combat.waifu_hot', { turn: 1, name: 'Teste', waifu: 'Sylphie', amount: 8 });
    expect(r.log).toContain(line);
    expect(r.log.filter((l) => l.includes('Sylphie'))).toHaveLength(1);
  });

  it('Elena não intervém com HP acima de 30%', () => {
    const r = simulate(fighterWith({ id: 'elena', affinity: 1, level: 10 }, 100), enemy(1), () => 0.5);
    expect(r.log.some((l) => l.includes('Elena'))).toBe(false);
  });

  it('Ignis-Lia intervém no turno 8: dano (Nv×9,6 + Poder×10,8) + Queimadura', () => {
    const p = fighterWith({ id: 'ignis_lia', affinity: 1, level: 10 }, 100000);
    const e = enemy(100000);
    const r = simulate(p, e, () => 0.5);
    const line = t('core.combat.waifu_damage', { turn: 8, name: 'Teste', waifu: 'Ignis-Lia', damage: 150 });
    expect(r.log).toContain(line);
    expect(r.log.filter((l) => l.includes('Ignis-Lia'))).toHaveLength(1);
    expect(e.hp).toBeLessThan(100000);
  });

  it('Morgana intervém no turno 8: destrói as barreiras antes do dano', () => {
    const p = fighterWith({ id: 'morgana', affinity: 1, level: 10 }, 100000);
    const e = enemy(100000);
    e.shields.push({ value: 500, turns: 999, vs: 'all', reflect: 0, counter: 0, critGuard: 0 });
    const r = simulate(p, e, () => 0.5);
    const line = t('core.combat.waifu_shatter', { turn: 8, name: 'Teste', waifu: 'Morgana', target: 'Inimigo', damage: 172 });
    expect(r.log).toContain(line);
    expect(e.shields).toEqual([]);
  });

  it('Freya intervém no turno 8: dano + barreiras (Nv×5,6 + Resistência×7,2)', () => {
    const p = fighterWith({ id: 'freya', affinity: 1, level: 10 }, 100000);
    const e = enemy(100000);
    const r = simulate(p, e, () => 0.5);
    const line = t('core.combat.waifu_barrier', { turn: 8, name: 'Teste', waifu: 'Freya', damage: 110, value: 92 });
    expect(r.log).toContain(line);
    expect(r.log.filter((l) => l.includes('Freya'))).toHaveLength(1);
  });

  it('Kaelen intervém no turno 8: dano + barreiras + −20% Poder do alvo', () => {
    const p = fighterWith({ id: 'kaelen', affinity: 1, level: 10 }, 100000);
    const e = enemy(100000);
    const r = simulate(p, e, () => 0.5);
    const line = t('core.combat.waifu_weaken', { turn: 8, name: 'Teste', waifu: 'Kaelen', damage: 121, value: 106, target: 'Inimigo' });
    expect(r.log).toContain(line);
    expect(r.log.filter((l) => l.includes('Kaelen'))).toHaveLength(1);
  });

  it('sem turno 8 não há intervenção (luta acaba no turno 1)', () => {
    const r = simulate(fighterWith({ id: 'ignis_lia', affinity: 1, level: 10 }, 100), enemy(1), () => 0.5);
    expect(r.outcome).toBe('victory');
    expect(r.log.some((l) => l.includes('Ignis-Lia'))).toBe(false);
  });

  it('afinidade escala a intervenção (×1,20 no nível 5)', () => {
    const p = fighterWith({ id: 'elena', affinity: 5, level: 10 }, 20);
    const r = simulate(p, enemy(), () => 0.5);
    // 25% de 100 × 1,20 = 30 de cura.
    expect(r.log).toContain(t('core.combat.waifu_heal', { turn: 1, name: 'Teste', waifu: 'Elena', amount: 30 }));
  });
});

describe('afinidade por vitória', () => {
  it('+1 por vitória com a Waifu equipada', () => {
    const r = fight(selectWaifu(registered(), 'elena'), 'slime_azul', () => 0.5);
    expect(r.outcome).toBe('victory');
    expect(r.character.waifuAffinity?.elena).toBe(2);
  });

  it('teto 5: vitória com afinidade 5 não passa de 5', () => {
    const c = { ...selectWaifu(registered(), 'elena'), waifuAffinity: { elena: 5 } };
    const r = fight(c, 'slime_azul', () => 0.5);
    expect(r.character.waifuAffinity?.elena).toBe(5);
  });

  it('sem companheira não há ganho de afinidade', () => {
    const r = fight(registered(), 'slime_azul', () => 0.5);
    expect(r.character.waifuAffinity).toBeUndefined();
  });
});

describe('save: round-trip e validação', () => {
  it('saveCharacter → loadSave preserva waifu e afinidade', () => {
    const c = { ...selectWaifu(registered(), 'elena'), waifuAffinity: { elena: 3 } };
    saveCharacter(c);
    const loaded = loadSave()!;
    expect(loaded.character.waifu).toBe('elena');
    expect(loaded.character.waifuAffinity).toEqual({ elena: 3 });
  });

  it('migrate descarta ID desconhecido e normaliza a afinidade (1–5)', () => {
    const base = { version: 4, character: hero() };
    expect(migrate({ ...base, character: { ...hero(), waifu: 'nao_existe' } }).character.waifu).toBeUndefined();
    const m = migrate({ ...base, character: { ...hero(), waifu: 'elena', waifuAffinity: { elena: 9, freya: 0, nao_existe: 3 } } }).character;
    expect(m.waifuAffinity).toEqual({ elena: 5, freya: 1 });
    expect(migrate({ ...base, character: { ...hero(), waifuAffinity: {} } }).character.waifuAffinity).toBeUndefined();
    expect(migrate(base).character.waifu).toBeUndefined();
  });
});

describe('i18n e UI', () => {
  it('nomes, papéis e desbloqueios traduzem nos 3 idiomas', () => {
    expect(waifuName('elena')).toBe('Elena');
    expect(waifuRole('elena')).toBe('Serena');
    expect(waifuDescription('elena')).toContain('+10% de cura');
    expect(waifuUnlock('elena')).toBe('Registro na Guilda (Rank F)');
    setLanguage('en');
    expect(waifuRole('elena')).toBe('Serene');
    expect(waifuDescription('elena')).toContain('+10% healing');
    expect(waifuUnlock('elena')).toContain('Guild');
    setLanguage('es');
    expect(waifuRole('elena')).toBe('Serena');
    expect(waifuUnlock('ignis_lia')).toContain('Gremio');
    expect(waifuDescription('morgana')).toContain('daño crítico');
  });

  it('passiva e intervenção se separam da descrição nos 3 idiomas', () => {
    expect(waifuPassive('elena')).toBe('+10% de cura.');
    expect(waifuIntervention('elena')).toContain('cura 25% do HP máximo');
    setLanguage('en');
    expect(waifuPassive('ignis_lia')).toBe('+5% damage.');
    expect(waifuIntervention('ignis_lia')).toContain('Fire magic damage');
    setLanguage('es');
    expect(waifuPassive('sylphie')).toBe('+5 de Suerte.');
    expect(waifuIntervention('sylphie')).toContain('regenera el 8% del HP máximo');
  });

  it('a escolha das 6 Waifus vive na aba Companheira do Deck; o Herói não lista mais', () => {
    const html = page(registered(), ui('deck', 'companion'));
    expect(html).toContain('Companheira');
    expect(html).toContain('Elena');
    expect(html).toContain('Morgana');
    expect(html).toContain('Bloqueada');
    expect(html).toContain('Nível 71');
    expect(html).toContain('data-waifu="elena"');
    expect(html).toContain('Escolher');
    expect(page(registered(), ui('personagem'))).not.toContain('data-waifu=');
    expect(page(registered(), ui('personagem'))).not.toContain('Companheira');
  });

  it('aba Cartas do Deck não mostra a seleção; aba Preparação mostra os presets', () => {
    expect(page(registered(), ui('deck', 'cards'))).toContain('Cartas equipadas');
    expect(page(registered(), ui('deck', 'cards'))).not.toContain('data-waifu=');
    expect(page(registered(), ui('deck', 'preparation'))).toContain('Presets de deck');
  });

  it('após escolher, a ficha mostra só a ativa e sua afinidade', () => {
    const c = selectWaifu(registered(), 'elena');
    const html = page(c, ui('personagem'));
    expect(html).toContain('Companheira ativa: Elena · Afinidade 1');
    expect(html).toContain('Ativa');
    expect(html).toContain('Trocar no Deck');
    expect(html).not.toContain('data-waifu=');
  });

  it('o card mostra a classe, não o elemento (regra: só monstros/chefes têm elemento)', () => {
    const html = page(registered(), ui('deck', 'companion'));
    expect(html).toContain('Serena · Abençoada · Verena');
    expect(html).toContain('Brava · Mágica · Verena');
    expect(html).not.toContain('Serena · Luz · Verena');
    expect(html).not.toContain('Brava · Fogo · Verena');
    setLanguage('en');
    const enHtml = page(registered(), ui('deck', 'companion'));
    expect(enHtml).toContain('Serene · Blessed · Verena');
    expect(enHtml).not.toContain('Serene · Light · Verena');
  });

  it('botão Remover na ativa: no resumo do Herói e na aba Companheira; depois de remover, o Herói não mostra card', () => {
    const c = selectWaifu(registered(), 'elena');
    expect(page(c, ui('personagem'))).toContain('Remover');
    expect(page(c, ui('personagem'))).toContain('data-waifu-remove');
    expect(page(c, ui('deck', 'companion'))).toContain('Remover');
    expect(page(c, ui('deck', 'companion'))).toContain('data-waifu-remove');
    const cleared = clearWaifu(c);
    expect(page(cleared, ui('personagem'))).not.toContain('Companheira');
    expect(page(cleared, ui('personagem'))).not.toContain('data-waifu-remove');
    expect(page(cleared, ui('deck', 'companion'))).not.toContain('data-waifu-remove');
  });
});
