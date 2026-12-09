import { describe, expect, it, afterEach } from 'vitest';
import { DUELISTS, EXAMINERS, REGIONS } from './monsters';
import { elementName, speciesName } from './data-names';
import { setLanguage } from './i18n';

// Opção 2, Fase 0 (GDD 0.6.19): espécie e elemento dos monstros — só dados
// + exibição. Tabela do Bestiário v1.2; os IDs são os slugs dos nomes
// canônicos em PT, como o resto dos dados (Fase 4, lote 1).
const EXPECTED: Record<string, [string, string]> = {
  slime_azul: ['slime', 'agua'],
  coelho_chifrudo: ['fera', 'neutro'],
  lobo_cinzento: ['fera', 'vento'],
  goblin_batedor: ['goblin', 'escuridao'],
  javali_blindado: ['fera', 'terra'],
  treant_jovem: ['planta', 'terra'],
  esqueleto_guardiao: ['morto_vivo', 'escuridao'],
  gargula_de_pedra: ['constructo', 'terra'],
  minotauro_de_pedra: ['mitico', 'terra'],
  lobo_invernal: ['fera', 'agua'],
  elemental_de_gelo: ['elemental', 'agua'],
  yeti_das_neves: ['mitico', 'agua'],
  harpia_tempestuosa: ['harpia', 'vento'],
  bandido_renegado: ['humanoide_npc', 'escuridao'],
  grifo_real: ['harpia', 'vento'],
  golem_de_mitril: ['constructo', 'terra'],
  wyvern_glacial: ['dragao', 'agua'],
  hidra_criogenica: ['mitico', 'agua'],
  cao_infernal: ['fera', 'fogo'],
  cavaleiro_do_abismo: ['demonio', 'escuridao'],
  quimera_ignea: ['mitico', 'fogo'],
  salamandra_gigante: ['dragao', 'fogo'],
  golem_de_obsidiana: ['constructo', 'terra'],
  dragao_vermelho_jovem: ['dragao', 'fogo'],
  general_demonio: ['demonio', 'escuridao'],
  arquilich_abissal: ['morto_vivo', 'escuridao'],
  ignis_dragao_imperador: ['dragao', 'fogo'],
};

afterEach(() => setLanguage('pt-BR'));

describe('espécie e elemento dos monstros (Opção 2, Fase 0)', () => {
  it('os 27 monstros das regiões têm espécie e elemento da tabela do bestiário', () => {
    const monsters = REGIONS.flatMap((r) => r.monsters);
    expect(monsters).toHaveLength(27);
    for (const m of monsters) {
      expect([m.species, m.element], m.id).toEqual(EXPECTED[m.id]);
    }
  });

  it('espécie e elemento têm nome traduzido nos 3 idiomas', () => {
    const monsters = REGIONS.flatMap((r) => r.monsters);
    for (const lang of ['pt-BR', 'en', 'es'] as const) {
      setLanguage(lang);
      for (const m of monsters) {
        expect(speciesName(m.species!), m.id).not.toBe(`data.species.${m.species}`);
        expect(elementName(m.element!), m.id).not.toBe(`data.element.${m.element}`);
      }
    }
  });

  it('examinadores e duelistas continuam válidos sem espécie/elemento', () => {
    const npcs = [...EXAMINERS, ...DUELISTS];
    expect(npcs).toHaveLength(7);
    for (const m of npcs) {
      expect(m.species, m.id).toBeUndefined();
      expect(m.element, m.id).toBeUndefined();
      expect(m.id).toBeTruthy();
      expect(m.level).toBeGreaterThan(0);
    }
  });
});
