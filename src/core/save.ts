import type {Character,SaveData} from "./types";
const KEY="brave-isekai-rpg-save-v0.1";
export function loadSave():SaveData|null{try{const raw=localStorage.getItem(KEY);return raw?JSON.parse(raw) as SaveData:null;}catch{return null;}}
export function saveCharacter(character:Character){localStorage.setItem(KEY,JSON.stringify({version:1,character} satisfies SaveData));}
export function deleteSave(){localStorage.removeItem(KEY);}