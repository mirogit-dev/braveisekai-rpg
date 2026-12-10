// Skins das Waifus (GDD 0.6.36, pedido do Pablo — protótipo "Companheiras
// e Skins" aprovado): catálogo, missões da Guilda (aceitar, progresso,
// concluir), equipamento, save (round-trip e migração) e telas (lista,
// detalhe, Pessoas na Guilda, chip da arena).
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { addCardToDeck, createCharacter } from './rules';
import { register } from './guild';
import { loadSave, migrate, saveCharacter } from './save';
import { setLanguage, t } from './i18n';
import { SKIN_MISSIONS, SKINS, acceptSkinMission, completeSkinMission, equipSkin, isSkinMissionAccepted, isSkinUnlocked, missionById, recordSkinProgress, skinArtId, skinMissionProgress, skinsOf, waifuSkinArtId, waifuSkinOf } from './skins';
import { selectWaifu } from './waifus';
import { ART_READY } from '../data/art';
import { skinLore, skinMissionText, skinMissionTitle, skinName } from './data-names';
import { arena, page, type Replay, type UiState } from '../ui/views';

const hero = () => {
  let c = createCharacter({ name: 'Teste', sex: 'Outros', avatar: 'avatar_01', gameClass: 'physical', goddessBonus: 'worker' });
  for (const id of ['basic_01_strike', 'basic_02_guard', 'basic_03_aura', 'basic_04_heal_pot']) {
    c = { ...c, deck: addCardToDeck(c.deck, id, 0) };
  }
  return c;
};
const registered = () => register({ ...hero(), level: 1 });
const ui = (pageName: string, deckTab?: 'cards' | 'preparation' | 'companion', waifuDetail?: string, guildTab?: 'board' | 'people', waifuSkinPreview?: string): UiState => ({ lineage: { heroes: [] }, page: pageName, theme: 'rebirth', toast: '', modal: '', filter: '', deckFilter: '', deckTab, waifuDetail, guildTab, waifuSkinPreview });
const store = new Map<string, string>();
const withMina = () => selectWaifu(registered(), 'mina');
const accepted = (missionId: string) => acceptSkinMission(withMina(), missionId);
const start: Replay['start'] = [
  { name: 'Teste', maxHp: 100, maxMana: 100, hp: 100, mana: 100 },
  { name: 'Slime Azul', maxHp: 60, maxMana: 60, hp: 60, mana: 60 },
];
const replay = (over: Partial<Replay> = {}): Replay => ({
  monster: 'slime_azul', avatar: 'avatar_01', waifu: 'mina', summary: [], outcome: 'victory',
  frames: [{ turn: 1, side: 'player', text: 'T1 Teste: Golpe Básico — 10 de dano.', hp: [90, 50], mana: [90, 50] }], start, step: 1, ...over,
});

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

describe('catálogo e artes', () => {
  it('Mina e Elowen têm 4 skins cada (Padrão + 3); as outras 4 só a Padrão', () => {
    expect(skinsOf('mina').map((s) => s.id)).toEqual(['padrao', 'coelha', 'verao', 'samurai']);
    expect(skinsOf('elowen').map((s) => s.id)).toEqual(['padrao', 'verao', 'natal', 'cyberpunk']);
    for (const id of ['fenra', 'kassia', 'elara', 'brenna']) expect(skinsOf(id).map((s) => s.id)).toEqual(['padrao']);
    expect(Object.keys(SKINS)).toHaveLength(6);
  });

  it('as 6 missões existem, com dificuldade e objetivo mapeado (Fácil, Média, Difícil)', () => {
    expect(SKIN_MISSIONS).toHaveLength(6);
    expect(missionById('mina_coelha')).toMatchObject({ waifuId: 'mina', skinId: 'coelha', difficulty: 'easy', kind: 'wins', amount: 3 });
    expect(missionById('mina_verao')).toMatchObject({ waifuId: 'mina', skinId: 'verao', difficulty: 'medium', kind: 'wins_region', amount: 3, region: 'submap_01_emerald_fields' });
    expect(missionById('mina_samurai')).toMatchObject({ waifuId: 'mina', skinId: 'samurai', difficulty: 'hard', kind: 'boss', amount: 1 });
    expect(missionById('elowen_verao')).toMatchObject({ waifuId: 'elowen', skinId: 'verao', difficulty: 'easy', kind: 'wins', amount: 3 });
    expect(missionById('elowen_natal')).toMatchObject({ waifuId: 'elowen', skinId: 'natal', difficulty: 'medium', kind: 'wins_region', amount: 3, region: 'submap_02_whisper_woods' });
    expect(missionById('elowen_cyberpunk')).toMatchObject({ waifuId: 'elowen', skinId: 'cyberpunk', difficulty: 'hard', kind: 'boss', amount: 1 });
  });

  it('a arte da skin segue o padrão IMG_WAIFU_<WAIFU>_SKIN_<SUFIXO>; as 6 novas estão em ART_READY', () => {
    expect(skinArtId('mina', 'padrao')).toBe('IMG_WAIFU_MINA');
    expect(skinArtId('mina', 'coelha')).toBe('IMG_WAIFU_MINA_SKIN_COELHA');
    expect(skinArtId('mina', 'verao')).toBe('IMG_WAIFU_MINA_SKIN_VERAO');
    expect(skinArtId('mina', 'samurai')).toBe('IMG_WAIFU_MINA_SKIN_SAMURAI');
    expect(skinArtId('elowen', 'verao')).toBe('IMG_WAIFU_ELOWEN_SKIN_VERAO');
    expect(skinArtId('elowen', 'natal')).toBe('IMG_WAIFU_ELOWEN_SKIN_NATAL');
    expect(skinArtId('elowen', 'cyberpunk')).toBe('IMG_WAIFU_ELOWEN_SKIN_CYBERPUNK');
    for (const id of ['IMG_WAIFU_MINA_SKIN_COELHA', 'IMG_WAIFU_MINA_SKIN_SAMURAI', 'IMG_WAIFU_MINA_SKIN_VERAO', 'IMG_WAIFU_ELOWEN_SKIN_CYBERPUNK', 'IMG_WAIFU_ELOWEN_SKIN_NATAL', 'IMG_WAIFU_ELOWEN_SKIN_VERAO']) {
      expect(ART_READY).toContain(id);
    }
  });
});

describe('padrão e equipamento', () => {
  it('sem nada escolhido, a skin é a Padrão e ela já vem desbloqueada', () => {
    expect(waifuSkinOf(hero(), 'mina')).toBe('padrao');
    expect(waifuSkinOf(hero(), 'fenra')).toBe('padrao');
    expect(isSkinUnlocked(hero(), 'mina', 'padrao')).toBe(true);
    expect(isSkinUnlocked(hero(), 'mina', 'coelha')).toBe(false);
    expect(waifuSkinArtId(hero(), 'mina')).toBe('IMG_WAIFU_MINA');
  });

  it('equipar skin bloqueada ou inexistente lança erro traduzido', () => {
    expect(() => equipSkin(registered(), 'mina', 'coelha')).toThrow(t('core.error.skin_locked'));
    expect(() => equipSkin(registered(), 'mina', 'nao_existe')).toThrow(t('core.error.skin_unknown'));
    expect(() => equipSkin(registered(), 'fenra', 'coelha')).toThrow(t('core.error.skin_unknown'));
  });

  it('após desbloquear, equipar troca a arte; equipar a mesma não muda nada', () => {
    let c = accepted('mina_coelha');
    c = recordSkinProgress(c, 'slime_azul', true);
    c = recordSkinProgress(c, 'slime_azul', true);
    c = recordSkinProgress(c, 'slime_azul', true);
    c = completeSkinMission(c, 'mina_coelha');
    const equipped = equipSkin(c, 'mina', 'coelha');
    expect(waifuSkinOf(equipped, 'mina')).toBe('coelha');
    expect(waifuSkinArtId(equipped, 'mina')).toBe('IMG_WAIFU_MINA_SKIN_COELHA');
    expect(equipSkin(equipped, 'mina', 'coelha')).toBe(equipped);
    const back = equipSkin(equipped, 'mina', 'padrao');
    expect(waifuSkinOf(back, 'mina')).toBe('padrao');
    expect(waifuSkinArtId(back, 'mina')).toBe('IMG_WAIFU_MINA');
  });
});

describe('missões: aceitar, progresso e concluir', () => {
  it('aceitar exige Waifu desbloqueada; missão desconhecida lança erro', () => {
    expect(() => acceptSkinMission(hero(), 'elowen_verao')).toThrow(t('core.error.skin_mission_locked'));
    expect(() => acceptSkinMission(registered(), 'nao_existe')).toThrow(t('core.error.skin_unknown'));
    const c = acceptSkinMission(withMina(), 'mina_coelha');
    expect(isSkinMissionAccepted(c, 'mina_coelha')).toBe(true);
    expect(skinMissionProgress(c, 'mina_coelha')).toBe(0);
    expect(() => acceptSkinMission(c, 'mina_coelha')).toThrow(t('core.error.skin_mission_accepted'));
  });

  it('Fácil: 3 vitórias manuais com ela equipada; derrota não conta; outra companheira não conta', () => {
    let c = accepted('mina_coelha');
    expect(recordSkinProgress(c, 'slime_azul', false)).toBe(c);
    c = recordSkinProgress(c, 'slime_azul', true);
    expect(skinMissionProgress(c, 'mina_coelha')).toBe(1);
    const withElowen = selectWaifu(c, 'elowen');
    expect(recordSkinProgress(withElowen, 'slime_azul', true)).toBe(withElowen);
    c = recordSkinProgress(c, 'slime_azul', true);
    c = recordSkinProgress(c, 'slime_azul', true);
    expect(skinMissionProgress(c, 'mina_coelha')).toBe(3);
    // O progresso trava no alvo, mesmo com mais vitórias.
    expect(skinMissionProgress(recordSkinProgress(c, 'slime_azul', true), 'mina_coelha')).toBe(3);
  });

  it('Média: só vitórias na região da missão contam', () => {
    let c = accepted('mina_verao');
    c = recordSkinProgress(c, 'goblin_batedor', true);
    expect(skinMissionProgress(c, 'mina_verao')).toBe(0);
    c = recordSkinProgress(c, 'slime_azul', true);
    expect(skinMissionProgress(c, 'mina_verao')).toBe(1);
    let d = acceptSkinMission(selectWaifu(registered(), 'elowen'), 'elowen_natal');
    d = recordSkinProgress(d, 'slime_azul', true);
    expect(skinMissionProgress(d, 'elowen_natal')).toBe(0);
    d = recordSkinProgress(d, 'goblin_batedor', true);
    expect(skinMissionProgress(d, 'elowen_natal')).toBe(1);
  });

  it('Difícil: só chefe derrotado com ela equipada conta', () => {
    let c = accepted('mina_samurai');
    c = recordSkinProgress(c, 'slime_azul', true);
    expect(skinMissionProgress(c, 'mina_samurai')).toBe(0);
    c = recordSkinProgress(c, 'minotauro_de_pedra', true);
    expect(skinMissionProgress(c, 'mina_samurai')).toBe(1);
  });

  it('concluir antes do objetivo lança erro; concluir desbloqueia a skin e tira a missão do mapa', () => {
    let c = accepted('mina_coelha');
    expect(() => completeSkinMission(c, 'mina_coelha')).toThrow(t('core.error.skin_mission_not_done'));
    expect(() => completeSkinMission(registered(), 'mina_coelha')).toThrow(t('core.error.skin_mission_accepted'));
    c = recordSkinProgress(c, 'slime_azul', true);
    c = recordSkinProgress(c, 'slime_azul', true);
    c = recordSkinProgress(c, 'slime_azul', true);
    const done = completeSkinMission(c, 'mina_coelha');
    expect(isSkinUnlocked(done, 'mina', 'coelha')).toBe(true);
    expect(isSkinMissionAccepted(done, 'mina_coelha')).toBe(false);
    expect(done.waifuMissions).toBeUndefined();
    // A skin desbloqueada não aceita mais a missão.
    expect(() => acceptSkinMission(done, 'mina_coelha')).toThrow(t('core.error.skin_mission_accepted'));
  });
});

describe('save: round-trip, validação e migração', () => {
  it('saveCharacter → loadSave preserva skins desbloqueadas, equipada e missões aceitas', () => {
    let c = accepted('mina_coelha');
    c = recordSkinProgress(c, 'slime_azul', true);
    c = recordSkinProgress(c, 'slime_azul', true);
    c = recordSkinProgress(c, 'slime_azul', true);
    c = completeSkinMission(c, 'mina_coelha');
    c = equipSkin(c, 'mina', 'coelha');
    c = acceptSkinMission(c, 'mina_verao');
    saveCharacter(c);
    const loaded = loadSave()!;
    expect(loaded.character.waifuSkins).toEqual({ mina: ['coelha'] });
    expect(loaded.character.waifuSkin).toEqual({ mina: 'coelha' });
    expect(loaded.character.waifuMissions).toEqual({ mina_verao: 0 });
    expect(waifuSkinOf(loaded.character, 'mina')).toBe('coelha');
  });

  it('migrate descarta skin/missão desconhecida, "padrao" guardada e progresso acima do alvo', () => {
    const base = { version: 4, character: hero() };
    const m = migrate({
      ...base,
      character: {
        ...hero(),
        waifuSkins: { mina: ['coelha', 'nao_existe', 'padrao'], fenra: ['coelha'], nao_existe: ['coelha'] },
        waifuSkin: { mina: 'nao_existe', elowen: 'natal' },
        waifuMissions: { mina_coelha: 99, nao_existe: 2, elowen_verao: -1 },
      },
    }).character;
    expect(m.waifuSkins).toEqual({ mina: ['coelha'] });
    expect(m.waifuSkin).toEqual({ elowen: 'natal' });
    expect(m.waifuMissions).toEqual({ mina_coelha: 3, elowen_verao: 0 });
  });

  it('save antigo, sem os campos de skin, migra para a Padrão em tudo', () => {
    const m = migrate({ version: 4, character: hero() }).character;
    expect(m.waifuSkins).toBeUndefined();
    expect(m.waifuSkin).toBeUndefined();
    expect(m.waifuMissions).toBeUndefined();
    expect(waifuSkinOf(m, 'mina')).toBe('padrao');
    expect(waifuSkinArtId(m, 'elowen')).toBe('IMG_WAIFU_ELOWEN');
  });
});

describe('i18n e UI', () => {
  it('nomes, lores e missões traduzem nos 3 idiomas', () => {
    expect(skinName('mina', 'coelha')).toBe('Coelha para Dormir');
    expect(skinName('elowen', 'cyberpunk')).toBe('Cyberpunk Neon');
    expect(skinLore('mina', 'coelha')).toContain('pijama rosa de coelha');
    expect(skinMissionTitle('mina_coelha')).toBe('O Turno da Meia-Noite');
    expect(skinMissionText('mina_coelha')).toContain('Ervas do Amanhecer');
    expect(skinMissionTitle('elowen_cyberpunk')).toBe('Ecos de Neon');
    setLanguage('en');
    expect(skinName('mina', 'coelha')).toBe('Sleepy Bunny');
    expect(skinName('elowen', 'cyberpunk')).toBe('Cyberpunk Neon');
    expect(skinLore('mina', 'coelha')).toContain('bunny pajama');
    expect(skinMissionTitle('mina_coelha')).toBe('The Midnight Shift');
    expect(t('ui.skins.title')).toBe('Skins');
    setLanguage('es');
    expect(skinName('mina', 'coelha')).toBe('Conejita para Dormir');
    expect(skinName('elowen', 'cyberpunk')).toBe('Cyberpunk Neón');
    expect(skinMissionTitle('mina_coelha')).toBe('El Turno de Medianoche');
    expect(t('ui.skins.title')).toBe('Skins');
  });

  it('a lista mostra a skin equipada e o botão de detalhe em cada card', () => {
    const html = page(registered(), ui('deck', 'companion'));
    expect(html).toContain('Skin: Padrão');
    expect(html).toContain('data-waifu-detail="mina"');
    expect(html).toContain('data-waifu-detail="elowen"');
    expect(html).toContain('Toque numa companheira para abrir o detalhe dela');
  });

  it('o detalhe mostra a fileira de skins e a lore da Padrão em pré-visualização', () => {
    const html = page(registered(), ui('deck', 'companion', 'mina'));
    expect(html).toContain('Coelha para Dormir');
    expect(html).toContain('Samurai');
    expect(html).toContain('Verão 2026');
    expect(html).toContain('data-skin-preview="coelha"');
    expect(html).toContain('data-skin-preview="samurai"');
    expect(html).toContain('Skin muda só a imagem');
    expect(html).toContain('‹ Voltar às Companheiras');
    // A Padrão vem em pré-visualização: a lore dela aparece no detalhe.
    expect(html).toContain('uniforme preto de garçonete');
  });

  it('ao pré-visualizar uma skin bloqueada, o detalhe mostra a lore dela e o botão da missão', () => {
    const html = page(registered(), ui('deck', 'companion', 'mina', undefined, 'coelha'));
    expect(html).toContain('pijama rosa de coelha');
    expect(html).toContain('Ver missão na Guilda');
    expect(html).toContain('data-skin-preview="coelha"');
  });

  it('as outras 4 Waifus mostram que só Mina e Elowen têm skins por enquanto', () => {
    const html = page(registered(), ui('deck', 'companion', 'fenra'));
    expect(html).toContain('Nenhuma skin por enquanto');
    expect(html).toContain('as primeiras skins do jogo são da Mina e da Elowen');
    expect(html).not.toContain('data-skin-preview=');
  });

  it('a Guilda tem a aba Pessoas na Guilda com as NPCs e as 6 missões', () => {
    const board = page(registered(), ui('guilda'));
    expect(board).toContain('Quadro de Contratos');
    expect(board).toContain('data-guild-tab="people"');
    expect(board).not.toContain('O Turno da Meia-Noite');
    const people = page(registered(), ui('guilda', undefined, undefined, 'people'));
    expect(people).toContain('Pessoas na Guilda');
    expect(people).toContain('O Turno da Meia-Noite');
    expect(people).toContain('Segredos de Verão');
    expect(people).toContain('O Duelo das Cerejeiras');
    expect(people).toContain('A Folga da Guardiã');
    expect(people).toContain('A Noite das Luzes');
    expect(people).toContain('Ecos de Neon');
    expect(people).toContain('uniforme é disfarce');
    expect(people).toContain('Respira. A luta passa, você fica.');
    expect(people).toContain('Aceitar missão');
    expect(people).toContain('data-skin-mission-accept="mina_coelha"');
    expect(people).toContain('data-skin-mission-accept="elowen_cyberpunk"');
  });

  it('a missão aceita mostra o progresso; a concluída mostra o botão de ver a skin', () => {
    let c = accepted('mina_coelha');
    c = recordSkinProgress(c, 'slime_azul', true);
    const html = page(c, ui('guilda', undefined, undefined, 'people'));
    expect(html).toContain('1/3');
    expect(html).toContain('Concluir objetivo');
    expect(html).toContain('data-skin-mission-complete="mina_coelha"');
    let d = acceptSkinMission(selectWaifu(registered(), 'elowen'), 'elowen_verao');
    d = recordSkinProgress(d, 'slime_azul', true);
    d = recordSkinProgress(d, 'slime_azul', true);
    d = recordSkinProgress(d, 'slime_azul', true);
    d = completeSkinMission(d, 'elowen_verao');
    const done = page(d, ui('guilda', undefined, undefined, 'people'));
    expect(done).toContain('Concluída · skin desbloqueada!');
    expect(done).toContain('data-skin-view="elowen:verao"');
  });

  it('a skin equipada aparece no card da lista, no chip da arena e na intervenção', () => {
    let c = accepted('mina_coelha');
    c = recordSkinProgress(c, 'slime_azul', true);
    c = recordSkinProgress(c, 'slime_azul', true);
    c = recordSkinProgress(c, 'slime_azul', true);
    c = completeSkinMission(c, 'mina_coelha');
    c = equipSkin(c, 'mina', 'coelha');
    const list = page(c, ui('deck', 'companion'));
    expect(list).toContain('Skin: Coelha para Dormir');
    expect(list).toContain('/art/IMG_WAIFU_MINA_SKIN_COELHA.webp');
    const html = arena(replay({ waifuSkin: 'coelha' }));
    expect(html).toContain('/art/IMG_WAIFU_MINA_SKIN_COELHA.webp');
    const spot = arena(replay({ waifuSkin: 'coelha', frames: [{ turn: 1, side: 'player', waifu: 'mina', text: 'Mina intervém.', hp: [90, 50], mana: [90, 50] }] }));
    expect(spot).toContain('/art/IMG_WAIFU_MINA_SKIN_COELHA.webp');
  });
});
