import ptBR from '../data/i18n/pt-BR.json';
import en from '../data/i18n/en.json';
import es from '../data/i18n/es.json';
import type { Language, Params } from './types';

/**
 * Fundação da multi-língua (Fase 0, Beta 0.7).
 *
 * - pt-BR é a base e o fallback de tudo. Nenhuma chave do pt-BR.json foi
 *   renomeada: notificações antigas salvas usam essas chaves.
 * - en.json e es.json nascem como cópias exatas do pt-BR.json (mesmas 22
 *   chaves, valores em português). A tradução acontece nas Fases 2 (EN) e
 *   3 (ES); até lá, trocar o idioma não muda nenhum texto visível.
 * - O idioma ativo vive em memória e é persistido em `localStorage`
 *   (`brave-isekai-language`) e no save (`SaveData.language`). Saves
 *   antigos, sem o campo, assumem pt-BR.
 */

export const LANGUAGES: readonly Language[] = ['pt-BR', 'en', 'es'];
export const LANGUAGE_LABELS: Record<Language, string> = { 'pt-BR': 'Português (Brasil)', en: 'English', es: 'Español' };
export const LANGUAGE_KEY = 'brave-isekai-language';
/** Idioma base e fallback de todas as chaves. */
export const FALLBACK_LANGUAGE: Language = 'pt-BR';

const DICTS: Record<Language, Record<string, string>> = { 'pt-BR': ptBR, en, es };

export const isLanguage = (v: unknown): v is Language =>
  typeof v === 'string' && (LANGUAGES as readonly string[]).includes(v);

/**
 * Detecção inicial do idioma pelo navegador. Só é usada quando não há
 * escolha salva (nem preferência local, nem idioma no save): pt-* → pt-BR,
 * es-* → es, qualquer outro → en.
 */
export const detectLanguage = (): Language => {
  if (typeof navigator === 'undefined') return FALLBACK_LANGUAGE;
  const nav = navigator.language ?? '';
  if (/^pt/i.test(nav)) return 'pt-BR';
  if (/^es/i.test(nav)) return 'es';
  return 'en';
};

let current: Language = FALLBACK_LANGUAGE;

const readStored = (): Language | undefined => {
  try {
    const v = localStorage.getItem(LANGUAGE_KEY);
    return isLanguage(v) ? v : undefined;
  } catch {
    return undefined;
  }
};
const store = (lang: Language) => {
  try {
    localStorage.setItem(LANGUAGE_KEY, lang);
  } catch {
    /* O idioma não é essencial: sem ele, o jogo segue em pt-BR. */
  }
};

/**
 * Inicializa o idioma ativo. Prioridade: escolha salva no navegador >
 * idioma guardado no save > detecção pelo navegador. A escolha resolvida
 * é persistida, para não re-detectar a cada abertura.
 */
export function initLanguage(saved?: Language | null): Language {
  current = readStored() ?? (isLanguage(saved) ? saved : undefined) ?? detectLanguage();
  store(current);
  return current;
}

export const getLanguage = () => current;

export function setLanguage(lang: Language) {
  current = lang;
  store(lang);
}

/** Tag BCP 47 do idioma ativo, para formatação Intl (números, datas, horas). */
export const locale = (): string => current;

const PLACEHOLDER_RE = /\{(\w+)\}/g;
const placeholdersOf = (text: string) => [...text.matchAll(PLACEHOLDER_RE)].map((m) => m[1]).sort();

/**
 * Diferenças de um idioma em relação ao pt-BR: chaves que faltam, chaves
 * a mais e chaves cujos placeholders diferem. O teste de paridade
 * (`src/core/i18n.test.ts`) falha enquanto houver qualquer item aqui.
 */
export const parityIssues = (lang: Language): { missing: string[]; extra: string[]; placeholders: string[] } => {
  const base = DICTS[FALLBACK_LANGUAGE];
  const dict = DICTS[lang];
  const missing = Object.keys(base).filter((k) => !(k in dict));
  const extra = Object.keys(dict).filter((k) => !(k in base));
  const placeholders = Object.keys(base).filter(
    (k) => k in dict && placeholdersOf(base[k]).join(',') !== placeholdersOf(dict[k]).join(','),
  );
  return { missing, extra, placeholders };
};

/**
 * Resolve uma chave num dicionário com fallback para outro. Exportado para
 * teste: a cadeia é `idioma ativo → pt-BR → a própria chave`.
 * Plural: se `params.count` for número e existir a forma `{chave}.one`
 * (count === 1) ou `{chave}.other`, ela vence a chave base; sem forma de
 * plural, usa a chave base. As formas de plural entram nas Fases 2 e 3,
 * sempre nos 3 arquivos, para o teste de paridade continuar passando.
 */
export function resolveKey(
  dict: Record<string, string>,
  fallback: Record<string, string>,
  key: string,
  params: Params = {},
): string {
  const count = typeof params.count === 'number' ? params.count : undefined;
  let text: string | undefined;
  if (count !== undefined) {
    const form = count === 1 ? 'one' : 'other';
    text = dict[`${key}.${form}`] ?? fallback[`${key}.${form}`];
  }
  text ??= dict[key] ?? fallback[key] ?? key;
  return text.replace(PLACEHOLDER_RE, (_, p) => String(params[p] ?? ''));
}

/** Traduz uma chave, com fallback `idioma ativo → pt-BR → chave`. */
export const t = (key: string, params: Params = {}) => {
  const text = resolveKey(DICTS[current], DICTS[FALLBACK_LANGUAGE], key, params);
  if (text === key) console.warn(`[i18n] chave sem tradução em nenhum idioma: ${key}`);
  return text;
};
