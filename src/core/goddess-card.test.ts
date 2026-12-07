// Carta da Deusa na criação de personagem (pedido do Pablo, 07/12/2026):
// o retrato da Deusa no passo 3 ("O Bônus da Deusa") volta grande, como
// antes da PR #17, com brilho celestial — a PR #17 o tinha enrolado num
// <button>, e o navegador encolheu a imagem (o <img> absoluto não dá
// tamanho ao <div> dentro do botão). Abaixo do retrato, um botão
// "Fale com a Deusa" abre o modal, que agora mostra o banner
// IMG_GODDESS_BANNER + a lore (morte por engano, pedido de desculpas,
// renascimento em Eloria, bênção e a missão contra o Lorde Demônio).
// As bênçãos NÃO aparecem mais no modal: a tela anterior já as explica.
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

const LORE: Record<string, { title: string; talk: string; p1: string; p2: string; p3: string }> = {
  'pt-BR': {
    title: 'A Deusa da Luz', talk: 'Fale com a Deusa',
    p1: 'Você morreu por engano. Um erro no Livro dos Destinos',
    p2: 'derrotar o Lorde Demônio e devolver a luz a Eloria',
    p3: 'A escolha é sua. A bênção também.',
  },
  en: {
    title: 'The Goddess of Light', talk: 'Talk to the Goddess',
    p1: 'You died by mistake. An error in the Book of Fates',
    p2: 'defeat the Demon Lord and bring light back to Eloria',
    p3: 'The choice is yours. So is the blessing.',
  },
  es: {
    title: 'La Diosa de la Luz', talk: 'Habla con la Diosa',
    p1: 'Moriste por error. Un error en el Libro de los Destinos',
    p2: 'derrotar al Señor Demonio y devolver la luz a Eloria',
    p3: 'La elección es tuya. La bendición también.',
  },
};

describe('carta da Deusa na criação de personagem', () => {
  it('o retrato é uma imagem solta (não um botão) e o botão "Fale com a Deusa" abre o modal', () => {
    const html = page(null, ui());
    expect(html).toContain('/art/IMG_GODDESS_PORTRAIT.webp');
    // O retrato não pode estar dentro de um <button>: o botão encolhe a imagem.
    expect(html).not.toContain('goddess-btn');
    expect(html).not.toContain('Toque para conhecer a Deusa');
    expect(html).toContain('<button type="button" class="btn primary" data-modal="goddess">Fale com a Deusa</button>');
    // Dentro do formulário de criação: não pode ser submit, senão criaria o herói.
    expect(html).not.toContain('data-modal="goddess" type="submit"');
  });

  for (const lang of ['pt-BR', 'en', 'es'] as const) {
    it(`o modal mostra o banner, título e os 3 parágrafos da lore em ${lang} — sem as bênçãos`, () => {
      setLanguage(lang);
      const expected = LORE[lang];
      const html = page(null, ui('goddess'));
      expect(html).toContain(expected.title);
      expect(html).toContain(expected.p1);
      expect(html).toContain(expected.p2);
      expect(html).toContain(expected.p3);
      expect(html).toContain('/art/IMG_GODDESS_BANNER.webp');
      // As bênçãos ficam só na tela anterior: o modal não as repete.
      // (A página atrás do modal ainda as mostra no passo 3, por isso
      // o recorte é só o modal, a partir do backdrop.)
      const modal = html.slice(html.indexOf('<div class="backdrop">'));
      for (const img of ['IMG_BOON_WEALTH', 'IMG_BOON_DIVINE_POWER', 'IMG_BOON_WORKER']) {
        expect(modal).not.toContain(`/art/${img}.webp`);
      }
      // O modal fecha pelo × como os demais.
      expect(html).toContain('data-close');
      // Nenhuma chave vazando no modal em EN/ES.
      if (lang !== 'pt-BR') expect(html).not.toMatch(/ui\.[a-z._]+|core\.[a-z._]+/);
    });

    it(`o botão "Fale com a Deusa" aparece em ${lang}`, () => {
      setLanguage(lang);
      expect(page(null, ui())).toContain(LORE[lang].talk);
    });
  }
});
