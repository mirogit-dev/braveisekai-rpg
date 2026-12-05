/** Avisos que dependem do relógio ou do estado: exame liberado, mural, nova versão e backup. */
import type { Character } from './types';
import { notice } from './rules';
import { checkDeliveries, nextPromotion, window6h } from './guild';
import { VERSION } from './version';

export const BACKUP_REMINDER_MS = 7 * 24 * 3600_000;

/** Devolve o mesmo objeto quando não há nada novo. */
export function milestones(c: Character, now = Date.now()): Character {
  let n = checkDeliveries(c);
  const p = nextPromotion(n);
  if (p?.ready && n.examNotified !== p.rank) n = notice({ ...n, examNotified: p.rank }, 'guild.exam', 'Guilda & Caça', 2, { rank: p.rank, opponent: p.exam }, 'guilda');
  if (n.guildRank !== 'Sem registro') {
    const current = window6h(now);
    if (n.boardWindow === undefined) n = { ...n, boardWindow: current };
    else if (current > n.boardWindow) n = notice({ ...n, boardWindow: current }, 'guild.rotation', 'Guilda & Caça', 1, undefined, 'guilda');
  }
  if (n.seenVersion !== VERSION) n = notice({ ...n, seenVersion: VERSION }, 'system.updated', 'Sistema', 1, { version: VERSION });
  if (now - Math.max(n.lastBackup ?? n.createdAt, n.backupReminder ?? 0) >= BACKUP_REMINDER_MS) n = notice({ ...n, backupReminder: now }, 'system.backup', 'Sistema', 1, undefined, 'ajustes');
  return n;
}
