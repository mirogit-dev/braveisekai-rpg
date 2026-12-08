// @vitest-environment jsdom
// Handlers centrais de main.ts com DOM (A-06) — achados da auditoria.
// O service worker NÃO é testável aqui: o jsdom não tem `serviceWorker` e
// `import.meta.env.PROD` é falso no vitest, então o ramo nunca executa.
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { createCharacter } from './rules';
import { saveCharacter } from './save';

// jsdom não implementa `Blob.text()` (usado pelo import de backup em main.ts):
// polifila via FileReader para o teste exercitar o fluxo real com um File de verdade.
if (typeof Blob.prototype.text !== 'function') {
  Blob.prototype.text = function (this: Blob): Promise<string> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result ?? ''));
      reader.onerror = () => reject(reader.error ?? new Error('FileReader error'));
      reader.readAsText(this);
    });
  };
}

const seedCharacter = (name = 'Aiko') =>
  createCharacter({ name, sex: 'Feminino', avatar: 'avatar_02', gameClass: 'magical', goddessBonus: 'wealth' });
const appText = () => document.querySelector('#app')!.textContent ?? '';
const toastText = () => document.querySelector('.toast')?.textContent ?? '';
const loadMain = () => import('../main');
const click = (selector: string) => (document.querySelector<HTMLElement>(selector)!).click();

beforeEach(() => {
  vi.resetModules();
  vi.useFakeTimers();
  localStorage.clear();
  // jsdom tem navigator.language 'en-US': sem isso o jogo abriria em EN.
  localStorage.setItem('brave-isekai-language', 'pt-BR');
  document.body.innerHTML = '<div id="app"></div><meta name="description" content="">';
  document.documentElement.dataset.theme = '';
  window.matchMedia = ((query: string) => ({
    matches: false, media: query, onchange: null,
    addListener: () => {}, removeListener: () => {},
    addEventListener: () => {}, removeEventListener: () => {}, dispatchEvent: () => false,
  })) as unknown as typeof window.matchMedia;
  window.confirm = () => true;
});
afterEach(() => {
  vi.clearAllTimers();
  vi.useRealTimers();
});

describe('main.ts: criação de personagem (A-06)', () => {
  it('sem save, mostra a criação de personagem', async () => {
    await loadMain();
    expect(appText()).toContain('Você foi invocado!');
    expect(document.querySelector('#create-form')).not.toBeNull();
  });
  it('submit da criação cria o personagem, salva e mostra a ficha', async () => {
    await loadMain();
    const name = document.querySelector<HTMLInputElement>('input[name="name"]')!;
    name.value = 'Aiko';
    document.querySelector<HTMLFormElement>('#create-form')!.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
    expect(JSON.parse(localStorage.getItem('brave-isekai-save')!).character.name).toBe('Aiko');
    expect(appText()).toContain('Aiko');
    expect(toastText()).toBe('Personagem criado!');
  });
  it('submit sem nome avisa e não cria o personagem', async () => {
    await loadMain();
    document.querySelector<HTMLFormElement>('#create-form')!.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
    expect(localStorage.getItem('brave-isekai-save')).toBeNull();
    expect(appText()).toContain('Você foi invocado!');
  });
});

describe('main.ts: idioma e tema (A-06)', () => {
  it('troca de idioma redesenha a criação em inglês', async () => {
    await loadMain();
    click('[data-language="en"]');
    expect(appText()).toContain('You have been summoned!');
    expect(document.documentElement.lang).toBe('en');
  });
  it('troca de tema aplica na hora e persiste no navegador', async () => {
    await loadMain();
    click('[data-theme="goblin"]');
    expect(document.documentElement.dataset.theme).toBe('goblin');
    expect(localStorage.getItem('brave-isekai-theme')).toBe('goblin');
  });
});

describe('main.ts: import de backup (A-06)', () => {
  const openSettings = () => click('[data-modal="settings"]');
  const importFile = async (content: string) => {
    const input = document.querySelector<HTMLInputElement>('#import-save')!;
    Object.defineProperty(input, 'files', { value: [new File([content], 'save.json', { type: 'application/json' })] });
    input.dispatchEvent(new Event('change', { bubbles: true }));
    // O import usa `file.text()` (microtask), não timers: `runAllTimersAsync`
    // entraria em loop no `setInterval(tick, 1000)` do jogo. Avançar 100 ms
    // descarrega a leitura do arquivo sem disparar o intervalo de 1 s.
    await vi.advanceTimersByTimeAsync(100);
  };
  it('backup válido carrega o personagem', async () => {
    await loadMain();
    openSettings();
    await importFile(JSON.stringify({ version: 4, language: 'pt-BR', character: seedCharacter() }));
    expect(JSON.parse(localStorage.getItem('brave-isekai-save')!).character.name).toBe('Aiko');
    expect(appText()).toContain('Aiko');
    expect(toastText()).toBe('Backup importado.');
  });
  it('backup inválido mostra o erro de save', async () => {
    await loadMain();
    openSettings();
    await importFile('não é json');
    expect(localStorage.getItem('brave-isekai-save')).toBeNull();
    expect(toastText()).toBe('Arquivo de save inválido.');
  });
});

describe('main.ts: sync entre abas e relógio (A-06)', () => {
  it('storage de outra aba recarrega o save', async () => {
    await loadMain();
    expect(appText()).toContain('Você foi invocado!');
    saveCharacter(seedCharacter('Ren'));
    window.dispatchEvent(new StorageEvent('storage', { key: 'brave-isekai-save' }));
    expect(appText()).toContain('Ren');
  });
  it('save v3 ilegível mostra o aviso e volta à criação, com backup bruto', async () => {
    const raw = JSON.stringify({ version: 3, language: 'pt-BR', character: seedCharacter('Velho') });
    localStorage.setItem('brave-isekai-save', raw);
    await loadMain();
    expect(appText()).toContain('Você foi invocado!');
    expect(toastText()).toBe('Seu save não pôde ser aberto. Uma cópia foi preservada no navegador.');
    expect(localStorage.getItem('brave-isekai-save-v2-backup')).toBe(raw);
  });
  it('o relógio (setInterval) avança sem quebrar um personagem vivo', async () => {
    saveCharacter(seedCharacter());
    await loadMain();
    expect(vi.getTimerCount()).toBeGreaterThanOrEqual(1);
    vi.advanceTimersByTime(5000);
    expect(appText()).toContain('Aiko');
  });
});
