import {describe,it,expect} from "vitest";
import {addCardToDeck,ALL_CARDS,getCardsForClass} from "./rules";

describe("regras do deck v0.2",()=>{
 it("permite equipar carta básica de nível 0 no nível 0",()=>{expect(addCardToDeck([],"basic_01_strike",0)).toEqual(["basic_01_strike"])});
 it("permite equipar carta inicial mágica de nível 0",()=>{expect(addCardToDeck([],"mage_01_spark",0)).toEqual(["mage_01_spark"])});
 it("não permite mais de 20 cartas",()=>{const deck=Array.from({length:20},()=>"basic_01_strike");expect(()=>addCardToDeck(deck,"basic_02_guard",0)).toThrow("20 cartas")});
 it("não permite mais de 5 cópias",()=>{const deck=Array.from({length:5},()=>"basic_01_strike");expect(()=>addCardToDeck(deck,"basic_01_strike",0)).toThrow("5 cópias")});
 it("respeita nível mínimo da carta",()=>{expect(()=>addCardToDeck([],"phys_02_shield_bash",0)).toThrow("nível")});
 it("carrega 60 cartas por classe (15 básicas + 45 específicas)",()=>{for(const c of ["magical","physical","blessed","renegade"] as const)expect(getCardsForClass(c)).toHaveLength(60)});
 it("catálogo tem 195 cartas únicas",()=>{expect(ALL_CARDS).toHaveLength(195);expect(new Set(ALL_CARDS.map(c=>c.id)).size).toBe(195)});
});
