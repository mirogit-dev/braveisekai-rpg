// Versão do GDD exibida no rodapé e na topbar (0.6.43, pedido do Pablo —
// "mostre sempre a versão do GDD"): o rodapé mostra "BETA 0.7 · rev. 0.6.43
// · ..." nos 3 idiomas e a topbar mostra "BETA 0.7 · rev. 0.6.43" (no
// celular só "rev. 0.6.43", pelo CSS). Sem chave i18n nova: "rev." é igual
// nos 3 idiomas e VERSION/GDD_REVISION são constantes.
import { describe, it, expect, afterEach } from 'vitest';
import { setLanguage, t } from './i18n';
import { GDD_REVISION, VERSION } from './version';
import { page, type UiState } from '../ui/views';

const ui = (pageName: string): UiState => ({
  lineage: { heroes: [] }, page: pageName, theme: 'rebirth', toast: '', modal: '', filter: '', deckFilter: 'livres',
});

afterEach(() => { setLanguage('pt-BR'); });

describe('versão do GDD no rodapé e na topbar', () => {
  it('GDD_REVISION é 0.6.43 e VERSION segue BETA 0.7', () => {
    expect(VERSION).toBe('BETA 0.7');
    expect(GDD_REVISION).toBe('0.6.43');
  });

  it('o rodapé exibe a revisão do GDD nos 3 idiomas', () => {
    for (const lang of ['pt-BR', 'en', 'es'] as const) {
      setLanguage(lang);
      const html = page(null, ui('personagem'));
      expect(html).toContain(t('ui.footer', { version: VERSION, revision: GDD_REVISION }));
      expect(html).toContain('rev. 0.6.43');
    }
  });

  it('a topbar exibe a revisão do GDD nos 3 idiomas', () => {
    for (const lang of ['pt-BR', 'en', 'es'] as const) {
      setLanguage(lang);
      const html = page(null, ui('personagem'));
      // "BETA 0.7 · " vai num span próprio (topbar-ver) para sumir no celular.
      expect(html).toContain('class="topbar-ver"');
      expect(html).toContain(`rev. ${GDD_REVISION}`);
    }
  });
});
