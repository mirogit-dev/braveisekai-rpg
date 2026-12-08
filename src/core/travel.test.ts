// Travas de viagem (A-08) — achados da auditoria.
import { describe, it, expect } from 'vitest';
import { createCharacter, travelBlock } from './rules';

const hero = () => createCharacter({ name: 'Teste', sex: 'Outros', avatar: 'avatar_01', gameClass: 'physical', goddessBonus: 'worker' });

describe('travelBlock (A-08)', () => {
  it('Verena é livre desde o nível 1', () => {
    expect(travelBlock({ ...hero(), city: 'Verena' }, 'Kaelis')).toBe('Requer nível 36.');
    expect(travelBlock({ ...hero(), city: 'Verena' }, 'Verena')).toBe('');
  });
  it('Kaelis exige nível 36', () => {
    expect(travelBlock({ ...hero(), level: 35 }, 'Kaelis')).toBe('Requer nível 36.');
    expect(travelBlock({ ...hero(), level: 36 }, 'Kaelis')).toBe('');
  });
  it('Zarik exige nível 71 e Rank A ou S', () => {
    const c = { ...hero(), level: 71, guildRank: 'B' as const };
    expect(travelBlock({ ...hero(), level: 70, guildRank: 'A' }, 'Zarik')).toBe('Requer nível 71.');
    expect(travelBlock(c, 'Zarik')).toBe('Requer Rank A na Guilda.');
    expect(travelBlock({ ...c, guildRank: 'F' }, 'Zarik')).toBe('Requer Rank A na Guilda.');
    expect(travelBlock({ ...c, guildRank: 'A' }, 'Zarik')).toBe('');
    expect(travelBlock({ ...c, guildRank: 'S' }, 'Zarik')).toBe('');
  });
  it('trabalhando, a trava de viagem é o trabalho em andamento', () => {
    const c = { ...hero(), idle: { profession: 'flores' as const, city: 'Verena' as const, startedAt: 0, duration: 15 } };
    expect(travelBlock(c, 'Kaelis')).toBe('Encerre o trabalho antes de viajar.');
  });
});
