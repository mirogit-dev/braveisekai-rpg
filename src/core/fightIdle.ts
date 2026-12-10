/** Luta contínua (GDD 0.6.30, Lote 2): o herói luta sozinho, 1 luta por
 * ciclo de 15 min, até 6 h, contra um monstro comum escolhido em Caçar.
 * Mesmo molde do trabalho idle (`work.ts`): `start/preview/progress/
 * finish/settle`, semente determinística (`startedAt`) e fotografia do
 * estado no início — recarregar a página não permite "rolar de novo".
 * Cada luta é a luta normal, via o núcleo puro `resolveFight()` (Lote 1),
 * com `grantAffinity: false` (decisão D5: a Waifu participa com passiva +
 * intervenção, mas a contínua não dá afinidade). Sem parada em 30% de HP
 * (decisão D3): a sequência continua até a derrota, que segue o caminho
 * que já existe (10% do ouro, HP 1, volta a Verena, uma única vez).
 * A notificação final única da sequência (`fight.completed`/`stopped`/
 * `exhausted`, Lote 3) é emitida aqui, em `finishFight` — além dos
 * descritores de cada luta (`level.up`, `combat.death`, `combat.lowhp`),
 * como `fight()` faz. Na derrota não há notificação final duplicada
 * (decisão D7): só a `combat.death` normal. */
import type { BattlePosture, Character } from './types';
import { applyFightResolution, huntBlock, resolveFight, type FightNotice, type FightTransaction } from './combat';
import { notice } from './rules';
import { findMonsterById } from './monsters';
import { recordKill } from './guild';
import { battlePostureOf } from './preparation';
import { CYCLE_MS, seeded } from './work';
import { t } from './i18n';

/** Motivo da parada da sequência: `running` = ainda lutando. Na última
 * luta, a derrota e a Mana zerada vencem a duração cumprida (mesma
 * precedência do trabalho, em que `exhausted` vence `completed`). */
export type FightStopReason = 'running' | 'completed' | 'exhausted' | 'defeated';
export interface FightDropTotal { id: string; qty: number; value: number; }
export interface FightPreview {
  fights: number; total: number; wins: number; losses: number; draws: number; fled: number;
  /** Ouro líquido da sequência (vitórias menos a penalidade da derrota);
   * XP total; níveis subidos. `drops` agrega os drops por item. */
  gold: number; xp: number; levels: number; drops: FightDropTotal[];
  hp: number; mana: number; level: number;
  done: boolean; stopReason: FightStopReason;
  /** Personagem simulado com tudo aplicado (ouro, XP, drops, stats, nível);
   * `notices`/`transactions` são os descritores de cada luta, em ordem. */
  character: Character; notices: FightNotice[]; transactions: FightTransaction[];
}

/** Alvos da luta contínua (decisão D1): só os 27 monstros comuns — sem
 * chefe, sem examinador, sem duelista. */
export const isContinuousFightTarget = (monsterId: string) => {
  const m = findMonsterById(monsterId).monster;
  return !m.boss && !m.npc && !m.duel;
};

/** Motivo para não poder começar a luta contínua (`''` = pode começar) —
 * espelho sem exceção de `startContinuousFight`, sem o alvo: a Caçar usa
 * para desabilitar o botão de início com o motivo (Lote 3). O `huntBlock`
 * aqui é o mesmo da caça manual, mas consciente do Clone (o trabalho do
 * clone não trava o herói — ver `huntBlock` em `combat.ts`). */
export function fightStartBlock(c: Character, now = Date.now()): string {
  // Clone (Luta Contínua, Lote 2b): durante o preparo de 2 min o jogador
  // não pode iniciar luta nem trabalho; com o Clone ativo, o trabalho do
  // clone já está rodando e o herói pode lutar — a segunda fila.
  if (c.clonePreparing) return t('core.error.clone_preparing');
  if (c.idle && !(c.idle.owner === 'clone' && c.clone && now < c.clone.expiresAt)) return t('core.error.already_working');
  if (c.idleFight) return t('core.error.already_fighting');
  return huntBlock(c, now);
}

export function startContinuousFight(c: Character, monsterId: string, duration: number, now = Date.now()): Character {
  const { monster } = findMonsterById(monsterId);
  if (monster.boss || monster.npc || monster.duel) throw Error(t('core.error.fight_ineligible'));
  const blocked = fightStartBlock(c, now);
  if (blocked) throw Error(blocked);
  return { ...c, idleFight: { monster: monsterId, city: c.city, startedAt: now, duration: Math.min(360, duration), baseHp: c.hp, baseMana: c.mana, baseLevel: c.level, baseXp: c.xp, deck: [...c.deck], posture: battlePostureOf(c), waifu: c.waifu, notified: 0 } };
}

/** Situação da sequência num instante, derivada do estado real (a mesma
 * conta do `finishFight`). Puro e determinístico: re-simula do zero com a
 * semente do início, luta a luta, até os ciclos decorridos ou uma parada.
 * O estado de partida da simulação é o fotografado no início (HP/Mana/
 * nível/XP, deck, postura e Waifu); ouro, inventário e efeitos vêm do
 * personagem vivo, como a luta manual faz. */
export function previewFight(c: Character, now = Date.now()): FightPreview {
  const f = c.idleFight!;
  const total = Math.floor(f.duration / 15);
  const elapsed = Math.min(total, Math.max(0, Math.floor((now - f.startedAt) / CYCLE_MS)));
  const rng = seeded(f.startedAt);
  const posture: BattlePosture = f.posture ?? battlePostureOf(c);
  // O simulado é o herói lutando, sem as filas vivas: `idle`/`idleFight`
  // não entram na simulação — senão a guarda de entrada do `resolveFight`
  // (`huntBlock`, 1ª luta) travaria a própria sequência ("Encerre a luta
  // contínua antes de caçar"), e o trabalho do clone travaria com o relógio
  // real. A guarda que vale aqui é só deck + piso de HP, sobre o estado
  // fotografado no início (baseHp/baseMana/nível/XP, deck, postura, Waifu).
  let sim: Character = { ...c, idle: undefined, idleFight: undefined, hp: f.baseHp ?? c.hp, mana: f.baseMana ?? c.mana, level: f.baseLevel ?? c.level, xp: f.baseXp ?? c.xp, deck: f.deck ? [...f.deck] : c.deck, battlePosture: f.posture, waifu: f.waifu };
  let fights = 0, wins = 0, losses = 0, draws = 0, fled = 0, gold = 0, xp = 0, levels = 0;
  const drops = new Map<string, FightDropTotal>();
  const notices: FightNotice[] = [];
  const transactions: FightTransaction[] = [];
  let stopReason: FightStopReason = 'running';
  while (fights < elapsed && stopReason === 'running') {
    // A guarda de entrada (`huntBlock`, HP < 25%) só vale para a 1ª luta:
    // dentro da sequência não há piso de HP (decisão D3) — a luta seguinte
    // acontece mesmo com o herói ferido, até a derrota.
    const levelBefore = sim.level;
    const r = resolveFight(sim, f.monster, rng, posture, { grantAffinity: false, skipGuards: fights > 0 });
    sim = r.character;
    fights++;
    if (r.outcome === 'victory') wins++;
    else if (r.outcome === 'defeat') { losses++; stopReason = 'defeated'; }
    else if (r.outcome === 'draw') draws++;
    else fled++;
    // Ouro líquido: a transação de vitória soma, a penalidade da derrota subtrai.
    for (const tx of r.transactions) gold += tx.amount;
    // XP de verdade: no Nv 100 a recompensa é descartada (`addXp` zera o
    // XP) — o preview mostra o que o herói ganha, não a soma bruta das
    // recompensas (a luta que leva ao 100 conta inteira: o XP foi aplicado).
    xp += levelBefore >= 100 ? 0 : r.xp;
    levels += r.levels;
    if (r.drop) {
      const d = drops.get(r.drop.id) ?? { id: r.drop.id, qty: 0, value: r.drop.value };
      d.qty += r.drop.qty;
      drops.set(r.drop.id, d);
    }
    notices.push(...r.notices);
    transactions.push(...r.transactions);
    if (stopReason === 'running' && sim.mana <= 0) stopReason = 'exhausted';
  }
  if (stopReason === 'running' && fights >= total) stopReason = 'completed';
  return { fights, total, wins, losses, draws, fled, gold, xp, levels, drops: [...drops.values()], hp: sim.hp, mana: sim.mana, level: sim.level, done: stopReason !== 'running', stopReason, character: sim, notices, transactions };
}

/** Aplica na hora o que cada luta concluída já causou: HP e Mana do
 * personagem acompanham a sequência (o resto — ouro, XP, drops, contratos
 * — só entra no `finishFight`, como no trabalho). Idempotente e devolve o
 * próprio `c` quando nada mudou. */
export function progressFight(c: Character, now = Date.now()): Character {
  if (!c.idleFight) return c;
  const r = previewFight(c, now);
  if (c.hp === r.hp && c.mana === r.mana) return c;
  return { ...c, hp: r.hp, mana: r.mana };
}

/** Encerra a sequência e aplica tudo de uma vez: ouro/XP/drops/stats (já no
 * personagem simulado do preview), as notificações de cada luta (`level.up`,
 * `combat.death`, `combat.lowhp`, na ordem, via `applyFightResolution`) e o
 * progresso dos contratos por vitória (`recordKill`, como a caça manual —
 * resgatar continua manual na Guilda). Por fim, a notificação final única
 * da sequência (Lote 3): `fight.completed` (duração cumprida), `fight.stopped`
 * (encerramento manual, `manual: true`) ou `fight.exhausted` (Mana zerada);
 * na derrota (decisão D7) NÃO há notificação final — só a `combat.death`
 * normal, já aplicada acima. A ação da notificação é Caçar (`'cacar'`). */
export function finishFight(c: Character, now = Date.now(), manual = false): Character {
  const r = previewFight(c, now);
  // O resultado vem do simulado — mas a fila de trabalho é a do herói
  // vivo: a luta não a toca, e com o Clone ela continua rodando (o
  // trabalho do clone sobrevive à derrota do herói).
  let n: Character = applyFightResolution({ ...r.character, idle: c.idle, idleFight: undefined }, r);
  for (let i = 0; i < r.wins; i++) n = recordKill(n, c.idleFight!.monster);
  if (r.stopReason !== 'defeated') {
    const key = r.stopReason === 'completed' ? 'fight.completed' : r.stopReason === 'exhausted' ? 'fight.exhausted' : manual ? 'fight.stopped' : undefined;
    if (key) n = notice(n, key, 'guild', r.stopReason === 'exhausted' ? 3 : 2, { monster: c.idleFight!.monster, fights: r.fights, wins: r.wins, losses: r.losses, draws: r.draws, gold: r.gold, xp: r.xp, drops: r.drops.map((d) => `${d.id}:${d.qty}`).join(','), hp: r.hp, mana: r.mana }, 'cacar');
  }
  return n;
}

/** Encerra sozinho quando o prazo acaba, a Mana zera ou a derrota chega —
 * nunca no meio de uma luta: o preview só conta lutas completas. */
export function settleFight(c: Character, now = Date.now()): Character {
  if (!c.idleFight) return c;
  if (previewFight(c, now).done) return finishFight(c, now);
  return c;
}
