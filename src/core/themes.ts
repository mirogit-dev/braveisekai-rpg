/**
 * Temas temáticos (Beta 0.7, GDD 0.6.14).
 *
 * Substituem o claro/escuro: cada tema é um nome com uma paleta própria
 * em `src/style.css` (`:root[data-theme=<id>]`), inspirado num anime —
 * Caçador de Goblins (Goblin Slayer), Renascimento (Mushoku Tensei) e
 * Aincrad (Sword Art Online). O jogador escolhe o tema na criação de
 * personagem e pode trocar depois em Ajustes; a escolha vive só no
 * `localStorage`, como o idioma antes do save — não entra no save e não
 * precisa de migração. Saves antigos que guardavam 'dark'/'light' na
 * mesma chave são mapeados para o tema equivalente.
 */
export type ThemeId = 'goblin' | 'rebirth' | 'aincrad';

export const THEMES: readonly { id: ThemeId; nameKey: string; descKey: string; swatch: string }[] = [
  { id: 'goblin', nameKey: 'ui.theme.goblin.name', descKey: 'ui.theme.goblin.desc', swatch: 'linear-gradient(135deg,#5a4a33,#a31621)' },
  { id: 'rebirth', nameKey: 'ui.theme.rebirth.name', descKey: 'ui.theme.rebirth.desc', swatch: 'linear-gradient(135deg,#6b46e5,#e8418b)' },
  { id: 'aincrad', nameKey: 'ui.theme.aincrad.name', descKey: 'ui.theme.aincrad.desc', swatch: 'linear-gradient(135deg,#2a6fdb,#4dd0e1)' },
];

export const THEME_KEY = 'brave-isekai-theme';

/** Tema padrão: Renascimento — a paleta clara que já era o `:root`. */
export const DEFAULT_THEME: ThemeId = 'rebirth';

export const isTheme = (v: unknown): v is ThemeId =>
  typeof v === 'string' && (THEMES as readonly { id: string }[]).some((t) => t.id === v);

/**
 * Resolve qualquer valor guardado para um tema válido. Legado do
 * claro/escuro: 'dark' vira Goblin Slayer (o tema escuro) e 'light'
 * vira Renascimento (o tema claro); qualquer outro valor vira o padrão.
 */
export const resolveTheme = (v: unknown): ThemeId => {
  if (isTheme(v)) return v;
  if (v === 'dark') return 'goblin';
  if (v === 'light') return 'rebirth';
  return DEFAULT_THEME;
};

export const readTheme = (): ThemeId => {
  try {
    return resolveTheme(localStorage.getItem(THEME_KEY));
  } catch {
    return DEFAULT_THEME;
  }
};

export const storeTheme = (theme: ThemeId) => {
  try {
    localStorage.setItem(THEME_KEY, theme);
  } catch {
    /* O tema não é essencial: sem ele, o jogo segue no padrão. */
  }
};
