/** Gera o LOG_images.txt a partir dos dados do jogo. Rodar: bun scripts/art-log.ts */
import { readFileSync, writeFileSync } from 'node:fs';
import { artSlots } from '../src/data/art-slots';
import { ART_READY } from '../src/data/art';

const read = (f: string) => readFileSync(new URL(f, import.meta.url), 'utf8').trim().split('\n').map((l) => l.split('|'));
const specs = new Map<string, string>([
  ...read('./art-specs-world.txt').map(([k, v]) => [`IMG_${k}`, v] as [string, string]),
  ...read('./art-specs-cards.txt').map(([k, v]) => [`IMG_CARD_${k.toUpperCase()}`, v] as [string, string]),
  ...read('./art-specs-items.txt').map(([k, v]) => [artSlots.itemId(k), v] as [string, string]),
  // Cartas de monstros (GDD 0.6.41): 60 fichas pendentes, arte em lotes.
  ...read('./art-specs-monster-cards.txt').map(([k, v]) => [`IMG_MONSTER_CARD_${k.toUpperCase()}`, v] as [string, string]),
]);

const STYLE = 'Ilustração original em estilo anime de fantasia isekai (atmosfera de animes como Mushoku Tensei e Tsukimichi, sem copiar personagens, cenários ou marcas deles), traço limpo, cel shading com pintura detalhada, cores vibrantes, luz forte e cinematográfica.';
const NEVER = 'Sem texto, letras, números, logotipos, marca d’água ou interface. Personagens sempre adultos. Sem gore.';
const FORMATS = {
  avatar: ['768x1024 (3:4)', 'Retrato em busto, rosto no terço superior, olhando para o observador.'],
  class: ['1024x1024 (1:1)', 'Personagem centralizado, da cintura para cima, com a mesma moldura ornamental dourada das 4 classes.'],
  // As 4 imagens de classe foram entregues em 768x768 (só o retrato da
  // Deusa tem 1024x1024): formato próprio para não declarar tamanho errado.
  'class-768': ['768x768 (1:1)', 'Personagem centralizado, da cintura para cima, com a mesma moldura ornamental dourada das 4 classes.'],
  // Retratos das Waifus (Opção 2, Fase 1): 768x1024, como os avatares.
  'portrait-768': ['768x1024 (3:4)', 'Personagem centralizada, da cintura para cima, fundo suave.'],
  monster: ['768x768 (1:1)', 'Corpo inteiro e centralizado, dentro dos 70% centrais da largura (a arena corta as laterais para 3:4).'],
  card: ['800x600 (4:3)', 'Uma única ação, centralizada, legível em miniatura; a faixa central não pode perder nada se for cortada em 2:1. Sem moldura.'],
  back: ['800x1200 (2:3)', 'Simétrico, ocupando a carta inteira.'],
  wide: ['1600x900 (16:9)', 'Paisagem com ponto focal central.'],
  banner: ['1600x600 (8:3)', 'Elemento principal na metade direita; a esquerda fica calma e mais escura, pois recebe o título.'],
  icon: ['512x512 (1:1)', 'Um único objeto centralizado ocupando cerca de 75% do quadro, fundo escuro liso com brilho suave.'],
  'icon-light': ['512x512 (1:1)', 'Um único objeto centralizado ocupando cerca de 75% do quadro, fundo claro suave em tons de marfim e dourado, com brilho suave.'],
  emblem: ['512x512 (1:1)', 'Emblema frontal e simétrico, fundo escuro liso.'],
} as const;

const slots = artSlots.all();
const missing = slots.filter((s) => !specs.has(s.id)).map((s) => s.id);
if (missing.length) throw Error(`Sem especificação: ${missing.join(', ')}`);

const ready = slots.filter((s) => ART_READY.includes(s.id)).length;
const groups = [...new Set(slots.map((s) => s.group))];
let out = `BRAVE ISEKAI RPG — LOG_IMAGES
Arquivo gerado por scripts/art-log.ts (não editar à mão: altere scripts/art-specs-*.txt e rode "bun scripts/art-log.ts").

COMO USAR (para a IA que vai gerar as imagens)
1. Gere uma imagem por ficha, usando o texto de PROMPT por completo.
2. Respeite o TAMANHO. Salve como WebP (qualidade ~82) com o nome exato de ARQUIVO.
3. Gere apenas as fichas com STATUS: PENDENTE, na ordem dos grupos (o grupo 1 é o mais urgente).
4. Para manter a consistência, anexe como referência de estilo imagens já entregues da pasta public/art/.
5. Entregue em pacotes por grupo.

COMO INTEGRAR (para o programador)
Salvar em public/art/<ID>.webp e incluir o ID em src/data/art.ts (ART_READY). Os testes conferem os dois.

RESUMO: ${slots.length} espaços de imagem | ${ready} entregues | ${slots.length - ready} pendentes
${groups.map((g) => { const l = slots.filter((s) => s.group === g); return `- ${g}: ${l.length} (${l.filter((s) => !ART_READY.includes(s.id)).length} pendentes)`; }).join('\n')}
`;
for (const g of groups) {
  out += `\n\n==================== ${g} ====================\n`;
  for (const s of slots.filter((x) => x.group === g)) {
    const [size, frame] = FORMATS[s.format];
    out += `\n${s.id}
STATUS: ${ART_READY.includes(s.id) ? 'ENTREGUE' : 'PENDENTE'}
ARQUIVO: ${s.id}.webp
ONDE APARECE: ${s.where}
TAMANHO: ${size}
PROMPT: ${STYLE} Cena: ${specs.get(s.id)}. Composição: ${frame} ${NEVER}
`;
  }
}
writeFileSync(new URL('../LOG_images.txt', import.meta.url), out);
console.log(`${slots.length} fichas, ${ready} entregues`);
