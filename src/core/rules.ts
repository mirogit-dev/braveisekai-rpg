import type { Character, GameClass, GoddessBonus } from "./types";
import cards from "../data/cards.json";
export const CLASS_LABELS:Record<GameClass,string>={magical:"Mágica",physical:"Física",blessed:"Abençoada",renegade:"Renegada"};
export const GODDESS:Record<GoddessBonus,{name:string;description:string}>={
 wealth:{name:"A Riqueza",description:"+15% de chance de drops de monstros e +12% de ouro nas missões da Guilda."},
 divine_power:{name:"O Poder Divino",description:"+15% de dano real contra monstros e +5% contra chefes."},
 worker:{name:"O Trabalhador",description:"+15% de itens na coleta, +10% de defesa contra NPCs e +12% de ouro ao vender itens."}
};
export function createCharacter(input:{name:string;sex:"Masculino"|"Feminino"|"Outros";avatar:string;gameClass:GameClass;goddessBonus:GoddessBonus}):Character{
 return {id:crypto.randomUUID(),name:input.name.trim(),sex:input.sex,avatar:input.avatar,age:18,level:0,xp:0,gold:100,
 hp:1000,maxHp:1000,mana:1000,maxMana:1000,power:0,resistance:0,luck:0,freeAttributePoints:10,gameClass:input.gameClass,
 goddessBonus:input.goddessBonus,deck:[],createdAt:Date.now(),city:"Verena"};
}
export function getCardsForClass(gameClass:GameClass){
 const prefix:Record<GameClass,string>={magical:"magical",physical:"physical",blessed:"blessed",renegade:"renegade"};
 return (cards as Array<{id:string;class:string;level:number}>).filter(c=>c.class==="basic"||c.class===prefix[gameClass]);
}
export function addCardToDeck(deck:string[],cardId:string,level:number){
 const card=(cards as Array<{id:string;level:number}>).find(c=>c.id===cardId);
 if(!card) throw new Error("Carta não encontrada.");
 if(card.level>level) throw new Error("Seu nível ainda não permite usar esta carta.");
 if(deck.length>=20) throw new Error("O deck já possui 20 cartas.");
 if(deck.filter(id=>id===cardId).length>=5) throw new Error("Limite de 5 cópias por carta.");
 return [...deck,cardId];
}
export function removeCardFromDeck(deck:string[],index:number){return deck.filter((_,i)=>i!==index);}
export function spendAttributePoint(character:Character,attribute:"power"|"resistance"|"luck"){
 if(character.freeAttributePoints<=0) throw new Error("Você não possui pontos livres.");
 const cap=Math.min(100,character.level+10);
 if(character[attribute]>=cap) throw new Error("Atributo já atingiu o limite permitido para seu nível.");
 return {...character,[attribute]:character[attribute]+1,freeAttributePoints:character.freeAttributePoints-1};
}
