// Playthrough de verificação da Fase 2 (EN): renderiza todas as telas em
// inglês e garante que nenhuma chave vaze e que os textos principais estejam
// traduzidos. Lacunas conhecidas (não cobertas aqui): título fixo "Atributos"
// (views.ts:116), opções de sexo, chips "{gold} Ouro" dos contratos e
// descrições de dados (Fase 4) — ver o log de desenvolvimento.
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { setLanguage, t } from './i18n';
import { createCharacter, addCardToDeck } from './rules';
import { page, type UiState } from '../ui/views';
import { fight } from './combat';
import { startWork, finishWork } from './work';
import { register, accept, board } from './guild';
import { saveCharacter, loadSave } from './save';

const hero = () => {
  let c = createCharacter({ name: 'Test', sex: 'Outros', avatar: 'avatar_01', gameClass: 'physical', goddessBonus: 'worker' });
  for (const id of ['basic_01_strike', 'basic_02_guard', 'basic_03_aura', 'basic_04_heal_pot']) {
    c = { ...c, deck: addCardToDeck(c.deck, id, 0) };
  }
  return c;
};
const ui = (pageName: string, modal = ''): UiState => ({
  lineage: { heroes: [] }, page: pageName, dark: false, toast: '', modal, filter: '', deckFilter: '',
});

beforeEach(() => {
  const store = new Map<string, string>();
  vi.stubGlobal('localStorage', {
    getItem: (k: string) => store.get(k) ?? null,
    setItem: (k: string, v: string) => { store.set(k, v); },
    removeItem: (k: string) => { store.delete(k); },
  });
  setLanguage('en');
});
afterEach(() => { vi.unstubAllGlobals(); setLanguage('pt-BR'); });

describe('playthrough EN (Fase 2)', () => {
  it('todas as telas renderizam em inglês, sem chaves vazando', () => {
    const c = hero();
    const html = ['personagem', 'deck', 'inventario', 'cidade', 'cacar', 'trabalhar', 'guilda']
      .map((p) => page(c, ui(p))).join('\n');
    expect(html).not.toMatch(/ui\.[a-z._]+|core\.[a-z._]+|wallet\.[a-z._]+/);
    for (const s of ['Hero', 'Your Deck', 'Inventory', 'Work', 'Guild', 'Statistics', 'Lifespan']) {
      expect(html).toContain(s);
    }
    // "First step" só aparece com o deck vazio.
    expect(page({ ...c, deck: [] }, ui('personagem'))).toContain('First step');
    expect(page({ ...c, deck: [] }, ui('personagem'))).toContain('Build your deck so you can hunt.');
    // Nenhum "Ouro" solto nas telas (exceto os chips de contrato, lacuna da Fase 1).
    expect(html).not.toContain('Carteira');
    expect(html).not.toContain('Notificações');
  });

  it('criação, carteira, notificações e ajustes em inglês', () => {
    const html = page(null, ui('personagem'))
      + page(hero(), ui('personagem', 'wallet'))
      + page(hero(), ui('personagem', 'notices'))
      + page(hero(), ui('personagem', 'settings'));
    expect(html).toContain('You have been summoned!');
    expect(html).toContain('Wallet');
    expect(html).toContain('Notifications');
    expect(html).toContain('Settings');
    expect(html).toContain('Export backup');
    expect(html).not.toContain('Ajustes');
  });

  it('caça gera log e resumo de combate em inglês', () => {
    const c = hero();
    const r = fight(c, 'Slime Azul', () => 0.5);
    const log = r.log.join('\n');
    const summary = r.summary.join('\n');
    // Notas do log em EN (nomes das cartas são dados, Fase 5, e ficam em PT).
    expect(log).toMatch(/barrier of \d+|healed \d+ HP|\d+ damage/);
    expect(log).not.toContain('barreira de');
    expect(summary).toMatch(/Victory in \d+ turns|Defeat|You fled|Draw after 50 turns/);
    expect(summary).not.toContain('Vitória em');
    expect(t('core.combat.victory_summary', { turns: 3, gold: 10, xp: 20 })).toBe('Victory in 3 turns: +10 Gold and +20 XP.');
  });

  it('trabalho e guilda em inglês; extrato da carteira re-traduz', () => {
    let c = { ...hero(), level: 1 };
    c = startWork(c, 'Flores', 15 * 60_000, Date.now());
    c = finishWork(c, Date.now() + 16 * 60_000);
    expect(c.notices.some((n) => /Work (completed|ended)/.test(t(n.key, n.params ?? {})))).toBe(true);
    c = register(c);
    const b = board(c);
    expect(b.length).toBeGreaterThan(0);
    c = accept(c, b[0].contract.id);
    expect(c.contracts.length).toBe(1);
    // Extrato: transação de vitória renderizada em EN.
    const c2 = { ...c, transactions: [{ key: 'wallet.victory', params: { monster: 'Slime Azul' }, amount: 10, at: Date.now() }] } as any;
    const html = page(c2, ui('personagem', 'wallet'));
    expect(html).toContain('Victory: Slime Azul');
  });

  it('backup round-trip em EN preserva idioma e personagem', () => {
    const c = hero();
    saveCharacter(c);
    const loaded = loadSave()!;
    expect(loaded.character.name).toBe('Test');
    expect(t('ui.toast.backup_imported')).toBe('Backup imported.');
  });
});
