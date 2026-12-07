import { describe, it, expect, afterEach } from 'vitest';
import { setLanguage, t } from './i18n';
import { addGold, createCharacter } from './rules';
import { migrate } from './save';

const hero = () => createCharacter({ name: 'Teste', sex: 'Outros', avatar: 'avatar_01', gameClass: 'physical', goddessBonus: 'worker' });

afterEach(() => setLanguage('pt-BR'));

describe('Fase 1b — migração do extrato da Carteira', () => {
  const legacy = (label: string, amount = 10) => ({ label, amount, at: 1700000000000 });
  const txs = (list: any[]) => migrate({ version: 3, character: { ...hero(), transactions: list } }).character.transactions;

  it('mapeia rótulos PT conhecidos para chave + parâmetros', () => {
    const [v, s, tr, inn, tav] = txs([
      legacy('Vitória: Slime Azul', 30),
      legacy('Venda: 3x Erva Comum', 15),
      legacy('Viagem para Kaelis', -20),
      legacy('Hospedaria', -50),
      legacy('Taverna', -20),
    ]);
    expect(v.key).toBe('wallet.victory');
    expect(v.params).toEqual({ monster: 'Slime Azul' });
    expect(s.key).toBe('wallet.sale');
    expect(s.params).toEqual({ amount: 3, item: 'Erva Comum' });
    expect(tr.key).toBe('wallet.travel');
    expect(tr.params).toEqual({ city: 'Kaelis' });
    expect(inn.key).toBe('wallet.inn');
    expect(tav.key).toBe('wallet.tavern');
  });

  it('rótulo desconhecido fica como texto legado (sem chave)', () => {
    const [x] = txs([legacy('Recompensa misteriosa', 99)]);
    expect(x.key).toBeUndefined();
    expect(x.label).toBe('Recompensa misteriosa');
  });

  it('transação já migrada (com chave) passa direto', () => {
    const [x] = txs([{ label: 'Vitória: Slime Azul', key: 'wallet.victory', params: { monster: 'Slime Azul' }, amount: 30, at: 1 }]);
    expect(x.key).toBe('wallet.victory');
    expect(x.params).toEqual({ monster: 'Slime Azul' });
  });

  it('addGold com chave guarda chave + parâmetros e resolve o rótulo em pt-BR', () => {
    const c = addGold(hero(), 30, { key: 'wallet.victory', params: { monster: 'Slime Azul' } });
    const [x] = c.transactions;
    expect(x.key).toBe('wallet.victory');
    expect(x.params).toEqual({ monster: 'Slime Azul' });
    expect(x.label).toBe('Vitória: Slime Azul');
    expect(t(x.key!, x.params)).toBe('Vitória: Slime Azul');
  });
});
