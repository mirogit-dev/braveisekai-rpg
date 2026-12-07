# Changelog

## Beta 0.7 (em desenvolvimento) — 6 novas opções de avatar
- 6 novos avatares em `public/art/` (768x1024, WebP, qualidade 80%), registrados em `src/data/art.ts` (`ART_READY`) e `src/data/art-slots.ts` (grupo 1): M02/F02/N02 são remakes jovens dos avatares originais no estilo isekai jovem adotado (adulto jovem, luminoso, inspirado em Mushoku Tensei); M03/F03/N03 são avatares de personagens negros no mesmo estilo e tema (M03: cabelo preto crespo curto, capa verde; F03: cabelo preto cacheado em rabo de cavalo com fita vermelha; N03: cabelo lilás-prateado cacheado com tranças, manto roxo com acessórios rúnicos). A M02 é o remake jovem do aventureiro, refeito do zero na interpretação da Lume: cabelo castanho escuro mais longo e despenteado pelo vento, olhos âmbar, sorriso leve e confiante, capa verde-floresta sobre túnica creme, gargantilha de couro com pequena pedra verde, rosto liso sem barba (rosto com 35,7% da altura da imagem, na faixa de 32%–39% do conjunto).
- Os avatares originais M01/F01/N01 não foram alterados e seguem sendo as opções da criação de personagem; as 6 novas opções não aparecem na criação — elas existem para a futura função de troca de avatar. Para incluir as 6 novas opções na função de troca, o Claude deve ler estes documentos (GDD, CHANGELOG, GDD_GAPS.md, LOG_images.txt e o log de desenvolvimento): os arquivos estão em `public/art/` e os IDs em `ART_READY` e `art-slots.ts`.
- As runas dos mantos N01/N02/N03 parecem letras, mas são os acessórios rúnicos decorativos exigidos pela ficha, não texto.
- `LOG_images.txt` regerado com `bun scripts/art-log.ts`: 346 espaços, 18 entregues, 328 pendentes.

## Beta 0.7 (em desenvolvimento) — Fase 0: fundação da multi-língua
- `src/data/i18n/en.json` e `src/data/i18n/es.json` criados com as mesmas 22 chaves do `pt-BR.json` (valores ainda em português; a tradução vem nas Fases 2 e 3).
- Novo carregador em `src/core/i18n.ts`: idioma ativo com fallback ativo → pt-BR → chave, suporte a plural (`one`/`other`) e aviso quando uma chave não tem tradução em nenhum idioma.
- Idioma guardado no save (versão 3, sem quebrar saves antigos: sem o campo, assume pt-BR) e detecção inicial por `navigator.language` só quando não há escolha salva.
- Seletor de idioma habilitado em Ajustes (Português (Brasil), English, Español); trocar o idioma re-renderiza e re-traduz as notificações antigas.
- Números, datas e horas passam a usar o idioma ativo (`locale()`); `shortGold` revisado por idioma (pt-BR 12,4k · en 12.4k).
- Teste de paridade: `npm test` falha se `en.json`/`es.json` tiverem chave a mais, a menos ou placeholder diferente do `pt-BR.json`.
- Nenhum texto visível em pt-BR foi alterado; cartas e o parser de efeitos (`src/core/effects.ts`) não foram tocados.

## Beta 0.6.6 — Correção: mini eventos na hora
- HP e Mana agora são descontados assim que cada ciclo de trabalho termina (antes só no fim do trabalho).
- Cada mini evento gera uma notificação com os detalhes e o aviso rápido, em qualquer tela.
- O relatório final usa a mesma conta; saves de trabalhos em andamento são adotados sem perda.

## Beta 0.6.5 — IFA com detalhes
- Balão mostra tempo restante e barra de progresso; sinal vermelho "Mana acabando" quando a Mana não dura até o fim.
- Tocar no balão abre um painel com tempo decorrido/restante, ciclo, itens, XP, Mana, HP e a lista de mini eventos; botão "Abrir Trabalho".
- Aviso rápido a cada mini evento enquanto o jogador está em outra tela.
- Os números vêm do mesmo cálculo do relatório final; só os textos são atualizados a cada segundo.
- O aviso de Mana usa só a Mana atual e o custo fixo por ciclo, sem simular eventos futuros (evita cancelar e recomeçar para escolher eventos).

## Beta 0.6.4 — Indicador Flutuante de Atividade
- Balão fixo sobre todas as telas enquanto há trabalho em andamento; some, sem reservar espaço, quando termina ou é encerrado.
- Ícone e texto por profissão ("Minerando...", "Coletando Ervas..." etc.), animações leves de entrada, saída e do ícone.
- Tocar no balão abre a tela de Trabalho; ele não inicia nem encerra nada.
- Acompanha o estado real do trabalho (sem estado próprio) e respeita as áreas seguras do celular.

## Beta 0.6.3 — Espaços de imagem
- Espaços reservados para cartas, itens, regiões, tavernas, hospedarias, mercado, oficina, banners, Deusa e bênçãos, profissões, placas de Rank, resultado da luta e emblema.
- `LOG_images.txt` reescrito: uma ficha com prompt completo para cada espaço.

## Beta 0.6.2 — Primeiras artes
- 12 artes no jogo: 3 avatares, 4 classes, cidade de Verena, Slime Azul, Coelho Chifrudo, Lobo Cinzento e verso das cartas (na abertura da luta).
- Imagens redimensionadas para `public/art/` e disponíveis offline.

## Beta 0.6.1 — Revisão e polimento
### Correções
- Trabalho: efeito ativo no início se perdia ao expirar; efeito usado no meio valia para o período inteiro; gastar Sorte refazia os sorteios já feitos.
- Formulário de criação e escolha de profissão não apagam mais ao trocar o tema, abrir avisos ou Ajustes.
- Duas abas abertas não sobrescrevem mais o progresso uma da outra.
- Backup importado com campos inválidos não trava o jogo; save ilegível agora é informado.
- Comida não pode ser gasta durante o trabalho nem com HP e Mana cheios; taverna e hospedaria não cobram nesse caso.
- Contratos de entrega agora avisam quando ficam prontos.
- Removida a confirmação de HP baixo citada na 0.6: nunca aparecia, pois a caça já é bloqueada abaixo de 25%.

### Polimento
- Vitórias comuns não geram mais notificação (o resultado aparece na arena; o GDD não lista esse aviso).
- Confirmação ao vender mais de uma unidade; Esc fecha janelas; barra de XP mostra "Nível máximo".
- Aviso de contrato pronto não mostra mais "0 Selos".

## Beta 0.6 — Oficina, Guilda, notificações e estatísticas
- Oficina agrupada em Mantimentos, Talismãs temporários (ATK, XP, Sorte) e Pacotes Comerciais (um por cidade, para venda).
- Mural da Guilda mostra uma seleção de 5 contratos por rotação, com categorias, e pode ser atualizado pagando uma taxa crescente.
- Contratos de Duelo & Escolta contra três NPCs com deck de classe; contrato de chefe da Hidra Criogênica.
- Títulos Veterano, Mestre de Armas e Lenda Viva.
- Novas notificações: exame liberado, rotação do mural, nova versão instalada e backup recomendado; resumo de trabalho expansível; prévia da recompensa no contrato concluído.
- Ficha com estatísticas do personagem (contadas a partir desta versão).

## Beta 0.5 — Idade, velhice e linhagem
- +1 ano por semana real desde a criação, com aviso de aniversário e tempo de vida na ficha.
- Alertas aos 80, 85 e 89 anos (110, 115 e 119 no nível 100).
- Morte por velhice aos 90 (120 no nível 100): o personagem é removido e vai para o Livro dos Heróis.
- Sucessor: título de linhagem, 50 Ouro + 25% da carteira; se o antecessor era Rank B ou superior, começa no Rank E com 150 PMG e ganha 5% de desconto na hospedaria.
- Backup passa a incluir o Livro dos Heróis. Aviso de subida de nível informa pontos e cartas liberadas.
- Atenção: personagens existentes passam a contar a idade desde a data em que foram criados.

## Beta 0.4 — Anime vibrante
- Novo visual em todas as telas, temas claro e escuro, ícones SVG próprios e fontes Fredoka/Nunito.
- Combate reproduzido turno a turno: arena, carta jogada, barras de HP/Mana, dano flutuante, velocidade e Pular.
- Deck com cartas ilustradas por tipo (Ataque, Defesa, Cura, Efeito) e filtros.
- Navegação inferior refeita no celular; layout verificado a partir de 320 px.
- Espaços de arte com ID; entregar `public/art/<ID>.webp` e registrar em `src/data/art.ts`.
- Regras de jogo e formato de save sem mudanças.

## Beta 0.3
### Correções
- Cartas de defesa e várias de cura eram tratadas como ataque; golpes múltiplos causavam dano errado. Novo leitor de efeitos (`src/core/effects.ts`) e motor de combate.
- Contratos da Guilda podiam ser resgatados sem limite e sem cumprir objetivo.
- Trabalho cobrava Mana fora da tabela do GDD e "Cancelar" perdia tudo.
- Textos das cartas exibiam `\` e `*`; notificações exibiam chaves internas; botão de tema não funcionava na criação.

### Conforme o GDD 0.2
- Monstros com deck, atributos e Mana; sorteio sem reposição; Fumaça de Fuga, poções e Golpe Exausto.
- Regiões, monstros e drops do GDD (substitui `world.json`).
- Trabalho: custo, itens e XP por cidade, mini-eventos de Sorte, parada por exaustão, exclusividade com caça e viagem.
- Guilda: contratos rastreados, limite 2/3, rotação de 6 h, exames de Rank, descontos e selos com efeito real.
- Notificações com tradução por chave, ações rápidas, prioridade e "Limpar lidas".
- Oficina com receitas, venda parcial, descarte, importação de backup, espaços de imagem com IDs, atualização automática do PWA.

### Save
- Formato v3. Saves 0.2 são convertidos automaticamente (cópia guardada em `brave-isekai-save-v2-backup`). Notificações antigas são descartadas.

## Beta 0.2
- Atualizado conforme GDD Desenvolvimento v0.2.
- Catálogo de cartas completo: 195 cartas, incluindo as 45 da classe Mágica e as novas exigências de nível 0.
- Corrigido o bloqueio de criação do deck no nível 0.
- Implementados sistemas jogáveis iniciais de carteira, notificações, combate, inventário, cidades/serviços, trabalho Idle e Guilda.
- Save local v2 com migração defensiva dos dados da Beta 0.1.
- Preparação PWA, tema claro/escuro e i18n.

## Validação desta entrega
- `tsc -b`: aprovado.
- `npm install`: excedeu o tempo limite deste ambiente; por isso `vite build` e `vitest` não puderam ser executados aqui. Execute os comandos localmente ou deixe o Cloudflare instalar as dependências no próximo deploy.
