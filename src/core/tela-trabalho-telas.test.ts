// Trabalho em telas (0.6.46, v3 aprovada pelo Pablo): principal enxuta,
// Evento em tela cheia de decisão com consequências em valores reais,
// Evento resolvido, Detalhes e Encerrar com prévia. XP sempre rotulado
// "XP do herói" (nível global único). Mecânica não muda.
import { describe, it, expect, vi, afterEach } from 'vitest';
import { createCharacter } from './rules';
import { page, type UiState } from '../ui/views';
import { CYCLE_MS, endWorkPreview, eventChoices, previewWork, startWork } from './work';
import type { Character } from './types';

const hero = () => createCharacter({ name: 'Teste', sex: 'Outros', avatar: 'avatar_01', gameClass: 'physical', goddessBonus: 'worker' });
const ui = (extra: Partial<UiState> = {}): UiState => ({
  lineage: { heroes: [] }, page: 'trabalhar', theme: 'rebirth', toast: '', modal: '', filter: 'all', deckFilter: 'livres', ...extra,
});
/** Início cujo primeiro ciclo pausa no Pólen Sonífero (flores, Verena). */
const polenStart = (c0: Character) => {
  for (let i = 0; i < 20000; i++) {
    const s = 1_700_000_000_000 + i;
    const r = previewWork(startWork(c0, 'flores', 360, s), s + CYCLE_MS);
    if (r.pendingEvent?.eventId === 'flores.bad.polen_sonifero') return s;
  }
  throw Error('sem semente');
};
/** Início sem evento no primeiro ciclo (ciclo 1 concluído, garantido). */
const calmStart = (c0: Character) => {
  for (let i = 0; i < 20000; i++) {
    const s = 1_700_000_000_000 + i;
    const r = previewWork(startWork(c0, 'flores', 360, s), s + CYCLE_MS);
    if (!r.pendingEvent && r.cycles === 1) return s;
  }
  throw Error('sem semente');
};

describe('consequências em valores reais (0.6.46)', () => {
  it('Pólen Sonífero: seguro perde 6 de Mana e o XP do ciclo; arriscar perde 12 e ganha +25%', () => {
    const c0 = hero();
    const s = polenStart(c0);
    const w = startWork(c0, 'flores', 360, s);
    const ch = eventChoices(w, s + CYCLE_MS);
    expect(ch?.kind).toBe('bad');
    if (ch?.kind !== 'bad') throw Error('esperava evento ruim');
    // Saldo antes do ciclo pendente e custo do ciclo (Verena: 2 de Mana).
    expect(ch.mana).toBe(c0.mana);
    expect(ch.cycleMana).toBe(2);
    expect(ch.cycleXp).toBe(15);
    expect(ch.potential).toEqual({ hpPct: 0, mana: 12, hpLoss: 0 });
    expect(ch.safe).toMatchObject({ hpLoss: 0, manaLoss: 6, xpGain: 0, manaAfter: c0.mana - 6 - 2 });
    // +25% sobre 15 = 18,75 no acumulado; o ganho exibido é a diferença
    // dos pisos (18), a mesma conta que o relatório final aplica.
    expect(ch.bold).toMatchObject({ hpLoss: 0, manaLoss: 12, xpGain: 18, manaAfter: c0.mana - 12 - 2 });
    expect(ch.guaranteedXp).toBe(0);
  });

  it('prévia de encerramento: só ciclos completos pagam', () => {
    const c0 = hero();
    const s = calmStart(c0);
    const w = startWork(c0, 'flores', 360, s);
    const p = endWorkPreview(w, s + CYCLE_MS)!;
    expect(p.cycles).toBe(1);
    expect(p.total).toBe(24);
    expect(p.xp).toBe(15);
    expect(p.items).toBeGreaterThan(0);
    expect(p.pendingEvent).toBeNull();
    expect(p.remaining).toBe(23);
  });
});

describe('telas do Trabalho (0.6.46)', () => {
  afterEach(() => vi.restoreAllMocks());
  it('principal: um relógio, ganhos garantidos, XP do herói, Detalhes/Encerrar — sem grade ambígua', () => {
    const c0 = hero();
    const s = calmStart(c0);
    const w = startWork(c0, 'flores', 360, s);
    vi.spyOn(Date, 'now').mockReturnValue(s + CYCLE_MS);
    const html = page(w, ui());
    expect(html).toContain('Ganhos garantidos');
    expect(html).toContain('XP do herói');
    expect(html).toContain('data-work-screen="details"');
    expect(html).toContain('data-work-screen="end"');
    expect(html).not.toContain('Eventos: nenhum');
    expect(html).not.toContain('class="stats"');
  });

  it('evento: tela cheia de decisão com narrativa, consequências reais e resumo', () => {
    const c0 = hero();
    const s = polenStart(c0);
    const w = startWork(c0, 'flores', 360, s);
    vi.spyOn(Date, 'now').mockReturnValue(s + CYCLE_MS);
    const html = page(w, ui());
    expect(html).toContain('Evento aleatório');
    expect(html).toContain('Pólen Sonífero');
    expect(html).toContain('nuvem de pólen mágico');
    expect(html).toContain('Como deseja reagir?');
    expect(html).toContain('Resumo');
    expect(html).toContain('XP do herói');
    expect(html).toContain('HP: sem dano');
    expect(html).not.toContain('-0% HP');
    expect(html).not.toContain('Metade do dano');
    expect(html).not.toContain('Eventos: nenhum');
  });

  it('detalhes e encerrar são telas próprias com prévia de recompensas', () => {
    const c0 = hero();
    const s = calmStart(c0);
    const w = startWork(c0, 'flores', 360, s);
    vi.spyOn(Date, 'now').mockReturnValue(s + CYCLE_MS);
    const live = w;
    const details = page(live, ui({ workScreen: 'details' }));
    expect(details).toContain('Produção da atividade');
    expect(details).toContain('Condição do personagem');
    expect(details).toContain('Condições do trabalho');
    expect(details).toContain('Histórico de eventos');
    const end = page(live, ui({ workScreen: 'end' }));
    expect(end).toContain('Só os ciclos completos pagam');
    expect(end).toContain('Você recebe agora:');
    expect(end).toContain('XP do herói');
    expect(end).toContain('data-action="stop-work"');
  });

  it('resolvido confirma a decisão antes de voltar', () => {
    const c0 = hero();
    const w = startWork(c0, 'flores', 360, Date.now());
    const html = page(w, ui({
      workResolved: {
        eventId: 'flores.bad.polen_sonifero',
        decisionKey: 'ui.work.resolved_bold',
        lines: ['− Mana: −12 do evento (988 → 974 ao fim do ciclo, já com o custo de 2 do ciclo)'],
      },
    }));
    expect(html).toContain('Evento resolvido: Pólen Sonífero');
    expect(html).toContain('O trabalho continuará normalmente.');
    expect(html).toContain('data-work-continue');
  });
});
