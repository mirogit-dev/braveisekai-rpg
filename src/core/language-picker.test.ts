// Seletor de idioma na criação de personagem (pedido do Pablo, 07/12/2026):
// o seletor estava escondido num <select> dentro de Ajustes. Agora é um
// controle segmentado visível (Português / English / Español), logo abaixo do
// banner da criação, e o mesmo componente em Ajustes — trocar o idioma
// redesenha a tela no novo idioma na hora.
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { setLanguage } from './i18n';
import { page, type UiState } from '../ui/views';

const ui = (modal = ''): UiState => ({
  lineage: { heroes: [] }, page: 'personagem', theme: 'rebirth', toast: '', modal, filter: '', deckFilter: '',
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

describe('seletor de idioma na criação de personagem', () => {
  it('a criação mostra os 3 idiomas, com o atual marcado', () => {
    const html = page(null, ui());
    expect(html).toContain('data-language="pt-BR"');
    expect(html).toContain('data-language="en"');
    expect(html).toContain('data-language="es"');
    for (const label of ['Português', 'English', 'Español']) expect(html).toContain(label);
    expect(html).toContain('data-language="pt-BR" class="active"');
    expect(html).toContain('Idioma');
    // O <select> antigo sumiu: não há mais dois controles nem id duplicado.
    // (O <select> de sexo da criação continua existindo — é outro campo.)
    expect(html).not.toContain('language-select');
  });

  it('a criação mostra 6 avatares: os 3 originais + os 3 negros (M03/F03/N03)', () => {
    const html = page(null, ui());
    for (const id of ['avatar_01', 'avatar_02', 'avatar_03', 'avatar_07', 'avatar_08', 'avatar_09']) {
      expect(html).toContain(`value="${id}"`);
    }
    for (const img of ['IMG_AVATAR_GALLERY_M03', 'IMG_AVATAR_GALLERY_F03', 'IMG_AVATAR_GALLERY_N03']) {
      expect(html).toContain(`/art/${img}.webp`);
    }
    // 6 opções de avatar no passo 1 (grade de 3 colunas x 2 linhas).
    expect(html.match(/name="avatar"/g)).toHaveLength(6);
  });

  it('trocar o idioma redesenha a criação no novo idioma, com o ativo atualizado', () => {
    setLanguage('en');
    const htmlEn = page(null, ui());
    expect(htmlEn).toContain('You have been summoned!');
    expect(htmlEn).toContain('What would you like to be called in your new life?');
    expect(htmlEn).toContain('Choose your class');
    expect(htmlEn).toContain('Language');
    expect(htmlEn).toContain('data-language="en" class="active"');
    expect(htmlEn).not.toContain('data-language="pt-BR" class="active"');

    setLanguage('es');
    const htmlEs = page(null, ui());
    expect(htmlEs).toContain('¡Has sido invocado!');
    expect(htmlEs).toContain('Idioma');
    expect(htmlEs).toContain('data-language="es" class="active"');
    // Nenhuma chave vazando na criação em EN/ES.
    expect(htmlEn).not.toMatch(/ui\.[a-z._]+|core\.[a-z._]+/);
    expect(htmlEs).not.toMatch(/ui\.[a-z._]+|core\.[a-z._]+/);
  });

  it('Ajustes usa o mesmo controle segmentado, sem o <select> antigo', () => {
    const html = page(null, ui('settings'));
    expect(html).toContain('data-language="pt-BR"');
    expect(html).toContain('data-language="en"');
    expect(html).toContain('data-language="es"');
    expect(html).not.toContain('language-select');
  });
});
