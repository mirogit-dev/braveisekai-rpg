// Fase 6 — polimento e release da multi-língua (Beta 0.7).
//
// Portão final de release: paridade total nos 3 arquivos (937 chaves na
// Fase 6; 940 após as 3 chaves ui.avatar.* dos avatares negros na criação;
// 945 após as 5 chaves ui.create.goddess.* da carta da Deusa (a chave
// ui.create.goddess.hint saiu e ui.create.goddess.talk entrou na revisão
// do retrato, mantendo 5 chaves e 945 no total);
// 965 após as 20 chaves das cartas de lore dos avatares (6 títulos + 12 parágrafos
// de lore + botão "Escolher" + botão "Conhecer o herói"; os 6 nomes próprios são idênticos nos 3 idiomas),
// 971 após os temas temáticos (7 chaves ui.theme.* novas — título, 3 nomes e
// 3 descrições — menos ui.aria.theme, apagada com o botão sol/lua; o nome
// "Aincrad" é idêntico nos 3 idiomas),
// 972 após o rótulo curto ui.theme.label ("Tema"/"Theme") dos seletores
// compactos de idioma e tema na criação (o rótulo é idêntico em PT e ES),
// 969 após a correção da auditoria (M-04: 2 chaves mortas ui.deck.locked_level
// e ui.hunt.locked; M-05: app.title morta, sem uso em runtime).
// 992 após o redesenho dos mini eventos de trabalho (0.6.18): 23 chaves novas
// (3 core.error.*, work.event_pending, work.hp_low e 18 ui.work.* de postura
// e escolhas; "Cauteloso"/"Equilibrado"/"Ambicioso"/"Postura" são idênticos em ES).
// 1011 após a Opção 2, Fase 0 (0.6.19): 19 chaves novas (12 data.species.*,
// 6 data.element.* e ui.hunt.species_element; o template "{species} ·
// {element}" é idêntico nos 3 idiomas; "Slime"/"Goblin"/"Elemental" são
// idênticos em EN; em ES somam "Constructo", "Mítico", "Planta" e "Neutro").
// 1052 após a Opção 2, Fase 1 (0.6.20): 41 chaves novas (1 data.element.luz,
// 24 data.waifu.*, 8 ui.hero.waifu_*, 6 core.combat.waifu_* e 2
// core.error.waifu_*; os 6 nomes são idênticos em EN/ES e os 6 papéis e a
// "Luz" são idênticos em ES).
// 1074 após a Opção 2, Fase 2 (0.6.21): 22 chaves novas (7 ui.hunt.posture_*,
// 6 ui.hunt.scout_*, 7 ui.deck.preset_* e 2 core.error.preset_*; "Cauteloso"/
// "Equilibrado"/"Ambicioso", "equilibrado" e "{count} cartas" são idênticos em ES).
// 1086 após a Opção 2, Fase 4 (0.6.23): 12 chaves novas (4 data.contract.*,
// 3 data.governance.*.name, 3 core.combat.governance_* e 2 ui.guild.kill_*;
// "Colapso Sísmico" e "Derrotar {amount}× {species}" são idênticos em ES).
// 1092 após o redesign da Companheira (0.6.24): saldo +6 — 7 chaves novas
// (3 ui.deck.tab_*, ui.deck.companion_hint, ui.hero.waifu_change,
// ui.hero.waifu_passive e ui.hero.waifu_intervention) menos a morta
// ui.hero.waifu_none (o Herói não mostra mais "nenhuma escolhida");
// "Cartas" é idêntico em ES.
// 1093 após os ajustes da Companheira (0.6.25): +1 chave nova
// (`ui.hero.waifu_remove` — "Remover"/"Remove"/"Quitar", sem idênticos
// em EN/ES; `data.*` segue 624).
// 1097 após a batalha polida (0.6.26): saldo +4 — 5 chaves novas
// (`ui.arena.flee`, `ui.arena.flee_confirm`, `ui.arena.waifu_intervention`,
// `ui.arena.waifu_ready` e `ui.arena.waifu_used`) menos a morta
// `ui.arena.skip` (o botão Pular saiu da arena); nenhum idêntico em EN/ES
// ("Usada" em ES virou "Utilizada" para não colidir com o PT; `data.*` segue 624).
// 1105 após os ajustes da batalha (0.6.27): saldo +8 — 10 chaves novas
// (1 `core.combat.shield_break` e 9 `ui.arena.*`: `barrier`, `barrier_broken`,
// `crit`, `log`, `log_close`, `log_title`, `waifu_intervention_ready`,
// `waifu_intervention_used` e `waifu_passive`) menos as mortas
// `ui.arena.waifu_ready` e `ui.arena.waifu_used` (o chip separa a passiva,
// sempre ativa, do estado da intervenção); "Log" é idêntico em EN (entra no
// `EN_IDENTICAL`); `data.*` segue 624).
// 1103 após a Luta Contínua, Lotes 0 e 1 (0.6.30): saldo −2 — as chaves
// mortas `ui.arena.speed1`/`ui.arena.speed2` saem com o botão de velocidade
// 2× da arena; `data.*` segue 624.
// 1127 após a Luta Contínua, Lote 2 (0.6.30): saldo +8 — 8 chaves novas
// (7 `core.error.*`: `already_fighting`, `boss_cooldown`, `fight_ineligible`,
// `stop_fight_eat`, `stop_fight_first`, `stop_fight_hunt`, `stop_fight_travel`;
// e 1 `ui.hunt.boss_cooldown`, o tempo restante do chefe no botão da Caçar).
// 1119 após as notas de arena (0.6.30): saldo +16 — 17 chaves novas
// (1 `core.error.low_mana_hunt` e 16 `ui.arena.*`: `fight_again`,
// `last_cards`, `last_cards_none`, `rematch_boss`, `stats`,
// `stats_barrier_value`, `stats_barriers`, `stats_cards`, `stats_crits`,
// `stats_damage_dealt`, `stats_damage_taken`, `stats_foe`, `stats_title`,
// `stats_turns`, `stats_waifu`, `stats_you`) menos a morta `ui.arena.full_log`
// (o `<details>` do registro completo sai da tela de fim de luta — o log
// continua só na tela do Log, pelo botão Log); `ui.arena.continue` muda de
// valor ("Continuar" → "Voltar a Caçar"); em ES entram no allowlist
// `ui.arena.last_cards`, `ui.arena.stats_crits`, `ui.arena.stats_foe` e
// `ui.arena.stats_turns` (idênticos ao PT) e saem `ui.arena.continue` e
// `ui.arena.full_log`; `data.*` segue 624.
// 1140 após a Luta Contínua, Lote 2b — o Clone (0.6.30, sem revisão nova):
// saldo +13 — 13 chaves novas (2 `core.error.clone_*`, `clone.ready`,
// `wallet.clone`, 8 `ui.clone.*` e `ui.toast.clone_created`; `data.*` segue
// 624). "Clone" é idêntico em EN (`ui.clone.title` e `wallet.clone` entram
// no allowlist EN); em ES vira "Clon".
// 1166 após a Luta Contínua, Lote 3 — UI, IFA e notificações (0.6.30, sem revisão nova):
// saldo +26 — 26 chaves novas (3 `fight.*` de notificação final + `fight.details` e
// `fight.drops_none`, `work.clone` (o rótulo do Clone), `ui.action.hunt` (ação Caçar),
// 8 `ui.hunt.fight_*` (botão, painel de início, placar e encerrar), 9 `ui.ifa.*`
// (atividade, painel, abrir, drops, avisos e `hp_low`) e 2 `ui.toast.fight_*`;
// `data.*` segue 624). "Clone" e "Drops" são idênticos em EN (`work.clone` e
// `ui.ifa.drops` entram no allowlist EN).
// 1203 após as 3 decisões das flags (10/12/2026): +1 chave
// core.combat.waifu_barrier_break (log da Sabotagem da Mina, que destrói
// metade da barreira do alvo em vez de reduzir Poder).
// 1204 após o novo ritmo das intervenções (10/12/2026): saldo +1 — 2 chaves
// novas `ui.arena.waifu_intervention_in.one`/`.other` (contagem do chip:
// "Intervenção em N turnos", com plural) menos a morta
// `ui.arena.waifu_intervention_used` (o chip não tem mais estado "usada").
// 1206 após a afinidade por pontos (10/12/2026): +2 chaves
// `ui.hero.waifu_affinity_progress` (progresso em pontos até a próxima
// estrela, no card e no banner de lore) e `ui.hero.waifu_affinity_max`
// (afinidade máxima, na 5ª estrela).
// 1224 após a Caçar em telas (0.6.33): +18 chaves `ui.hunt.*` (lista de
// regiões, tela da região, preparação e confirmação); entram no allowlist
// `ui.hunt.scout_drop` em EN ("Drop" é termo do jogo, como `ui.ifa.drops`)
// e `ui.hunt.prep_continue`, `ui.hunt.prep_deck_cards` e `ui.hunt.prep_mode`
// em ES (cognatos legítimos: "Continuar", "{count}/20 cartas", "Modo").
// 1300 após as Skins das Waifus (0.6.36): saldo +76 — 77 chaves novas
// (38 `data.*`: 26 `data.waifu.*.skin.*` — 18 de Mina/Elowen + 8 da
// Padrão das outras 4, que o card e o detalhe exibem — e 12
// `data.skin_mission.*`; 39 `ui.skins.*`/`ui.guild.people_*`/
// `ui.toast.skin_*`/`core.error.skin_*`) menos a morta
// `ui.hero.waifu_skin` (o texto "Skin cosmética no Nv. 5 de Afinidade"
// sai com o sistema real de skins). Entram no allowlist: em EN
// 1466 após as cartas de monstros (0.6.41): +166 chaves — 120
// `data.monster_card.*` (60 nomes + 60 efeitos), 43 `ui.cardvalue.*`
// (valores reais), 3 `ui.hunt.kit_*` (kit no reconhecimento) e
// `core.combat.sacrifice_note` (Pacto de Sangue). Entram no allowlist: em
// EN `ui.cardvalue.mana_gain` ("+{amount} Mana", template) e
// `ui.cardvalue.seal_elemental` ("{mul} elemental", mesma grafia); em ES
// os 9 nomes de carta de monstro cognatos e 12 `ui.cardvalue.*` de grafia
// correta em ES ("físico"/"mágico", templates de DoT/buff, "Cura {amount}
// HP", "Poder", "cura", "{value}% de esquiva", selos). `data.*` vai a 818.
// 1480 após a moldura do guia de cartas (0.6.42): +14 chaves — 5
// `ui.cardtype.*` (Ataque/Magia/Barreira/Cura/Suporte), `ui.card.formula`
// (aria do botão "?") e 8 `ui.cardvalue.*` (agonia, fuga, dano crítico,
// guarda crítica, dissipar, imunidade, cura/Mana por turno). Entram no
// allowlist ES `ui.cardtype.attack`/`ui.cardtype.magic` ("Ataque"/"Magia",
// cognatos legítimos); `data.*` segue 818.
// 1483 após os 3 layouts simples de carta (0.6.43): +3 chaves —
// `ui.card.details`/`ui.card.values`/`ui.card.class_basic` (a
// `ui.card.formula` foi reaproveitada como título da seção no detalhe).
// Entram no allowlist ES `ui.card.formula` ("Fórmula") e
// `ui.card.class_basic` ("Básica"), cognatos legítimos.
// `data.waifu.mina.skin.samurai.name` e
// `data.waifu.elowen.skin.cyberpunk.name` ("Samurai"/"Cyberpunk Neon",
// mesma grafia) e `ui.skins.title`/`ui.skins.current` ("Skins"/"Skin:",
// termo do jogo); em ES `ui.skins.title`, `ui.skins.current`,
// `ui.skins.equipped`, `ui.skins.equip`, `ui.skins.locked` e
// `ui.skins.mission_reward` (cognatos legítimos: "Skins", "Skin:",
// "Equipada", "Equipar", "Bloqueada", "Recompensa"). `data.*` vai a 698.
// 1202 após a renomeação das Waifus (0.6.32): saldo +36 — 38 chaves novas
// (6 data.waifu.*.title, 12 data.waifu.*.lore.p*, 18 data.waifu.*.line*,
// 1 core.combat.waifu_guard e 1 ui.hero.waifu_meet) menos as mortas
// core.combat.waifu_hot (a regeneração da antiga Sylphie saiu com a classe
// Mágica) e core.combat.waifu_barrier (só a Fenra cria barreira agora, e é
// só física); os 6 nomes são idênticos em EN e os 6 nomes + 6 papéis em ES;
// `data.*` vai a 660.
// varredura final por vazamento de PT em EN/ES em TODAS as chaves (não
// só nas data.* — as varreduras dos lotes cobriam subconjuntos), versão
// e metadados da release, playthrough completo nas 3 línguas, troca de
// idioma no meio do jogo e reabertura com save v4 existente.
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { readFileSync } from 'node:fs';
import { setLanguage, t, parityIssues } from './i18n';
import { VERSION } from './version';
import { createCharacter, addCardToDeck, addItem, notice } from './rules';
import { page, type UiState } from '../ui/views';
import { fight } from './combat';
import { startWork, finishWork } from './work';
import { register, accept, board, claim, checkDeliveries, refreshBoard } from './guild';
import { hasUnreadableSave, loadSave, migrate, saveCharacter } from './save';
import { milestones } from './events';
import { createSuccessor } from './lineage';
import { contractName } from './data-names';
import pt from '../data/i18n/pt-BR.json';
import en from '../data/i18n/en.json';
import es from '../data/i18n/es.json';
import type { Hero } from './types';

const hero = () => {
  let c = createCharacter({ name: 'Teste', sex: 'Outros', avatar: 'avatar_01', gameClass: 'physical', goddessBonus: 'worker' });
  for (const id of ['basic_01_strike', 'basic_02_guard', 'basic_03_aura', 'basic_04_heal_pot']) {
    c = { ...c, deck: addCardToDeck(c.deck, id, 0) };
  }
  return c;
};
const ui = (pageName: string, modal = ''): UiState => ({
  lineage: { heroes: [] }, page: pageName, theme: 'rebirth', toast: '', modal, filter: '', deckFilter: 'livres',
});
/** Todas as telas + modais de carteira, notificações e ajustes. */
const allScreens = (c: ReturnType<typeof hero>) =>
  ['personagem', 'deck', 'inventario', 'cidade', 'cacar', 'trabalhar', 'guilda']
    .map((p) => page(c, ui(p))).join('\n')
  + page(c, ui('personagem', 'wallet'))
  + page(c, ui('personagem', 'notices'))
  + page(c, ui('personagem', 'settings'))
  // Folha de detalhes da carta (0.6.43): é onde mora o texto/fórmula.
  + page(c, { ...ui('deck'), cardDetail: { id: 'basic_02_guard' } });

/** Marcadores exclusivos de PT (mesmos das varreduras dos lotes). */
const esMarkers =
  /(^|[^\p{L}])(Filho|Filha|Cria|Ouro|Guilda|Você|não|Não|do|da|dos|das|em|na|nas|um|uma|uns|umas|com|seu|sua|seus|suas|mais|muito|muita|muitos|também|após|quando|hoje|ontem|agora|seja|tem|vai|vem|faz|herói|Herói|monstro|missão|são|São)(?![\p{L}])|ão|ç|nh|lh/u;
const enMarkers =
  /(^|[^\p{L}])(Filho|Filha|Cria|Ouro|Guilda|Você|não|Sorte|de|para|por|com|um|uma|monstro|contrato|missão|herói|Herói|são|São)(?![\p{L}])|ão|ç|lh/u;
const leaks = (j: Record<string, unknown>, re: RegExp) =>
  Object.entries(j).filter(([, v]) => typeof v === 'string' && re.test(v)).map(([k]) => k);
/**
 * Texto visível de um HTML renderizado: sem tags (e sem os atributos, que
 * carregam IDs estáveis em PT por desenho — slugs, data-page, data-craft —
 * e o SVG). A varredura por marcadores de PT só vale sobre o que o jogador
 * lê; aplicada no HTML cru, o regex casaria com `data-page="trabalhar"`
 * ("lh") e `data-craft="pao_de_viagem"` ("_de").
 */
const visibleText = (html: string) =>
  html.replace(/<[^>]*>/g, ' ').replace(/&quot;/g, '"').replace(/&amp;/g, '&').replace(/&#39;|&apos;/g, "'").replace(/\s+/g, ' ');

// Valores idênticos ao PT verificados um a um na varredura final da Fase 6:
// EN — templates sem texto ("T{turn}…",
// "{name}: {effects}", "+{amount} Mana"), "Drop"/"Deck"/"Rank" (mesma
// grafia em EN) e "Selos" (termo mantido por decisão do Pablo).
const EN_IDENTICAL = [
  'core.combat.card_play', 'core.combat.drop', 'core.combat.mana_note', 'core.work.event_bad',
  'data.card.mage_28_supernova.name', 'data.species.elemental', 'data.species.goblin', 'data.species.slime',
  'data.stat.atk', 'data.stat.xp',
  'data.waifu.mina.name', 'data.waifu.elowen.name', 'data.waifu.fenra.name', 'data.waifu.brenna.name', 'data.waifu.elara.name', 'data.waifu.kassia.name',
  'data.waifu.mina.skin.samurai.name', 'data.waifu.elowen.skin.cyberpunk.name',
  'ui.skins.title', 'ui.skins.current',
  'ui.cardvalue.mana_gain', 'ui.cardvalue.seal_elemental',
  'ui.avatar.avatar_01', 'ui.avatar.avatar_02', 'ui.avatar.avatar_03', 'ui.avatar.avatar_07', 'ui.avatar.avatar_08', 'ui.avatar.avatar_09',
  'ui.arena.log', 'ui.clone.title', 'ui.currency.seals', 'ui.hero.rank', 'ui.hunt.scout_drop', 'ui.hunt.species_element', 'ui.ifa.drops', 'ui.nav.deck', 'ui.theme.aincrad.name',
  'wallet.clone', 'work.clone',
  // Trabalho em telas (0.6.46): template sem texto ("HP: −{loss} ({from} → {to})").
  'ui.work.cons_hp_loss',
];
// ES — os 92 cognatos legítimos de data.* (já listados em data-names.test.ts)
// + 56 valores fora de data.* que são grafia correta em ES (ex.: "Atributos",
// "Derrota", "Mercado", "Poder", "Todas", "Sistema", "Contratos", "15 minutos",
// "Deck" como empréstimo usado no jogo) ou templates sem texto.
const ES_IDENTICAL = [
  'core.combat.card_play', 'core.combat.dodged', 'core.work.event_bad',
  'data.card.basic_01_strike.name', 'data.card.basic_07_adrenaline.name', 'data.card.basic_14_ambush.name',
  'data.card.bless_01_smite.name', 'data.card.bless_03_radiant_strike.name', 'data.card.bless_13_holy_nova.name',
  'data.card.bless_17_soothing_light.name', 'data.card.bless_21_cleanse_aura.name', 'data.card.bless_27_miracle_touch.name',
  'data.card.bless_28_angelic_choir.name', 'data.card.bless_31_holy_shield.name', 'data.card.bless_38_sacred_oath.name',
  'data.card.bless_39_light_mantle.name', 'data.card.bless_40_celestial_vigor.name', 'data.card.bless_41_divine_bulwark.name',
  'data.card.mage_08_lightning_arc.name', 'data.card.mage_10_frost_nova.name', 'data.card.mage_12_gale_cutter.name',
  'data.card.mage_17_mana_overload.name', 'data.card.mage_18_inferno_pillar.name', 'data.card.mage_28_supernova.name',
  'data.card.mage_30_apocalypse_nova.name', 'data.card.mage_32_frost_armor.name', 'data.card.mage_36_mana_shield.name',
  'data.card.mage_39_phase_shift.name', 'data.card.mage_42_runic_fortress.name', 'data.card.phys_01_heavy_slash.name',
  'data.card.phys_02_shield_bash.name', 'data.card.phys_15_world_breaker.name', 'data.card.phys_19_buckler_wall.name',
  'data.card.phys_32_tower_shield.name', 'data.card.reneg_04_artery_slice.name', 'data.card.reneg_07_vampiric_bite.name',
  'data.card.reneg_08_hemorrhage.name', 'data.card.reneg_16_poison_dart.name', 'data.card.reneg_20_acid_spit.name',
  'data.card.reneg_22_miasma.name', 'data.card.reneg_27_hydra_venom.name',
  'data.city.kaelis.inn', 'data.city.zarik.tavern',
  'data.class.magical', 'data.class.physical', 'data.class.renegade',
  'data.element.luz', 'data.element.neutro',
  'data.event.algodao.good.fardo_intacto',
  'data.governance.colapso_sismico.name',
  'data.item.escama_de_wyvern', 'data.item.escama_ignea', 'data.item.fragmento_runico', 'data.item.garra_de_yeti',
  'data.item.gel_de_slime', 'data.item.nucleo_de_mitril', 'data.item.pluma_de_grifo', 'data.item.seda_ignifuga',
  'data.item_category.fabricados',
  'data.monster.bandido_renegado', 'data.monster.examinador_de_kaelis', 'data.monster.grifo_real',
  'data.monster.lobo_invernal', 'data.monster.quimera_ignea', 'data.monster.salamandra_gigante',
  'data.monster.slime_azul', 'data.monster.wyvern_glacial',
  'data.profession.agricultura', 'data.profession.flores',
  'data.rank_title.veteran', 'data.recipe.talisman_luck_suffix', 'data.recipe.talisman_text',
  'data.region.submap_01_emerald_fields', 'data.region.submap_06_crystal_mines',
  'data.scroll.atk.label', 'data.scroll.xp.label', 'data.stat.atk', 'data.stat.xp',
  'data.species.constructo', 'data.species.elemental', 'data.species.goblin', 'data.species.mitico',
  'data.species.planta', 'data.species.slime',
  'data.waifu.mina.name', 'data.waifu.mina.role', 'data.waifu.elowen.name', 'data.waifu.elowen.role',
  'data.waifu.fenra.name', 'data.waifu.fenra.role', 'data.waifu.brenna.name', 'data.waifu.brenna.role',
  'data.waifu.elara.name', 'data.waifu.elara.role', 'data.waifu.kassia.name', 'data.waifu.kassia.role',
  'ui.action.deck', 'ui.action.inventory', 'ui.action.settings',
  'ui.arena.defeat', 'ui.arena.draw', 'ui.arena.last_cards', 'ui.arena.stats_crits', 'ui.arena.stats_foe', 'ui.arena.stats_turns', 'ui.arena.turn',
  'ui.aria.settings', 'ui.attr.power', 'ui.attr.title', 'ui.avatar.avatar_01', 'ui.avatar.avatar_02', 'ui.avatar.avatar_03', 'ui.avatar.avatar_07', 'ui.avatar.avatar_08', 'ui.avatar.avatar_09', 'ui.cardkind.attack', 'ui.city.market',
  'ui.create.sex.male', 'ui.deck.equip', 'ui.deck.equipped', 'ui.deck.filter.all',
  'ui.guild.abandon', 'ui.guild.claim', 'ui.guild.deliver_target', 'ui.guild.kill_target', 'ui.guild.kill_species', 'ui.guild.register_title',
  'ui.work.posture', 'ui.work.posture_ambitious', 'ui.work.posture_balanced', 'ui.work.posture_cautious', 'ui.work.posture_current',
  'ui.hero.open_deck', 'ui.hero.waifu_locked', 'ui.hunt.level', 'ui.hunt.level_range', 'ui.hunt.species_element',
  'ui.hunt.posture_ambitious', 'ui.hunt.posture_balanced', 'ui.hunt.posture_cautious', 'ui.hunt.prep_continue', 'ui.hunt.prep_deck_cards', 'ui.hunt.prep_mode', 'ui.hunt.scout_deck_balanced',
  'ui.deck.preset_cards', 'ui.deck.tab_cards',
  'ui.ifa.cycle', 'ui.ifa.cycle_count', 'ui.ifa.left',
  'ui.inv.discard', 'ui.inv.kicker', 'ui.inv.sell_one', 'ui.inv.use',
  'ui.life.days', 'ui.nav.deck', 'ui.nav.inventory', 'ui.notices.all', 'ui.notices.cat_system',
  'ui.settings.title', 'ui.settings.language', 'ui.skins.title', 'ui.skins.current', 'ui.skins.equipped', 'ui.skins.equip', 'ui.skins.locked', 'ui.skins.mission_reward', 'ui.stats.contracts', 'ui.stats.draws', 'ui.stats.losses', 'ui.theme.aincrad.name', 'ui.theme.label',
  'ui.toast.crafted', 'ui.work.cycles_label',
  'ui.work.dur_15m', 'ui.work.dur_1h', 'ui.work.dur_30m', 'ui.work.dur_3h', 'ui.work.dur_6h',
  'ui.work.events', 'ui.workshop.craft', 'wallet.contract',
  // Cartas de monstros (0.6.41): 9 nomes cognatos + 12 valores reais.
  'data.monster_card.mon_morto_vivo_01_toque_gelido.name',
  'data.monster_card.mon_morto_vivo_03_dreno_de_alma.name',
  'data.monster_card.mon_constructo_02_placas_runicas.name',
  'data.monster_card.mon_constructo_03_impacto_sismico.name',
  'data.monster_card.mon_constructo_05_colapso_de_obsidiana.name',
  'data.monster_card.mon_mitico_01_aura_primordial.name',
  'data.monster_card.mon_mitico_02_rugido_ancestral.name',
  'data.monster_card.mon_mitico_05_impacto_primordial.name',
  'data.monster_card.mon_elemental_04_cataclismo_puro.name',
  'ui.cardvalue.kind_physical', 'ui.cardvalue.kind_magic', 'ui.cardvalue.dot',
  'ui.cardvalue.heal', 'ui.cardvalue.buff_stat', 'ui.cardvalue.debuff_stat',
  'ui.cardvalue.mod_pct', 'ui.cardvalue.stat_power', 'ui.cardvalue.stat_healing',
  'ui.cardvalue.dodge', 'ui.cardvalue.seal_elemental', 'ui.cardvalue.seal_posture',
  // Moldura do guia (0.6.42): tipos do guia cognatos em ES.
  'ui.cardtype.attack', 'ui.cardtype.magic',
  // 3 layouts simples (0.6.43): "Fórmula" e "Básica" cognatos em ES.
  'ui.card.formula', 'ui.card.class_basic',
  // Trabalho em telas (0.6.46): cognatos ES ("Ciclo {cycle} de {total}",
  // "Por ciclo", "Evento negativo/positivo", "Continuar", "Cancelar") + template.
  'ui.work.cycle_of', 'ui.work.per_cycle', 'ui.work.event_negative', 'ui.work.event_positive',
  'ui.work.cons_hp_loss', 'ui.work.continue', 'ui.work.cancel',
];

beforeEach(() => {
  const store = new Map<string, string>();
  vi.stubGlobal('localStorage', {
    getItem: (k: string) => store.get(k) ?? null,
    setItem: (k: string, v: string) => { store.set(k, v); },
    removeItem: (k: string) => { store.delete(k); },
  });
});
afterEach(() => { vi.unstubAllGlobals(); setLanguage('pt-BR'); });

describe('paridade final (Fase 6)', () => {
  it('os 3 arquivos têm 1558 chaves, sem falta, sobra ou placeholder divergente', () => {
    expect(Object.keys(pt)).toHaveLength(1558);
    expect(Object.keys(en)).toHaveLength(1558);
    expect(Object.keys(es)).toHaveLength(1558);
    for (const lang of ['en', 'es'] as const) {
      expect(parityIssues(lang)).toEqual({ missing: [], extra: [], placeholders: [] });
    }
    const dataKeys = (j: Record<string, unknown>) => Object.keys(j).filter((k) => k.startsWith('data.')).length;
    expect(dataKeys(pt)).toBe(833);
    expect(dataKeys(en)).toBe(833);
    expect(dataKeys(es)).toBe(833);
  });

  it('valores idênticos ao PT são só o allowlist final (qualquer outro é vazamento)', () => {
    const identical = (j: Record<string, string>) => Object.keys(pt as Record<string, string>).filter((k) => j[k] === (pt as Record<string, string>)[k]).sort();
    expect(identical(en)).toEqual([...EN_IDENTICAL].sort());
    expect(identical(es)).toEqual([...ES_IDENTICAL].sort());
  });

  it('nenhum marcador exclusivo de PT em EN/ES, nas 1558 chaves', () => {
    expect(leaks(es, esMarkers)).toEqual([]);
    expect(leaks(en, enMarkers)).toEqual([]);
  });

  it('"Ouro" e "Guilda" não aparecem em EN/ES; ES usa "Gremio", nunca "Guild"', () => {
    for (const [lang, dict] of [['en', en], ['es', es]] as const) {
      expect(Object.values(dict).some((v) => typeof v === 'string' && v.includes('Ouro'))).toBe(false);
      expect(Object.values(dict).some((v) => typeof v === 'string' && v.includes('Guilda'))).toBe(false);
    }
    expect(Object.values(es).some((v) => typeof v === 'string' && v.includes('Guild'))).toBe(false);
    expect(Object.values(es).some((v) => typeof v === 'string' && v.includes('Gremio'))).toBe(true);
    expect(en['ui.currency.gold']).toBe('Gold');
    expect(es['ui.currency.gold']).toBe('Oro');
    expect(es['ui.guild.title']).toBe('Gremio');
    // O único valor vazio é intencional: em EN o talismã de Sorte não leva
    // preposição ("+5 Luck", nunca "+5 de Luck").
    expect(Object.entries(en).filter(([, v]) => v === '').map(([k]) => k)).toEqual(['data.recipe.talisman_luck_suffix']);
    expect(Object.entries(pt).filter(([, v]) => v === '')).toEqual([]);
    expect(Object.entries(es).filter(([, v]) => v === '')).toEqual([]);
  });
});

describe('versão e metadados da release (Fase 6)', () => {
  it('o jogo é a Beta 0.7 em version.ts, index.html e manifest', () => {
    expect(VERSION).toBe('BETA 0.7');
    const html = readFileSync(new URL('../../index.html', import.meta.url), 'utf8');
    // O index.html estático fica no idioma padrão (pt-BR): o lang e a meta
    // description são atualizados em tempo de execução pelo render
    // (main.ts: documentElement.lang + meta description por t()).
    expect(html).toContain('<html lang="pt-BR">');
    expect(html).toContain('<title>Brave Isekai RPG — Beta 0.7</title>');
    expect(html).toContain('content="Brave Isekai RPG — uma nova vida em outro mundo."');
    const manifest = JSON.parse(readFileSync(new URL('../../public/manifest.webmanifest', import.meta.url), 'utf8'));
    expect(manifest.name).toBe('Brave Isekai RPG — Beta 0.7');
    expect(manifest.short_name).toBe('Brave Isekai');
    // O manifest é estático: lang fica no idioma padrão (pt-BR). Não há
    // manifest por idioma num PWA estático — registrado no GDD_GAPS/log.
    expect(manifest.lang).toBe('pt-BR');
    // O cache do service worker acompanha a release (M-15): um CACHE com a
    // versão antiga quebra a convenção de invalidação por nome.
    const sw = readFileSync(new URL('../../public/sw.js', import.meta.url), 'utf8');
    expect(sw).toContain("const CACHE = 'brave-isekai-v0.7'");
    const pkg = JSON.parse(readFileSync(new URL('../../package.json', import.meta.url), 'utf8'));
    expect(pkg.version).toBe('0.7.0');
    // B-20/B-21: theme-color azul-marinho do céu do logo (o âmbar #e89b00
    // tingia de amarelo a tela de carregamento) e ícones PNG 192/512 —
    // o SVG sozinho não garante o prompt de instalação (critério do
    // Chrome e launchers Android; Safari não aceita SVG). O maskable
    // é o logo com margem de segurança sobre o mesmo azul-marinho.
    expect(html).toContain('content="#0e1e33"');
    expect(manifest.theme_color).toBe('#0e1e33');
    expect(manifest.background_color).toBe('#0e1e33');
    const iconSizes = manifest.icons.map((i: { sizes: string }) => i.sizes);
    expect(iconSizes).toContain('192x192');
    expect(iconSizes).toContain('512x512');
    const maskable = manifest.icons.find((i: { purpose?: string }) => (i.purpose ?? '').includes('maskable'));
    expect(maskable?.src).toBe('/icons/icon-maskable-512.png');
  });

  it('meta description existe traduzida nos 3 idiomas (o render a aplica)', () => {
    expect(pt['ui.meta.description']).toBe('Brave Isekai RPG — uma nova vida em outro mundo.');
    expect(en['ui.meta.description']).toBe('Brave Isekai RPG — a new life in another world.');
    expect(es['ui.meta.description']).toBe('Brave Isekai RPG — una nueva vida en otro mundo.');
  });

  it('save v3 da Beta 0.6.6 é descartado: sem aviso, sem progresso, backup bruto guardado (C-01)', () => {
    // Cenário REAL da Beta 0.6.6: o save é v3 e migrate() o rejeita — o
    // jogador nunca vê system.updated nem mantém o progresso (a frase "Seu
    // progresso foi mantido" não vale para esse caminho). O jogo começa do
    // zero (loadSave() null) e o save bruto fica preservado no backup.
    const raw = JSON.stringify({ version: 3, character: hero() });
    localStorage.setItem('brave-isekai-save', raw);
    expect(() => migrate({ version: 3, character: hero() })).toThrow('Arquivo de save inválido.');
    expect(loadSave()).toBeNull();
    expect(hasUnreadableSave()).toBe(true);
    expect(localStorage.getItem('brave-isekai-save-v2-backup')).toBe(raw);
    // O save original não é apagado nem sobrescrito ao ser descartado.
    expect(localStorage.getItem('brave-isekai-save')).toBe(raw);
  });
});

describe('playthrough final nas 3 línguas (Fase 6)', () => {
  const EXPECTED = {
    'pt-BR': { hero: 'Herói', deck: 'Seu Deck', gold: 'Ouro', guild: 'Guilda', card: 'Postura de Guarda', effect: 'de defesa física simples', create: 'Você foi invocado!', victory: /Vitória em \d+ turno/, work: /Trabalho (concluído|encerrado)/, wallet: 'Vitória: Slime Azul' },
    en: { hero: 'Hero', deck: 'Your Deck', gold: 'Gold', guild: 'Guild', card: 'Guard Stance', effect: 'physical defense for the turn', create: 'You have been summoned!', victory: /Victory in \d+ turns?/, work: /Work (completed|ended)/, wallet: 'Victory: Blue Slime' },
    es: { hero: 'Héroe', deck: 'Tu Deck', gold: 'Oro', guild: 'Gremio', card: 'Postura de Guardia', effect: 'de defensa física simple', create: '¡Has sido invocado!', victory: /Victoria en \d+ turnos?/, work: /Trabajo (completado|terminado)/, wallet: 'Victoria: Slime Azul' },
  } as const;

  it('todas as telas e modais renderizam nas 3 línguas, sem chaves vazando', () => {
    for (const lang of ['pt-BR', 'en', 'es'] as const) {
      setLanguage(lang);
      const c = hero();
      const html = allScreens(c);
      expect(html).not.toMatch(/ui\.[a-z._]+|core\.[a-z._]+|wallet\.[a-z._]+|data\.[a-z._]+|level\.[a-z._]+|system\.[a-z._]+|guild\.[a-z._]+|work\.[a-z._]+|combat\.[a-z._]+|age\.[a-z._]+|effect\.[a-z._]+/);
      const e = EXPECTED[lang];
      for (const s of [e.hero, e.deck, e.gold, e.guild, e.card, e.effect]) expect(html).toContain(s);
      // A criação ("Você foi invocado!") só existe na tela sem personagem.
      expect(page(null, ui('personagem'))).toContain(e.create);
    }
  });

  it('nenhum marcador de PT nas telas em EN/ES; pt-BR segue idêntico', () => {
    setLanguage('en');
    const enHtml = allScreens(hero());
    expect(visibleText(enHtml)).not.toMatch(enMarkers);
    expect(enHtml).not.toContain('Ouro');
    expect(enHtml).not.toContain('Guilda');
    // O rótulo do seletor de idioma era fixo em PT ("Idioma") — corrigido
    // na Fase 6 com a chave ui.settings.language; o seletor virou um
    // controle segmentado (sem o <select> antigo) — o rótulo segue
    // traduzido e o idioma ativo vem marcado.
    expect(enHtml).toContain('>Language</label>');
    expect(enHtml).toContain('data-language="en" class="active"');
    expect(enHtml).not.toContain('language-select');
    setLanguage('es');
    const esHtml = allScreens(hero());
    expect(visibleText(esHtml)).not.toMatch(esMarkers);
    expect(esHtml).not.toContain('Ouro');
    expect(esHtml).not.toContain('Guilda');
    expect(esHtml).not.toContain('Guild');
    expect(esHtml).toContain('>Idioma</label>');
    expect(esHtml).toContain('data-language="es" class="active"');
    expect(esHtml).not.toContain('language-select');
    setLanguage('pt-BR');
    const ptHtml = allScreens(hero());
    expect(ptHtml).toContain('>Idioma</label>');
    expect(ptHtml).toContain('data-language="pt-BR" class="active"');
    expect(ptHtml).not.toContain('language-select');
    expect(ptHtml).toContain('Herói');
    expect(ptHtml).toContain('Seu Deck');
    expect(ptHtml).toContain('Ouro');
    expect(ptHtml).toContain('Guilda');
    expect(ptHtml).toContain('Carteira');
    expect(ptHtml).toContain('Notificações');
    expect(ptHtml).toContain('Ajustes');
    expect(ptHtml).toContain('Atributos');
    expect(ptHtml).toContain('Postura de Guarda');
  });

  it('criar, deck, caça, trabalho, Guilda, carteira, notificações e backup nas 3 línguas', () => {
    for (const lang of ['pt-BR', 'en', 'es'] as const) {
      setLanguage(lang);
      const e = EXPECTED[lang];
      // Caça: log e resumo no idioma ativo.
      const r = fight(hero(), 'slime_azul', () => 0.5);
      expect(r.summary.join('\n')).toMatch(e.victory);
      // Trabalho: início e fim geram notificação traduzida.
      let c = { ...hero(), level: 1 };
      c = startWork(c, 'flores', 15 * 60_000, Date.now());
      c = finishWork(c, Date.now() + 16 * 60_000);
      expect(c.notices.some((n) => e.work.test(t(n.key, n.params ?? {})))).toBe(true);
      // Guilda: registro, mural e aceite; extrato re-traduz o contrato.
      c = register(c);
      const b = board(c);
      expect(b.length).toBeGreaterThan(0);
      c = accept(c, b[0].contract.id);
      expect(c.contracts.length).toBe(1);
      const guildHtml = page(c, ui('guilda'));
      expect(guildHtml).toContain(e.guild);
      expect(guildHtml).toContain(contractName(b[0].contract.id));
      // Carteira: transação de vitória renderizada no idioma ativo.
      const c2 = { ...c, transactions: [{ label: 'Vitória: Slime Azul', key: 'wallet.victory', params: { monster: 'slime_azul' }, amount: 10, at: Date.now() }] };
      expect(page(c2, ui('personagem', 'wallet'))).toContain(e.wallet);
      // Backup: salva e recarrega no idioma ativo, sem perder o personagem.
      saveCharacter(c);
      const loaded = loadSave()!;
      expect(loaded.language).toBe(lang);
      expect(loaded.character.name).toBe('Teste');
      expect(loaded.character.deck).toHaveLength(4);
    }
  });

  it('entregar contrato em EN/ES: extrato e notificações re-traduzem', () => {
    for (const lang of ['en', 'es'] as const) {
      setLanguage(lang);
      let d = { ...hero(), level: 1, gold: 1000 };
      d = register(d);
      let entry;
      for (let i = 0; i < 10 && !entry; i++) {
        entry = board(d).find((x) => x.contract.kind === 'deliver');
        if (!entry) d = refreshBoard(d);
      }
      expect(entry).toBeDefined();
      const x = entry!.contract;
      d = addItem(d, x.target, x.target === 'pao_de_viagem' ? 'fabricados' : 'coletaveis', x.amount, 5);
      d = accept(d, x.id);
      d = checkDeliveries(d);
      d = claim(d, x.id);
      const wallet = page(d, ui('personagem', 'wallet'));
      expect(wallet).toContain(t('wallet.contract', { contract: contractName(x.id) }));
      expect(wallet).not.toContain('Contrato: Praga nos Campos');
      const notices = page(d, ui('personagem', 'notices'));
      expect(notices).toContain(t('guild.completed', { contract: contractName(x.id), gold: x.gold, xp: x.xp, merit: x.merit }));
      expect(notices).not.toContain('Contrato entregue');
      expect(notices).not.toContain('Objetivo concluído');
    }
  });
});

describe('troca de idioma no meio do jogo (Fase 6)', () => {
  const ancestor = (over: Partial<Hero> = {}): Hero => ({
    id: 'h1', name: 'Aldric', sex: 'Masculino', avatar: 'avatar_01', gameClass: 'physical',
    level: 10, age: 90, rank: 'B', gold: 1000, inheritance: 250, diedAt: Date.now(), ...over,
  });
  /** Herói rico em conteúdo traduzível, criado em PT: herdeiro, cartas,
   *  notificações e transações guardam só chaves + parâmetros. */
  const richHero = () => {
    let c = createSuccessor(
      { name: 'Bram', sex: 'Masculino', avatar: 'avatar_01', gameClass: 'magical', goddessBonus: 'wealth' },
      ancestor(),
    );
    for (const id of ['basic_01_strike', 'basic_02_guard', 'basic_03_aura', 'basic_04_heal_pot']) {
      c = { ...c, deck: addCardToDeck(c.deck, id, 0) };
    }
    c = addItem(c, 'gel_de_slime', 'drops', 2, 10);
    c = notice(c, 'level.up', 'character', 2, { level: 2, levels: 1, cards: 3, count: 1 });
    c = notice(c, 'work.completed', 'work', 1, { profession: 'flores', amount: 2, item: 'flor_de_orvalho' });
    c = notice(c, 'guild.completed', 'guild', 1, { contract: 'slimes', gold: 100, xp: 50, merit: 5 });
    c = {
      ...c,
      transactions: [
        { key: 'wallet.victory', label: 'Vitória: Slime Azul', params: { monster: 'slime_azul' }, amount: 10, at: Date.now() },
        { key: 'wallet.contract', label: 'Contrato: Praga nos Campos', params: { contract: 'slimes' }, amount: 100, at: Date.now() },
      ],
    };
    return c;
  };

  it('cartas, título de herdeiro, carteira e notificações re-traduzem a cada troca', () => {
    const c = richHero();
    const render = () => allScreens(c);
    setLanguage('pt-BR');
    expect(render()).toContain('Postura de Guarda');
    expect(render()).toContain('Concede 45 + (Resistência × 10) de defesa física simples no turno.');
    expect(render()).toContain('Filho de Aldric');
    expect(render()).toContain('Vitória: Slime Azul');
    expect(render()).toContain('Contrato: Praga nos Campos');
    expect(render()).toContain('Subiu para o nível 2! Ponto de atributo ganho: 1. Novas cartas liberadas: 3.');
    expect(render()).toContain('Trabalho concluído (Flores): 2x Flor-de-Orvalho.');
    expect(render()).toContain('Contrato entregue: Praga nos Campos (+100 Ouro, +50 XP, +5 PMG).');
    setLanguage('en');
    const enHtml = render();
    expect(enHtml).toContain('Guard Stance');
    expect(enHtml).toContain('Grants 45 + (Resistance × 10) physical defense for the turn.');
    expect(enHtml).toContain('Son of Aldric');
    expect(enHtml).toContain('Victory: Blue Slime');
    expect(enHtml).toContain('Contract: Plague in the Fields');
    expect(enHtml).toContain('Leveled up to level 2! Attribute point gained: 1. New cards unlocked: 3.');
    expect(enHtml).toContain('Work completed (Flowers): 2x Dew Flower.');
    expect(enHtml).toContain('Contract delivered: Plague in the Fields (+100 Gold, +50 XP, +5 PMG).');
    expect(visibleText(enHtml)).not.toMatch(enMarkers);
    expect(enHtml).not.toContain('Ouro');
    setLanguage('es');
    const esHtml = render();
    expect(esHtml).toContain('Postura de Guardia');
    expect(esHtml).toContain('Otorga 45 + (Resistencia × 10) de defensa física simple en el turno.');
    expect(esHtml).toContain('Hijo de Aldric');
    expect(esHtml).toContain('Victoria: Slime Azul');
    expect(esHtml).toContain('Contrato: Plaga en los Campos');
    expect(esHtml).toContain('¡Subiste al nivel 2! Punto de atributo obtenido: 1. Nuevas cartas desbloqueadas: 3.');
    expect(esHtml).toContain('Trabajo completado (Flores): 2x Flor de Rocío.');
    expect(esHtml).toContain('Contrato entregado: Plaga en los Campos (+100 Oro, +50 XP, +5 PMG).');
    expect(visibleText(esHtml)).not.toMatch(esMarkers);
    expect(esHtml).not.toContain('Ouro');
    // Volta ao PT: tudo volta a ser PT, sem resto da troca.
    setLanguage('pt-BR');
    const back = render();
    expect(back).toContain('Postura de Guarda');
    expect(back).toContain('Filho de Aldric');
    expect(back).toContain('Vitória: Slime Azul');
    expect(back).not.toContain('Guard Stance');
    expect(back).not.toContain('Postura de Guardia');
  });

  it('luta nova após a troca usa o idioma ativo; o log antigo é foto da luta', () => {
    const c = richHero();
    setLanguage('pt-BR');
    const ptFight = fight(c, 'slime_azul', () => 0.5);
    expect(ptFight.summary.join('\n')).toMatch(/Vitória em \d+ turno/);
    setLanguage('en');
    const enFight = fight(c, 'slime_azul', () => 0.5);
    expect(enFight.summary.join('\n')).toMatch(/Victory in \d+ turns?/);
    expect(enFight.log.join('\n')).not.toContain('Postura de Guarda');
    expect(enFight.log.join('\n')).not.toContain('Golpe Básico');
    // O log é renderizado na hora da luta (t() na criação), como nas fases
    // anteriores: o registro de uma luta antiga não é re-traduzido.
    expect(ptFight.log.join('\n')).not.toContain('Guard Stance');
  });
});

describe('reabertura com save v4 existente (Fase 6)', () => {
  it('save v4 em ES reabre em ES e re-traduz; trocar e salvar persiste o idioma', () => {
    setLanguage('es');
    const c = hero();
    saveCharacter(c);
    // Reabertura: o idioma vem do save, não da detecção.
    const loaded = loadSave()!;
    expect(loaded.language).toBe('es');
    expect(loaded.character.name).toBe('Teste');
    setLanguage(loaded.language ?? 'pt-BR');
    expect(page(loaded.character, ui('deck'))).toContain('Tu Deck');
    expect(page(loaded.character, ui('deck'))).toContain('Postura de Guardia');
    // O jogador troca para PT no meio do jogo e salva: a próxima abertura é PT.
    setLanguage('pt-BR');
    saveCharacter(loaded.character);
    const reopened = loadSave()!;
    expect(reopened.language).toBe('pt-BR');
    expect(page(reopened.character, ui('deck'))).toContain('Seu Deck');
    expect(page(reopened.character, ui('deck'))).toContain('Postura de Guarda');
  });

  it('save v4 com seenVersion antiga recebe system.updated uma única vez (caso legítimo)', () => {
    // O aviso existe para saves v4: um save v4 com seenVersion diferente da
    // atual (ex.: v4 da Beta 0.7 reaberto numa versão futura) gera a
    // notificação uma vez. Um save real da Beta 0.6.6 é v3 e nunca chega
    // aqui — ele é descartado (ver o teste acima).
    const now = Date.now();
    const c = { ...hero(), seenVersion: 'BETA 0.6.6', createdAt: now, lastBackup: now };
    setLanguage('pt-BR');
    saveCharacter(c);
    const loaded = loadSave()!;
    expect(loaded.character.seenVersion).toBe('BETA 0.6.6');
    const n = milestones(loaded.character, now);
    expect(n.notices.some((x) => x.key === 'system.updated' && x.params?.version === 'BETA 0.7')).toBe(true);
    expect(n.seenVersion).toBe('BETA 0.7');
    expect(milestones(n, now)).toBe(n);
    expect(page(n, ui('personagem', 'notices'))).toContain('O jogo foi atualizado para a BETA 0.7. Seu progresso foi mantido.');
    // Texto do aviso nos 3 idiomas (redação atual; a correção C-01 dos
    // documentos é de outra frente — se a redação mudar, atualize aqui).
    for (const [lang, text] of [['pt-BR', 'O jogo foi atualizado para a BETA 0.7. Seu progresso foi mantido.'],
      ['en', 'The game was updated to BETA 0.7. Your progress was kept.'],
      ['es', 'El juego se ha actualizado a la BETA 0.7. Tu progreso se ha mantenido.']] as const) {
      setLanguage(lang);
      expect(t('system.updated', { version: 'BETA 0.7' })).toBe(text);
    }
  });
});
