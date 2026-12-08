// Cartas de lore dos 6 avatares da criação (pedido do Pablo, 07/12/2026):
// os rótulos genéricos repetidos (Aventureiro/Aventureira/Andarilho) viram
// nomes próprios (Ren, Aiko, Sora, Malik, Amara, Noa); o retrato de cada
// avatar é um botão clicável que abre um modal com o nome, o título,
// 2 parágrafos da lore (a vida no nosso mundo antes de renascer em Eloria)
// e o botão "Escolher este herói", que seleciona o avatar e fecha o modal.
// Cada avatar tem ainda um botão explícito "Conhecer o herói" (mesmo padrão
// do botão "Fale com a Deusa") que abre a mesma carta; a dica genérica
// abaixo da grade foi removida por redundância. O clique no retrato continua
// abrindo a carta também.
// O modal segue o padrão da carta da Deusa: fecha pelo × e por Escape.
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { readFileSync } from 'node:fs';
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

const NAMES: Record<string, string> = {
  avatar_01: 'Ren', avatar_02: 'Aiko', avatar_03: 'Sora',
  avatar_07: 'Malik', avatar_08: 'Amara', avatar_09: 'Noa',
};
const IMAGES: Record<string, string> = {
  avatar_01: 'IMG_AVATAR_GALLERY_M01', avatar_02: 'IMG_AVATAR_GALLERY_F01', avatar_03: 'IMG_AVATAR_GALLERY_N01',
  avatar_07: 'IMG_AVATAR_GALLERY_M03', avatar_08: 'IMG_AVATAR_GALLERY_F03', avatar_09: 'IMG_AVATAR_GALLERY_N03',
};
const CARDS: Record<string, Record<string, { title: string; p1: string; p2: string; choose: string; meet: string }>> = {
  'pt-BR': {
    avatar_01: { title: 'O Mensageiro Incansável', p1: 'Ren era entregador de bicicleta e nunca atrasava uma entrega, nem na chuva', p2: 'ele desviou da rota para salvar uma criança na rua', choose: 'Escolher este herói', meet: 'Conhecer o herói' },
    avatar_02: { title: 'A Guardiã da Noite', p1: 'Aiko era enfermeira do plantão da madrugada', p2: 'Depois de um plantão em que salvou três vidas', choose: 'Escolher este herói', meet: 'Conhecer o herói' },
    avatar_03: { title: 'O Observador das Estrelas', p1: 'Sora trabalhava numa biblioteca de dia e passava as noites olhando o céu', p2: 'Sora voltou para salvar os livros', choose: 'Escolher este herói', meet: 'Conhecer o herói' },
    avatar_07: { title: 'O Escudo dos Outros', p1: 'Malik era bombeiro: entrava primeiro e saía por último', p2: 'ele salvou uma família inteira antes que o teto cedesse', choose: 'Escolher este herói', meet: 'Conhecer o herói' },
    avatar_08: { title: 'A Mão que Alimenta', p1: 'Amara era chef de uma cozinha comunitária que alimentava o bairro inteiro', p2: 'ela morreu no caminho de uma entrega de marmitas', choose: 'Escolher este herói', meet: 'Conhecer o herói' },
    avatar_09: { title: 'A Melodia da Rua', p1: 'Noa era músico de rua e tocava para quem não podia pagar um show', p2: 'Noa protegeu seu violão e uma criança', choose: 'Escolher este herói', meet: 'Conhecer o herói' },
  },
  en: {
    avatar_01: { title: 'The Tireless Messenger', p1: 'Ren was a bicycle courier who never missed a delivery, not even in the rain', p2: 'he swerved off his route to save a child in the street', choose: 'Choose this hero', meet: 'Meet the hero' },
    avatar_02: { title: 'The Guardian of the Night', p1: 'Aiko was a nurse on the night shift', p2: 'After a shift in which she saved three lives', choose: 'Choose this hero', meet: 'Meet the hero' },
    avatar_03: { title: 'The Watcher of the Stars', p1: 'Sora worked in a library by day and spent the nights watching the sky', p2: 'Sora went back in to save the books', choose: 'Choose this hero', meet: 'Meet the hero' },
    avatar_07: { title: 'The Shield of Others', p1: 'Malik was a firefighter: first in, last out, always', p2: 'he saved a whole family before the roof gave way', choose: 'Choose this hero', meet: 'Meet the hero' },
    avatar_08: { title: 'The Hand That Feeds', p1: 'Amara was the chef of a community kitchen that fed the whole neighborhood', p2: 'she died on her way to deliver lunch boxes', choose: 'Choose this hero', meet: 'Meet the hero' },
    avatar_09: { title: 'The Melody of the Street', p1: 'Noa was a street musician who played for those who could not afford a show', p2: 'Noa protected a guitar and a child', choose: 'Choose this hero', meet: 'Meet the hero' },
  },
  es: {
    avatar_01: { title: 'El Mensajero Incansable', p1: 'Ren era repartidor en bicicleta y nunca llegaba tarde a una entrega, ni bajo la lluvia', p2: 'se desvió de su ruta para salvar a un niño en la calle', choose: 'Elegir a este héroe', meet: 'Conocer al héroe' },
    avatar_02: { title: 'La Guardiana de la Noche', p1: 'Aiko era enfermera del turno de la madrugada', p2: 'Después de un turno en el que salvó tres vidas', choose: 'Elegir a este héroe', meet: 'Conocer al héroe' },
    avatar_03: { title: 'El Observador de las Estrellas', p1: 'Sora trabajaba en una biblioteca de día y pasaba las noches mirando el cielo', p2: 'Sora volvió para salvar los libros', choose: 'Elegir a este héroe', meet: 'Conocer al héroe' },
    avatar_07: { title: 'El Escudo de los Demás', p1: 'Malik era bombero: entraba primero y salía último, siempre', p2: 'salvó a toda una familia antes de que el techo cediera', choose: 'Elegir a este héroe', meet: 'Conocer al héroe' },
    avatar_08: { title: 'La Mano que Alimenta', p1: 'Amara era la chef de una cocina comunitaria que alimentaba a todo el barrio', p2: 'murió de camino a una entrega de comida', choose: 'Elegir a este héroe', meet: 'Conocer al héroe' },
    avatar_09: { title: 'La Melodía de la Calle', p1: 'Noa era músico callejero y tocaba para quien no podía pagar un espectáculo', p2: 'Noa protegió su guitarra y a un niño', choose: 'Elegir a este héroe', meet: 'Conocer al héroe' },
  },
};

describe('cartas de lore dos avatares na criação de personagem', () => {
  it('a criação mostra os 6 nomes próprios, sem os rótulos genéricos repetidos', () => {
    const html = page(null, ui());
    for (const name of Object.values(NAMES)) expect(html).toContain(`>${name}<`);
    for (const generic of ['Aventureiro', 'Aventureira', 'Andarilho']) expect(html).not.toContain(generic);
    // 6 opções de avatar no passo 1, como antes.
    expect(html.match(/name="avatar"/g)).toHaveLength(6);
  });

  it('cada retrato é um botão clicável (não submit) e cada avatar tem o botão explícito "Conhecer o herói"', () => {
    const html = page(null, ui());
    for (const id of Object.keys(NAMES)) {
      expect(html).toContain(`<button type="button" class="avatar-btn" data-modal="avatar:${id}"`);
      expect(html).toContain(`/art/${IMAGES[id]}.webp`);
      // Botão explícito: mesmo modal do retrato, type="button" (não envia o
      // formulário nem marca o radio — a seleção é só pelo "Escolher" da carta).
      expect(html).toContain(`<button type="button" class="btn small ghost avatar-meet-btn" data-modal="avatar:${id}" aria-label="Conhecer o herói ${NAMES[id]}">Conhecer o herói</button>`);
    }
    // A dica genérica abaixo da grade foi removida: o botão explícito a substitui.
    expect(html).not.toContain('Toque no retrato para conhecer o herói');
    expect(html).not.toContain('avatar-hint');
    // Acessibilidade: cada botão tem nome próprio (nome + título), não a dica genérica repetida 6 vezes.
    for (const [id, name] of Object.entries(NAMES)) {
      expect(html).toContain(`aria-label="${name} — ${CARDS['pt-BR'][id].title}"`);
    }
    // Dentro do formulário de criação: não pode ser submit, senão criaria o herói.
    expect(html).not.toContain('data-modal="avatar:avatar_01" type="submit"');
    expect(html).not.toContain('avatar-meet-btn" type="submit"');
  });

  for (const lang of ['pt-BR', 'en', 'es'] as const) {
    it(`o modal de cada avatar mostra nome, título, os 2 parágrafos da lore e o botão de escolher em ${lang}`, () => {
      setLanguage(lang);
      for (const id of Object.keys(NAMES)) {
        const expected = CARDS[lang][id];
        const html = page(null, ui(`avatar:${id}`));
        expect(html).toContain(NAMES[id]);
        expect(html).toContain(expected.title);
        expect(html).toContain(expected.p1);
        expect(html).toContain(expected.p2);
        expect(html).toContain(`/art/${IMAGES[id]}.webp`);
        expect(html).toContain(`data-choose-avatar="${id}"`);
        expect(html).toContain(expected.choose);
        // O modal fecha pelo × como os demais.
        expect(html).toContain('data-close');
        // Nenhuma chave vazando no modal em EN/ES.
        if (lang !== 'pt-BR') expect(html).not.toMatch(/ui\.[a-z._]+|core\.[a-z._]+/);
      }
      // O botão explícito "Conhecer o herói" existe na criação, no idioma ativo.
      expect(page(null, ui())).toContain(CARDS[lang]['avatar_01'].meet);
    });
  }

  it('modal de avatar desconhecido usa o primeiro avatar (fallback de avatarOf)', () => {
    const html = page(null, ui('avatar:avatar_99'));
    expect(html).toContain('Ren');
    expect(html).toContain('O Mensageiro Incansável');
  });

  it('o retrato grande do modal não vaza para outros modais (ex.: arena)', () => {
    // Sem o escopo, `.modal .art.portrait` venceria `.fighter .art` por
    // especificidade e os retratos da arena no modal de batalha cresceriam
    // de 130px para 220px — regressão que a primeira versão da PR tinha.
    const css = readFileSync(new URL('../style.css', import.meta.url), 'utf8');
    // Comparação sem espaços: uma reformatada do CSS não deve quebrar a trava.
    const flat = css.replace(/\s+/g, '');
    expect(flat).toContain('.modal.avatar-card.art.portrait{max-width:220px');
    expect(flat).not.toContain('.modal.art.portrait{');
    expect(flat).toContain('.fighter.art{max-width:130px');
    // O botão "Conhecer o herói" também é escopado (.pick ...) e a regra
    // da dica genérica removida não existe mais.
    expect(flat).toContain('.pick.avatar-meet-btn{width:100%');
    expect(css).not.toContain('.avatar-hint');
  });
});
