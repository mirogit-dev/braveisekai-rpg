import ptBR from '../data/i18n/pt-BR.json';
import type { Params } from './types';
const messages: Record<string, string> = ptBR;
export const t = (key: string, params: Params = {}) => (messages[key] ?? key).replace(/\{(\w+)\}/g, (_, p) => String(params[p] ?? ''));
