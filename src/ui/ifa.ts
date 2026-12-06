/**
 * Indicador Flutuante de Atividade (IFA).
 * Vive fora do #app para não reiniciar a animação a cada redesenho, mas não guarda estado próprio:
 * tudo vem de `character.idle`, chamado por syncIfa() sempre que o personagem muda.
 */
import { icon } from './icons';
import type { Character, Profession } from '../core/types';

const ACTIVITY: Record<Profession, { glyph: string; label: string; anim: string }> = {
  Flores: { glyph: 'leaf', label: 'Coletando Ervas', anim: 'sway' },
  'Minérios': { glyph: 'pick', label: 'Minerando', anim: 'swing' },
  Agricultura: { glyph: 'wheat', label: 'Colhendo', anim: 'sway' },
  Lenhador: { glyph: 'axe', label: 'Cortando Madeira', anim: 'swing' },
  'Algodão': { glyph: 'cotton', label: 'Colhendo Algodão', anim: 'bob' },
};
/** Chave da atividade atual; vazia quando não há nada em andamento. */
export const activityKey = (c: Character | null) => (c?.idle ? `work:${c.idle.profession}` : '');

let shown = '';
let leaving = 0;

export function syncIfa(c: Character | null) {
  const key = activityKey(c);
  if (key === shown) return;
  const host = document.querySelector<HTMLElement>('#ifa-host');
  if (!host) return;
  const hadOne = !!shown;
  shown = key;
  clearTimeout(leaving);
  let el = host.querySelector<HTMLButtonElement>('.ifa');
  if (!key) {
    if (!el) return;
    el.classList.add('out');
    const gone = el;
    // O botão sai da interface na hora em que a animação termina (ou em 400 ms, se animações estiverem desligadas).
    leaving = window.setTimeout(() => { if (!shown) gone.remove(); }, 400);
    return;
  }
  const a = ACTIVITY[c!.idle!.profession];
  if (!el) {
    el = document.createElement('button');
    el.type = 'button';
    el.className = 'ifa';
    el.dataset.ifa = '';
    host.append(el);
  }
  el.classList.remove('out');
  el.setAttribute('aria-label', `${a.label}. Abrir a tela de Trabalho.`);
  el.innerHTML = `<span class="ifa-ico ${a.anim}">${icon(a.glyph)}</span><span class="ifa-text">${a.label}<i class="dots" aria-hidden="true"><b>.</b><b>.</b><b>.</b></i></span>`;
  // Troca entre atividades: reinicia a transição suave sem piscar.
  if (hadOne) { el.classList.remove('swap'); void el.offsetWidth; el.classList.add('swap'); }
}
