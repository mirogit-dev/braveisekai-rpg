import {describe,it,expect} from "vitest";
import {addCardToDeck} from "./rules";
describe("regras do deck v0.1",()=>{
 it("não permite mais de 20 cartas",()=>{const deck=Array.from({length:20},()=> "basic_01_strike");expect(()=>addCardToDeck(deck,"basic_02_guard",1)).toThrow("20 cartas");});
 it("não permite mais de 5 cópias",()=>{const deck=Array.from({length:5},()=> "basic_01_strike");expect(()=>addCardToDeck(deck,"basic_01_strike",1)).toThrow("5 cópias");});
 it("respeita nível mínimo da carta",()=>{expect(()=>addCardToDeck([],"phys_02_shield_bash",1)).toThrow("nível");});
 it("adiciona carta válida",()=>{expect(addCardToDeck([],"basic_01_strike",0)).toEqual(["basic_01_strike"]);});
});