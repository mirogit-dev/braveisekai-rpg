import type {Character,SaveData} from './types';
const KEY='brave-isekai-save';
export function loadSave():SaveData|null{try{const raw=localStorage.getItem(KEY);if(!raw)return null;const s=JSON.parse(raw);if(!s.character)return null;const c=s.character;Object.assign(c,{seals:c.seals??0,inventory:c.inventory??[],notices:c.notices??[],transactions:c.transactions??[],guildRank:c.guildRank??'Sem registro',guildMerit:c.guildMerit??0,activeEffects:c.activeEffects??[]});return {version:2,character:c};}catch{return null;}}
export function saveCharacter(character:Character){localStorage.setItem(KEY,JSON.stringify({version:2,character} satisfies SaveData));}
export function deleteSave(){localStorage.removeItem(KEY);}
