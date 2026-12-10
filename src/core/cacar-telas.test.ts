// Caçar em telas (GDD 0.6.33): a caçada dividida em 3 telas — lista de
// regiões, monstros da região e preparação em tela cheia + confirmação.
// A postura saiu do topo da Caçar e vive na preparação; o painel de início
// da luta contínua (`fightSetupPanel`) e o `fightTarget` saíram.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createCharacter } from './rules';
import { REGIONS } from './monsters';
import { setLanguage, t } from './i18n';
import { page, regionLock, type UiState } from '../ui/views';
import { startContinuousFight } from './fightIdle';

const T0 = 1_700_000_000_000;
const hero = (over: Partial<ReturnType<typeof createCharacter>> = {}) => ({
  ...createCharacter({ name: 'Teste', sex: 'Outros', avatar: 'avatar_01', gameClass: 'physical', goddessBonus: 'worker' }),
  deck: Array(20).fill('basic_01_strike'), hp: 1200, maxHp: 1200, mana: 300, maxMana: 300, gold: 1000, ...over,
});
const ui = (pageName: string, hunt: Partial<Pick<UiState, 'huntRegion' | 'huntPrep' | 'huntConfirm'>> = {}): UiState => ({
  lineage: { heroes: [] }, page: pageName, theme: 'rebirth', toast: '', modal: '', filter: '', deckFilter: '', ...hunt,
});
const region = (id: string) => REGIONS.find((r) => r.id === id)!;

beforeEach(() => {
  setLanguage('pt-BR');
  const store = new Map<string, string>();
  vi.stubGlobal('localStorage', {
    getItem: (k: string) => store.get(k) ?? null,
    setItem: (k: string, v: string) => { store.set(k, v); },
    removeItem: (k: string) => { store.delete(k); },
  });
});
afterEach(() => { vi.unstubAllGlobals(); vi.restoreAllMocks(); setLanguage('pt-BR'); });

describe('regionLock: trava da região', () => {
  it('região da cidade e nível suficiente: sem trava', () => {
    expect(regionLock(hero({ level: 1 }), region('submap_01_emerald_fields'))).toBe('');
    expect(regionLock(hero({ level: 10 }), region('submap_02_whisper_woods'))).toBe('');
  });
  it('nível abaixo do mínimo: selo com min − 1 (regra antiga)', () => {
    expect(regionLock(hero({ level: 1 }), region('submap_02_whisper_woods'))).toBe('Nível 10');
    expect(regionLock(hero({ level: 9 }), region('submap_02_whisper_woods'))).toBe('Nível 10');
    expect(regionLock(hero({ level: 21 }), region('submap_03_ancient_ruins'))).toBe('Nível 22');
  });
  it('outra cidade: trava de viagem, mesmo com nível suficiente', () => {
    expect(regionLock(hero({ level: 100 }), region('submap_04_frost_pines'))).toBe('Viaje para Kaelis');
    expect(regionLock(hero({ level: 95, guildRank: 'B' }), region('submap_09_eclipse_citadel'))).toBe('Viaje para Zarik');
  });
});

describe('Tela 1 — lista de regiões (render)', () => {
  it('as 9 regiões, agrupadas por cidade, com faixa, nº de monstros e cadeado', () => {
    const html = page(hero({ level: 1 }), ui('cacar'));
    for (const name of ['Campos Esmeralda', 'Bosque das Sombras', 'Ruínas do Antigo Altar', 'Pinheiros Gélidos', 'Desfiladeiro do Vento', 'Mina Cristalina', 'Planície de Cinzas', 'Cratera de Drakkar', 'Cidadela do Eclipse']) expect(html).toContain(name);
    for (const city of ['Verena', 'Kaelis', 'Zarik']) expect(html).toContain(`<h3 class="city-group">${city}</h3>`);
    expect(html).toContain('Nv. 1–10 · 3 monstros');
    expect(html).toContain('data-hunt-region="submap_01_emerald_fields"');
    expect(html).toContain('Nível 10');
    expect(html).toContain('Viaje para Kaelis');
  });
  it('a lista não tem postura nem botões de monstro', () => {
    const html = page(hero(), ui('cacar'));
    expect(html).not.toContain('data-battle-posture');
    expect(html).not.toContain('data-prep-monster');
    expect(html).not.toContain('data-fight=');
  });
  it('com a sequência em andamento: o placar fica no topo da lista', () => {
    const f = startContinuousFight(hero(), 'slime_azul', 360, T0);
    const html = page(f, ui('cacar'));
    expect(html).toContain('Luta contínua em andamento');
    expect(html).toContain('data-action="stop-fight"');
    expect(html).toContain('Campos Esmeralda');
  });
});

describe('Tela 2 — monstros da região (render)', () => {
  it('só os monstros daquela região, com voltar e botões alinhados', () => {
    const html = page(hero(), ui('cacar', { huntRegion: 'submap_01_emerald_fields' }));
    expect(html).toContain('data-hunt-back="regions"');
    for (const s of ['Slime Azul', 'Coelho Chifrudo', 'Lobo Cinzento']) expect(html).toContain(s);
    expect(html).not.toContain('Goblin Batedor');
    expect(html).toContain('data-prep-monster="slime_azul"');
    expect(html).not.toContain('data-battle-posture');
  });
  it('região bloqueada por nível: prévia com arte, selo e sem botões', () => {
    const html = page(hero({ level: 1 }), ui('cacar', { huntRegion: 'submap_02_whisper_woods' }));
    expect(html).toContain('Goblin Batedor');
    expect(html).toContain('Nível 10');
    expect(html).not.toContain('data-prep-monster');
  });
  it('região de outra cidade: aviso de viagem com o botão para a cidade', () => {
    const html = page(hero({ level: 100 }), ui('cacar', { huntRegion: 'submap_04_frost_pines' }));
    expect(html).toContain('Você está em Verena. Viaje para Kaelis para caçar nesta região.');
    expect(html).toContain('data-page="cidade"');
    expect(html).not.toContain('data-prep-monster');
  });
});

describe('Tela 3 — preparação em tela cheia (render)', () => {
  it('contínua: reconhecimento, modo, duração, postura, presets, companheira e continuar', () => {
    const html = page(hero({ guildRank: 'F', waifu: 'mina' }), ui('cacar', { huntPrep: { monster: 'slime_azul', mode: 'continuous', duration: 360 } }));
    expect(html).toContain('Preparar luta');
    expect(html).toContain('<b>Slime Azul</b>');
    expect(html).toContain('Fraqueza: Terra');
    expect(html).toContain('Drop: Gel de Slime');
    expect(html).toContain('data-prep-mode="single"');
    expect(html).toContain('data-prep-mode="continuous"');
    expect(html).toContain('id="fight-duration"');
    expect(html).toContain('data-battle-posture="balanced"');
    expect(html).toContain('Presets de deck');
    expect(html).toContain('data-waifu="mina"');
    expect(html).toContain('data-waifu-remove="1"');
    expect(html).toContain('data-prep-continue="1"');
    expect(html).not.toContain('class="backdrop"');
  });
  it('a duração guardada na preparação vem marcada no select', () => {
    const html = page(hero(), ui('cacar', { huntPrep: { monster: 'slime_azul', mode: 'continuous', duration: 60 } }));
    expect(html).toContain('<option value="60" selected>');
  });
  it('chefe: sem modo contínuo e sem duração', () => {
    const html = page(hero({ level: 100 }), ui('cacar', { huntPrep: { monster: 'minotauro_de_pedra', mode: 'continuous', duration: 360 } }));
    expect(html).toContain('Luta única');
    expect(html).not.toContain('data-prep-mode="continuous"');
    expect(html).not.toContain('id="fight-duration"');
  });
  it('sem deck: o botão de continuar vem desabilitado com o motivo', () => {
    const html = page(hero({ deck: [] }), ui('cacar', { huntPrep: { monster: 'slime_azul', mode: 'single', duration: 360 } }));
    expect(html).toContain('data-prep-continue="1" disabled');
    expect(html).toContain('Equipe pelo menos 1 carta');
  });
  it('alvo desconhecido: volta para a lista de regiões', () => {
    const html = page(hero(), ui('cacar', { huntPrep: { monster: 'nao_existe', mode: 'single', duration: 360 } }));
    expect(html).toContain('Campos Esmeralda');
    expect(html).not.toContain('Preparar luta');
  });
});

describe('Confirmação (render)', () => {
  it('o resumo traz alvo, região, modo, postura, deck e companheira', () => {
    const html = page(hero({ guildRank: 'F', waifu: 'mina' }), ui('cacar', { huntPrep: { monster: 'slime_azul', mode: 'continuous', duration: 60 }, huntConfirm: true }));
    expect(html).toContain('Confirmar luta');
    expect(html).toContain('Slime Azul · Nv. 1');
    expect(html).toContain('Campos Esmeralda');
    expect(html).toContain('Luta contínua · 1 hora');
    expect(html).toContain('Equilibrado');
    expect(html).toContain('20/20 cartas');
    expect(html).toContain('Mina');
    expect(html).toContain('data-action="confirm-fight"');
    expect(html).toContain('Começar luta contínua');
    expect(html).toContain('data-prep-back="1"');
  });
  it('luta única sem companheira: "Nenhuma" e o botão Lutar', () => {
    const html = page(hero(), ui('cacar', { huntPrep: { monster: 'slime_azul', mode: 'single', duration: 360 }, huntConfirm: true }));
    expect(html).toContain('Luta única');
    expect(html).toContain('Nenhuma');
    expect(html).toContain('Lutar');
    expect(html).not.toContain('Começar luta contínua');
  });
});

describe('i18n das chaves novas', () => {
  it('as 18 chaves resolvem nos 3 idiomas', () => {
    const cases: [string, string, string, string][] = [
      ['ui.hunt.prep_title', 'Preparar luta', 'Prepare for battle', 'Preparar batalla'],
      ['ui.hunt.regions', 'Regiões', 'Regions', 'Regiones'],
      ['ui.hunt.back', 'Voltar', 'Back', 'Volver'],
      ['ui.hunt.travel_lock', 'Viaje para Kaelis', 'Travel to Kaelis', 'Viaja a Kaelis'],
      ['ui.hunt.prep_companion_none', 'Nenhuma', 'None', 'Ninguna'],
    ];
    for (const [key, pt, en, es] of cases) {
      setLanguage('pt-BR');
      expect(t(key, { city: 'Kaelis' })).toBe(pt);
      setLanguage('en');
      expect(t(key, { city: 'Kaelis' })).toBe(en);
      setLanguage('es');
      expect(t(key, { city: 'Kaelis' })).toBe(es);
    }
    setLanguage('pt-BR');
    expect(t('ui.hunt.travel_hint', { city: 'Verena', regionCity: 'Kaelis' })).toBe('Você está em Verena. Viaje para Kaelis para caçar nesta região.');
    setLanguage('en');
    expect(t('ui.hunt.travel_hint', { city: 'Verena', regionCity: 'Kaelis' })).toBe('You are in Verena. Travel to Kaelis to hunt in this region.');
    setLanguage('es');
    expect(t('ui.hunt.travel_hint', { city: 'Verena', regionCity: 'Kaelis' })).toBe('Estás en Verena. Viaja a Kaelis para cazar en esta región.');
  });
});
