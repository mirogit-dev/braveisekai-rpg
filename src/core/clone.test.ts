// Clone, Lote 2b (GDD 0.6.30): segunda fila — o clone trabalha enquanto
// o herói luta. Criação na Oficina (ouro + materiais, sem reembolso),
// preparo fixo de 2 min em tempo real, 6 h de clone, 1 por vez.
// Sem UI em Caçar nem IFA duplo (Lote 3): os testes cobrem o núcleo,
// as guardas, a expiração, o save e a seção da Oficina.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { addItem, countItem, createCharacter } from './rules';
import { startWork } from './work';
import { finishFight, startContinuousFight } from './fightIdle';
import { advanceTime } from './lineage';
import { migrate } from './save';
import { setLanguage } from './i18n';
import { CLONE_COSTS, cloneBlock, createClone, isCloneActive, settleClone, settleClonePreparing } from './clone';
import { page, type UiState } from '../ui/views';

const T0 = 1_700_000_000_000;
const hero = (over: Partial<ReturnType<typeof createCharacter>> = {}) => ({
  ...createCharacter({ name: 'Teste', sex: 'Outros', avatar: 'avatar_01', gameClass: 'physical', goddessBonus: 'worker' }),
  deck: Array(20).fill('basic_01_strike'), hp: 1200, maxHp: 1200, mana: 300, maxMana: 300, gold: 1000, ...over,
});
/** Herói com os materiais do Clone de Verena na bolsa (5 flores + 5 cobre). */
const stocked = (over: Partial<ReturnType<typeof hero>> = {}) => {
  let h = hero(over);
  h = addItem(h, 'flor_de_orvalho', 'coletaveis', 5, 5);
  h = addItem(h, 'minerio_de_cobre', 'coletaveis', 5, 5);
  return h;
};
/** Herói nível 100 com deck só de Cataclismo Supremo: vence no 1º turno. */
const archmage = (over: Partial<ReturnType<typeof hero>> = {}) => ({
  ...hero(), level: 100, hp: 10000, maxHp: 10000, mana: 3500, maxMana: 3500,
  power: 100, resistance: 100, luck: 100, deck: Array(20).fill('mage_30_apocalypse_nova'), ...over,
});
/** Clone pronto em T0 (preparo feito às T0 − 2 min, pronto às T0). */
const withClone = (over: Partial<ReturnType<typeof hero>> = {}) => {
  const h = stocked(over);
  const created = createClone(h, T0 - 2 * 60_000);
  return settleClonePreparing(created, T0);
};
const ui = (pageName: string): UiState => ({
  lineage: { heroes: [] }, page: pageName, theme: 'rebirth', toast: '', modal: '', filter: '', deckFilter: '',
});

beforeEach(() => {
  setLanguage('pt-BR');
  const store = new Map<string, string>();
  vi.stubGlobal('localStorage', {
    getItem: (k: string) => store.get(k) ?? null,
    setItem: (k: string, v: string) => { store.set(k, v); },
    removeItem: (k: string) => { store.delete(k); },
  });
});
afterEach(() => { vi.unstubAllGlobals(); vi.restoreAllMocks(); setLanguage('pt-BR'); });

describe('CLONE_COSTS: a tabela por cidade', () => {
  it('Verena 50 + 5 flores + 5 cobre; Kaelis 350; Zarik 1500, sem selos', () => {
    expect(CLONE_COSTS.Verena).toEqual({ fee: 50, needs: [['flor_de_orvalho', 5], ['minerio_de_cobre', 5]] });
    expect(CLONE_COSTS.Kaelis).toEqual({ fee: 350, needs: [['lotus_glacial', 5], ['minerio_de_mitril', 5]] });
    expect(CLONE_COSTS.Zarik).toEqual({ fee: 1500, needs: [['orquidea_de_sangue', 5], ['minerio_de_orichalcum', 5]] });
  });
});

describe('createClone: cobrança e preparo', () => {
  it('cobra ouro + materiais, abre o preparo de 2 min e registra a carteira', () => {
    const c = createClone(stocked(), T0);
    expect(c.gold).toBe(950);
    expect(countItem(c, 'flor_de_orvalho')).toBe(0);
    expect(countItem(c, 'minerio_de_cobre')).toBe(0);
    expect(c.clonePreparing).toEqual({ startedAt: T0, readyAt: T0 + 2 * 60_000, city: 'Verena' });
    expect(c.clone).toBeUndefined();
    expect(c.transactions[0]).toMatchObject({ key: 'wallet.clone', amount: -50, params: { city: 'Verena' } });
  });

  it('sem ouro ou sem materiais recusa com as mensagens do craft()', () => {
    expect(() => createClone(stocked({ gold: 49 }), T0)).toThrow('Ouro insuficiente.');
    expect(() => createClone(hero(), T0)).toThrow('Faltam itens');
    expect(() => createClone(addItem(hero(), 'flor_de_orvalho', 'coletaveis', 5, 5), T0)).toThrow('Faltam itens');
  });

  it('com fila em andamento recusa (C4: precisa estar sem nenhuma ação)', () => {
    const working = startWork(hero(), 'flores', 60, T0);
    expect(() => createClone(working, T0)).toThrow('Você já está trabalhando.');
    expect(cloneBlock(working)).toBe('Você já está trabalhando.');
    const fighting = startContinuousFight(hero(), 'slime_azul', 60, T0);
    expect(() => createClone(fighting, T0)).toThrow('Você já está em luta contínua.');
    expect(cloneBlock(fighting)).toBe('Você já está em luta contínua.');
  });

  it('segundo clone ou clone em preparo recusa; 1 clone por vez', () => {
    const preparing = createClone(stocked(), T0);
    expect(() => createClone(preparing, T0)).toThrow('O clone ainda está em preparo.');
    expect(cloneBlock(preparing)).toBe('O clone ainda está em preparo.');
    const ready = settleClonePreparing(preparing, T0 + 2 * 60_000);
    expect(() => createClone(ready, T0 + 2 * 60_000)).toThrow('Você já tem um clone.');
    expect(cloneBlock(ready)).toBe('Você já tem um clone.');
    expect(cloneBlock(hero())).toBe('');
  });

  it('custo por cidade: Kaelis e Zarik cobram os materiais da cidade', () => {
    let k = hero({ city: 'Kaelis', gold: 2000 });
    k = addItem(k, 'lotus_glacial', 'coletaveis', 5, 16);
    k = addItem(k, 'minerio_de_mitril', 'coletaveis', 5, 16);
    const kc = createClone(k, T0);
    expect(kc.gold).toBe(1650);
    expect(countItem(kc, 'lotus_glacial')).toBe(0);
    expect(kc.clonePreparing?.city).toBe('Kaelis');
    let z = hero({ city: 'Zarik', gold: 5000 });
    z = addItem(z, 'orquidea_de_sangue', 'coletaveis', 5, 45);
    z = addItem(z, 'minerio_de_orichalcum', 'coletaveis', 5, 45);
    const zc = createClone(z, T0);
    expect(zc.gold).toBe(3500);
    expect(zc.clonePreparing?.city).toBe('Zarik');
  });
});

describe('settleClonePreparing: o preparo de 2 min', () => {
  it('antes dos 2 min nada muda; aos 2 min o clone fica pronto + notificação', () => {
    const preparing = createClone(stocked(), T0);
    expect(settleClonePreparing(preparing, T0 + 119_000)).toBe(preparing);
    const ready = settleClonePreparing(preparing, T0 + 120_000);
    expect(ready.clonePreparing).toBeUndefined();
    expect(ready.clone).toEqual({ createdAt: T0 + 120_000, expiresAt: T0 + 120_000 + 6 * 3600_000 });
    expect(ready.notices.map((x) => x.key)).toContain('clone.ready');
    expect(ready.notices.find((x) => x.key === 'clone.ready')).toMatchObject({ category: 'guild', priority: 2, action: 'cidade', params: { city: 'Verena' } });
    expect(isCloneActive(ready, T0 + 120_000)).toBe(true);
    expect(isCloneActive(ready, T0 + 120_000 + 6 * 3600_000)).toBe(false);
    // Idempotente: liquidar de novo não duplica o clone nem a notificação.
    expect(settleClonePreparing(ready, T0 + 120_000)).toBe(ready);
  });

  it('fechar o jogo no meio não cancela: 1 h depois o clone já está pronto', () => {
    const preparing = createClone(stocked(), T0);
    const ready = settleClonePreparing(preparing, T0 + 3600_000);
    expect(ready.clone).toBeDefined();
    expect(ready.clone!.createdAt).toBe(T0 + 120_000);
    // As 6 h contam de quando ficou pronto, não de quando foi pago.
    expect(ready.clone!.expiresAt).toBe(T0 + 120_000 + 6 * 3600_000);
  });

  it('sobrevive a "recarregar" (reconstruir o personagem do save)', () => {
    const preparing = createClone(stocked(), T0);
    const reloaded = JSON.parse(JSON.stringify(preparing));
    const ready = settleClonePreparing(reloaded, T0 + 120_000);
    expect(ready.clone).toEqual({ createdAt: T0 + 120_000, expiresAt: T0 + 120_000 + 6 * 3600_000 });
  });
});

describe('duas filas com o Clone', () => {
  it('com o clone pronto, trabalhar lutando é permitido — e o trabalho nasce como do clone', () => {
    const c = withClone();
    const fighting = startContinuousFight(c, 'slime_azul', 360, T0);
    const both = startWork(fighting, 'flores', 360, T0);
    expect(both.idleFight).toBeDefined();
    expect(both.idle).toMatchObject({ profession: 'flores', owner: 'clone' });
    // E o caminho inverso: lutar com o trabalho do clone rodando.
    const workingFirst = startWork(c, 'flores', 360, T0);
    expect(workingFirst.idle?.owner).toBe('clone');
    const both2 = startContinuousFight(workingFirst, 'slime_azul', 360, T0);
    expect(both2.idleFight).toBeDefined();
    expect(both2.idle?.owner).toBe('clone');
  });

  it('sem clone, a segunda fila continua recusada', () => {
    const working = startWork(hero(), 'flores', 60, T0);
    expect(() => startContinuousFight(working, 'slime_azul', 60, T0)).toThrow('Você já está trabalhando.');
    const fighting = startContinuousFight(hero(), 'slime_azul', 60, T0);
    expect(() => startWork(fighting, 'flores', 60, T0)).toThrow('Você já está em luta contínua.');
  });

  it('durante o preparo não dá para iniciar trabalho nem luta contínua', () => {
    const preparing = createClone(stocked(), T0);
    expect(() => startWork(preparing, 'flores', 60, T0)).toThrow('O clone ainda está em preparo.');
    expect(() => startContinuousFight(preparing, 'slime_azul', 60, T0)).toThrow('O clone ainda está em preparo.');
  });

  it('o trabalho do herói (sem clone) não ganha dono', () => {
    const w = startWork(hero(), 'flores', 60, T0);
    expect(w.idle?.owner).toBeUndefined();
  });
});

describe('settleClone: expiração das 6 h', () => {
  it('expirando com o trabalho do clone rodando: a fila encerra marcada como Clone, a luta continua', () => {
    const c = withClone();
    const fighting = startContinuousFight(c, 'slime_azul', 360, T0);
    const both = startWork(fighting, 'flores', 360, T0);
    const done = settleClone(both, T0 + 6 * 3600_000);
    expect(done.clone).toBeUndefined();
    expect(done.idle).toBeUndefined();
    expect(done.idleFight).toBeDefined();
    // 1000 − 50 (taxa do Clone, Lote 4 — a tabela antiga era 300); o
    // trabalho liquidado paga em itens/XP, não em ouro.
    expect(done.gold).toBe(950);
    const notice = done.notices.find((x) => x.key.startsWith('work.'));
    expect(notice).toBeDefined();
    expect(notice!.params).toMatchObject({ owner: 'clone' });
  });

  it('expirando sem fila rodando: o clone some em silêncio', () => {
    const c = withClone();
    const before = c.notices.length;
    const done = settleClone(c, T0 + 6 * 3600_000);
    expect(done.clone).toBeUndefined();
    expect(done.notices.length).toBe(before);
  });

  it('antes de expirar nada muda; idempotente depois de expirado', () => {
    const c = withClone();
    expect(settleClone(c, T0 + 6 * 3600_000 - 1000)).toBe(c);
    const done = settleClone(c, T0 + 6 * 3600_000);
    expect(settleClone(done, T0 + 6 * 3600_000)).toBe(done);
  });

  it('a derrota do herói não para o trabalho do clone', () => {
    const c = withClone();
    const fighting = startContinuousFight(c, 'dragao_vermelho_jovem', 360, T0);
    const both = startWork(fighting, 'flores', 360, T0);
    const fin = finishFight(both, T0 + 6 * 3600_000);
    expect(fin.hp).toBe(1);
    expect(fin.city).toBe('Verena');
    // 1000 − 50 (taxa do Clone, Lote 4) − 95 (10% da derrota sobre 950).
    expect(fin.gold).toBe(855);
    expect(fin.idle).toBeDefined();
    expect(fin.idle!.owner).toBe('clone');
  });
});

describe('morte por idade liquida as duas filas e o clone morre junto', () => {
  it('advanceTime liquida a luta no deathAt e a herança leva os ganhos', () => {
    // Nível 99: morte aos 90 anos (72 semanas reais depois da criação).
    const deathAtMs = T0;
    const createdAt = deathAtMs - 72 * 7 * 24 * 3600_000;
    const h = archmage({ level: 99, createdAt });
    const withCloneAt = (c: ReturnType<typeof archmage>) => {
      let n = c;
      n = addItem(n, 'flor_de_orvalho', 'coletaveis', 5, 5);
      n = addItem(n, 'minerio_de_cobre', 'coletaveis', 5, 5);
      n = createClone(n, deathAtMs - 6 * 3600_000 - 2 * 60_000);
      n = settleClonePreparing(n, deathAtMs - 6 * 3600_000);
      n = startContinuousFight(n, 'slime_azul', 360, deathAtMs - 6 * 3600_000);
      return startWork(n, 'flores', 360, deathAtMs - 6 * 3600_000);
    };
    const f = withCloneAt(h);
    expect(f.idle?.owner).toBe('clone');
    const p = advanceTime(f, deathAtMs);
    expect(p.death).toBeDefined();
    // Ouro: 1000 − 50 (clone) + 24 vitórias × 12 (luta liquidada no deathAt).
    expect(p.death!.gold).toBe(1238);
    expect(p.death!.inheritance).toBe(Math.floor(1238 * 0.25));
  });
});

describe('save v4: clonePreparing, clone e owner', () => {
  it('migrate preserva o preparo, o clone e o dono da fila', () => {
    const w = startWork(withClone(), 'flores', 60, T0);
    expect(w.idle?.owner).toBe('clone');
    const c = migrate({
      version: 4,
      character: { ...w, clonePreparing: { startedAt: T0, readyAt: T0 + 120_000, city: 'Verena' } },
    }).character;
    expect(c.clone?.createdAt).toBe(T0);
    expect(c.clonePreparing?.readyAt).toBe(T0 + 120_000);
    expect(c.idle?.owner).toBe('clone');
  });

  it('migrate descarta preparo/clone inválidos e dono desconhecido', () => {
    const c = migrate({
      version: 4,
      character: {
        ...hero(),
        clonePreparing: { startedAt: T0, readyAt: T0, city: 'Verena' },
        clone: { createdAt: T0, expiresAt: T0 },
        idle: { profession: 'flores', city: 'Verena', startedAt: T0, duration: 60, owner: 'heroi' },
      },
    }).character;
    expect(c.clonePreparing).toBeUndefined();
    expect(c.clone).toBeUndefined();
    expect(c.idle?.owner).toBeUndefined();
  });
});

describe('UI do Clone na Oficina', () => {
  it('sem materiais o botão fica desabilitado; com materiais, habilitado', () => {
    const poor = page(hero(), ui('cidade'));
    expect(poor).toContain('data-action="create-clone" disabled');
    expect(poor).toContain('Criar clone');
    const rich = page(stocked(), ui('cidade'));
    expect(rich).toContain('data-action="create-clone"');
    expect(rich).not.toContain('data-action="create-clone" disabled');
    expect(rich).toContain('Sem reembolso se o clone expirar sem uso.');
  });

  it('com fila em andamento o botão fica desabilitado com o motivo', () => {
    const working = startWork(hero(), 'flores', 60, T0);
    const html = page(working, ui('cidade'));
    expect(html).toContain('data-action="create-clone" disabled');
    expect(html).toContain('Você já está trabalhando.');
  });

  it('em preparo mostra a contagem regressiva 02:00 → 00:00', () => {
    vi.spyOn(Date, 'now').mockReturnValue(T0);
    const preparing = createClone(stocked(), T0);
    const html = page(preparing, ui('cidade'));
    expect(html).toContain('Clone em preparo');
    expect(html).toContain('02:00');
    expect(html).toContain('Pronto em 02:00');
    expect(html).toContain('Com o clone pronto: lute enquanto ele trabalha.');
    const almost = page({ ...preparing, clonePreparing: { startedAt: T0, readyAt: T0 + 30_000, city: 'Verena' } }, ui('cidade'));
    expect(almost).toContain('00:30');
  });

  it('com o clone ativo mostra o tempo restante', () => {
    vi.spyOn(Date, 'now').mockReturnValue(T0);
    const html = page(withClone(), ui('cidade'));
    expect(html).toContain('Clone ativo');
    expect(html).toContain('6:00:00');
  });
});
