import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { AVATARS, CREATION_AVATARS, avatarOf, isAvatarUnlocked, isKnownAvatar, requiredLevel, unlockedAvatars } from './avatars';
import { createCharacter } from './rules';
import { migrate } from './save';
import { page, type UiState } from '../ui/views';
import { setLanguage } from './i18n';

const ids = (level: number) => unlockedAvatars(level).map((a) => a.id);

describe('desbloqueio de avatares por nível (faixas de 10, teto 100)', () => {
  it('nível exigido por trio', () => {
    for (const id of ['avatar_01', 'avatar_02', 'avatar_03']) expect(requiredLevel(id)).toBe(0);
    for (const id of ['avatar_04', 'avatar_05', 'avatar_06']) expect(requiredLevel(id)).toBe(10);
    for (const id of ['avatar_07', 'avatar_08', 'avatar_09']) expect(requiredLevel(id)).toBe(20);
    for (const id of ['avatar_10', 'avatar_11', 'avatar_12']) expect(requiredLevel(id)).toBe(30);
    for (const id of ['avatar_13', 'avatar_14', 'avatar_15']) expect(requiredLevel(id)).toBe(40);
    for (const id of ['avatar_16', 'avatar_17', 'avatar_18']) expect(requiredLevel(id)).toBe(50);
    for (const id of ['avatar_19', 'avatar_20', 'avatar_21']) expect(requiredLevel(id)).toBe(60);
    for (const id of ['avatar_22', 'avatar_23', 'avatar_24']) expect(requiredLevel(id)).toBe(70);
    for (const id of ['avatar_25', 'avatar_26', 'avatar_27']) expect(requiredLevel(id)).toBe(80);
    for (const id of ['avatar_28', 'avatar_29', 'avatar_30']) expect(requiredLevel(id)).toBe(90);
    expect(requiredLevel('avatar_31')).toBe(100);
  });
  it('fronteiras exatas: 9/10, 19/20, 29/30, 39/40, 49/50, 59/60, 69/70, 79/80, 89/90, 99/100', () => {
    expect(isAvatarUnlocked('avatar_04', 9)).toBe(false);
    expect(isAvatarUnlocked('avatar_04', 10)).toBe(true);
    expect(isAvatarUnlocked('avatar_07', 19)).toBe(false);
    expect(isAvatarUnlocked('avatar_07', 20)).toBe(true);
    expect(isAvatarUnlocked('avatar_10', 29)).toBe(false);
    expect(isAvatarUnlocked('avatar_10', 30)).toBe(true);
    expect(isAvatarUnlocked('avatar_13', 39)).toBe(false);
    expect(isAvatarUnlocked('avatar_13', 40)).toBe(true);
    expect(isAvatarUnlocked('avatar_16', 49)).toBe(false);
    expect(isAvatarUnlocked('avatar_16', 50)).toBe(true);
    expect(isAvatarUnlocked('avatar_19', 59)).toBe(false);
    expect(isAvatarUnlocked('avatar_19', 60)).toBe(true);
    expect(isAvatarUnlocked('avatar_22', 69)).toBe(false);
    expect(isAvatarUnlocked('avatar_22', 70)).toBe(true);
    expect(isAvatarUnlocked('avatar_25', 79)).toBe(false);
    expect(isAvatarUnlocked('avatar_25', 80)).toBe(true);
    expect(isAvatarUnlocked('avatar_28', 89)).toBe(false);
    expect(isAvatarUnlocked('avatar_28', 90)).toBe(true);
    expect(isAvatarUnlocked('avatar_31', 99)).toBe(false);
    expect(isAvatarUnlocked('avatar_31', 100)).toBe(true);
    expect(isAvatarUnlocked('avatar_01', 0)).toBe(true);
  });
  it('conjuntos desbloqueados: 0, 10, 20, 30, 40, 50, 60, 70, 80, 90, 100', () => {
    expect(ids(0)).toEqual(['avatar_01', 'avatar_02', 'avatar_03']);
    expect(ids(9)).toHaveLength(3);
    expect(ids(10)).toHaveLength(6);
    expect(ids(19)).toHaveLength(6);
    expect(ids(20)).toHaveLength(9);
    expect(ids(29)).toHaveLength(9);
    expect(ids(30)).toHaveLength(12);
    expect(ids(39)).toHaveLength(12);
    expect(ids(40)).toHaveLength(15);
    expect(ids(49)).toHaveLength(15);
    expect(ids(50)).toHaveLength(18);
    expect(ids(59)).toHaveLength(18);
    expect(ids(60)).toHaveLength(21);
    expect(ids(69)).toHaveLength(21);
    expect(ids(70)).toHaveLength(24);
    expect(ids(79)).toHaveLength(24);
    expect(ids(80)).toHaveLength(27);
    expect(ids(89)).toHaveLength(27);
    expect(ids(90)).toHaveLength(30);
    expect(ids(99)).toHaveLength(30);
    expect(ids(100)).toEqual(AVATARS.map((a) => a.id));
    expect(ids(100)).toHaveLength(31);
  });
  it('31 avatares, sem repetição, em ordem de desbloqueio', () => {
    expect(AVATARS).toHaveLength(31);
    expect(new Set(AVATARS.map((a) => a.id)).size).toBe(31);
    expect(AVATARS.map((a) => a.requiredLevel)).toEqual([...AVATARS.map((a) => a.requiredLevel)].sort((a, b) => a - b));
  });
  it('avatarOf cai no M01 para ID desconhecido; resolve os 31 conhecidos', () => {
    expect(avatarOf('avatar_99')).toEqual(AVATARS[0]);
    expect(avatarOf('avatar_09').image).toBe('IMG_AVATAR_GALLERY_N03');
    expect(avatarOf('avatar_31').image).toBe('IMG_AVATAR_GALLERY_L01');
    expect(isKnownAvatar('avatar_05')).toBe(true);
    expect(isKnownAvatar('avatar_31')).toBe(true);
    expect(isKnownAvatar('avatar_99')).toBe(false);
    expect(isKnownAvatar(undefined)).toBe(false);
  });
  it('a criação de personagem oferece só os 3 originais', () => {
    expect(CREATION_AVATARS.map((a) => a.id)).toEqual(['avatar_01', 'avatar_02', 'avatar_03']);
  });
  it('o save normaliza avatar desconhecido para avatar_01', () => {
    const hero = createCharacter({ name: 'Teste', sex: 'Outros', avatar: 'avatar_01', gameClass: 'physical', goddessBonus: 'worker' });
    const bad = migrate({ version: 4, character: { ...hero, avatar: 'avatar_99' } });
    expect(bad.character.avatar).toBe('avatar_01');
    const good = migrate({ version: 4, character: { ...hero, avatar: 'avatar_07' } });
    expect(good.character.avatar).toBe('avatar_07');
    const legendary = migrate({ version: 4, character: { ...hero, avatar: 'avatar_31' } });
    expect(legendary.character.avatar).toBe('avatar_31');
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
    expect(html).toContain('Nv. 10');
    expect(html).toContain('Nv. 100');
    expect(html).toContain('data-avatar="avatar_02"');
    // Bloqueado continua clicável (o clique mostra o aviso) — tem data-avatar.
    expect(html).toContain('data-avatar="avatar_10"');
    expect(html).toContain('avatar-pick locked');
  });
  it('Nv. 100: todos desbloqueados, nenhum travado', () => {
    const html = page(heroAt(100), ui);
    expect(html).toContain('data-avatar="avatar_31"');
    expect(html).not.toContain('avatar-pick locked');
  });
  it('criação de personagem continua mostrando só os 3 iniciais', () => {
    const html = page(null, { ...ui, page: 'personagem' });
    const picks = [...html.matchAll(/name="avatar" value="(avatar_\d+)"/g)].map((m) => m[1]);
    expect(picks).toEqual(['avatar_01', 'avatar_02', 'avatar_03']);
  });
});
