export type GameClass = "magical" | "physical" | "blessed" | "renegade";
export type GoddessBonus = "wealth" | "divine_power" | "worker";
export interface Character {
  id:string; name:string; sex:"Masculino"|"Feminino"|"Outros"; avatar:string;
  age:number; level:number; xp:number; gold:number; hp:number; maxHp:number;
  mana:number; maxMana:number; power:number; resistance:number; luck:number; freeAttributePoints:number;
  gameClass:GameClass; goddessBonus:GoddessBonus; deck:string[];
  createdAt:number; city:string;
}
export interface SaveData { version:1; character:Character; }