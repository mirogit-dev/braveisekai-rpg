/** Clone (Luta Contínua, Lote 2b — GDD 0.6.28): um segundo corpo, criado
 * na Oficina, que dura 6 h e permite 2 filas idle ao mesmo tempo — 1 de
 * luta (o herói) + 1 de trabalho (o clone). Sem clone, continua valendo
 * 1 atividade por vez. O clone sempre faz o TRABALHO e o herói sempre faz
 * a LUTA (decisão C2): o clone não tem HP/Mana próprios, não pode morrer
 * numa luta, não usa deck nem Waifu — e a derrota do herói não o mata.
 * Criação (decisão C4): só com o jogador SEM nenhuma ação em andamento
 * (sem luta contínua e sem trabalho ativos); depois de pago, o clone leva
 * 2 MINUTOS fixos para ficar pronto, com contagem regressiva em tempo
 * real — fechar o jogo não cancela nem pausa, e as 6 h contam de quando
 * ficou pronto, não de quando foi pago. Custo em ouro + materiais da
 * cidade (molde do `craft()`, sem selos); sem reembolso se expirar sem uso.
 * Sem botão "dispensar" nesta versão (decisão C5). A UI da Oficina e a
 * contagem regressiva vivem em `src/ui/views.ts` (`cloneSection` /
 * `cloneTimer`); o IFA duplo e a marca "Clone" no texto da notificação
 * final do trabalho são do Lote 3 (plano §4.2). */
import type { Character, City } from './types';
import { addGold, notice, removeItem } from './rules';
import { finishWork } from './work';
import { t } from './i18n';

/** Preparo fixo: 2 min. Duração do clone: 6 h. Limite: 1 clone por vez. */
export const CLONE_PREP_MS = 2 * 60_000;
export const CLONE_DURATION_MS = 6 * 3600_000;
/** Custo por cidade (decisão C3 — calibrado no Lote 4, GDD 0.6.28): a
 * taxa é ~1 h da renda em ouro da segunda fila (trabalho, 30/160/630
 * ouro/h em Verena/Kaelis/Zarik) e os materiais (5+5 coletáveis das duas
 * profissões mais "materiais" — flores e minérios — que existem nas 3
 * cidades, sem criar item novo) são a porta de coleta. Custo total em
 * ouro (taxa + materiais ao valor de venda): 100/510/1950 — o clone se
 * paga em ouro em ~3,1–3,3 h, metade das 6 h de vida dele; o resto é
 * lucro em ouro, mais todo o XP e os itens da segunda fila. A tabela
 * anterior (300/1200/3000) só se pagava em 11,7 h / 8,5 h / 5,5 h — em
 * Verena e Kaelis o clone nunca se pagava em ouro dentro da vida dele
 * (ver `luta-continua-calibracao.test.ts` e o GDD §Batalhas, Lote 4). */
export const CLONE_COSTS: Record<City, { fee: number; needs: [string, number][] }> = {
  Verena: { fee: 50, needs: [['flor_de_orvalho', 5], ['minerio_de_cobre', 5]] },
  Kaelis: { fee: 350, needs: [['lotus_glacial', 5], ['minerio_de_mitril', 5]] },
  Zarik: { fee: 1500, needs: [['orquidea_de_sangue', 5], ['minerio_de_orichalcum', 5]] },
};
export const cloneCost = (c: Character) => CLONE_COSTS[c.city];

/** Clone ativo: o campo existe e o prazo ainda não venceu. */
export const isCloneActive = (c: Character, now = Date.now()) => c.clone !== undefined && now < c.clone.expiresAt;
/** Tempo restante do preparo (0 quando não há preparo) e do clone ativo. */
export const clonePreparingLeft = (c: Character, now = Date.now()) => c.clonePreparing ? Math.max(0, c.clonePreparing.readyAt - now) : 0;
export const cloneLeft = (c: Character, now = Date.now()) => c.clone ? Math.max(0, c.clone.expiresAt - now) : 0;

/** Motivo para não poder criar o clone (`''` = pode criar). A falta de
 * ouro ou de materiais não entra aqui — o botão da Oficina fica
 * desabilitado por ela, como nas receitas, e `createClone` recusa com as
 * mesmas mensagens do `craft()`. */
export function cloneBlock(c: Character): string {
  if (c.clone) return t('core.error.clone_active');
  if (c.clonePreparing) return t('core.error.clone_preparing');
  if (c.idle) return t('core.error.already_working');
  if (c.idleFight) return t('core.error.already_fighting');
  return '';
}

/** Cria o clone: cobra ouro + materiais e abre o preparo de 2 min. O
 * clone NÃO nasce pronto — `settleClonePreparing` (via `passTime()`)
 * o ativa quando o relógio chega. Sem reembolso se expirar sem uso. */
export function createClone(c: Character, now = Date.now()): Character {
  const blocked = cloneBlock(c);
  if (blocked) throw Error(blocked);
  const cost = CLONE_COSTS[c.city];
  if (c.gold < cost.fee) throw Error(t('core.error.no_gold'));
  let n = c;
  for (const [item, qty] of cost.needs) n = removeItem(n, item, qty);
  n = addGold(n, -cost.fee, { key: 'wallet.clone', params: { city: c.city } });
  return { ...n, clonePreparing: { startedAt: now, readyAt: now + CLONE_PREP_MS, city: c.city } };
}

/** Ativa o clone quando o preparo de 2 min termina — em tempo real, então
 * sair da tela ou fechar o jogo no meio não cancela: ao voltar, o clone
 * já está pronto (com a notificação `clone.ready`). Idempotente e devolve
 * o próprio `c` quando nada mudou. As 6 h contam de `readyAt`. */
export function settleClonePreparing(c: Character, now = Date.now()): Character {
  if (!c.clonePreparing) return c;
  if (c.clone) return { ...c, clonePreparing: undefined };
  if (now < c.clonePreparing.readyAt) return c;
  const readyAt = c.clonePreparing.readyAt;
  const city = c.clonePreparing.city;
  const n: Character = { ...c, clonePreparing: undefined, clone: { createdAt: readyAt, expiresAt: readyAt + CLONE_DURATION_MS } };
  return notice(n, 'clone.ready', 'guild', 2, { city }, 'cidade');
}

/** Liquida o Clone: ativa o preparo vencido e, quando as 6 h acabam,
 * encerra a fila do clone com o `finishWork()` normal (marcado como do
 * Clone no parâmetro `owner` da notificação) e o clone some — a luta do
 * herói continua. Sem fila rodando, o clone some em silêncio (sem
 * notificação — não há nada para resumir). Idempotente. */
export function settleClone(c: Character, now = Date.now()): Character {
  let n = settleClonePreparing(c, now);
  if (!n.clone || now < n.clone.expiresAt) return n;
  const expiresAt = n.clone.expiresAt;
  if (n.idle?.owner === 'clone') n = finishWork(n, expiresAt);
  return { ...n, clone: undefined };
}
