// settleWork, tiers de trabalho e guardas de startWork (M-18) — achados da auditoria.
import { describe, it, expect } from 'vitest';
import { createCharacter } from './rules';
import { CYCLE_MS, finishWork, previewWork, settleWork, startWork } from './work';
import type { Profession } from './types';

const hero = () => createCharacter({ name: 'Teste', sex: 'Outros', avatar: 'avatar_01', gameClass: 'physical', goddessBonus: 'wealth' });
/** 1 ciclo de trabalho (15 min) numa cidade, a partir de t = 1000. */
const oneCycle = (city: 'Verena' | 'Kaelis' | 'Zarik', job: Profession, now = 1000 + CYCLE_MS) => {
  const c = startWork({ ...hero(), city }, job, 15, 1000);
  return previewWork(c, now);
};

describe('settleWork (M-18)', () => {
  it('devolve o próprio objeto quando o trabalho ainda não terminou', () => {
    const c = startWork(hero(), 'flores', 360, 1000);
    const out = settleWork(c, 1000 + CYCLE_MS / 2);
    expect(out).toBe(c);
  });
  it('terminado, remove idle, entrega itens/XP e registra a notificação', () => {
    const c = startWork({ ...hero(), luck: 100 }, 'minerios', 15, 1000);
    const out = settleWork(c, 1000 + CYCLE_MS);
    expect(out.idle).toBeUndefined();
    expect(out.inventory.some((i) => i.id === 'minerio_de_cobre')).toBe(true);
    expect(out.xp).toBeGreaterThan(0);
    expect(out.notices[0].key).toBe('work.completed');
    expect(out.notices[0].params).toMatchObject({ profession: 'minerios', item: 'minerio_de_cobre', xp: 15 });
  });
  it('por exaustão (Mana zerada), encerra após 1 ciclo e o herói sobrevive', () => {
    const c = startWork({ ...hero(), mana: 2 }, 'minerios', 360, 1000);
    const out = settleWork(c, 1000 + CYCLE_MS * 100);
    expect(out.idle).toBeUndefined();
    expect(out.xp).toBe(15); // só 1 ciclo: 2 de Mana por ciclo
    expect(out.hp).toBeGreaterThanOrEqual(1);
    expect(out.notices[0].key).toBe('work.exhausted');
  });
});

describe('tiers de trabalho: Kaelis e Zarik (M-18)', () => {
  it('Kaelis: 45 XP por ciclo, 2–3 itens de 16 de ouro', () => {
    const r = oneCycle('Kaelis', 'minerios');
    expect(r.xp).toBe(45);
    expect(r.items).toBeGreaterThanOrEqual(2);
    expect(r.items).toBeLessThanOrEqual(5); // 2–3 base + até 2 de evento bom
    expect(r.item).toBe('minerio_de_mitril');
    expect(r.value).toBe(16);
    expect(r.mana).toBeGreaterThanOrEqual(280); // 300 − 5 por ciclo − até 15 de evento ruim
    expect(r.mana).toBeLessThanOrEqual(295);
  });
  it('Zarik: 110 XP por ciclo, 3–4 itens de 45 de ouro', () => {
    const r = oneCycle('Zarik', 'minerios');
    expect(r.xp).toBe(110);
    expect(r.items).toBeGreaterThanOrEqual(3);
    expect(r.items).toBeLessThanOrEqual(6); // 3–4 base + até 2 de evento bom
    expect(r.item).toBe('minerio_de_orichalcum');
    expect(r.value).toBe(45);
    expect(r.mana).toBeGreaterThanOrEqual(275); // 300 − 10 por ciclo − até 15 de evento ruim
    expect(r.mana).toBeLessThanOrEqual(290);
  });
  it('Verena (base de comparação): 15 XP, 1–2 itens de 5 de ouro', () => {
    const r = oneCycle('Verena', 'flores');
    expect(r.xp).toBe(15);
    expect(r.items).toBeGreaterThanOrEqual(1);
    expect(r.items).toBeLessThanOrEqual(4); // 1–2 base + até 2 de evento bom
    expect(r.item).toBe('flor_de_orvalho');
    expect(r.value).toBe(5);
  });
});

describe('guardas de startWork (M-18)', () => {
  it('já trabalhando recusa', () => {
    const c = startWork(hero(), 'flores', 15, 1000);
    expect(() => startWork(c, 'flores', 15, 1000)).toThrow('Você já está trabalhando.');
  });
  it('Mana insuficiente para um ciclo recusa', () => {
    expect(() => startWork({ ...hero(), mana: 1 }, 'flores', 15, 1000)).toThrow('Mana insuficiente para um ciclo de trabalho.');
  });
  it('duração trava em 360 minutos (6 h)', () => {
    expect(startWork(hero(), 'flores', 999, 1000).idle?.duration).toBe(360);
    expect(finishWork(startWork(hero(), 'flores', 999, 1000), 1000 + CYCLE_MS * 100).idle).toBeUndefined();
  });
});
