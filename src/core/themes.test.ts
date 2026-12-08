// Temas temáticos (Beta 0.7, GDD 0.6.14): Caçador de Goblins, Renascimento
// e Aincrad substituem o claro/escuro. O jogador escolhe o tema na criação
// de personagem e pode trocar depois em Ajustes; a escolha vive só no
// localStorage (mesma chave de antes), sem mudança no save.
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { readFileSync } from 'node:fs';
import { setLanguage } from './i18n';
import { THEMES, THEME_KEY, isTheme, resolveTheme, readTheme, storeTheme } from './themes';
import { createCharacter } from './rules';
import { page, type UiState } from '../ui/views';

const ui = (theme: UiState['theme'] = 'rebirth', modal = ''): UiState => ({
  lineage: { heroes: [] }, page: 'personagem', theme, toast: '', modal, filter: '', deckFilter: '',
});

beforeEach(() => {
  const store = new Map<string, string>();
  vi.stubGlobal('localStorage', {
    getItem: (k: string) => store.get(k) ?? null,
    setItem: (k: string, v: string) => { store.set(k, v); },
    removeItem: (k: string) => { store.delete(k); },
  });
  setLanguage('pt-BR');
});
afterEach(() => { vi.unstubAllGlobals(); setLanguage('pt-BR'); });

describe('temas temáticos', () => {
  it('são exatamente 3 temas, com nome, descrição e swatch traduzidos', () => {
    expect(THEMES.map((t) => t.id)).toEqual(['goblin', 'rebirth', 'aincrad']);
    for (const t of THEMES) {
      expect(t.nameKey).toBe(`ui.theme.${t.id}.name`);
      expect(t.descKey).toBe(`ui.theme.${t.id}.desc`);
      expect(t.swatch).toMatch(/^linear-gradient\(135deg,#[0-9a-f]{6},#[0-9a-f]{6}\)$/);
    }
    expect(THEMES.find((t) => t.id === 'goblin')!.swatch).toContain('#a31621');
    expect(THEMES.find((t) => t.id === 'aincrad')!.swatch).toContain('#4dd0e1');
  });

  it('isTheme aceita só os 3 ids', () => {
    expect(isTheme('goblin')).toBe(true);
    expect(isTheme('rebirth')).toBe(true);
    expect(isTheme('aincrad')).toBe(true);
    expect(isTheme('dark')).toBe(false);
    expect(isTheme('light')).toBe(false);
    expect(isTheme('')).toBe(false);
    expect(isTheme(undefined)).toBe(false);
    expect(isTheme(42)).toBe(false);
  });

  it('resolveTheme mapeia o legado claro/escuro e o resto vira Renascimento', () => {
    expect(resolveTheme('goblin')).toBe('goblin');
    expect(resolveTheme('rebirth')).toBe('rebirth');
    expect(resolveTheme('aincrad')).toBe('aincrad');
    // Legado: quem tinha 'dark' guardado ganha o tema escuro, e 'light' o claro.
    expect(resolveTheme('dark')).toBe('goblin');
    expect(resolveTheme('light')).toBe('rebirth');
    expect(resolveTheme(undefined)).toBe('rebirth');
    expect(resolveTheme(null)).toBe('rebirth');
    expect(resolveTheme('')).toBe('rebirth');
    expect(resolveTheme('qualquer-coisa')).toBe('rebirth');
  });

  it('readTheme/storeTheme persistem na mesma chave de antes', () => {
    expect(readTheme()).toBe('rebirth');
    storeTheme('aincrad');
    expect(localStorage.getItem(THEME_KEY)).toBe('aincrad');
    expect(readTheme()).toBe('aincrad');
    // Valor legado guardado por outra aba/versão resolve na leitura.
    localStorage.setItem(THEME_KEY, 'dark');
    expect(readTheme()).toBe('goblin');
  });
});

describe('seletor de tema na criação e em Ajustes', () => {
  it('a criação mostra os 3 temas num seletor compacto, sem a descrição', () => {
    const html = page(null, ui('goblin'));
    expect(html).toContain('class="prefs-bar"');
    for (const id of ['goblin', 'rebirth', 'aincrad']) expect(html).toContain(`data-theme="${id}"`);
    expect(html).toContain('data-theme="goblin" class="active"');
    expect(html).not.toContain('data-theme="rebirth" class="active"');
    // Rótulo curto e ponto de cor por tema; o título longo fica só no aria-label.
    expect(html).toContain('<label>Tema</label>');
    expect(html).toContain('aria-label="Escolha o clima da sua jornada"');
    expect(html).toContain('class="dot"');
    expect(html).toContain('linear-gradient(135deg,#5a4a33,#a31621)');
    expect(html).toContain('Caçador de Goblins');
    expect(html).toContain('Renascimento');
    expect(html).toContain('Aincrad');
    // Compacto: a descrição do tema ativo não é renderizada na criação.
    expect(html).not.toContain('Escuro, aço e couro — vermelho sangue.');
    expect(html).not.toContain('Claro e luminoso, como uma nova vida.');
    // O botão sol/lua sumiu: não há mais alternância claro/escuro.
    expect(html).not.toContain('data-action="theme"');
    expect(html).not.toContain('Alternar tema');
  });

  it('Ajustes mostra o mesmo seletor, completo, com o tema ativo marcado', () => {
    const c = createCharacter({ name: 'Teste', sex: 'Outros', avatar: 'avatar_01', gameClass: 'physical', goddessBonus: 'worker' });
    const html = page(c, ui('aincrad', 'settings'));
    expect(html).toContain('Ajustes');
    for (const id of ['goblin', 'rebirth', 'aincrad']) expect(html).toContain(`data-theme="${id}"`);
    expect(html).toContain('data-theme="aincrad" class="active"');
    // Modo completo: título longo como rótulo e a descrição do tema ativo.
    expect(html).toContain('<label>Escolha o clima da sua jornada</label>');
    expect(html).toContain('Azul-aço e ciano, o castelo flutuante.');
    expect(html).not.toContain('data-action="theme"');
  });

  it('o passo 1 é a frase isekai nos 3 idiomas', () => {
    const expected = {
      'pt-BR': '1. Como deseja se chamar em sua nova vida?',
      en: '1. What would you like to be called in your new life?',
      es: '1. ¿Cómo deseas que te llamen en tu nueva vida?',
    } as const;
    for (const [lang, phrase] of Object.entries(expected)) {
      setLanguage(lang as keyof typeof expected);
      const html = page(null, ui());
      expect(html).toContain(phrase);
      expect(html).not.toContain('Who are you?');
      expect(html).not.toContain('Quem é você?');
      expect(html).not.toContain('¿Quién eres?');
    }
  });

  it('o seletor traduz nos 3 idiomas', () => {
    const c = createCharacter({ name: 'Teste', sex: 'Outros', avatar: 'avatar_01', gameClass: 'physical', goddessBonus: 'worker' });
    setLanguage('en');
    const enHtml = page(null, ui('rebirth'));
    // Na criação o título longo fica só no aria-label e o rótulo é "Theme".
    expect(enHtml).toContain('aria-label="Choose the mood of your journey"');
    expect(enHtml).toContain('<label>Theme</label>');
    expect(enHtml).toContain('Goblin Slayer');
    expect(enHtml).toContain('Reincarnation');
    // Compacto: a descrição não aparece na criação, só em Ajustes.
    expect(enHtml).not.toContain('Bright and hopeful, like a new life.');
    expect(page(c, ui('rebirth', 'settings'))).toContain('Bright and hopeful, like a new life.');
    setLanguage('es');
    const esHtml = page(null, ui('rebirth'));
    expect(esHtml).toContain('aria-label="Elige el ambiente de tu viaje"');
    expect(esHtml).toContain('<label>Tema</label>');
    expect(esHtml).toContain('Cazador de Goblins');
    expect(esHtml).toContain('Renacimiento');
    expect(esHtml).not.toContain('Claro y luminoso, como una nueva vida.');
    expect(page(c, ui('rebirth', 'settings'))).toContain('Claro y luminoso, como una nueva vida.');
  });
});

describe('brilho da Deusa no lugar da aura', () => {
  it('o CSS não tem mais a aura dourada e tem o brilho diagonal', () => {
    const css = readFileSync(new URL('../style.css', import.meta.url), 'utf8');
    expect(css).not.toContain('goddess-glow');
    expect(css).not.toContain('#ffd97a');
    expect(css).not.toContain('#fff0b3');
    expect(css).not.toContain('#e8418b40');
    // Comparação sem espaços: uma reformatada do CSS não deve quebrar a trava.
    const flat = css.replace(/\s+/g, '');
    expect(flat).toContain('@keyframesgoddess-shine');
    expect(flat).toContain('.art.goddess::after,.art.goddess-banner::after');
    // A moldura e o brilho seguem a cor do tema, e o cartão selecionado também.
    expect(flat).toContain('color-mix(insrgb,var(--gold)55%,transparent)');
    expect(flat).toContain('color-mix(insrgb,var(--pink)25%,transparent)');
  });
});
