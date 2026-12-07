// Troca de avatar por nível (pacotes de avatar, Beta 0.7): faixas de 10 níveis
// comprimidas porque o nível máximo do jogo é 100 (teto em addXp).
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { AVATAR_TIERS, ALL_AVATAR_IDS, isAvatarUnlocked, requiredLevelForAvatar, unlockedAvatarIds } from './avatar-tiers';
import { AVATARS, page, type UiState } from '../ui/views';
import { createCharacter } from '../core/rules';
import { setLanguage } from '../core/i18n';

describe('faixas de desbloqueio de avatar', () => {
  it('fronteiras exatas: 9 só tem 01–03, 10 soma 04–06, 100 soma 31', () => {
    expect(unlockedAvatarIds(0)).toEqual(['avatar_01', 'avatar_02', 'avatar_03']);
    expect(unlockedAvatarIds(9)).toEqual(['avatar_01', 'avatar_02', 'avatar_03']);
    expect(unlockedAvatarIds(10)).toEqual(['avatar_01', 'avatar_02', 'avatar_03', 'avatar_04', 'avatar_05', 'avatar_06']);
    expect(unlockedAvatarIds(19)).toHaveLength(6);
    expect(unlockedAvatarIds(20)).toHaveLength(9);
    expect(unlockedAvatarIds(29)).toHaveLength(9);
    expect(unlockedAvatarIds(30)).toHaveLength(12);
    expect(unlockedAvatarIds(99)).toHaveLength(30);
    expect(unlockedAvatarIds(100)).toHaveLength(31);
    expect(unlockedAvatarIds(100)).toContain('avatar_31');
  });
  it('nível exigido por avatar', () => {
    expect(requiredLevelForAvatar('avatar_01')).toBe(0);
    expect(requiredLevelForAvatar('avatar_04')).toBe(10);
    expect(requiredLevelForAvatar('avatar_07')).toBe(20);
    expect(requiredLevelForAvatar('avatar_10')).toBe(30);
    expect(requiredLevelForAvatar('avatar_13')).toBe(40);
    expect(requiredLevelForAvatar('avatar_16')).toBe(50);
    expect(requiredLevelForAvatar('avatar_19')).toBe(60);
    expect(requiredLevelForAvatar('avatar_22')).toBe(70);
    expect(requiredLevelForAvatar('avatar_25')).toBe(80);
    expect(requiredLevelForAvatar('avatar_28')).toBe(90);
    expect(requiredLevelForAvatar('avatar_31')).toBe(100);
  });
  it('isAvatarUnlocked respeita a fronteira', () => {
    expect(isAvatarUnlocked('avatar_04', 9)).toBe(false);
    expect(isAvatarUnlocked('avatar_04', 10)).toBe(true);
    expect(isAvatarUnlocked('avatar_31', 99)).toBe(false);
    expect(isAvatarUnlocked('avatar_31', 100)).toBe(true);
  });
  it('31 avatares, sem repetição, em ordem de desbloqueio', () => {
    expect(ALL_AVATAR_IDS).toHaveLength(31);
    expect(new Set(ALL_AVATAR_IDS).size).toBe(31);
    expect(AVATAR_TIERS.flatMap((t) => t.ids)).toEqual(ALL_AVATAR_IDS);
  });
  it('AVATARS cobre exatamente os 31 ids, na mesma ordem', () => {
    expect(AVATARS.map((a) => a.id)).toEqual(ALL_AVATAR_IDS);
  });
});

describe('ficha do herói: seção de troca de avatar', () => {
  const heroAt = (level: number) => ({ ...createCharacter({ name: 'Teste', sex: 'Outros', avatar: 'avatar_01', gameClass: 'physical', goddessBonus: 'worker' }), level });
  const ui: UiState = { lineage: { heroes: [] }, page: 'personagem', dark: false, toast: '', modal: '', filter: '', deckFilter: '' };
  beforeEach(() => setLanguage('pt-BR'));
  afterEach(() => { vi.unstubAllGlobals(); setLanguage('pt-BR'); });

  it('Nv. 1: mostra a seção, marca o atual e trava o resto com o nível exigido', () => {
    const html = page(heroAt(1), ui);
    expect(html).toContain('Trocar avatar');
    expect(html).toContain('Atual');
    expect(html).toContain('Desbloqueia no Nv. 10');
    expect(html).toContain('Desbloqueia no Nv. 100');
    expect(html).toContain('data-avatar="avatar_02"');
    expect(html).not.toContain('data-avatar="avatar_04"');
  });
  it('Nv. 100: todos desbloqueados, nenhum travado', () => {
    const html = page(heroAt(100), ui);
    expect(html).toContain('data-avatar="avatar_31"');
    expect(html).not.toContain('Desbloqueia no Nv.');
  });
  it('criação de personagem continua mostrando só os 3 iniciais', () => {
    const html = page(null, { ...ui, page: 'personagem' });
    const picks = [...html.matchAll(/name="avatar" value="(avatar_\d+)"/g)].map((m) => m[1]);
    expect(picks).toEqual(['avatar_01', 'avatar_02', 'avatar_03']);
  });
});
