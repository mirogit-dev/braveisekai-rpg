export type GameClass = 'magical' | 'physical' | 'blessed' | 'renegade';
/** Idiomas do jogo, em ordem de prioridade: 1º pt-BR, 2º English, 3º Español. */
export type Language = 'pt-BR' | 'en' | 'es';
export type GoddessBonus = 'wealth' | 'divine_power' | 'worker';
export type City = 'Verena' | 'Kaelis' | 'Zarik';
export type Rank = 'Sem registro' | 'F' | 'E' | 'D' | 'C' | 'B' | 'A' | 'S';
/** ID estável da profissão: slug do nome canônico em PT (Fase 4, lote 1). */
export type Profession = 'flores' | 'minerios' | 'agricultura' | 'lenhador' | 'algodao';
/** ID neutro da categoria de notificação (Fase 4, lote 1). */
export type NoticeCategory = 'work' | 'guild' | 'character' | 'system';
export type NoticeAction = 'inventario' | 'cidade' | 'personagem' | 'deck' | 'guilda' | 'ajustes' | 'cacar';
/** `'cacar'` (Luta Contínua, Lote 3): ação da notificação final da luta contínua — leva à tela de Caçar. */
/** ID neutro da categoria de item (Fase 4, lote 1). */
export type ItemCategory = 'coletaveis' | 'drops' | 'fabricados';
export type Params = Record<string, string | number>;

/** Elemento da carta (Opção 2, Fase 3 — GDD 0.6.22): ID estável do elemento
 * (`fogo`/`vento`/`terra`/`agua`/`luz`/`escuridao`/`neutro`); sem o campo =
 * Neutro. Só afeta o dano direto da carta (vantagem ×1,15/×0,85 [PROV]
 * contra o elemento do monstro). */
export interface Card { id: string; name: string; level: number; mana: number; effect: string; class: string; number: number; element?: string; species?: string; selfHpPct?: number; }
/** `id` é a chave canônica (slug do nome em PT); o nome exibido vem de `data.item.<id>`. */
export interface ItemStack { id: string; category: ItemCategory; quantity: number; value: number; }
export interface Notice { id: string; key: string; params?: Params; category: NoticeCategory; priority: 1 | 2 | 3; action?: NoticeAction; read: boolean; at: number; }
export interface Transaction { label: string; amount: number; at: number; key?: string; params?: Params; }
/** `effectId` é o ID da receita (slug) ou do pergaminho; `stat` usa `'luck'` interno (Fase 4, lote 1). */
export interface ActiveEffect { effectId: string; stat: 'ATK' | 'XP' | 'luck'; value: number; endsAt: number; }
/** Intervalo em que um efeito vale durante o trabalho. */
export interface Buff { effectId: string; stat: ActiveEffect['stat']; value: number; from: number; to: number; }
/** `luck` e `buffs` são fotografados para que ciclos já feitos não mudem depois. */
export type WorkPosture = 'cautious' | 'balanced' | 'ambitious';
/** Escolha num mini evento: ruins têm `safe`/`bold`; bons têm `keep`/`trade`. */
export type WorkChoice = 'safe' | 'bold' | 'keep' | 'trade';
/** Postura de batalha (Opção 2, Fase 2 — GDD 0.6.21): mesmas 3 do trabalho
 * (PR #23), com multiplicadores de dano [PROV] em `BATTLE_POSTURES`. */
export type BattlePosture = 'cautious' | 'balanced' | 'ambitious';
export interface WorkPendingEvent { cycle: number; eventId: string; kind: 'bad' | 'good'; }
/** Dono da fila de trabalho (Luta Contínua, Lote 2b — GDD 0.6.30): sem o
 * campo = o herói; `'clone'` = a fila é do Clone (só existe com Clone
 * ativo — a luta do herói + o trabalho do clone, 2 filas ao mesmo tempo). */
export interface IdleJob { profession: Profession; city: City; startedAt: number; duration: number; luck?: number; buffs?: Buff[]; baseHp?: number; baseMana?: number; notified?: number; posture?: WorkPosture; decisions?: Record<string, WorkChoice>; pendingNotified?: number; owner?: 'hero' | 'clone'; }
/** Luta contínua (Luta Contínua, Lote 2 — GDD 0.6.30): o mesmo molde do
 * `IdleJob`, mas para lutas — 1 luta por ciclo de 15 min, máx. 24 em 6 h,
 * contra um monstro comum. Deck, postura e Waifu são fotografados no início
 * (mudanças no meio da sequência não a afetam); `baseHp`/`baseMana`/
 * `baseLevel`/`baseXp` são o estado de partida da simulação. `notified`
 * não é usado: a notificação final é única porque `finishFight` limpa o `idleFight`. */
export interface IdleFight { monster: string; city: City; startedAt: number; duration: number; baseHp?: number; baseMana?: number; baseLevel?: number; baseXp?: number; deck?: string[]; posture?: BattlePosture; waifu?: string; notified?: number; }
/** Preparo do Clone (Luta Contínua, Lote 2b): 2 min fixos em tempo real —
 * fechar o jogo não cancela nem pausa; ao fim vira `Clone` (6 h a partir
 * de quando ficou pronto, não de quando foi pago). */
/** Clone ativo: 6 h a partir de `createdAt` (quando ficou pronto). */
export interface ClonePreparing { startedAt: number; readyAt: number; city: City; }
export interface Clone { createdAt: number; expiresAt: number; }
export interface ActiveContract { id: string; progress: number; notified?: boolean; }

export interface Stats { fights: number; wins: number; losses: number; draws: number; fled: number; bosses: number; contracts: number; workCycles: number; itemsGathered: number; crafted: number; goldEarned: number; }

export interface Character {
  id: string; name: string; sex: 'Masculino' | 'Feminino' | 'Outros'; avatar: string; age: number;
  level: number; xp: number; gold: number; seals: number;
  hp: number; maxHp: number; mana: number; maxMana: number;
  power: number; resistance: number; luck: number; freeAttributePoints: number;
  gameClass: GameClass; goddessBonus: GoddessBonus; deck: string[]; createdAt: number; city: City;
  inventory: ItemStack[]; notices: Notice[]; transactions: Transaction[];
  guildRank: Rank; guildMerit: number; contracts: ActiveContract[];
  contractsDone: Record<string, number>;
  /** Herdeiro: o título é gerado na exibição a partir destes dois campos (Fase 4, lote 1). */
  heirSex?: Character['sex']; heirAncestor?: string; familyDiscount?: boolean;
  /** Companheira ativa (Opção 2, Fase 1 — GDD 0.6.20): ID estável da Waifu.
   * Os pontos de afinidade vivem no mapa `waifuAffinityPoints` (0–10.000
   * por Waifu, padrão 0; a estrela 1–5 é derivada pelos patamares 500 /
   * 2.000 / 5.000 / 10.000, 0.6.32) para sobreviver à troca de companheira.
   * Saves antigos sem os campos = sem companheira; nenhum dos dois quebra
   * o save. */
  waifu?: string;
  waifuAffinityPoints?: Record<string, number>;
  /** Skins das Waifus (GDD 0.6.36): `waifuSkins` guarda as skins
   * desbloqueadas por Waifu (a Padrão não entra — já vem); `waifuSkin`
   * guarda a skin equipada por Waifu ('padrao' quando ausente);
   * `waifuMissions` guarda as missões de skin aceitas, com o progresso
   * (0–alvo; concluir tira do mapa e desbloqueia a skin). Saves antigos
   * sem os campos = só Padrão, sem quebra de save. */
  waifuSkins?: Record<string, string[]>;
  waifuSkin?: Record<string, string>;
  waifuMissions?: Record<string, number>;
  /** Postura de batalha escolhida na tela de Caçar (Opção 2, Fase 2 — GDD
   * 0.6.21): persiste no save; sem o campo = Equilibrado. 3 presets de deck
   * (cada um é um deck válido de 1–20 cartas); sem os campos = sem presets.
   * Nenhum dos dois quebra o save. */
  battlePosture?: BattlePosture;
  deckPresets?: string[][];
  stats: Stats; boardRefresh?: { window: number; count: number };
  examNotified?: Rank; boardWindow?: number; seenVersion?: string; lastBackup?: number; backupReminder?: number;
  idle?: IdleJob; activeEffects: ActiveEffect[];
  /** Luta contínua em andamento (Lote 2): sem o campo = sem luta contínua.
   * Cooldown global do chefe (decisão D11): instante do início da última
   * luta contra chefe — um só relógio de 12 h para todos os chefes. */
  idleFight?: IdleFight; bossFoughtAt?: number;
  /** Clone (Luta Contínua, Lote 2b): sem os campos = sem clone e sem
   * preparo em andamento (saves antigos continuam válidos, sem quebra). */
  clonePreparing?: ClonePreparing; clone?: Clone;
}
export interface Hero { id: string; name: string; heirSex?: Character['sex']; heirAncestor?: string; sex: Character['sex']; avatar: string; gameClass: GameClass; level: number; age: number; rank: Rank; gold: number; inheritance: number; diedAt: number; }
/** Sobrevive à morte do personagem. `pending` é o antecessor que ainda pode deixar sucessor. */
export interface Lineage { heroes: Hero[]; pending?: string; }
/** Save versão 4 (Fase 4, lote 1). Saves de versão anterior são incompatíveis
 * e começam do zero — decisão do Pablo (07/12/2026): o jogo é um beta em que
 * só ele joga para testar, e quebrar o save compensa pelo benefício da tradução. */
export interface SaveData { version: 4; character: Character; language?: Language; }
