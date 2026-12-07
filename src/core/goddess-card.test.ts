// Carta da Deusa na criação de personagem (pedido do Pablo, 07/12/2026):
// o retrato da Deusa no passo 3 ("O Bônus da Deusa") é clicável e abre
// um modal com a lore (morte por engano, pedido de desculpas, renascimento
// em Eloria, bênção e a missão contra o Lorde Demônio) e, no final, as
// 3 bênçãos com nome e descrição. A dica abaixo do retrato convida o toque.
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { setLanguage } from './i18n';
import { page, type UiState } from '../ui/views';

const ui = (modal = ''): UiState => ({
  lineage: { heroes: [] }, page: 'personagem', dark: false, toast: '', modal, filter: '', deckFilter: '',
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

const LORE: Record<string, { title: string; hint: string; p1: string; p2: string; p3: string; boons: [string, string][] }> = {
  'pt-BR': {
    title: 'A Deusa da Luz', hint: 'Toque para conhecer a Deusa',
    p1: 'Você morreu por engano. Um erro no Livro dos Destinos',
    p2: 'derrotar o Lorde Demônio e devolver a luz a Eloria',
    p3: 'A escolha é sua. A bênção também.',
    boons: [['A Riqueza', '+15% de chance de drops'], ['O Poder Divino', '+15% de dano real'], ['O Trabalhador', '+15% de itens na coleta']],
  },
  en: {
    title: 'The Goddess of Light', hint: 'Tap to meet the Goddess',
    p1: 'You died by mistake. An error in the Book of Fates',
    p2: 'defeat the Demon Lord and bring light back to Eloria',
    p3: 'The choice is yours. So is the blessing.',
    boons: [['Wealth', '+15% monster drop chance'], ['Divine Power', '+15% true damage'], ['The Worker', '+15% items when gathering']],
  },
  es: {
    title: 'La Diosa de la Luz', hint: 'Toca para conocer a la Diosa',
    p1: 'Moriste por error. Un error en el Libro de los Destinos',
    p2: 'derrotar al Señor Demonio y devolver la luz a Eloria',
    p3: 'La elección es tuya. La bendición también.',
    boons: [['La Riqueza', '+15% de probabilidad de botín'], ['El Poder Divino', '+15% de daño real'], ['El Trabajador', '+15% de objetos al recolectar']],
  },
};

describe('carta da Deusa na criação de personagem', () => {
  it('o retrato é um botão clicável (não submit) com a dica abaixo dele', () => {
    const html = page(null, ui());
    expect(html).toContain('<button type="button" class="goddess-btn" data-modal="goddess"');
    expect(html).toContain('/art/IMG_GODDESS_PORTRAIT.webp');
    expect(html).toContain('Toque para conhecer a Deusa');
    // Dentro do formulário de criação: não pode ser submit, senão criaria o herói.
    expect(html).not.toContain('data-modal="goddess" type="submit"');
  });

  for (const lang of ['pt-BR', 'en', 'es'] as const) {
    it(`o modal mostra título, os 3 parágrafos da lore e as 3 bênçãos em ${lang}`, () => {
      setLanguage(lang);
      const expected = LORE[lang];
      const html = page(null, ui('goddess'));
      expect(html).toContain(expected.title);
      expect(html).toContain(expected.p1);
      expect(html).toContain(expected.p2);
      expect(html).toContain(expected.p3);
      expect(html).toContain('/art/IMG_GODDESS_PORTRAIT.webp');
      for (const [name, desc] of expected.boons) {
        expect(html).toContain(name);
        expect(html).toContain(desc);
      }
      for (const img of ['IMG_BOON_WEALTH', 'IMG_BOON_DIVINE_POWER', 'IMG_BOON_WORKER']) {
        expect(html).toContain(`/art/${img}.webp`);
      }
      // O modal fecha pelo × como os demais.
      expect(html).toContain('data-close');
      // Nenhuma chave vazando no modal em EN/ES.
      if (lang !== 'pt-BR') expect(html).not.toMatch(/ui\.[a-z._]+|core\.[a-z._]+/);
    });
  }
});
