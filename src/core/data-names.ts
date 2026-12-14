/** Nomes de dados por ID estável (Fase 4, lote 1).
 *
 * O ID de um registro de dados é o slug() do nome canônico em PT
 * (ex.: `slime_azul`, `gel_de_slime`, `flores`); os que já tinham ID
 * próprio mantêm ele (contrato, região, pergaminho, classe, bênção).
 * A exibição passa sempre por aqui: nenhuma tela usa mais o `.name` cru
 * de um registro de dados. Os valores das chaves `data.*` são todos em PT
 * neste lote — nada visível muda em nenhum idioma; os lotes 2–6 traduzem.
 */
import ptBR from '../data/i18n/pt-BR.json';
import { t } from './i18n';
import type { GameClass, GoddessBonus, Notice, Params, Profession } from './types';
/** `work.ts` importa `eventName` daqui e `resolveParams` importa
 * `eventLine`/`summarizeEvents` de lá: o ciclo é seguro porque os dois
 * lados só usam o outro dentro de funções, nunca no topo do módulo. */
import { eventLine, isWorkPosture, summarizeEvents } from './work';

/** O dicionário pt-BR é o catálogo de IDs conhecidos (fallback de tudo). */
const hasDataKey = (key: string) => key in ptBR;

export const monsterName = (id: string) => t(`data.monster.${id}`);
/** Espécie e elemento do monstro (Opção 2, Fase 0): o ID é o slug do nome
 * canônico em PT; a exibição usa o idioma ativo. */
export const speciesName = (id: string) => t(`data.species.${id}`);
export const elementName = (id: string) => t(`data.element.${id}`);

/** Nome da Waifu (Opção 2, Fase 1 — GDD 0.6.20; `data.waifu.*`). */
export const waifuName = (id: string) => t(`data.waifu.${id}.name`);
/** Papel da Waifu (Serena/Brava/Equilibrada). */
export const waifuRole = (id: string) => t(`data.waifu.${id}.role`);
/** Descrição da Waifu: papel, passiva, intervenção e valores [PROV]. */
export const waifuDescription = (id: string) => t(`data.waifu.${id}.desc`);
/** Requisito de desbloqueio da Waifu (rank + nível). */
export const waifuUnlock = (id: string) => t(`data.waifu.${id}.unlock`);
/** Título da Waifu (0.6.32, banner de lore — ex.: "A Espada que Não Espera"). */
export const waifuTitle = (id: string) => t(`data.waifu.${id}.title`);
/** Lore exclusiva da Waifu (0.6.32, banner de lore): 2 parágrafos. */
export const waifuLore = (id: string) => [t(`data.waifu.${id}.lore.p1`), t(`data.waifu.${id}.lore.p2`)];
/** Uma das 3 falas da Waifu ao clicar no retrato (0.6.32, efeito de clique):
 * `n` é 1, 2 ou 3. */
export const waifuLine = (id: string, n: number) => t(`data.waifu.${id}.line${n}`);
/** Passiva da Waifu em bloco próprio (0.6.24): separada da `desc` por
 * marcador, sem chave nova — os valores continuam os da Fase 1. */
export const waifuPassive = (id: string) => splitWaifuDesc(waifuDescription(id)).passive;
/** Intervenção da Waifu em bloco próprio (0.6.24). */
export const waifuIntervention = (id: string) => splitWaifuDesc(waifuDescription(id)).intervention;
/** Skin da Waifu (GDD 0.6.36): nome, rótulo (só a Padrão tem — ex.:
 * "Garçonete da Guilda") e mini lore ligada à aparência. */
export const skinName = (waifuId: string, skinId: string) => t(`data.waifu.${waifuId}.skin.${skinId}.name`);
export const skinTag = (waifuId: string, skinId: string) => t(`data.waifu.${waifuId}.skin.${skinId}.tag`);
export const skinLore = (waifuId: string, skinId: string) => t(`data.waifu.${waifuId}.skin.${skinId}.lore`);
/** Missão da skin (GDD 0.6.36): título e texto literais do protótipo. */
export const skinMissionTitle = (id: string) => t(`data.skin_mission.${id}.title`);
export const skinMissionText = (id: string) => t(`data.skin_mission.${id}.text`);
/** Separa "Passiva: … Intervenção…: …" da `data.waifu.*.desc` nos 3
 * idiomas; sem os marcadores, devolve tudo como intervenção. */
const splitWaifuDesc = (desc: string) => {
  const m = desc.match(/^(?:[^.]*\.\s*)?(?:Passiva|Passive|Pasiva):\s*(.*?)\s*(?:Intervenção|Intervention|Intervención)[^:]*:\s*(.*)$/s);
  if (!m) return { passive: '', intervention: desc };
  return { passive: m[1].trim(), intervention: m[2].trim() };
};
/** Nome da Governança do chefe (Opção 2, Fase 4 — GDD 0.6.23; `data.governance.*`). */
export const governanceName = (id: string) => t(`data.governance.${id}.name`);
export const itemName = (id: string) => t(`data.item.${id}`);
export const regionName = (id: string) => t(`data.region.${id}`);
export const professionName = (id: string) => t(`data.profession.${id}`);
export const contractName = (id: string) => t(`data.contract.${id}`);
export const eventName = (id: string) => t(`data.event.${id}`);
/** Narrativa do mini evento de trabalho (tela em telas, 0.6.46 — proposta
 * do Pablo §3.1): o que aconteceu no mundo, em 1–2 frases temáticas. */
export const eventNarrative = (id: string) => t(`data.event.${id}.narrative`);
/** A receita fabricada é o item: o nome é o mesmo ID. */
export const recipeName = (id: string) => itemName(id);
export const cityDesc = (id: string) => t(`data.city.${id}.desc`);
export const cityTavern = (id: string) => t(`data.city.${id}.tavern`);
export const cityInn = (id: string) => t(`data.city.${id}.inn`);
export const goddessName = (id: GoddessBonus) => t(`data.goddess.${id}.name`);
export const goddessDescription = (id: GoddessBonus) => t(`data.goddess.${id}.description`);
export const classLabel = (id: GameClass) => t(`data.class.${id}`);
export const itemCategoryLabel = (id: string) => t(`data.item_category.${id}`);
export const contractCategoryLabel = (id: string) => t(`data.contract_category.${id}`);
export const rankTitleName = (rank: 's' | 'a' | 'veteran') => t(`data.rank_title.${rank}`);
export const statLabel = (stat: 'ATK' | 'XP' | 'luck') => t(`data.stat.${stat.toLowerCase()}`);
export const promotionBenefit = (rank: string) => t(`data.promotion.${rank.toLowerCase()}.benefit`);
export const scrollLabel = (id: string) => t(`data.scroll.${id}.label`);
export const recipeText = (id: string) => t(`data.recipe.${id}.text`);
/** Nome e texto de exibição da carta (Fase 5): o `effect` de `cards.json`
 * continua em PT e é o que o parser (`src/core/effects.ts`) lê; o texto
 * exibido na carta vem daqui, no idioma ativo. As cartas de monstros
 * (GDD 0.6.41, IDs `mon_*`) vivem em `data.monster_card.*` — o roteamento
 * por prefixo faz log, arena e reconhecimento usarem o mesmo caminho. */
export const monsterCardName = (id: string) => t(`data.monster_card.${id}.name`);
export const monsterCardEffectText = (id: string) => t(`data.monster_card.${id}.effect`);
export const cardName = (id: string) => (id.startsWith('mon_') ? monsterCardName(id) : t(`data.card.${id}.name`));
export const cardEffectText = (id: string) => (id.startsWith('mon_') ? monsterCardEffectText(id) : t(`data.card.${id}.effect`));

/** Nome de um efeito ativo: o ID é o da receita (slug) ou do pergaminho. */
export const effectName = (effectId: string) => {
  if (hasDataKey(`data.item.${effectId}`)) return itemName(effectId);
  if (hasDataKey(`data.scroll.${effectId}.label`)) return itemName(slugToItemId(effectId));
  return effectId;
};

/** O pergaminho é um item: seu nome vive em `data.item.<slug do nome>`. */
const SCROLL_ITEM: Record<string, string> = {
  atk: 'tonico_de_foco_marcial',
  xp: 'pergaminho_de_sabedoria',
  luck: 'amuleto_da_fortuna',
};
const slugToItemId = (scrollId: string) => SCROLL_ITEM[scrollId] ?? scrollId;

/** Nome de um alvo de contrato: monstro ou item, sem colisão de slugs. */
export const targetName = (id: string) => {
  if (hasDataKey(`data.monster.${id}`)) return monsterName(id);
  if (hasDataKey(`data.item.${id}`)) return itemName(id);
  return id;
};

/** Título de herdeiro gerado na exibição (decisão do Pablo, § 7 do plano):
 * o save guarda `{ heirSex, ancestorName }`, nunca o texto.
 * Não existe chave base `data.heir_title` — só `.male`/`.female`/`.other`,
 * e `.other` é variante de gênero, não plural: nunca chamar `t('data.heir_title')`
 * nem passar `count`, pois com `count ≠ 1` o `resolveKey` resolveria `.other`
 * como forma de plural (B-08 da auditoria). */
/**
 * Texto de uma notificação para exibição (toast e lista): o parâmetro
 * `owner: 'clone'` marca a notificação final do trabalho do Clone com o
 * rótulo "Clone" (Luta Contínua, Lote 3 — a chave `work.clone` é só o
 * rótulo; o resto do texto vem da chave da notificação).
 */
export const noticeText = (n: Notice) => (n.params?.owner === 'clone' ? `${t('work.clone')} · ` : '') + t(n.key, resolveParams(n.params));

export const heirDisplayTitle = (sex: 'Masculino' | 'Feminino' | 'Outros', ancestorName: string) =>
  t(`data.heir_title.${sex === 'Feminino' ? 'female' : sex === 'Masculino' ? 'male' : 'other'}`, { name: ancestorName });

/**
 * Resolve os parâmetros de uma notificação/transação para exibição: os
 * valores guardados são IDs estáveis e só viram nome no idioma ativo aqui,
 * na renderização. Valores que não são IDs conhecidos passam direto
 * (nome de jogador, nome próprio de cidade, texto já resolvido).
 */
export function resolveParams(params?: Params): Params {
  if (!params) return {};
  const out: Params = {};
  for (const [k, v] of Object.entries(params)) {
    if (typeof v !== 'string') {
      out[k] = v;
      continue;
    }
    switch (k) {
      case 'monster':
      case 'opponent':
        out[k] = hasDataKey(`data.monster.${v}`) ? monsterName(v) : v;
        break;
      case 'item':
        out[k] = hasDataKey(`data.item.${v}`) ? itemName(v) : v;
        break;
      case 'contract':
        out[k] = hasDataKey(`data.contract.${v}`) ? contractName(v) : v;
        break;
      case 'recipe':
        out[k] = hasDataKey(`data.item.${v}`) ? recipeName(v) : v;
        break;
      case 'effect':
        out[k] = effectName(v);
        break;
      case 'profession':
        out[k] = hasDataKey(`data.profession.${v}`) ? professionName(v) : v;
        break;
      case 'event': {
        // O parâmetro guarda o ID (`flores.bad.espinho_venenoso`); a linha
        // com os efeitos só é montada na renderização, no idioma ativo.
        // Texto legado (linha já resolvida) passa direto. A postura (0.6.18)
        // ajusta os números do evento ruim; sem ela, vale a base.
        const profession = v.split('.')[0] as Profession;
        out[k] = hasDataKey(`data.event.${v}`) ? eventLine(profession, v, isWorkPosture(params.posture) ? params.posture : 'balanced') : v;
        break;
      }
      case 'events': {
        // Lista de IDs separados por vírgula (finishWork); o resumo só é
        // montado na renderização. Resumo legado já resolvido passa direto.
        const ids = v.split(',').map((s) => s.trim()).filter(Boolean);
        out[k] = ids.every((id) => hasDataKey(`data.event.${id}`)) ? summarizeEvents(ids) : v;
        break;
      }
      case 'drops': {
        // Drops da luta contínua (Lote 3): o parâmetro guarda "id:qty"
        // separados por vírgula, como `events`; o resumo só é montado na
        // renderização, no idioma ativo. Sem drops, "nenhum".
        if (!v) { out[k] = t('fight.drops_none'); break; }
        const parts = v.split(',').map((s) => s.trim()).filter(Boolean);
        out[k] = parts.every((part) => { const [id] = part.split(':'); return hasDataKey(`data.item.${id}`); })
          ? parts.map((part) => { const [id, qty] = part.split(':'); return `${qty}× ${itemName(id)}`; }).join(' · ')
          : v;
        break;
      }
      case 'target':
        out[k] = targetName(v);
        break;
      case 'species':
        out[k] = hasDataKey(`data.species.${v}`) ? speciesName(v) : v;
        break;
      case 'element':
        out[k] = hasDataKey(`data.element.${v}`) ? elementName(v) : v;
        break;
      default:
        out[k] = v;
    }
  }
  return out;
}
