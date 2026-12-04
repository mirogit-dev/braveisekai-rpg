import type {Character,GameClass,GoddessBonus} from './types';
import cards from '../data/cards.json';
export const CLASS_LABELS:Record<GameClass,string>={magical:'Mágica',physical:'Física',blessed:'Abençoada',renegade:'Renegada'};
export const GODDESS:Record<GoddessBonus,{name:string;description:string}>={
 wealth:{name:'A Riqueza',description:'+15% de chance de drops de monstros e +12% de ouro em contratos da Guilda.'},
 divine_power:{name:'O Poder Divino',description:'+15% de dano real contra monstros e +5% contra chefes.'},
 worker:{name:'O Trabalhador',description:'+15% de itens na coleta, +10% de defesa contra NPCs e +12% de ouro ao vender.'}
};
export const ALL_CARDS=cards as Array<{id:string;name:string;level:number;mana:number;effect:string;class:string;number:number}>;
export function createCharacter(i:{name:string;sex:'Masculino'|'Feminino'|'Outros';avatar:string;gameClass:GameClass;goddessBonus:GoddessBonus}):Character{
 const mana=i.gameClass==='magical'?1500:i.gameClass==='physical'?700:i.gameClass==='blessed'?1100:900;
 return {id:crypto.randomUUID(),name:i.name.trim(),sex:i.sex,avatar:i.avatar,age:18,level:0,xp:0,gold:50,seals:0,hp:1000,maxHp:1000,mana,maxMana:mana,power:0,resistance:0,luck:0,freeAttributePoints:10,gameClass:i.gameClass,goddessBonus:i.goddessBonus,deck:[],createdAt:Date.now(),city:'Verena',inventory:[],notices:[],transactions:[{label:'Bênção inicial',amount:50,at:Date.now()}],guildRank:'Sem registro',guildMerit:0,activeEffects:[]};
}
export function getCardsForClass(c:GameClass){return ALL_CARDS.filter(x=>x.class==='basic'||x.class===c);}
export function addCardToDeck(deck:string[],id:string,level:number){const card=ALL_CARDS.find(x=>x.id===id);if(!card)throw Error('Carta não encontrada.');if(card.level>level)throw Error(`Desbloqueia no nível ${card.level}.`);if(deck.length>=20)throw Error('O deck já possui 20 cartas.');if(deck.filter(x=>x===id).length>=5)throw Error('Limite de 5 cópias por carta.');return [...deck,id];}
export function removeCardFromDeck(deck:string[],i:number){return deck.filter((_,n)=>n!==i);}
export function spendAttributePoint(c:Character,a:'power'|'resistance'|'luck'){if(c.freeAttributePoints<=0)throw Error('Sem pontos livres.');if(c[a]>=Math.min(100,c.level+10))throw Error('Limite do atributo para seu nível atingido.');return {...c,[a]:c[a]+1,freeAttributePoints:c.freeAttributePoints-1};}
export function xpToNext(level:number){return Math.floor(100+level*level*35+level*120);}
export function addXp(c:Character,amount:number){let n={...c,xp:c.xp+amount};let levels=0;while(n.level<100&&n.xp>=xpToNext(n.level)){n.xp-=xpToNext(n.level);n.level++;n.freeAttributePoints++;n.maxHp=Math.min(10000,n.maxHp+45);n.maxMana=Math.min(10000,n.maxMana+(n.gameClass==='magical'?65:n.gameClass==='physical'?25:45));n.hp=n.maxHp;n.mana=n.maxMana;levels++;}return {character:n,levels};}
export function addGold(c:Character,amount:number,label:string){const n={...c,gold:Math.max(0,c.gold+amount),transactions:[{label,amount,at:Date.now()},...c.transactions].slice(0,20)};return n;}
export function notice(c:Character,key:string,category:string,priority:1|2|3,params?:Record<string,string|number>){return {...c,notices:[{id:crypto.randomUUID(),key,category,priority,params,read:false,at:Date.now()},...c.notices].slice(0,50)};}
