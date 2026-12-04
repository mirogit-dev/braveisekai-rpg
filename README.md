# Brave Isekai RPG — Beta 0.1 (reconstrução do zero)

Esta base inicia um projeto novo a partir de `Brave Isekai RPG — Desenvolvimento, Versão 0.1`. Não reutiliza código, classes, nomes de personagens ou sistemas da implementação antiga.

## Requisitos
- Node.js 20+
- npm

## Executar
```bash
npm install
npm run dev
```

## Validar
```bash
npm test
npm run build
```

## Estado da fundação
- Vite + TypeScript, sem framework legado.
- Interface responsiva com tema claro/escuro.
- PWA e service worker inicial.
- Criação de personagem: nome, sexo, avatar provisório, classe e Bônus da Deusa.
- Persistência local inicial do personagem.
- Ficha de personagem com HP, Mana, XP, atributos, distribuição dos 10 pontos iniciais e cidade.
- Deck editável com limite de 20 cartas e 5 cópias por carta.
- Catálogo estruturado das 15 cartas Básicas e das 45 cartas de Física, Abençoada e Renegada encontradas no GDD.
- Cidades e sub-regiões documentadas em dados.
- Módulos de Inventário, Caçar, Trabalho e Guilda marcados como próximos módulos, sem simular funcionalidades ainda não implementadas.
- `LOG_images.txt` com IDs e especificações iniciais de arte.

## Pendência confirmada no material recebido
A seção de cartas do documento fornecido contém 15 cartas Básicas e tabelas de 45 cartas para Física, Abençoada e Renegada. Não foi localizada uma tabela com as 45 cartas exclusivas da classe Mágica. O código reserva a classe, mas não inventa essas cartas.

## Limites desta entrega
Esta é a primeira fundação navegável, não o jogo completo. Ainda faltam: motor de combate, progressão/curva de XP, fórmulas finais de HP/Mana por classe, inventário funcional, trabalho Idle, contratos e ranks da Guilda, envelhecimento e morte, notificações avançadas e i18n. Esses sistemas serão implementados em etapas a partir das regras do documento v0.1.

## Salvamento
O primeiro protótipo usa localStorage para o save de personagem. A arquitetura de persistência será migrada/expandida quando os slots, backup e histórico estiverem sendo implementados.

## Publicação no GitHub
Extraia o ZIP e copie o conteúdo para o repositório novo. Não copie a pasta `.git` gerada aqui (não há uma). Preserve o `.git` do seu clone e faça commit normalmente.
