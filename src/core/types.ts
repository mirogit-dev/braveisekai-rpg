export type GameClass = 'magical' | 'physical' | 'blessed' | 'renegade';
/** Idiomas do jogo, em ordem de prioridade: 1º pt-BR, 2º English, 3º Español. */
export type Language = 'pt-BR' | 'en' | 'es';
export type GoddessBonus = 'wealth' | 'divine_power' | 'worker';
export type City = 'Verena' | 'Kaelis' | 'Zarik';
export type Rank = 'Sem registro' | 'F' | 'E' | 'D' | 'C' | 'B' | 'A' | 'S';
export type Profession = 'Flores' | 'Minérios' | 'Agricultura' | 'Lenhador' | 'Algodão';
export type NoticeCategory = 'Trabalho' | 'Guilda & Caça' | 'Personagem' | 'Sistema';
export type NoticeAction = 'inventario' | 'cidade' | 'personagem' | 'deck' | 'guilda' | 'ajustes';
export type Params = Record<string, string | number>;

export interface Card { id: string; name: string; level: number; mana: number; effect: string; class: string; number: number; }
export interface ItemStack { id: string; name: string; category: string; quantity: number; value: number; }
export interface Notice { id: string; key: string; params?: Params; category: NoticeCategory; priority: 1 | 2 | 3; action?: NoticeAction; read: boolean; at: number; }
export interface Transaction { label: string; amount: number; at: number; key?: string; params?: Params; }
export interface ActiveEffect { name: string; stat: 'ATK' | 'XP' | 'Sorte'; value: number; endsAt: number; }
/** Intervalo em que um efeito vale durante o trabalho. */
export interface Buff { name: string; stat: ActiveEffect['stat']; value: number; from: number; to: number; }
/** `luck` e `buffs` são fotografados para que ciclos já feitos não mudem depois. */
export interface IdleJob { profession: Profession; city: City; startedAt: number; duration: number; luck?: number; buffs?: Buff[]; baseHp?: number; baseMana?: number; notified?: number; }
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
  title?: string; familyDiscount?: boolean;
  stats: Stats; boardRefresh?: { window: number; count: number };
  examNotified?: Rank; boardWindow?: number; seenVersion?: string; lastBackup?: number; backupReminder?: number;
  idle?: IdleJob; activeEffects: ActiveEffect[];
}
export interface Hero { id: string; name: string; title?: string; sex: Character['sex']; avatar: string; gameClass: GameClass; level: number; age: number; rank: Rank; gold: number; inheritance: number; diedAt: number; }
/** Sobrevive à morte do personagem. `pending` é o antecessor que ainda pode deixar sucessor. */
export interface Lineage { heroes: Hero[]; pending?: string; }
/** Save versão 3. `language` é opcional: saves antigos não o têm e assumem pt-BR. */
export interface SaveData { version: 3; character: Character; language?: Language; }
