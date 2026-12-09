/** Governança dos chefes (Opção 2, Fase 4, GDD 0.6.23): no turno 8 da luta,
 * o chefe usa sua Governança 1x, automaticamente — valores do catálogo v1.2,
 * [PROV] até calibração. Só os 3 chefes de `REGIONS` têm Governança; não há
 * outros chefes no jogo (examinadores e duelistas não são chefes).
 * `weaken.turns` é a duração em turnos do herói (a contagem cai no início
 * do turno de quem carrega o efeito, então o `mods.push` soma +1, como em
 * `playCard`); `burn.turns` é a duração em ticks (o DoT desconta antes de
 * a contagem cair, então 3 turnos = 3 ticks, como a Queimadura da Ignis-Lia). */
export interface Governance {
  id: string;
  damage: number;
  /** `true` = mágico (barreiras mágicas bloqueiam); `false` = físico. */
  magic: boolean;
  weaken?: { power: number; resistance: number; turns: number };
  burn?: { perTurn: number; turns: number };
}
export const GOVERNANCE_BY_MONSTER: Record<string, Governance> = {
  minotauro_de_pedra: { id: 'colapso_sismico', damage: 730, magic: false },
  hidra_criogenica: { id: 'diluvio_glacial', damage: 965, magic: true, weaken: { power: 25, resistance: 25, turns: 3 } },
  ignis_dragao_imperador: { id: 'decreto_do_imperador', damage: 1300, magic: true, burn: { perTurn: 100, turns: 3 } },
};
