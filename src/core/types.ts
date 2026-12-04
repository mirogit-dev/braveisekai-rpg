export type GameClass="magical"|"physical"|"blessed"|"renegade";
export type GoddessBonus="wealth"|"divine_power"|"worker";
export interface ItemStack { id:string; name:string; category:string; quantity:number; value:number; }
export interface Notice { id:string; key:string; params?:Record<string,string|number>; category:string; priority:1|2|3; read:boolean; at:number; }
export interface Character {
 id:string; name:string; sex:"Masculino"|"Feminino"|"Outros"; avatar:string; age:number; level:number; xp:number; gold:number; seals:number;
 hp:number; maxHp:number; mana:number; maxMana:number; power:number; resistance:number; luck:number; freeAttributePoints:number;
 gameClass:GameClass; goddessBonus:GoddessBonus; deck:string[]; createdAt:number; city:string;
 inventory:ItemStack[]; notices:Notice[]; transactions:{label:string;amount:number;at:number}[]; guildRank:string; guildMerit:number;
 idle?:{profession:string;startedAt:number;duration:number;manaSpent:number}; activeEffects:{name:string;stat:string;value:number;endsAt:number}[];
}
export interface SaveData { version:2; character:Character; }
