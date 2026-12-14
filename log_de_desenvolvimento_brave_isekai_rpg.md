# 📜 Log de Desenvolvimento — Brave Isekai RPG

⚠️ **DIRETRIZ OBRIGATÓRIA DE REGISTRO E CONSULTA (PARA IAs E DESENVOLVEDORES)**

**É fundamental e estritamente obrigatório registrar todo o progresso do desenvolvimento neste arquivo.**

Este documento serve como a **fonte oficial da verdade e memória persistente** do projeto. Ele existe para garantir que:

* **Qualquer IA (Claude, ChatGPT, Gemini, etc.) consulte este arquivo antes de iniciar qualquer tarefa**, evitando perda de contexto entre sessões, chats ou limites de uso.  
* **Exista uma linha do tempo clara e cronológica** de todos os updates, versões (Betas), merges e mudanças estruturais realizadas no código.  
* **Todas as decisões, diretrizes e respostas dadas nos chats fiquem documentadas**, impedindo que mecânicas aprovadas sejam esquecidas ou desfeitas acidentalmente.

*Instrução para a IA: Ao finalizar qualquer implementação, correção ou definição de regra em chat, atualize este log imediatamente com o resumo do que foi feito e o status atual.*

**Data de Registro:** 04/12/2026  
**Assistente de Desenvolvimento:** Claude AI  
**Repositório / Deploy:** `braveisekai-idlerpg.pages.dev` (Cloudflare Pages)  
**Link da Conversa Original:** [Claude Chat](https://claude.ai/chat/8d311d07-3910-45ff-b3c8-867631afb3ed)

---

## 📌 Resumo da Sessão (04/12/2026)

### 1\. Direcionamento Inicial e Mudança de Escopo

* **Pedido Inicial (Desenvolvedor):** Criar a versão **Beta 0.1** do zero a partir de um novo GDD básico (`Brave Isekai RPG - Desenvolvimento.md`), descartando mecânicas antigas.  
* **Revisão de Escopo (Desenvolvedor):** Cancelamento da criação do zero. Orientação para utilizar a base já existente no GitHub (criada anteriormente com o ChatGPT e hospedada no Cloudflare) como ponto de partida, refinando o código e seguindo o GDD atualizado no repositório.

---

### 2\. Desenvolvimento e Correções — Beta 0.3

O Claude analisou o `GDD 0.2` e o código-fonte, criando a branch `beta-0.3` (commit `d1d2c03`) com modularização de código e correções estruturais importantes.

#### Principais Correções Aplicadas:

| Sistema | Estado Anterior (Base 0.2) | Estado Atual (Beta 0.3) |
| :---- | :---- | :---- |
| **Combate** | Cartas de defesa e cura causavam dano. | Combate reconhece efeitos corretamente (alguns ainda simplificados). |
| **Guilda** | Contratos pagavam sem cumprir objetivos e não tinham limite. | Progresso rastreado, limite de 2 a 3 contratos ativos e rotação de 6h. |
| **Trabalho Idle** | Custos de Mana fora do GDD; cancelar perdia todo progresso. | Custos ajustados por cidade, eventos de Sorte e coleta de ciclos completos. |
| **Notificações** | Exibiam códigos internos crus. | Textos traduzidos, atalhos, sistema de prioridade e botão *"Limpar lidas"*. |
| **Cartas** | Exibiam caracteres de formatação indesejados (ex: `*`). | Textos limpos e formatados. |

#### Outras Adições Técnicas:

* Inclusão de monstros com decks próprios, regiões e drops conforme o GDD.  
* Implementação de Exames de Rank, receitas na Oficina e sistema de importação/exportação de backup (com migração automática de saves da 0.2).  
* Espaços reservados para futuras imagens.  
* Remoção de arquivo duplicado (`docs/GDD_0.2.md`).  
* Documentação de valores assumidos registrada em `GDD_GAPS.md`.  
* **Testes:** 24 testes unitários aprovados no Bun \+ checagem de tipos TypeScript \+ testes manuais de responsividade (PC e Mobile).

---

### 3\. Merge para a `main` e Redefinição Visual (Beta 0.4)

* **Decisão (Desenvolvedor):** Aprovado o merge da `beta-0.3` para a branch `main` (deploy concluído com sucesso no Cloudflare Pages).  
* **Direção de Arte Escolhida para Beta 0.4:** **Opção C — Anime Vibrante** (cores fortes, destaque para artes de personagens, cidades e monstros, além de redesenho completo da navegação mobile, ficha, deck e combate turno a turno com barras de HP/Mana).  
* **Status Atual:** O Claude iniciou a leitura do repositório para aplicar o redesenho da **Beta 0.4**, pausado temporariamente pelo limite de uso (reinício às 23:20).

---

## ❓ Questionário Pendente (Para Responder ao Claude)

> *Nota: O Claude deixou as opções **A** como padrão provisório no código. Preencha suas escolhas abaixo para colar no próximo chat após a conclusão do visual da Beta 0.4.*

**1\. HP e Mana no nível 100 (o GDD não informa todos os valores):**

- [x] **a)** Mágica: 3.500 HP / 10.000 Mana e Física: 10.000 HP / 3.500 Mana *(Padrão atual)*  
- [ ] **b)** Outros valores: `[Escreva aqui os valores desejados]`

**2\. Comportamento ao subir de nível:**

- [x] **a)** Restaura HP e Mana automaticamente *(Padrão atual)*  
- [ ] **b)** Não restaura (apenas comendo ou dormindo)

**3\. Foco do próximo update (após o visual da Beta 0.4):**

- [x] **a)** Idade, velhice e linhagem *(Padrão atual)*  
- [ ] **b)** Balanceamento da progressão (escala de 4 a 8 meses)  
- [ ] **c)** Pacote de imagens e visual  
- [ ] **d)** Efeitos de cartas que ficaram simplificados

**4\. Duração do Trabalho Idle:**

- [x] **a)** O jogador escolhe de 15 min a 6h *(Padrão atual)*  
- [ ] **b)** Sempre até 6h, podendo encerrar antes para coletar

**5\. Contratos extras criados para completar o mural da Guilda:**

- [x] **a)** Manter os contratos extras *(Padrão atual)*  
- [ ] **b)** Deixar apenas os seis exemplos do GDD

---

### 📋 Template Rápido para Copiar e Colar no Claude:

```
Aqui estão as respostas do questionário anterior:
1. [a ou b + valores]
2. [a ou b]
3. [a, b, c ou d]
4. [a ou b]
5. [a ou b]
```



---

## 🎨 Beta 0.4 — Redesenho "Anime Vibrante" (04/12/2026, retomada às 23:20)

**Pedido:** redesenhar todo o jogo na direção C e continuar de onde parou. O desenvolvedor criou este log no repositório.

**Feito:**

* Visual novo em todas as telas (claro e escuro), ícones SVG próprios, navegação mobile refeita.
* Combate turno a turno com arena, carta jogada, barras de HP/Mana, dano flutuante, velocidade e Pular.
* Deck em formato de cartas, com filtros por tipo.
* Espaços de arte com ID; especificações dos monstros adicionadas ao `LOG_images.txt`.
* Regras de jogo e formato de save não mudaram.

**Respostas do questionário (marcadas neste log):** 1-a, 2-a, 3-a, 4-a, 5-a. O questionário acima deixa de estar pendente.

**Testes:** 24 testes no Bun, checagem de tipos e percurso no navegador (1280, 375 e 320 px). Vite/Vitest não foram executados localmente (instalação de pacotes bloqueada).

**Status:** código na branch `beta-0.4`; **aguardando aprovação para merge na `main`**.

**Próximo update:** idade, velhice e linhagem (resposta 3-a).

---

## ✅ Merge da Beta 0.4 na `main` (04/12/2026)

* **Decisão (Desenvolvedor):** "pode fazer o merge".
* A `beta-0.4` foi integrada à `main`. Isso substitui o status "aguardando aprovação" acima.
* **Próximo update:** idade, velhice e linhagem.

---

## ⏳ Beta 0.5 — Idade, Velhice e Linhagem (04/12/2026)

**Pedido (Desenvolvedor):** "Vamos ao beta 0.5". Informou que atualizará o GDD quando todas as funções do GDD atual estiverem funcionando.

**Feito:** envelhecimento semanal, alertas, morte por velhice (90/120), Livro dos Heróis, sucessor com herança de 25% do ouro e benefícios de Rank B, backup incluindo a linhagem.

**Decisões assumidas pelo Claude (GDD não define):** linhagem opcional na recriação; título conforme o sexo; desconto familiar soma com o de Rank.

**Testes:** 28 testes no Bun, checagem de tipos e percurso no navegador simulando as datas.

**Status:** branch `beta-0.5`, **aguardando aprovação para merge na `main`**.

**Faltam para completar o GDD (proposta Beta 0.6):** talismãs e pacotes comerciais; atualização paga do mural, duelo/escolta, contrato da Hidra e títulos da Guilda; notificações restantes; estatísticas na ficha; multi-língua; efeitos de cartas simplificados; balanceamento; artes.

---

## ✅ Merge da Beta 0.5 na `main` (04/12/2026)

* **Decisão (Desenvolvedor):** "pode fazer o merge".
* A `beta-0.5` foi integrada à `main`. Isso substitui o status "aguardando aprovação" acima.
* **Próximo update:** Beta 0.6 (funções do GDD que faltam).

---

## ⏳ Beta 0.6 — Oficina, Guilda, Notificações e Estatísticas (04–05/12/2026)

**Pedido (Desenvolvedor):** "vamos à 0.6".

**Feito:** Talismãs temporários e Pacotes Comerciais na Oficina; mural com seleção por rotação, categorias e atualização paga; contratos de Duelo & Escolta (3 NPCs) e da Hidra Criogênica; títulos Veterano, Mestre de Armas e Lenda Viva; notificações de exame, rotação, nova versão e backup; resumo de trabalho expansível; confirmação antes de caçar com menos de 25% de HP; estatísticas na ficha.

**Valores provisórios assumidos pelo Claude (GDD não define):** listados em `GDD_GAPS.md`, seção "Decisões da Beta 0.6". Aguardam revisão do desenvolvedor.

**Testes:** 34 testes no Bun, checagem de tipos e percurso no navegador (1280, 375 e 320 px). Vite/Vitest não foram executados localmente (instalação de pacotes bloqueada).

**Status:** branch `beta-0.6`, **aguardando aprovação para merge na `main`**.

**Faltam para completar o GDD:** multi-língua; efeitos de cartas simplificados (proposta Beta 0.7, junto com a multi-língua); balanceamento de 4 a 8 meses (proposta Beta 0.8); botão "Atualizar Agora" no aviso de versão; artes.

---

## ✅ Merge da Beta 0.6 na `main` (05/12/2026)

* **Decisão (Desenvolvedor):** "pode fazer o merge. Depois vamos checar tudo a procura de erros ou polir mais o que já temos."
* A `beta-0.6` foi integrada à `main`. Isso substitui o status "aguardando aprovação" acima.
* **Próximo passo:** revisão geral em busca de erros e polimento.

---

## ⏳ Beta 0.6.1 — Revisão Geral e Polimento (05/12/2026)

**Pedido (Desenvolvedor):** checar tudo à procura de erros e polir o que já existe.

**Corrigido:** bônus de efeitos durante o trabalho (perda ao expirar, valor retroativo e sorteio refeito ao gastar Sorte); formulários que apagavam ao redesenhar a tela; sobrescrita de progresso entre duas abas; validação de backup importado e aviso de save ilegível; comida/taverna/hospedaria sem utilidade; aviso de contrato de entrega pronto.

**Correção sobre a Beta 0.6:** a confirmação "HP abaixo de 25%" registrada acima nunca aparecia (a caça já é bloqueada nesse caso) e foi removida.

**Polimento:** sem notificação para vitória comum; confirmação em venda de várias unidades; Esc fecha janelas; XP no nível 100; texto de contrato sem Selos.

**Observado e não alterado:** chefes Hidra Criogênica e Ignis quase invencíveis no mesmo nível em simulação (tratar no balanceamento).

**Testes:** 40 testes no Bun, checagem de tipos, simulação de combate de todas as classes contra todos os oponentes (sem erros) e percursos no navegador. Vite/Vitest não foram executados localmente.

**Status:** branch `beta-0.6.1`, **aguardando aprovação para merge na `main`**.

---

## ✅ Merge da Beta 0.6.1 na `main` (05/12/2026)

* **Decisão (Desenvolvedor):** "Pode fazer o Merge, vamos ver o sistema de cartas? Dar mais uma polida?"
* A `beta-0.6.1` foi integrada à `main`.
* **Próximo passo:** Beta 0.7, revisão e polimento do sistema de cartas.

---

## ⏳ Beta 0.6.2 — Primeiras artes (05/12/2026)

**Pedido (Desenvolvedor):** "Adicionei a pasta brave_isekai_rpg_imagens_PNG_WebP com algumas imagens do jogo".

**Feito:** 12 artes redimensionadas a partir dos PNGs para `public/art/`, registradas em `src/data/art.ts` e no cache offline; verso das cartas exibido na abertura da luta. A pasta original foi mantida.

**Status:** branch `beta-0.6.2-artes`, **aguardando aprovação para merge na `main`**. A Beta 0.7 (sistema de cartas) continua pendente.

---

## ✅ Merge da Beta 0.6.2 na `main` (05/12/2026)

* **Decisão (Desenvolvedor):** "pode fazer o merge".
* A `beta-0.6.2-artes` foi integrada à `main`. Isso substitui o status "aguardando aprovação" acima.
* **Próximo passo:** Beta 0.7, revisão e polimento do sistema de cartas.

---

## ⏳ Beta 0.6.3 — Espaços e fichas de imagem (05/12/2026)

**Diretriz permanente (Desenvolvedor):** "a importância de deixar as lacunas para as imagens que são tão importantes para o jogo e a importância de registrar os dados da imagem em nosso arquivo para outra IA gerar certinho. É algo que você não pode deixar de explorar."

**Regra para qualquer IA:** todo elemento novo que possa ter imagem ganha espaço em `src/data/art-slots.ts`, ficha em `scripts/art-specs-*.txt` e o `LOG_images.txt` é regerado com `bun scripts/art-log.ts`.

**Feito:** espaços novos na interface e fichas com prompt completo para todos.

**Status:** branch `beta-0.6.3-artes`, **aguardando aprovação para merge na `main`**.

---

## ✅ Merge da Beta 0.6.3 na `main` (05/12/2026)

* **Decisão (Desenvolvedor):** "pode fazer o merge".
* A `beta-0.6.3-artes` foi integrada à `main`. Isso substitui o status "aguardando aprovação" acima.
* **Próximo passo:** gerar as artes pendentes do `LOG_images.txt`; Beta 0.7, sistema de cartas.

---

## 📘 GDD 0.3 — Documentação passa a ser mantida pelo Claude (05/12/2026)

* **Decisão (Desenvolvedor):** "Sim, pois aí fica melhor para desenvolver. Eu trago os Updates, melhorias, mudanças etcs e você vai mudando o GDD e especificando no log de desenvolvimento também. Documentar o projeto é algo importante para o futuro dele."
* Isso substitui a nota da Beta 0.5 de que o desenvolvedor atualizaria o GDD.
* **Regra para qualquer IA:** a cada update ou decisão, atualizar o GDD (subir a revisão e o Histórico de Revisões) e este log. Valores que o desenvolvedor não definiu entram como **Provisório**.

**Feito:** GDD revisado para 0.3 sem apagar o texto original; blocos "Atualização 0.3", diretriz de imagens, valores provisórios e estado do projeto. README e `GDD_GAPS.md` ajustados. Nenhum código alterado.

**Diferenças entre GDD e jogo, a decidir:** fuga geral pela Sorte não existe (só pela Fumaça de Fuga); caça é bloqueada abaixo de 25% de HP, enquanto o GDD cita um alerta preventivo.

**Status:** branch `docs/gdd-0.3`, **aguardando aprovação para merge na `main`**.

---

## ✅ Merge do GDD 0.3 na `main` (06/12/2026)

* **Decisão (Desenvolvedor):** "Faz o Merge e em seguida vamos a esse update".
* O branch `docs/gdd-0.3` foi integrado à `main`. Isso substitui o status "aguardando aprovação" acima.

---

## ⏳ Beta 0.6.4 — Indicador Flutuante de Atividade (IFA) (06/12/2026)

**Pedido (Desenvolvedor):** especificação do IFA (data 05/12/2026): balão flutuante que mostra a atividade Idle em andamento, com ícone, texto curto, animações leves, atalho para a tela da atividade e sincronia automática com o estado real.

**Feito:** `src/ui/ifa.ts`, estilos no `style.css` e ligação em `main.ts`. O balão vive fora do `#app` (não reinicia a animação a cada redesenho), é derivado de `character.idle` e não guarda estado próprio. GDD atualizado para a revisão 0.4 (seção "Indicador Flutuante de Atividade").

**Decisões assumidas pelo Claude (aguardam revisão):** textos e ícones por profissão; posição no canto inferior direito (acima da barra de navegação no celular); janelas ficam por cima do balão.

**Limites desta versão:** hoje só o Trabalho é Idle; "Caça Repetitiva" e "Produção Automática" não existem no jogo, então não há indicador para eles. O balão mostra uma atividade por vez.

**Testes:** 43 testes no Bun e checagem de tipos; percurso no navegador (390 px): aparece com trabalho em andamento, permanece ao trocar de tela, o toque abre Trabalho, some ao encerrar. Vite/Vitest não foram executados localmente.

**Status:** branch `beta-0.6.4-ifa`, **aguardando aprovação para merge na `main`**.

---

## ✅ Merge da Beta 0.6.4 na `main` (06/12/2026)

* **Decisão (Desenvolvedor):** "Faça o merge".
* A `beta-0.6.4-ifa` foi integrada à `main`. Isso substitui o status "aguardando aprovação" acima.
* **Pendente da 0.3:** decidir fuga geral pela Sorte e alerta de HP baixo (ver GDD 0.4, seção Batalhas).

---

## ⏳ Beta 0.6.5 — IFA com detalhes (06/12/2026)

**Pedido (Desenvolvedor):** o IFA estava simples; sem tempo decorrido nem mini eventos. Aprovou a proposta do Claude (tempo, barra de progresso, painel com mini eventos) e os opcionais: aviso de perigo de Mana no balão e toast a cada mini evento fora da tela de Trabalho.

**Feito:** balão com tempo restante e barra; painel de detalhes; aviso de Mana (previsão pelo mesmo cálculo do relatório); toast de mini eventos; fechamento do painel por toque fora e Esc. GDD na revisão 0.5.

**Decisão assumida pelo Claude:** tocar no balão agora abre o painel (antes levava à tela de Trabalho); o atalho passou para o botão "Abrir Trabalho" do painel. Textos e cores dos avisos são provisórios.

**Limites:** mini eventos só existem a cada ciclo de 15 min; eventos com o jogo fechado não geram toast (aparecem no relatório); uma atividade por vez.

**Testes:** 44 testes no Bun e checagem de tipos; navegador (390 px): balão com tempo e barra, painel, aviso de Mana (cenário de Mana baixa), toast ao fechar um ciclo com outra tela aberta, botão "Abrir Trabalho". Vite/Vitest não foram executados localmente.

**Status:** branch `beta-0.6.5-ifa-detalhes`, **aguardando aprovação para merge na `main`**.

**Correção na Beta 0.6.5 — revisão anti-manipulação (06/12/2026):** o Desenvolvedor questionou se mostrar os mini eventos permitiria cancelar e recomeçar para escolher eventos. Conferido: a lista só mostra eventos já ocorridos e encerrar mantém os ciclos concluídos, então ela é segura. Porém o aviso de Mana simulava o trabalho inteiro e **revelava eventos futuros**. Corrigido: o aviso usa só a Mana atual e o custo fixo por ciclo. **Regra permanente:** nenhuma tela pode mostrar, direta ou indiretamente, o resultado de sorteios que ainda não ocorreram. Teste novo garante que o aviso é igual para qualquer semente. GDD 0.5.1.

---

## ✅ Merge da Beta 0.6.5 na `main` (06/12/2026)

* **Decisão (Desenvolvedor):** "Faça o Merge."
* A `beta-0.6.5-ifa-detalhes` foi integrada à `main`. Isso substitui o status "aguardando aprovação" acima.
* **Nota do Desenvolvedor:** o sistema de batalhas está fraco e pouco divertido. Será revisto e retrabalhado (rework) em um novo chat. Qualquer IA que for mexer em combate deve consultar este log e o GDD (seção Batalhas) antes, e registrar as decisões aqui.

---

## 🔧 Beta 0.6.6 — Correção urgente: mini eventos na hora (06/12/2026)

**Problema (Desenvolvedor):** ao acontecer um mini evento, HP e Mana continuavam cheios na tela; a notificação também não trazia o evento em detalhes na hora.

**Causa:** HP e Mana só eram gravados no personagem ao encerrar o trabalho (`finishWork`); as barras liam o valor guardado. O aviso rápido só aparecia fora da tela de Trabalho e não havia notificação por evento.

**Correção:** o trabalho guarda o HP/Mana de partida (`baseHp`, `baseMana`) e o novo `progressWork` aplica a cada tick o resultado dos ciclos concluídos (a mesma conta do relatório final, idempotente). Cada mini evento novo vira uma notificação "work.event" com o efeito, e o aviso rápido aparece em qualquer tela (o aviso próprio do IFA foi removido, agora vem da notificação). Saves antigos adotam o HP/Mana atual como partida. GDD 0.5.2.

**Testes:** 48 testes no Bun e checagem de tipos; navegador (390 px) na tela de Trabalho: Mana caiu de 196 para 179 ao fechar o ciclo com evento e o aviso mostrou "Picareta Presa: -15 Mana". Vite/Vitest não foram executados localmente.

**Status:** branch `fix/mini-evento-na-hora`, **aguardando aprovação para merge na `main`**.

---

## ✅ Merge da Beta 0.6.6 na `main` (06/12/2026)

* **Decisão (Desenvolvedor):** "Faça o Merge".
* A `fix/mini-evento-na-hora` foi integrada à `main`. Isso substitui o status "aguardando aprovação" acima.

---

## ✅ 6 novas opções de avatar — M02/F02/N02 e M03/F03/N03 (07/12/2026)

**Base:** `main` em f7ce090 (Fase 0 da multi-língua já na `main`). Branch `art/avatar-opcoes-5`. Decisão do Pablo (07/12/2026): as novas versões **somam como opções** e **não substituem** os avatares originais M01/F01/N01, que seguem intocados e seguem sendo as opções da criação de personagem (`src/ui/views.ts` não foi alterado).

**Estilo adotado:** o estilo isekai jovem aprovado na M01 — adulto jovem, luminoso, inspirado em Mushoku Tensei, sem barba e sem cicatrizes, olhos expressivos e esperançosos. A versão anterior sombria/realista inspirada em Goblin Slayer foi descartada.

**Feito (6 arquivos novos em `public/art/`, 768x1024, WebP, qualidade 80%):**

* `IMG_AVATAR_GALLERY_M02.webp` — remake jovem do aventureiro, refeito do zero na interpretação da Lume (cabelo castanho escuro mais longo e despenteado pelo vento, olhos âmbar, sorriso leve e confiante, capa verde-floresta sobre túnica creme, gargantilha de couro com pequena pedra verde, rosto liso sem barba). Rosto com 35,7% da altura da imagem, na faixa de 32%–39% do conjunto.
* `IMG_AVATAR_GALLERY_F02.webp` — remake jovem da aventureira (rabo de cavalo castanho com fita vermelha, traje de viagem funcional, expressão confiante).
* `IMG_AVATAR_GALLERY_N02.webp` — remake jovem do andarilho andrógino (cabelo lilás-prateado, manto roxo com acessórios rúnicos, expressão serena).
* `IMG_AVATAR_GALLERY_M03.webp` — aventureiro negro jovem (pele marrom escura, cabelo preto crespo curto, capa verde).
* `IMG_AVATAR_GALLERY_F03.webp` — aventureira negra jovem (pele marrom escura, cabelo preto cacheado em rabo de cavalo com fita vermelha).
* `IMG_AVATAR_GALLERY_N03.webp` — andarilho negro andrógino jovem (pele marrom escura, cabelo lilás-prateado cacheado com tranças, manto roxo com acessórios rúnicos).

**M02 (remake jovem do aventureiro):** primeiro fora deste lote por decisão do Pablo (07/12/2026). A primeira versão jovem tinha o rosto grande demais (43,5% da altura da imagem, 65,7% da largura, contra 32,5%–39,0% nos demais); a versão refeita com plano mais aberto (rosto ~27%) também foi revisada e não foi aprovada. A M02 foi então refeita do zero na interpretação da Lume (cabelo mais longo ao vento, olhos âmbar, sorriso leve, gargantilha com pedra verde) e a barba foi removida a pedido do Pablo; a versão final foi aprovada e enviada manualmente pelo Pablo junto com as demais imagens, completando as 6 opções.

**Código:** os 6 IDs entraram em `src/data/art.ts` (`ART_READY`, em ordem alfabética) e 6 slots no grupo 1 em `src/data/art-slots.ts`; as 6 fichas entraram em `scripts/art-specs-world.txt` e o `LOG_images.txt` foi regerado com `bun scripts/art-log.ts` (346 espaços, 18 entregues, 328 pendentes). A lista de avatares da criação (`avatar_01/02/03`) não mudou.

**Notas:** as runas dos mantos N01/N02/N03 parecem letras, mas são os acessórios rúnicos decorativos exigidos pela ficha — não é texto. A M03 veio com barba curta (diferente da M01 lisa); o Pablo foi avisado e pode pedir a versão sem barba.

**Pendente (fora deste branch):** a função de troca de avatar, a ser adicionada pela Lume, vai expor essas 6 opções ao jogador. Para incluí-las, a Lume deve ler estes documentos (GDD, CHANGELOG, GDD_GAPS.md, LOG_images.txt e o log de desenvolvimento): os arquivos estão em `public/art/` e os IDs em `ART_READY` e `art-slots.ts`.

**Testes:** `npm test` (vitest) — 63 testes, todos passando; `npm run build` (tsc + vite) OK.

**Status:** branch `art/avatar-opcoes-5` criado no remoto a partir da `main` (f7ce090). Textos e código enviados via snapshot do conector GitHub; as 6 imagens WebP não passam pelo conector (o snapshot só aceita UTF-8) e foram enviadas manualmente pelo Pablo ao branch. O arquivo solto `public/art/README_AVATARES.txt` (instruções de upload) foi removido de `public/art/`. PR e merge na `main` após confirmar as 6 imagens no branch.

---

## ⏳ Fase 0 — Fundação da multi-língua (Beta 0.7) (07/12/2026)

**Base:** auditoria de multi-língua de 07/12/2026 (22 chaves existentes, 934 textos a traduzir; plano em fases 0–6). Prioridade de idiomas: 1º pt-BR, 2º English, 3º Español. Responsável pela multi-língua: Lume; o Claude segue focado na programação.

**Feito (branch `i18n/fase-0-fundacao`, sem mudar nenhum texto visível em pt-BR):**

* `src/data/i18n/en.json` e `src/data/i18n/es.json` criados como cópias exatas do `pt-BR.json` (22 chaves; valores em português até as Fases 2 e 3).
* `src/core/i18n.ts` reescrito: carregador dos 3 idiomas, idioma ativo, fallback ativo → pt-BR → chave, suporte a plural (`one`/`other`), `locale()` para formatação Intl e `parityIssues()` para o teste de paridade; aviso no console quando uma chave não existe em nenhum idioma.
* Idioma no save: `SaveData.language` (versão 3 mantida; saves antigos sem o campo assumem pt-BR, sem quebrar); preferência também em `localStorage` (`brave-isekai-language`); detecção inicial por `navigator.language` só quando não há escolha salva; o backup passa a incluir o idioma; outra aba que troca o idioma recarrega via evento `storage`.
* Seletor de Ajustes habilitado (`src/ui/views.ts`): 3 opções (Português (Brasil), English, Español); trocar grava no save (se houver personagem), re-renderiza e re-traduz as notificações antigas.
* Os 6 `'pt-BR'` fixos de formatação trocados por `locale()`: `fmt`/`date`/data de "Fim previsto" em `views.ts`, `shortGold` em `rules.ts`, `heirBenefits` em `lineage.ts`, aviso de Mana do IFA em `ifa.ts`.
* Novo `src/core/i18n.test.ts` (15 testes): paridade EN/ES × pt-BR, fallback, plural, detecção, `shortGold` por idioma e round-trip do save.

**Decisões:**

* Siglas do jogo mantidas nos 3 idiomas (HP, Mana, XP, ATK, PMG, Selos); sufixos k/M do `shortGold` mantidos.
* **Decidido com o Pablo (07/12/2026):** "Ouro" traduz para Gold (EN) / Oro (ES). Registrado no GDD (§ 4) e no `GDD_GAPS.md`; vale nas Fases 2 (EN) e 3 (ES).
* `en.json`/`es.json` com valores em PT até as Fases 2 e 3 — proposital, para o teste de paridade e para não mudar texto visível antes da tradução.
* Em es-ES, números de 4 dígitos não levam separador de milhar (regra da RAE): `shortGold(1500)` dá "1500" em ES e "1.500" em pt-BR. O teste documenta o comportamento.

**Não feito (fora do escopo da Fase 0, por decisão):** não traduziu cartas, não mexeu em `src/core/effects.ts` (o parser lê português), não renomeou chaves do `pt-BR.json`, não traduziu nome de jogador/personagem nem conteúdo de backup.

**Testes:** `npm test` (vitest) — 63 testes, todos passando (48 existentes + 15 novos); `npm run build` (tsc + vite) OK; o build contém o seletor (`language-select`) e a chave `brave-isekai-language`; round-trip de save testado (idioma gravado e recuperado sem perder o personagem; save antigo sem o campo abre em pt-BR); fallback testado (chave inexistente devolve a chave). Playthrough no navegador não foi feito neste ambiente (sem navegador disponível na execução); recomenda-se confirmar a troca de idioma no jogo em execução antes do merge.

**Arte:** sem alteração de arte (`LOG_images.txt` não tocado, como manda a regra: ele é gerado por `bun scripts/art-log.ts`).

**Status:** branch `i18n/fase-0-fundacao`, **aguardando aprovação para merge na `main`**.

---

## ✅ Multi-língua — Fase 1: UI + core + dinâmicos (07/12/2026)

**Base:** `main` em f7ce090 (Fase 0 já na `main`). Branch `i18n/fase-1-ui-core`. Sem alteração de arte (`LOG_images.txt` não foi tocado nesta fase).

**Feito — 317 chaves novas** nos 3 arquivos de tradução (`src/data/i18n/pt-BR.json`, `en.json`, `es.json`: 22 → 339 chaves), todas com valor em português (EN/ES só serão traduzidos nas Fases 2 e 3):

* **UI — 242 chaves:** `src/ui/views.ts` (telas, navegação, botões, filtros, estatísticas, modais de Carteira/Notificações/Ajustes, arena, abas de filtro de notificações por mapa valor→chave), `src/ui/ifa.ts` (rótulos do balão/painel e o aviso longo de Mana como frase inteira com placeholders) e `src/main.ts` (toasts, 4 `confirm()`, `pay()` com transação por chave); a `meta description` da página passa a ser traduzida no `render()`.
* **Core — 64 chaves:** erros (`throw Error`), bloqueios de caça/trabalho/viagem e log/resumos de combate em `src/core/combat.ts`, `rules.ts`, `guild.ts`, `work.ts`, `monsters.ts`, `save.ts` e `lineage.ts`. Cada linha de log virou uma chave com placeholders nomeados (`{turn}`, `{name}`, `{card}`, `{damage}`), sem concatenação de pedaços.
* **Fase 1b — Carteira — 11 chaves (`wallet.*`):** `addGold()` agora aceita `{ key, params }` em vez de rótulo livre; `Transaction` ganhou `key`/`params` (`src/core/types.ts`); o modal da Carteira re-traduz na exibição (`t(x.key, x.params)`). `save.ts` migra transações antigas: 11 rótulos PT conhecidos mapeados para as chaves novas; o que não mapear fica como texto legado e continua exibindo em pt-BR. 4 testes novos da migração em `src/core/save.test.ts`.

**Não tocado (de propósito):** cartas (`src/data/cards.json`), o parser de efeitos (`src/core/effects.ts`, que lê português), nomes de jogador/personagem e conteúdo de backup, valores de dados usados em comparações/filtros/saves (rank, categoria, cidade, nomes de monstros/itens, descrições de cidade, receitas, títulos de herdeiro — esses vão para a Fase 4) e `src/data/art-slots.ts` / `LOG_images.txt`.

**Verificação de pt-BR idêntico:** script de render (`src/core/phase1-verify.test.ts`, temporário, removido após a verificação) renderizou todas as telas, os 3 modais, a criação de personagem, a arena e a tela de trabalho com a Fase 1 e com a `main` (f7ce090) em worktree — saída **byte a byte idêntica** após normalizar datas e UUIDs. A verificação encontrou e corrigiu 3 erros antes do commit: a dica de tempo de vida renderizava o código `t(...)` literal, as chaves `ui.hunt.level_lock`/`ui.deck.level_lock` não existiam nos JSONs e o texto de nível máximo da dica de vida tinha sido reescrito (restaurado o original).

**Testes:** `npm test` (vitest) — 67 testes, todos passando (63 anteriores + 4 novos da migração do extrato); `npm run build` (tsc + vite) OK.

**Pendente (fora deste branch):** Fases 2 (tradução EN) e 3 (tradução ES) das 317 chaves; Fase 4 (dados com migração de IDs); Fase 5 (cartas). PR e merge na `main` só com aprovação do Pablo.

**Status:** branch `i18n/fase-1-ui-core` criado no remoto a partir da `main` (f7ce090) e enviado via snapshot do conector GitHub. Sem PR e sem merge.

---

## ✅ Multi-língua — Fase 2: English (07/12/2026)

**Base:** `main` em c88acd46 (Fase 1 já na `main`). Branch `i18n/fase-2-english`, em clone limpo separado (`~/workspace/brave-isekai-fase2`) — o clone `~/workspace/brave-isekai` não foi usado porque tem trabalho de avatar não commitado na árvore. Sem alteração de arte (`LOG_images.txt` não foi tocado nesta fase).

**Feito — `src/data/i18n/en.json` traduzido para English (339 chaves):** 22 originais + 317 da Fase 1, todas com valores em português até agora. "Ouro" → Gold (decisão do Pablo, 07/12/2026); siglas HP/Mana/XP/ATK/PMG/Selos mantidas; nomes próprios de lugar (Verena, Kaelis, Zarik) e de jogador/personagem não traduzidos. Todos os placeholders permanecem idênticos aos do pt-BR — o teste de paridade continua passando. Nenhuma chave foi renomeada e nenhuma chave nova foi criada.

**Decisões:**
* "Gender" para `ui.create.sex` (em vez do literal "Sex"); "Adventuress" para `ui.avatar.avatar_02` (para manter a distinção de `ui.avatar.avatar_01` = "Adventurer"); "Seal Counter" para `ui.guild.scrolls`; "Guild Selos" em `ui.wallet.purse` (Selos mantido como nome da moeda do jogo).
* Formas de plural `.one`/`.other` não foram criadas: exigiriam chaves novas nos 3 arquivos (inclusive `pt-BR.json`), o que a Fase 2 não pode fazer. Casos-limite ficam: "1 free points" e "Victory in 1 turns" (o `t()` já suporta as formas quando existirem; decidir na Fase 3 ou num follow-up).
* Nenhuma chave ficou sem tradução segura: nenhuma precisou ficar em PT.

**Playthrough em EN (por render, `src/core/en-playthrough.test.ts`, 5 testes, mantido como teste de fumaça permanente):** todas as telas (Herói, Deck, Bolsa, Cidade, Caçar, Trabalho, Guilda), criação de personagem, carteira, notificações, ajustes, caça (log e resumo em inglês), trabalho, Guilda (registro, mural e aceite de contrato), extrato da carteira re-traduzindo e backup round-trip. Nenhuma chave vazou no HTML renderizado. O texto mais longo em EN (aviso de Mana do IFA, 170 caracteres) é mais curto que o PT (179); nenhum texto estourou o layout na verificação.

**Pendente encontrado no playthrough (fora do escopo da Fase 2):** textos que a Fase 1 não extraiu para chaves e por isso continuam em PT mesmo com o jogo em EN — título fixo "Atributos" (`src/ui/views.ts:116`), opções de sexo Masculino/Feminino/Outros, chips "{gold} Ouro" dos contratos, rótulos "Selos" soltos nas telas e categorias de notificação (`NoticeCategory`). Corrigir exige novas chaves (Fase 1 — follow-up). Conteúdo de dados (nomes de monstros/itens, descrições da Deusa, nomes de contratos/categorias) fica para a Fase 4, e nomes de cartas para a Fase 5.

**Testes:** `npm test` (vitest) — 74 testes, todos passando (67 anteriores + 2 novos de regressão da tradução em `src/core/i18n.test.ts` + 5 do playthrough em EN em `src/core/en-playthrough.test.ts`); o teste da Fase 0 que esperava o valor em PT no idioma EN foi corrigido para o valor em inglês. `npm run build` (tsc + vite) OK. Playthrough no navegador não foi feito neste ambiente (sem navegador disponível na execução); recomenda-se confirmar o jogo em inglês no ar antes do merge.

**Arte:** sem alteração de arte (`LOG_images.txt` não tocado, como manda a regra: ele é gerado por `bun scripts/art-log.ts`).

**Status:** branch `i18n/fase-2-english` criada a partir da `main` (c88acd46) e enviada via snapshot do conector GitHub. Sem PR e sem merge.

---

## ✅ Multi-língua — Fase 2 (follow-up): lacunas em PT (07/12/2026)

**Base:** branch `i18n/fase-2-english` (remoto d4a5b8e; o commit local 73eaab1 tinha o mesmo conteúdo/árvore, só outra autoria — o follow-up foi commitado sobre o head remoto d4a5b8e para o push ser fast-forward). Mesmo clone limpo (`~/workspace/brave-isekai-fase2`); o clone `~/workspace/brave-isekai` não foi tocado (trabalho de avatar não commitado). Sem alteração de arte (`LOG_images.txt` não foi tocado nesta fase — registrado aqui conforme a regra).

**Decisão do Pablo (07/12/2026):** corrigir as lacunas ANTES de qualquer PR — sem PR e sem merge até ele aprovar. Depois das lacunas: abrir a PR #3 para revisão e só então fazer a Fase 3 (ES).

**Feito — 23 chaves novas nos 3 arquivos (339 → 362), nenhuma chave existente renomeada:**
* Lacuna 1 — título fixo "Atributos" (`src/ui/views.ts:116`): `ui.attr.title` ("Atributos" / "Attributes" / PT).
* Lacuna 2 — opções de sexo na criação: `ui.create.sex.male/female/other` ("Masculino"/"Male", "Feminino"/"Female", "Outros"/"Other"; rótulo `ui.create.sex` já era "Gender" em EN). O `value` do `<option>` segue o canônico em PT, então o sexo guardado no save não muda (`save.ts` valida os 3 valores) e só a exibição traduz — inclusive na tela do Herói, via mapa `SEX_LABEL` (`src/ui/views.ts`).
* Lacuna 3 — chips "{gold} Ouro" (contratos, inventário e oficina): passam a usar a chave já existente `ui.currency.gold` ("Gold" em EN).
* Lacuna 4 — rótulos soltos "Selos" (bênção, placa da Guilda, chip de contrato, pergaminhos e tag do balcão): `ui.currency.seals` ("Selos" nos 3 idiomas — "Selos" é termo mantido em EN por decisão do Pablo, como PMG).
* Lacuna 5 — categorias de notificação (`NoticeCategory`): os rótulos das abas já usavam as chaves `ui.notices.cat_*` desde a Fase 1, mas os valores em PT vazavam nos atributos `data-filter` do HTML. O filtro agora usa ids neutros (`all`/`work`/`guild`/`character`/`system`, em `src/ui/views.ts` e `src/main.ts` — o filtro inicial era `'Todas'`, agora `'all'`); os valores `NoticeCategory` em PT seguem só como dado interno, nunca renderizados.
* Lacuna 6 — plural `.one`/`.other` (o `t()` já suportava as formas): `ui.attr.free_points`, `core.combat.victory_summary`, `level.up` e `core.error.contract_limit`, com `count` passado nos call sites (`src/core/combat.ts`, `rules.ts`, `guild.ts`). "1 free points" → "1 free point"; "Victory in 1 turns" → "Victory in 1 turn". Caso-limite restante: o `{cards}` dentro de `level.up` — a forma é escolhida pelo `{levels}`.
* Lacuna 7 — varredura nova por literais em PT em `src/ui/`, `src/main.ts` e `src/core/`: "Nv." das cartas (reutilizado `ui.hunt.level`), faixa de nível da região (`ui.hunt.level_range`), "Masculino · 18 anos" do Herói (`ui.hero.age_years`), "Nível/viveu ... anos" do Livro dos Heróis (`ui.hero.level` reutilizado + `ui.hero.lived_years`), "até" dos efeitos (`ui.hero.effect_until`), "{days} d" do aniversário (`ui.life.days`), "de" do ciclo do IFA (`ui.ifa.cycle_count`), "Custo de Mana" do título da carta (`ui.card.cost_mana`, já existia) e os benefícios do herdeiro (`ui.create.heir_gold/heir_title/heir_rank/heir_discount`, em `src/core/lineage.ts`). O título do herdeiro ("Filho/Filha de Nome") segue guardado em PT como atributo do personagem, como nome — só a palavra "Título" traduz na lista de benefícios.
* `pt-BR.json` continua idêntico: o diff só adiciona as 23 chaves, nenhum valor existente mudou. `es.json` recebeu as 23 chaves com valores em PT como placeholder para a Fase 3. Placeholders idênticos nos 3 idiomas; o teste de paridade continua passando.

**Não foram mexidos:** cartas (`src/data/cards.json`), o parser de efeitos (`src/core/effects.ts`), nomes de jogador/personagem, backup, `src/data/art-slots.ts` e `LOG_images.txt`.

**Pendente (fora deste follow-up):** conteúdo de dados em PT com o jogo em EN — nomes/descrições de monstros, itens, receitas ("Mercadoria de alto valor (220 Ouro)"), descrições da Deusa, nomes de contratos/categorias de contrato e profissões (Fase 4, com migração de IDs); nomes e efeitos de cartas (Fase 5); título de herdeiro "Filho/Filha de Nome" (atributo guardado, decidir junto com a Fase 4). O caso-limite do `{cards}` em `level.up` (ver acima).

**Testes:** `npm test` (vitest) — 81 testes, todos passando (74 anteriores + 2 novos no playthrough em EN em `src/core/en-playthrough.test.ts` + 5 novos de plural/tradução em `src/core/i18n.test.ts`); `npm run build` (tsc + vite) OK. **Verificação por render:** em EN, as áreas corrigidas não vazam mais PT ("Attributes", "Male/Female/Other", chips "Gold", abas "Work"/"Guild & Hunting"/"Character"/"System", "Lv. 1–10", "Other · 18 years old", "until", "7 days", "3 of 12"); em pt-BR, os textos seguem idênticos ("Atributos", "Masculino · 18 anos", "10 pontos livres", "Vitória em 1 turno: +10 Ouro e +20 XP."). Playthrough no navegador não foi feito neste ambiente (sem navegador disponível na execução); recomenda-se confirmar o jogo em inglês no ar antes do merge.

**Status:** branch `i18n/fase-2-english`, commit do follow-up sobre o head remoto d4a5b8e, enviado via snapshot do conector GitHub. Sem PR e sem merge — aguardando aprovação do Pablo.

---

## ✅ Multi-língua — Fase 3: Español (07/12/2026)

**Base:** branch `i18n/fase-3-espanol` criada a partir da branch da Fase 2 (`i18n/fase-2-english`, remoto ba47c05 — não da `main`, para já cobrir as 362 chaves com o follow-up). Clone limpo novo (`~/workspace/brave-isekai-fase3`); os clones `~/workspace/brave-isekai` (trabalho de avatar não commitado) e `~/workspace/brave-isekai-fase2` não foram tocados. Sem alteração de arte (`LOG_images.txt` não foi tocado nesta fase — registrado aqui conforme a regra).

**Decisão do Pablo (07/12/2026):** quando a Fase 3 ficar pronta, ir para o Merge, revisão e teste na prática. Sem PR e sem merge por este agente — o merge será feito pelo agente principal junto com a PR #3 (Fase 2, aberta para revisão, head ba47c05, base `main` c88acd46, ainda não mergeada).

**Feito — `src/data/i18n/es.json` traduzido para Español (362 chaves, nenhuma chave nova ou renomeada):**
* "Ouro" → Oro em todas as chaves (decisão do Pablo, 07/12/2026); verificado: 0 ocorrências de "Ouro" no `es.json`.
* "Guilda" → Gremio em todas as chaves (navegação, telas, erros, notificações, "Placa de Aventureiro", "Registro en el Gremio").
* Gênero e concordância: `ui.create.sex` = "Género"; opções Masculino/Femenino/Otro — o `value` do `<option>` segue o canônico em PT, então o sexo guardado no save não muda e só a exibição traduz, inclusive na tela do Herói ("Otro · 18 años"). `ui.avatar.avatar_02` = "Aventurera" (EN: "Adventuress"); `ui.guild.scrolls` = "Mostrador de Sellos" (EN: "Seal Counter"); título do herdeiro "Hijo/Hija de {name}" (atributo guardado em PT, como nome — só a palavra "Título" traduz na lista de benefícios, como na Fase 2).
* Plural `.one`/`.other` com concordância: "1 punto libre" / "2 puntos libres", "Victoria en 1 turno" / "Victoria en 4 turnos", "Límite de 1 contrato activo", "Punto de atributo obtenido" (level.up).
* Siglas HP/Mana/XP/ATK/PMG/Selos mantidas; sufixos k/M do `shortGold` mantidos (usa `locale()`, já revisado na Fase 0). Nomes próprios de lugar (Verena, Kaelis, Zarik) e de jogador/personagem não traduzidos. Placeholders idênticos aos do pt-BR em todas as chaves (validação automática no script + teste de paridade).
* 56 valores são legitimamente idênticos ao PT — cognatos: "Ataque", "Deck", "Ajustes", "Mercado", "Registro", "Nv. {level}", "Derrota", "Empate", "Turno {turn}", "Ciclo", "{cycle} de {cycles}" etc. Script da tradução: `~/workspace/brave-isekai-i18n-audit/scripts/translate_es_fase3.py`.
* Textos longos: o aviso de Mana do IFA em ES tem 194 caracteres, mais longo que o PT (179) e que o EN (170) — confirmar o layout no playthrough no navegador antes do merge. Nenhum estouro na verificação por render.

**Não foram mexidos:** `pt-BR.json`, `en.json`, cartas (`src/data/cards.json`), o parser de efeitos (`src/core/effects.ts`), nomes de jogador/personagem, backup, `src/data/art-slots.ts` e `LOG_images.txt`.

**Pendente (fora desta fase):** conteúdo de dados em PT com o jogo em ES (e em EN) — nomes/descrições de monstros, itens, receitas ("Mercadoria de alto valor (220 Ouro)"), descrições da Deusa, nomes de contratos/categorias de contrato e profissões (Fase 4, com migração de IDs); nomes e efeitos de cartas (Fase 5); título de herdeiro "Filho/Filha de Nome" (atributo guardado, decidir junto com a Fase 4). O caso-limite do `{cards}` em `level.up` (a forma é escolhida pelo `{levels}`), já registrado na Fase 2.

**Testes:** `npm test` (vitest) — 92 testes, todos passando (81 anteriores + 4 novos de regressão da tradução em ES em `src/core/i18n.test.ts` + 7 novos do playthrough em ES em `src/core/es-playthrough.test.ts`); `npm run build` (tsc + vite) OK. **Verificação por render:** em ES, todas as telas renderizam em espanhol sem chaves vazando ("Héroe", "Tu Deck", "Inventario", "Trabajar", "Gremio", "Estadísticas", "Tiempo de vida", "Atributos", "Otro · 18 años", "Nv. 1–10", "hasta", "¡Has sido invocado!", "Cartera", "Notificaciones", abas "Todas"/"Trabajo"/"Gremio y Caza"/"Personaje"/"Sistema", log "barrera de"/"curó"/"de daño", resumo "Victoria en N turnos", chips " Oro", extrato "Victoria: Slime Azul"); em pt-BR e EN, os textos seguem idênticos. Playthrough no navegador não foi feito neste ambiente (sem navegador disponível na execução); recomenda-se confirmar o jogo em espanhol no ar antes do merge.

**Status:** branch `i18n/fase-3-espanol` criada a partir da `i18n/fase-2-english` (ba47c05) e enviada via snapshot do conector GitHub. Sem PR e sem merge.

---

## Fase 4, lote 1 — IDs estáveis + save v4 (07/12/2026)

**Base:** branch `i18n/fase-4-lote-1-ids-migracao` criada a partir da `main` 77353ca7 (Fases 0–3 mergeadas). Clone limpo `~/workspace/brave-isekai-fase4`; os clones `~/workspace/brave-isekai` (trabalho de avatar não commitado), `~/workspace/brave-isekai-fase2` e `~/workspace/brave-isekai-fase3` não foram tocados. Plano seguido: `~/workspace/brave-isekai-i18n-audit/FASE4_PLAN.md` (§5, lote 1) e `fase4_inventory.csv`. Sem alteração de arte (`LOG_images.txt` não foi tocado nesta fase — registrado aqui conforme a regra).

**Decisão do Pablo (07/12/2026):** pode quebrar o save, pois o jogo é um beta em que só ele joga para testar — quebrar o save agora para trazer o benefício da tradução compensa. Consequência direta neste lote: NÃO foi implementada a migração complexa v3→v4 com preservação de saves, itens legados e parâmetros antigos. Simplificado: save sobe para a versão 4 e save de versão anterior é incompatível (começa do zero, com backup do save bruto guardado antes de descartar). Não há `legacy_*`, nem mapeamento PT→ID em saves antigos. As demais decisões do plano §7 seguem as recomendações: título de herdeiro gerado na exibição a partir de `{heirSex, ancestorName}`; stat `'Sorte'` vira `'luck'` interno; sentinela de Rank `"Sem registro"` mantida; nomes de chefes traduzem como o resto nos lotes de tradução; 6 lotes; cartas ficam para a Fase 5.

**Feito — IDs estáveis (`slug()` do nome canônico em PT) + 183 chaves `data.*` novas nos 3 arquivos (362 → 545 por arquivo, valores em PT por enquanto):**
* Monstros (34: 27 de regiões + 7 de exames/duelos), itens (55), regiões (9), cidades (desc/taverna/hospedaria), contratos, profissões (5), eventos de trabalho (2 ruins + 1 bom por profissão), receitas, pergaminhos, benefícios de promoção, títulos de rank, classes, bênçãos da Deusa e categorias de item/contrato. IDs que já existiam foram mantidos (contrato, região, pergaminho, classe, bênção, cidade). Script gerador: `~/workspace/brave-isekai-i18n-audit/scripts/gen_data_keys_lote1.py`; 3 chaves foram completadas à mão depois (itens dos pergaminhos do Balcão de Selos: `tonico_de_foco_marcial`, `pergaminho_de_sabedoria`, `amuleto_da_fortuna`).
* Novo helper fino `src/core/data-names.ts`: `monsterName`, `itemName`, `regionName`, `professionName`, `contractName`, `eventName`, `recipeName`, `cityDesc`/`cityTavern`/`cityInn`, `goddessName`/`goddessDescription`, `classLabel`, `itemCategoryLabel`, `contractCategoryLabel`, `rankTitleName`, `statLabel`, `promotionBenefit`, `scrollLabel`, `recipeText`, `effectName`, `targetName`, `heirDisplayTitle` — todos delegando para `t()` — e o resolvedor central `resolveParams()`, que traduz os parâmetros de notificação/transação (monstro, item, contrato, receita, efeito, profissão, alvo) só na renderização; valores que não são IDs conhecidos passam adiante (nomes de jogador, nomes de cidades).
* Core passa a receber ID, não nome: `findMonsterById`, `countItem(id)`, `craft(c, recipeId)`, `startWork(c, professionId)`; `JOBS` por ID de profissão, eventos com IDs completos (`flores.bad.espinho_venenoso`); `CONTRACTS` com alvo por ID; `SCROLLS` sem `name`/`label` (exibição por `itemName` + `data.scroll.<id>.label`); `RECIPES` com `id` (slug do nome) e `needs` por ID; `PROMOTIONS[].exam` com IDs de monstro; `recordKill`/`claim`/`hunt`/`fight` por ID.
* UI por ID: `src/ui/views.ts` (exibição por helpers, `data-*` com IDs, categorias neutras, efeitos por `statLabel`, pergaminhos por `itemName`/`scrollLabel`, `resolveParams` no extrato e nas notificações), `src/ui/ifa.ts` (`ACTIVITY` por ID de profissão, `activityKey` por ID, painel e itens por `resolveParams`/`itemName`), `src/main.ts` (backup exporta versão 4 via `CURRENT_VERSION`; toasts/confirms resolvem nomes de itens; `freshNotice` usa `resolveParams`), `src/data/art-slots.ts` (IDs nos `monsterId`/`itemId`/`jobId`; o texto "onde" dos itens segue com o nome resolvido para não mudar o `LOG_images.txt`), `src/style.css` (`.item.drops_de_monstros` → `.item.drops`).
* Save v4 (`src/core/types.ts`, `src/core/save.ts`): `ItemStack` `{ id, category, quantity, value }` (sem `name`); `Profession`/`NoticeCategory`/categoria de item como IDs neutros; `ActiveEffect`/`Buff.name` vira `effectId`; `Character`/`Hero` trocam `title` por `heirSex`/`heirAncestor`; `migrate()` lança `core.error.bad_save` quando `version !== 4`; `loadSave()` guarda backup do save bruto antes de descartar e devolve `null` (o jogo começa do zero). Corrigido o bug latente: o backup era feito quando `version !== 3` — com a v4 todo load sobrescreveria o backup; agora é `!== CURRENT_VERSION`.
* Renomeados 3 placeholders de parâmetros nos 3 arquivos (plano §3.5): `wallet.contract` `{name}` → `{contract}`, `wallet.workshop` `{name}` → `{recipe}`, `effect.expired` `{name}` → `{effect}` — nenhuma chave foi renomeada, só os nomes dos placeholders dentro das chaves.

**Não foram mexidos:** cartas (`src/data/cards.json`), o parser de efeitos (`src/core/effects.ts`), nenhuma chave existente foi renomeada, nenhum valor existente de `pt-BR.json`/`en.json`/`es.json` mudou, nomes de jogador/personagem, backup (conteúdo) e `LOG_images.txt`.

**Pendente (fora deste lote):** lotes 3–6 (tradução dos valores `data.*` em EN e ES — monstros/regiões/cidades, itens/receitas/pergaminhos, contratos/profissões/eventos, títulos/Deusa/polimento); Fase 5 (cartas). O caso-limite do `{cards}` em `level.up` (a forma é escolhida pelo `{levels}`), já registrado na Fase 2. **Lote 2 feito** na branch `i18n/fase-4-lote-2-categorias` (07/12/2026), a partir da `main` 8b66fcc: 21 chaves `data.*` de categorias e enums traduzidas em EN/ES; `pt-BR.json` idêntico; 117 testes passando.

**Testes:** `npm test` (vitest) — 113 testes, todos passando (92 anteriores + 21 líquidos: 13 novos em `src/core/data-names.test.ts` — unicidade de slug, helpers/resolvedor, save v4, identidade de render — e 12 novos em `src/core/save.test.ts`, reescrito para o save v4, substituindo os 4 da migração da Fase 1b, que não existe mais); `npm run build` (tsc + vite) OK. **Verificação por render:** as 8 telas principais (personagem, deck, inventário, cidade, caçar, trabalhar, guilda, ajustes) + modais de Carteira/Notificações + resumo e log de combate renderizados nos 3 idiomas e comparados com a `main` 77353ca7 (script temporário de dump, removido após o uso) — texto visível idêntico em pt-BR, EN e ES; só mudam os `data-*` do HTML (agora com IDs) e a classe CSS `.item.drops`, que não aparecem para o jogador. Playthrough no navegador não foi feito neste ambiente (sem navegador disponível na execução).

**Status:** branch `i18n/fase-4-lote-1-ids-migracao` criada a partir da `main` 77353ca7 e enviada via snapshot do conector GitHub. PR #6 aberta e merged na `main` (merge 8b66fcc), por decisão do Pablo.

---

## Banner de invocação — IMG_BANNER_SUMMON (07/12/2026)

**Base:** `main` em c49da45 (merge da PR #5, 6 novas opções de avatar). Clone limpo novo (`~/workspace/brave-isekai-banner-summon`); os clones `~/workspace/brave-isekai` (trabalho de avatar não commitado), `~/workspace/brave-isekai-fase4` (coordenador da multi-língua rodando os lotes 4–6 e as Fases 5–6, sem merge) e `~/workspace/brave-isekai-seletor-idioma` não foram tocados. Decisão do Pablo (07/12/2026): criar o banner e enviar direto para a `main`.

**Feito — banner da tela de criação (`IMG_BANNER_SUMMON`, 1600x600, 8:3, WebP qualidade 82, 156 KB):**
* Gerado com o prompt completo da ficha no `LOG_images.txt` (círculo de invocação luminoso no piso do templo, pilar de luz, visto de frente; elemento principal na metade direita e esquerda calma e mais escura, onde vai o título; sem texto, letras, logotipos, marca d'água ou interface; personagens sempre adultos; sem gore), com `IMG_CITY_VERENA` e `IMG_CLASS_MAGICAL` como referência de estilo. A imagem gerada veio em 2560x960 (650 KB) e foi redimensionada para os 1600x600 exatos da ficha e reencodada em WebP qualidade 82 — 156 KB, mais leve que a `IMG_CITY_VERENA` (388 KB) no mesmo padrão de qualidade.
* A cena traz um conjurador adulto diante do círculo (referência de estilo da classe mágica); as runas do círculo são decorativas, como os acessórios rúnicos das classes, não texto legível. A esquerda fica escura e calma, própria para o título da criação.
* ID registrado em `src/data/art.ts` (`ART_READY`, em ordem alfabética); `src/ui/views.ts` já usava `IMG_BANNER_SUMMON` no banner da criação, então nenhuma tela foi alterada — a criação passa a exibir a arte em vez da etiqueta de espaço reservado.
* `LOG_images.txt` regerado com `bun scripts/art-log.ts`: 346 espaços, 19 entregues, 327 pendentes (grupo 3: 43 pendentes). A regeneração também atualizou 5 rótulos "ONDE APARECE" das profissões para os IDs estáveis do lote 1 ("Flores" → "flores" etc.) — o LOG da `main` ainda trazia os nomes de exibição antigos.
* Documentação (regra dos cinco arquivos): GDD revisão 0.5.9 → 0.5.10 (a 0.6.0 já é usada por branches ainda sem merge — lote 2 da Fase 4, pacotes de avatar, troca de avatar e seletor de idioma — e será renumerada na revisão final), CHANGELOG, GDD_GAPS.md, `LOG_images.txt` e este log. A linha de situação da Diretriz de Imagens do GDD estava desatualizada (345 espaços, 17 entregues) e foi corrigida para 346 espaços, 19 entregues.

**Não foram mexidos:** `src/data/i18n/*`, cartas, parser de efeitos, `src/data/art-slots.ts`, `scripts/art-specs-*.txt` e nenhum outro ID de arte.

**Testes:** `npm test` (vitest) — 113 testes, todos passando; `npm run build` (tsc + vite) OK. **Verificação por render:** a tela de criação contém `/art/IMG_BANNER_SUMMON.webp` e não contém mais a etiqueta `IMG_BANNER_SUMMON` (teste temporário, removido após o uso).

**Status:** enviado direto para a `main` por decisão do Pablo. Textos e código via snapshot do conector GitHub; a imagem WebP não passa pelo conector (o snapshot só aceita UTF-8) e foi enviada pelo navegador no github.com, como nas entregas anteriores de avatar.

---

## Fase 4, lote 2 — Categorias e enums de exibição por chave (07/12/2026)

**Base:** branch `i18n/fase-4-lote-2-categorias-r2` — rebase do lote 2 (head fe666f2, base original `main` 8b66fcc) sobre a `main` atual 5299e08 (que já traz o banner `IMG_BANNER_SUMMON`, GDD 0.5.10; revisão do GDD segue 0.6.0, sem colisão — a `main` estava em 0.5.10). Clone limpo `~/workspace/brave-isekai-fase4`; os clones `~/workspace/brave-isekai` (trabalho de avatar não commitado), `~/workspace/brave-isekai-fase2` e `~/workspace/brave-isekai-fase3` não foram tocados. Plano seguido: `~/workspace/brave-isekai-i18n-audit/FASE4_PLAN.md` (§5, lote 2) e `fase4_inventory.csv`. Sem alteração de arte (`LOG_images.txt` não foi tocado nesta fase — registrado aqui conforme a regra).

**Feito — 21 chaves `data.*` traduzidas em EN/ES, sem nenhuma chave nova:**
* Categorias de item (`data.item_category.*`): Coletáveis/Drops de Monstros/Fabricados → Collectibles/Monster Drops/Crafted · Coleccionables/Botines de Monstruos/Fabricados.
* Categorias de contrato (`data.contract_category.*`): Subjugação/Suprimentos/Duelo & Escolta/Caçada de Elite → Subjugation/Supplies/Duel & Escort/Elite Hunt · Subyugación/Suministros/Duelo y Escolta/Caza de Élite.
* Títulos de rank (`data.rank_title.*`): Lenda Viva/Mestre de Armas/Veterano → Living Legend/Weapons Master/Veteran · Leyenda Viva/Maestro de Armas/Veterano.
* Classes (`data.class.*`): Mágica/Física/Renegada/Abençoada → Magic/Physical/Renegade/Blessed · Mágica/Física/Renegada/Bendecida.
* Bênçãos da Deusa (`data.goddess.*.name/.description`): "A Riqueza"/"O Poder Divino"/"O Trabalhador" → Wealth/Divine Power/The Worker · La Riqueza/El Poder Divino/El Trabajador; "ouro em contratos da Guilda" → "gold from Guild contracts" / "oro en contratos del Gremio".
* Stat Sorte (`data.stat.luck`): "Sorte" → Luck / Suerte (o interno já era `'luck'` desde o lote 1).
* 5 valores em ES são cognatos legítimos, idênticos ao PT: Fabricados, Veterano, Mágica, Física, Renegada. Script da tradução: `~/workspace/brave-isekai-i18n-audit/scripts/translate_lote2.py` (com validação: EN/ES cobrem as mesmas 21 chaves, valores antes em PT, paridade de chaves com o pt-BR).

**Fiação por chave (já existia desde o lote 1, só conferida aqui):** `categoryOf()` devolve ID neutro (`subjugacao`/`suprimentos`/`duelo_escolta`/`cacada_elite`, `src/core/guild.ts:25`); `rankTitle()` usa `rankTitleName` (`src/core/rules.ts:34`); `classLabel`/`goddessName`/`goddessDescription`/`itemCategoryLabel`/`contractCategoryLabel`/`statLabel` em `src/core/data-names.ts`; `activityKey()` devolve `work:<id da profissão>` (`src/ui/ifa.ts:21`) e as chaves `ui.ifa.activity.*` já estavam traduzidas desde as Fases 2/3; `CLASS_LABELS` e `GODDESS` (constantes com texto cru) já não existem mais. A classe CSS do medalhão do item deriva do ID neutro da categoria (`src/ui/views.ts:140` — `class="item ${x.category}"`; `src/style.css:132` — `.item.drops`, já corrigido no lote 1): o medalhão colorido não some em EN/ES.

**Não foram mexidos:** `pt-BR.json` (idêntico — o diff só muda valores em `en.json`/`es.json`), nenhuma chave existente foi renomeada, cartas (`src/data/cards.json`), o parser de efeitos (`src/core/effects.ts`), nomes de jogador/personagem, backup (conteúdo) e `LOG_images.txt`. As demais chaves `data.*` (162 em EN; 167 em ES — 162 ainda em PT e 5 cognatos legítimos já traduzidos, só com a mesma grafia que o PT) ainda não foram traduzidas — são os lotes 3 a 6.

**Pendente (fora deste lote):** lote 3 (monstros, regiões e cidades — `data.monster.*`, `data.region.*`, `data.city.*` em EN e ES); lotes 4–6 (itens/receitas/pergaminhos, contratos/profissões/eventos, títulos/Deusa/polimento); Fase 5 (cartas). O caso-limite do `{cards}` em `level.up` (a forma é escolhida pelo `{levels}`), já registrado na Fase 2.

**Testes:** `npm test` (vitest) — 117 testes, todos passando (113 anteriores + 4 novos: 2 de regressão da tradução em `src/core/data-names.test.ts` — categorias/enums em EN/ES e pt-BR idêntico — e 2 de render em `src/core/en-playthrough.test.ts` e `src/core/es-playthrough.test.ts` — inventário com as 3 categorias e classe CSS por ID neutro, criação com classes e bênçãos, ficha com título de rank e "+5 Luck"/"+5 Suerte", mural com categorias de contrato); `npm run build` (tsc + vite) OK. **Verificação por render:** inventário, criação, ficha do herói e mural renderizados em EN e ES (nos testes de playthrough) — categorias, classes, bênçãos, títulos de rank e stat Sorte traduzidos; em pt-BR os textos seguem idênticos (o `pt-BR.json` não mudou). Playthrough no navegador não foi feito neste ambiente (sem navegador disponível na execução).

**Status:** branch `i18n/fase-4-lote-2-categorias-r2` (rebase sobre a `main` 5299e08) enviada via snapshot do conector GitHub. PR #7 (da branch original, com conflitos nos docs) fechada e substituída por PR #8 desta branch, merged na `main` (merge 01ccfd3), por decisão do Pablo.
---

## Fase 4, lote 3 — Monstros, regiões e cidades por chave (07/12/2026)

**Base:** branch `i18n/fase-4-lote-3-monstros-regioes-cidades` criada a partir da branch do lote 2 (`i18n/fase-4-lote-2-categorias`, head fe666f2) — o PR do lote 2 ainda não foi aberto nem mergeado, como na Fase 3, que foi baseada na branch da Fase 2. Clone limpo `~/workspace/brave-isekai-fase4`; os clones `~/workspace/brave-isekai` (trabalho de avatar não commitado), `~/workspace/brave-isekai-fase2` e `~/workspace/brave-isekai-fase3` não foram tocados. Plano seguido: `~/workspace/brave-isekai-i18n-audit/FASE4_PLAN.md` (§5, lote 3) e `fase4_inventory.csv`. Sem alteração de arte (`LOG_images.txt` não foi tocado nesta fase — registrado aqui conforme a regra).

**Feito — 52 chaves `data.*` traduzidas em EN/ES, sem nenhuma chave nova:**
* Monstros (`data.monster.*`, 34: 27 de região + 4 examinadores + 3 duelistas): "Slime Azul" → Blue Slime / Slime Azul; "Lobo Cinzento" → Gray Wolf / Lobo Gris; "Hidra Criogênica" → Cryogenic Hydra / Hidra Criogénica; "Ignis, Dragão Imperador" → Ignis, Emperor Dragon / Ignis, Dragón Emperador (chefes traduzem como o resto, plano § 7); "Comandante da Guilda" → Guild Commander / Comandante del Gremio; "Caçadora de Recompensas" → Bounty Huntress / Cazadora de Recompensas.
* Regiões (`data.region.*`, 9): em EN valem os nomes originais em inglês dos IDs (`submap_01_emerald_fields` → Emerald Fields; `submap_02_whisper_woods` → Whisper Woods; `submap_03_ancient_ruins` → Ancient Ruins; `submap_04_frost_pines` → Frost Pines; `submap_05_gale_canyon` → Gale Canyon; `submap_06_crystal_mines` → Crystal Mines; `submap_07_crimson_ashlands` → Crimson Ashlands; `submap_08_drakkar_crater` → Drakkar Crater; `submap_09_eclipse_citadel` → Eclipse Citadel), dos quais os nomes em PT são traduções — algumas livres ("Bosque das Sombras", "Desfiladeiro do Vento", "Planície de Cinzas"); em ES traduz-se o PT ("Bosque de las Sombras", "Desfiladero del Viento", "Llanura de Cenizas").
* Cidades (`data.city.*`, 9): descrição, taverna e hospedaria das 3 cidades — "Cidade do Santuário..." → City of the Sanctuary... / Ciudad del Santuario...; "O Javali Dourado" → The Golden Boar / El Jabalí Dorado; "Descanso da Lua" → Moon's Rest / Descanso de la Luna; "Cálice Congelado" → Frozen Chalice / Cáliz Congelado; "Refúgio de Ferro" → Iron Refuge / Refugio de Hierro. Nomes próprios de cidade (Verena, Kaelis, Zarik) não traduzem.
* "Slime", "Goblin", "Treant", "Wyvern" e "Yeti" ficam nos 3 idiomas (termos consagrados). 12 valores em ES são cognatos legítimos, idênticos ao PT: Torre Azul, Brasa Viva, Bandido Renegado, Grifo Real, Lobo Invernal, Quimera Ígnea, Salamandra Gigante, Slime Azul, Wyvern Glacial, Campos Esmeralda, Mina Cristalina, Examinador de Kaelis. Script da tradução: `~/workspace/brave-isekai-i18n-audit/scripts/translate_lote3.py` (com validação: EN/ES cobrem as mesmas 52 chaves; 0 chaves em EN ainda iguais ao PT; os 12 restantes em ES são os cognatos listados).

**Fiação por chave (já existia desde o lote 1, só conferida aqui):** `monsterName`, `regionName`, `cityDesc`/`cityTavern`/`cityInn` em `src/core/data-names.ts`; `resolveParams` resolve o oponente do exame (`ui.guild.exam_text`) e o monstro da transação de vitória do extrato. A arte dos monstros usa o slug do nome em PT (`IMG_MONSTER_SLIME_AZUL`) e não muda.

**Não foram mexidos:** `pt-BR.json` (idêntico), nenhuma chave existente foi renomeada, cartas (`src/data/cards.json`), o parser de efeitos (`src/core/effects.ts`), nomes de jogador/personagem, backup (conteúdo) e `LOG_images.txt`. As demais chaves `data.*` (110) continuam em PT — são os lotes 4 a 6. Nenhum nome ficou sem tradução segura neste lote (nada pendente de decisão).

**Pendente (fora deste lote):** lote 4 (itens, receitas e pergaminhos — `data.item.*`, textos de receita, rótulos de pergaminho — em EN e ES); lotes 5–6 (contratos/profissões/eventos, títulos/Deusa/polimento); Fase 5 (cartas). O caso-limite do `{cards}` em `level.up` (a forma é escolhida pelo `{levels}`), já registrado na Fase 2.

**Testes:** `npm test` (vitest) — 122 testes, todos passando (117 anteriores + 5 novos: 3 de regressão da tradução em `src/core/data-names.test.ts` — monstros/regiões/cidades em EN/ES e pt-BR idêntico — e 2 de render em `src/core/en-playthrough.test.ts` e `src/core/es-playthrough.test.ts` — caça com regiões/monstros, cidade com desc/taverna/hospedaria, log de combate, texto do exame e extrato da vitória; o teste de identidade do lote 1 (`data-names.test.ts`, "os valores data.* dos lotes 3–6 seguem em PT") foi atualizado para lotes 4–6, e a expectativa do extrato em EN mudou de "Victory: Slime Azul" para "Victory: Blue Slime"); `npm run build` (tsc + vite) OK. **Verificação por render:** caça, cidade, log de combate e exame renderizados em EN e ES (nos testes de playthrough) — monstros, regiões e cidades traduzidos nas áreas do lote; em pt-BR os textos seguem idênticos (o `pt-BR.json` não mudou). Playthrough no navegador não foi feito neste ambiente (sem navegador disponível na execução).

**Status:** branch `i18n/fase-4-lote-3-monstros-regioes-cidades-r2` (rebase sobre a `main` 01ccfd3, merge do lote 2 via PR #8) enviada via snapshot do conector GitHub. PR a ser aberta e merged na `main` em seguida, por decisão do Pablo. O rebase resolveu os conflitos nos docs (GDD, GDD_GAPS, log) mantendo os dois lados: entradas do lote 2 já mergeadas + entradas do lote 3 + banner/avatares; revisão do GDD 0.6.1 sem colisão (a `main` estava em 0.6.0).

## Fase 4, lote 4 — Itens, receitas e pergaminhos por chave (07/12/2026)

**Base:** branch `i18n/fase-4-lote-4-itens-receitas-pergaminhos` criada a partir da branch do lote 3 (`i18n/fase-4-lote-3-monstros-regioes-cidades`, head bfaf57e) — os PRs dos lotes 2 e 3 ainda não foram abertos nem mergeados, como nas Fases 2/3, que foram baseadas nas branches anteriores. A branch remota foi criada com `create_branch` usando `from_branch` com o NOME da branch do lote 3 (lição do lote 3: o parâmetro `sha` é ignorado e a branch nasceria da `main`); no clone local, a branch do lote 3 foi sincronizada com o remoto (head bfaf57e) antes de criar a branch do lote 4. Clone `~/workspace/brave-isekai-fase4`; os clones `~/workspace/brave-isekai` (trabalho de avatar não commitado), `~/workspace/brave-isekai-fase2` e `~/workspace/brave-isekai-fase3` não foram tocados. Plano seguido: `~/workspace/brave-isekai-i18n-audit/FASE4_PLAN.md` (§5, lote 4) e `fase4_inventory.csv`. Sem alteração de arte (`LOG_images.txt` não foi tocado nesta fase — registrado aqui conforme a regra).

**Feito — 64 chaves `data.*` traduzidas em EN/ES + 1 chave nova:**
* Itens (`data.item.*`, 55 nomes: 27 drops de monstro, 15 de trabalho, 10 receitas e 3 pergaminhos): "Gel de Slime" → Slime Gel / Gel de Slime; "Minério de Mitril" → Mithril Ore / Mineral de Mitril ("Mitril" em ES, como no monstro "Golem de Mitril" do lote 3); "Minério de Orichalcum" → Orichalcum Ore / Mineral de Orichalcum; "Couro Leve" → Light Leather / Cuero Ligero; "Flor-de-Orvalho" → Dew Flower / Flor de Rocío; "Lã-Flor Térmica" → Thermal Wool-Flower / Lana-Flor Térmica; "Pão de Viagem" → Travel Bread / Pan de Viaje; "Talismã da Fúria" → Talisman of Fury / Talismán de la Furia; "Pacote Comercial de Verena" → Verena Trade Package / Paquete Comercial de Verena (nomes próprios de cidade não traduzem, como no lote 3); "Tônico de Foco Marcial" → Martial Focus Tonic / Tónico de Enfoque Marcial; "Amuleto da Fortuna" → Amulet of Fortune / Amuleto de la Fortuna.
* Textos de receita (`data.recipe.*`, 6): 4 textos literais de comida — "Recupera 20% do HP." → Restores 20% of HP. / Recupera un 20% del HP.; "Recupera 25% do HP e 20% da Mana." → Restores 25% of HP and 20% of Mana. / Recupera un 25% del HP y un 20% del Maná.; "Recupera 35% da Mana." → Restores 35% of Mana. / Recupera un 35% del Maná.; "Recupera 60% do HP e da Mana." → Restores 60% of HP and Mana. / Recupera un 60% del HP y del Maná. — e 2 templates gerados: talismã ("+{value}{suffix} {stat} por {minutes} min." → +{value}{suffix} {stat} for {minutes} min. / igual em ES) e pacote ("Mercadoria de alto valor ({value} Ouro)." → High-value merchandise ({value} Gold). / Mercancía de alto valor ({value} Oro).). Placeholders idênticos nos 3 idiomas.
* Rótulos de pergaminho (`data.scroll.*.label`, 3): "+3% ATK por 60 min" → +3% ATK for 60 min / +3% ATK por 60 min; "+2% XP por 120 min" → +2% XP for 120 min / +2% XP por 120 min; "+5 de Sorte por 60 min" → +5 Luck for 60 min / +5 de Suerte por 60 min.
* 12 valores em ES são cognatos legítimos, idênticos ao PT: Escama de Wyvern, Escama Ígnea, Fragmento Rúnico, Garra de Yeti, Gel de Slime, Núcleo de Mitril, Pluma de Grifo, Seda Ignífuga, "+3% ATK por 60 min", "+2% XP por 120 min", "+{value}{suffix} {stat} por {minutes} min.", " de". Em EN, 0 valores do lote ficam em PT. Script da tradução: `~/workspace/brave-isekai-i18n-audit/scripts/translate_lote4.js` (com validação: EN/ES cobrem as mesmas 64 chaves; 0 chaves em EN ainda iguais ao PT; os 12 restantes em ES são os cognatos listados).
* **1 chave nova nos 3 arquivos** (545 → 546 por arquivo): `data.recipe.talisman_luck_suffix` — o sufixo " de" do talismã de Sorte era um literal em PT no código (`src/core/rules.ts:154`, `suffix: stat === 'luck' ? ' de' : '%'`); em EN não há preposição ("+5 Luck for 30 min."), em ES há ("+5 de Suerte por 30 min."). Valores: pt-BR " de", en "" (vazio — o `t()` usa o valor vazio, sem cair no fallback, porque `""` não é nulo), es " de". O `pt-BR.json` só ganhou esta chave; nenhum valor existente mudou.

**Correção encontrada neste lote (fora do escopo nominal, mas sem ela o lote não funcionaria):** o texto da receita (`Recipe.text`) era resolvido no construtor, no import do módulo — sempre em pt-BR, antes do `initLanguage` — e a troca de idioma no jogo só redesenha a tela (`src/main.ts:224-231`, `setLanguage` + `render()`, sem recarregar a página), então traduzir os JSONs sozinho não mudaria nada visível na Oficina. O texto passou a ser um `get text()` que resolve no idioma ativo a cada leitura (`src/core/rules.ts`, construtores `food`/`talisman`/`pack`; o `food` agora recebe o id do texto em vez do texto resolvido). Nenhum outro call site muda: só `src/ui/views.ts:145` lê `r.text`. Em pt-BR o texto renderizado é byte a byte o mesmo de antes (coberto por teste).

**Fiação por chave (já existia desde o lote 1, só conferida aqui):** `itemName`, `recipeText`, `scrollLabel`, `effectName` em `src/core/data-names.ts`; `resolveParams` resolve `recipe`/`item`/`effect` (extrato da Carteira e notificações de expiração de efeito). Itens traduzem no inventário, na Oficina (nome, texto e ingredientes), no Balcão de Selos (nome + rótulo), na ficha (efeito ativo: "Talisman of Fury +5 ATK") e no extrato ("Workshop: Travel Bread", "Sale: 1x Slime Gel").

**Não foram mexidos:** nenhuma chave existente foi renomeada, cartas (`src/data/cards.json`), o parser de efeitos (`src/core/effects.ts`), nomes de jogador/personagem, backup (conteúdo) e `LOG_images.txt`. As demais chaves `data.*` (46: 15 contratos, 15 eventos de trabalho, 5 profissões, 6 benefícios de promoção, 3 títulos de herdeiro, 2 stats ATK/XP) continuam em PT — são os lotes 5 e 6. Nenhum nome ficou sem tradução segura neste lote (nada pendente de decisão). Quebrar o save continua aceitável (decisão do Pablo, beta, só ele testa) — este lote não toca no save.

**Pendente (fora deste lote):** lote 5 (contratos, profissões e eventos — `data.contract.*`, `data.profession.*`, `data.event.*`, benefícios de promoção — em EN e ES, com os parâmetros de notificação/carteira resolvidos por ID, plano § 3.5); lote 6 (títulos, Deusa e polimento; varredura final por vazamento de PT); Fase 5 (cartas). O caso-limite do `{cards}` em `level.up` (a forma é escolhida pelo `{levels}`), já registrado na Fase 2.

**Testes:** `npm test` (vitest) — 129 testes, todos passando (122 anteriores + 7 novos: 5 de regressão da tradução em `src/core/data-names.test.ts` — varredura das 65 chaves do lote (64 + 1 nova: 0 em PT em EN, só os 12 cognatos em ES), nomes de item, textos de receita por idioma via `RECIPES` (incl. "+5 Luck for 30 min." sem o "de"), rótulos de pergaminho e `resolveParams` para receita/item/efeito — e 2 de render em `src/core/en-playthrough.test.ts` e `src/core/es-playthrough.test.ts` — inventário, Oficina, Balcão de Selos, comprar pergaminho, fabricar/usar/vender e extrato; a checagem de "Ouro" ausente no primeiro teste de cada playthrough agora inclui a tela de cidade, e o teste de identidade do lote 1 foi atualizado para lotes 5–6, com a contagem `data.*` em 184); `npm run build` (tsc + vite) OK. **Verificação por render:** inventário, Oficina (cidade), Balcão de Selos (guilda), ficha com efeito ativo e extrato da Carteira renderizados em EN e ES (nos testes de playthrough) — itens, receitas e pergaminhos traduzidos nas áreas do lote, sem vazamento de PT ("Ouro" ausente em todas as 7 telas em EN e ES, incluindo a cidade); em pt-BR os textos seguem idênticos (o `pt-BR.json` só ganhou a chave nova). Playthrough no navegador não foi feito neste ambiente (sem navegador disponível na execução).

**Status:** branch `i18n/fase-4-lote-4-itens-receitas-pergaminhos-r2` (rebase sobre a `main` 2bb29fe, merge do lote 3 via PR #9) enviada via snapshot do conector GitHub. PR a ser aberta e merged na `main` em seguida, por decisão do Pablo. O rebase resolveu os conflitos nos docs (GDD, GDD_GAPS, log) mantendo os dois lados: entradas do lote 3 já mergeadas + entradas do lote 4; revisão do GDD 0.6.2 sem colisão (a `main` estava em 0.6.1).

## Fase 4, lote 5 — Contratos, profissões e eventos por chave (07/12/2026)

**Base:** branch `i18n/fase-4-lote-5-contratos-profissoes-eventos` criada a partir da branch do lote 4 (`i18n/fase-4-lote-4-itens-receitas-pergaminhos`, head e125977e) — os PRs dos lotes 2, 3 e 4 ainda não foram abertos nem mergeados, como nas Fases 2/3, que foram baseadas nas branches anteriores. A branch remota foi criada com `create_branch` usando `from_branch` com o NOME da branch do lote 4 (lição do lote 3: o parâmetro `sha` é ignorado e a branch nasceria da `main`); no clone local, a branch do lote 4 foi sincronizada com o remoto (head e125977e) antes de criar a branch do lote 5. Clone `~/workspace/brave-isekai-fase4`; os clones `~/workspace/brave-isekai` (trabalho de avatar não commitado), `~/workspace/brave-isekai-fase2` e `~/workspace/brave-isekai-fase3` não foram tocados. Plano seguido: `~/workspace/brave-isekai-i18n-audit/FASE4_PLAN.md` (§5, lote 5) e `fase4_inventory.csv`. Sem alteração de arte (`LOG_images.txt` não foi tocado nesta fase — registrado aqui conforme a regra).

**Feito — 41 chaves `data.*` traduzidas em EN/ES, sem nenhuma chave nova:**
* Contratos (`data.contract.*`, 15): "Praga nos Campos" → Plague in the Fields / Plaga en los Campos; "Encomenda da Forja" → Forge Commission / Encargo de la Forja; "Ameaça nas Ruínas" → Threat in the Ruins / Amenaza en las Ruinas; "Colheita sob Gelo" → Harvest Under Ice / Cosecha bajo el Hielo; "Estrada Segura" → Safe Road / Camino Seguro; "O Flagelo de Drakkar" → The Scourge of Drakkar / El Azote de Drakkar; "Uivos no Vale" → Howls in the Valley / Aullidos en el Valle; "Mantimentos da Patrulha" → Patrol Provisions / Provisiones de la Patrulla; "Batedores no Bosque" → Scouts in the Woods / Exploradores en el Bosque; "Pegadas na Neve" → Footprints in the Snow / Huellas en la Nieve; "Cinzas Inquietas" → Restless Ashes / Cenizas Inquietas; "Coração sob o Gelo" → Heart Beneath the Ice / Corazón bajo el Hielo; "Escolta da Caravana" → Caravan Escort / Escolta de la Caravana; "Procurado: Salteadores" → Wanted: Raiders / Se busca: Salteadores; "Duelo na Fronteira" → Duel on the Frontier / Duelo en la Frontera.
* Profissões (`data.profession.*`, 5): "Flores" → Flowers / Flores; "Minérios" → Ores / Minerales; "Agricultura" → Agriculture / Agricultura; "Lenhador" → Lumberjack / Leñador; "Algodão" → Cotton / Algodón. ("Minérios" vira "Ores" — o nome da profissão é o recurso coletado, como "Flores" e "Algodão" — e não "Mining", para não mudar o sentido do jogo.)
* Eventos de trabalho (`data.event.*`, 15: 10 ruins + 5 bons): "Espinho Venenoso" → Venomous Thorn / Espina Venenosa; "Pólen Sonífero" → Sleeping Pollen / Polen Somnífero; "Broto Raro" → Rare Sprout / Brote Raro; "Desmoronamento Leve" → Minor Collapse / Derrumbe Leve; "Picareta Presa" → Stuck Pickaxe / Pico Atascado; "Veio Puro" → Pure Vein / Veta Pura; "Insolação no Campo" → Heatstroke in the Field / Insolación en el Campo; "Ferramenta Quebrada" → Broken Tool / Herramienta Rota; "Colheita Farta" → Bountiful Harvest / Cosecha Abundante; "Galho Cadente" → Falling Branch / Rama Caída; "Farpas Profundas" → Deep Splinters / Astillas Profundas; "Tronco Nobre" → Noble Trunk / Tronco Noble; "Picada de Insetos" → Insect Bites / Picaduras de Insectos; "Alergia à Fibra" → Fiber Allergy / Alergia a la Fibra; "Fardo Intacto" → Intact Bale / Fardo Intacto.
* Benefícios de promoção (`data.promotion.*.benefit`, 6): "Autorização para viajar a Zarik" → Permission to travel to Zarik / Autorización para viajar a Zarik; "10% de desconto na Taverna e Hospedaria" → 10% discount at the Tavern and Inn / 10% de descuento en la Taberna y el Hospedaje; "Contratos de Kaelis" → Kaelis contracts / Contratos de Kaelis; "3º contrato simultâneo" → 3rd simultaneous contract / 3.er contrato simultáneo; "5% de desconto na Taverna e Hospedaria" → 5% discount at the Tavern and Inn / 5% de descuento en la Taberna y el Hospedaje; "+10% de PMG" → +10% PMG / +10% de PMG (sigla PMG mantida).
* 5 valores em ES são cognatos legítimos, idênticos ao PT: Flores, Agricultura, Fardo Intacto, "Contratos de Kaelis" (nome próprio) e "+10% de PMG" (sigla). Em EN, 0 valores do lote ficam em PT. Script da tradução: `~/workspace/brave-isekai-i18n-audit/scripts/translate_lote5.py` (com validação: EN/ES cobrem as mesmas 41 chaves; 0 chaves em EN ainda iguais ao PT; os 5 restantes em ES são os cognatos listados).

**Correção encontrada neste lote (fora do escopo nominal, mas sem ela o lote não funcionaria):** os parâmetros de notificação/carteira do trabalho ainda guardavam texto já resolvido no idioma da criação — `work.event` guardava a linha do evento ("Desmoronamento Leve: -7% HP, -8 Mana", montada por `eventLine` em `progressWork`) e `work.completed/stopped/exhausted` guardavam o resumo de eventos (montado por `summarizeEvents` em `finishWork`) — então a notificação antiga não se re-traduzia ao trocar de idioma, o defeito que o GDD § 4 proíbe (plano § 3.5). Agora `progressWork` guarda o ID do evento e `finishWork` guarda a lista de IDs separados por vírgula (`src/core/work.ts`), e `resolveParams` (`src/core/data-names.ts`) ganhou os casos `event` (monta a linha com os efeitos via `eventLine`, com a profissão derivada do prefixo do ID) e `events` (monta o resumo via `summarizeEvents`, com o fallback "nenhum"/"none"/"ninguno" quando a lista está vazia) na renderização, no idioma ativo; texto legado (linha/resumo já resolvido) passa direto, sem tentar re-traduzir. O bloco de detalhes da notificação (`src/ui/views.ts:231`, `t('work.details', n.params)`) também passou a usar `resolveParams` — antes recebia os parâmetros crus e mostraria os IDs (`minerios.bad.desmoronamento_leve`) no resumo. `data-names.ts` agora importa `eventLine`/`summarizeEvents` de `work.ts`, que importa `eventName` daqui: o ciclo é seguro porque os dois lados só usam o outro dentro de funções, nunca no topo do módulo (registrado em comentário no import). Em pt-BR o texto renderizado é byte a byte o mesmo de antes (coberto por teste: `resolveParams` em pt-BR devolve a mesma linha e o mesmo resumo).

**Fiação por chave (já existia desde o lote 1, só conferida aqui):** `contractName`, `professionName`, `eventName`, `promotionBenefit` em `src/core/data-names.ts`; `resolveParams` resolve `contract`/`profession`/`target` (extrato da Carteira, notificações de contrato, mural e exame). Contratos traduzem no mural (nome, alvo e categoria), no exame (oponente e benefício) e no extrato ("Contract: Forge Commission" / "Contrato: Encargo de la Forja"); profissões e eventos traduzem na tela de trabalho, no balão do IFA (que usa `eventLine` ao vivo), nas notificações ("Mini event (Ores): Minor Collapse: -7% HP, -8 Mana.") e no resumo do relatório final ("Events: 1x Minor Collapse").

**Não foram mexidos:** nenhuma chave existente foi renomeada, cartas (`src/data/cards.json`), o parser de efeitos (`src/core/effects.ts`), nomes de jogador/personagem, backup (conteúdo) e `LOG_images.txt`. As demais chaves `data.*` (5: 3 títulos de herdeiro, 2 siglas ATK/XP idênticas nos 3 idiomas) continuam em PT — são o lote 6. Nenhum nome ficou sem tradução segura neste lote (nada pendente de decisão). Quebrar o save continua aceitável (decisão do Pablo, beta, só ele testa) — este lote não toca no save.

**Pendente (fora deste lote):** lote 6 (títulos de herdeiro — `data.heir_title.*` — em EN e ES; varredura final por vazamento de PT; playthrough completo nas 3 línguas); Fase 5 (cartas). O caso-limite do `{cards}` em `level.up` (a forma é escolhida pelo `{levels}`), já registrado na Fase 2.

**Testes:** `npm test` (vitest) — 138 testes, todos passando (129 anteriores + 9 novos: 3 de regressão da tradução em `src/core/data-names.test.ts` — varredura das 41 chaves do lote (0 em PT em EN, só os 5 cognatos em ES), valores em EN/ES e `resolveParams` para contrato/profissão/evento/resumo, com legado — 1 atualizado em `src/core/rules.test.ts` — o parâmetro `event` agora guarda o ID e a linha é resolvida na renderização — e 2 de render em `src/core/en-playthrough.test.ts` e `src/core/es-playthrough.test.ts` — mural com os 15 nomes de contrato, exame com o benefício, tela de trabalho com as 5 profissões, aceitar/entregar contrato de entrega com extrato e notificações re-traduzidas, mini evento (semente determinística de Desmoronamento Leve) com notificação e resumo re-traduzidos; o teste de identidade do lote 1 foi atualizado para o lote 6 — só os 3 títulos de herdeiro seguem em PT nos 3 idiomas, e a contagem `data.*` segue em 184); `npm run build` (tsc + vite) OK. **Verificação por render:** mural de contratos, texto do exame, tela de trabalho, extrato da Carteira e notificações (linha + detalhes) renderizados em EN e ES (nos testes de playthrough) — contratos, profissões e eventos traduzidos nas áreas do lote, sem vazamento de PT (nenhum dos 15 nomes de contrato em PT no mural, nenhuma das 5 profissões em PT na tela de trabalho em EN, nenhum nome de evento em PT nas notificações); em pt-BR os textos seguem idênticos (o `pt-BR.json` não mudou). Playthrough no navegador não foi feito neste ambiente (sem navegador disponível na execução).

**Status:** branch `i18n/fase-4-lote-5-contratos-profissoes-eventos-r2` (rebase sobre a `main` a831f77, merge do lote 4 via PR #10) enviada via snapshot do conector GitHub. PR a ser aberta e merged na `main` em seguida, por decisão do Pablo. O rebase resolveu os conflitos nos docs (GDD, GDD_GAPS, log) mantendo os dois lados: entradas do lote 4 já mergeadas + entradas do lote 5; revisão do GDD 0.6.3 sem colisão (a `main` estava em 0.6.2).

## Fase 4, lote 6 — Títulos de herdeiro, Deusa e polimento final (07/12/2026)

**Base:** branch `i18n/fase-4-lote-6-titulos-deusa-polimento` criada a partir da branch do lote 5 (`i18n/fase-4-lote-5-contratos-profissoes-eventos`, head 7a0e4142) — os PRs dos lotes 2 a 5 ainda não foram abertos nem mergeados, como nas Fases 2/3, que foram baseadas nas branches anteriores. A branch remota foi criada com `create_branch` usando `from_branch` com o NOME da branch do lote 5 (lição do lote 3: o parâmetro `sha` é ignorado e a branch nasceria da `main`); no clone local, a branch do lote 5 foi sincronizada com o remoto antes de criar a branch do lote 6 — o clone local tinha as 13 alterações do lote 5 não commitadas (HEAD local e125977e) e o conteúdo da árvore foi verificado byte a byte contra o head remoto 7a0e4142 (hash de blob idêntico nos 13 arquivos, incluindo `en.json`/`es.json`) antes de commitar localmente, sem push (o remoto já tinha o snapshot). Clone `~/workspace/brave-isekai-fase4`; os clones `~/workspace/brave-isekai` (trabalho de avatar não commitado), `~/workspace/brave-isekai-fase2` e `~/workspace/brave-isekai-fase3` não foram tocados. Plano seguido: `~/workspace/brave-isekai-i18n-audit/FASE4_PLAN.md` (§5, lote 6) e `fase4_inventory.csv`. Sem alteração de arte (`LOG_images.txt` não foi tocado nesta fase — registrado aqui conforme a regra).

**Feito — 3 chaves `data.*` traduzidas em EN/ES, sem nenhuma chave nova:**
* Títulos de herdeiro (`data.heir_title.*`, 3): "Filho de {name}" → Son of {name} / Hijo de {name}; "Filha de {name}" → Daughter of {name} / Hija de {name}; "Cria de {name}" → Offspring of {name} / Cría de {name}. O título já era gerado na exibição desde o lote 1 (`heirDisplayTitle` em `src/core/data-names.ts`, a partir de `{ heirSex, heirAncestor }` guardados no save) — só os valores estavam em PT. O placeholder `{name}` é idêntico nos 3 idiomas (é o nome do ancestral, nunca traduzido).
* As siglas `data.stat.atk`/`xp` ("ATK"/"XP") foram confirmadas neutras nos 3 idiomas por natureza e deixadas como estão — eram as únicas outras chaves `data.*` idênticas ao PT em EN.
* Deusa, classes e títulos de rank (lote 2) re-confirmados traduzidos, por chave e por render: bênçãos ("A Riqueza" → Wealth / La Riqueza; "O Poder Divino" → Divine Power / El Poder Divino; "O Trabalhador" → The Worker / El Trabajador; descrições com "gold from Guild contracts" / "oro en contratos del Gremio"), classes ("Mágica" → Magic / Mágica; "Física" → Physical / Física; "Renegada" → Renegade / Renegada; "Abençoada" → Blessed / Bendecida) e títulos de rank ("Lenda Viva" → Living Legend / Leyenda Viva; "Mestre de Armas" → Weapons Master / Maestro de Armas; "Veterano" → Veteran / Veterano). Nenhum valor do lote 2 mudou.

**Correção encontrada neste lote (fora do escopo nominal, mas era vazamento de PT):** `ui.create.heir_title` ainda citava "Filho/Filha" em EN ("Title \"Filho/Filha de {name}\"") — passou a "Title \"Son/Daughter of {name}\"" (em ES já estava "Título «Hijo/Hija de {name}»"). O teste de follow-up da Fase 2 em `src/core/i18n.test.ts` afirmava o valor antigo (`heirBenefits` em EN com "Filho/Filha de Teste") e foi atualizado para "Son/Daughter of Teste". Em pt-BR o valor segue "Título \"Filho/Filha de {name}\"".

**Varredura final por vazamento de PT em EN/ES (todas as áreas de dados):** monstros, regiões, cidades, itens, receitas, pergaminhos, contratos, profissões, eventos, categorias, classes, bênçãos, títulos — duas varreduras, ambas virando teste de regressão em `src/core/data-names.test.ts`:
* Chaves `data.*` idênticas ao PT: em EN só as siglas ATK/XP (2); em ES 36 valores, todos cognatos legítimos verificados um a um (Torre Azul, Brasa Viva, Mágica, Física, Renegada, Fardo Intacto, Escama de Wyvern, Escama Ígnea, Fragmento Rúnico, Garra de Yeti, Gel de Slime, Núcleo de Mitril, Pluma de Grifo, Seda Ignífuga, Fabricados, Bandido Renegado, Examinador de Kaelis, Grifo Real, Lobo Invernal, Quimera Ígnea, Salamandra Gigante, Slime Azul, Wyvern Glacial, Agricultura, Flores, Contratos de Kaelis, "+10% de PMG", Veterano, " de", "+{value}{suffix} {stat} por {minutes} min.", Campos Esmeralda, Mina Cristalina, "+3% ATK por 60 min", "+2% XP por 120 min", ATK, XP). Qualquer valor novo igual ao PT fora desta lista quebra o teste — é vazamento.
* Marcadores exclusivos de PT em TODAS as 546 chaves de EN e ES (palavras e grafias que só existem em PT — "Filho", "Filha", "Cria", "Ouro", "Guilda", "Você", "não", "Sorte", "de", "para", "por", "com", "um/uma", "monstro", "contrato", "missão", "herói", "são", "ão", "ç", "nh", "lh" e, em ES, "do/da/dos/das", "em", "na/nas", "seu/sua", "mais", "muito", "também", "após", "quando", "hoje", "ontem", "agora", "seja", "tem", "vai", "vem", "faz", "monstro", "missão"): **0 vazamentos**. Detalhe técnico: as bordas das palavras usam `\p{L}` (Unicode) e não `\b` — no JavaScript, letras acentuadas como ñ e í não são "word characters", e `\bda\b` casava com o "da" de "daño" e de "Caída" (falsos positivos encontrados na primeira versão do teste). "Selos" fica fora da lista de marcadores por decisão (termo mantido em EN; em ES a grafia é "Sellos") — e "nh" fica fora da lista em EN ("Inheritance", "unchecked" são falsos positivos).

**Não foram mexidos:** nenhuma chave existente foi renomeada, cartas (`src/data/cards.json`), o parser de efeitos (`src/core/effects.ts`), nomes de jogador/personagem, backup (conteúdo) e `LOG_images.txt`. `pt-BR.json` idêntico (nenhum valor mudou, nenhuma chave nova). Nenhum nome ficou sem tradução segura neste lote (nada pendente de decisão). Quebrar o save continua aceitável (decisão do Pablo, beta, só ele testa) — este lote não toca no save.

**Pendente (fora deste lote):** Fase 5 (cartas — `src/data/cards.json`, 195 nomes + 195 efeitos; o `id` da carta já é estável, mas o efeito é lido pelo parser de `src/core/effects.ts`). O caso-limite do `{cards}` em `level.up` (a forma é escolhida pelo `{levels}`), já registrado na Fase 2.

**Testes:** `npm test` (vitest) — 152 testes, todos passando (138 anteriores + 14 novos: 6 de regressão da tradução em `src/core/data-names.test.ts` — título de herdeiro nos 3 idiomas (`heirDisplayTitle`), `ui.create.heir_title` em EN/ES/PT, re-confirmação de Deusa/classes/rank, siglas ATK/XP neutras nos 3 idiomas e as 2 varreduras finais (chaves `data.*` idênticas ao PT e marcadores de PT em todas as chaves) — 1 atualizado em `src/core/i18n.test.ts` — o benefício do herdeiro em EN citava "Filho/Filha" — e 4 de render em cada playthrough, `src/core/en-playthrough.test.ts` e `src/core/es-playthrough.test.ts` — título de herdeiro na ficha (3 sexos), no Livro dos Heróis e na criação (benefícios), troca de idioma no meio do jogo re-traduzindo o título e a notificação de herança, save v4 com herdeiro (round-trip preserva `heirSex`/`heirAncestor` e re-traduz ao carregar) e re-confirmação de Deusa/classes/rank em tela; o teste de identidade do lote 1 foi atualizado — os títulos de herdeiro agora traduzem e só as siglas ATK/XP seguem idênticas ao PT, e a contagem `data.*` segue em 184); `npm run build` (tsc + vite) OK. **Verificação por render:** ficha do herói, Livro dos Heróis (guilda), criação com sucessor pendente, notificações e extrato da Carteira renderizados em EN e ES (nos testes de playthrough) — títulos de herdeiro, Deusa, classes e rank traduzidos nas áreas do lote, sem vazamento de PT; em pt-BR os textos seguem idênticos (o `pt-BR.json` não mudou). Playthrough no navegador não foi feito neste ambiente (sem navegador disponível na execução). O playthrough completo nas 3 línguas (criar personagem, deck, caça, trabalho, Guilda, carteira, notificações, backup, troca de idioma no meio do jogo) é coberto pelos testes: playthroughs dedicados em EN (17 testes) e ES (17 testes) por render, mais as suítes em pt-BR (idioma padrão) de regras, save, trabalho, guilda e i18n — todos passando.

**Status:** branch `i18n/fase-4-lote-6-titulos-deusa-polimento-r2` (rebase sobre a `main` f553c34, merge do lote 5 via PR #11) enviada via snapshot do conector GitHub. PR a ser aberta e merged na `main` em seguida, por decisão do Pablo. O rebase resolveu os conflitos nos docs (GDD, GDD_GAPS, log) mantendo os dois lados: entradas do lote 5 já mergeadas + entradas do lote 6; revisão do GDD 0.6.4 sem colisão (a `main` estava em 0.6.3).

## Fase 5 — Cartas (07/12/2026)

**Base:** branch `i18n/fase-5-cartas` criada a partir da branch do lote 6 (`i18n/fase-4-lote-6-titulos-deusa-polimento`, head d9c9bdf) — os PRs dos lotes 2 a 6 ainda não foram abertos nem mergeados, como nas Fases 2/3, que foram baseadas nas branches anteriores. A branch remota foi criada com `create_branch` usando `from_branch` com o NOME da branch do lote 6 (lição do lote 3: o parâmetro `sha` é ignorado e a branch nasceria da `main`); no clone local, a branch do lote 6 foi sincronizada com o remoto antes de criar a branch da Fase 5 — o clone local estava limpo (só o `package-lock.json` não rastreado, que não entra no push) e o head remoto d9c9bdf foi confirmado via `list_commits` antes da criação da branch. Clone `~/workspace/brave-isekai-fase4`; os clones `~/workspace/brave-isekai` (trabalho de avatar não commitado), `~/workspace/brave-isekai-fase2` e `~/workspace/brave-isekai-fase3` não foram tocados. Plano seguido: `~/workspace/brave-isekai-i18n-audit/AUDIT.md` (§ 6, Fase 5) e `~/workspace/brave-isekai-i18n-audit/FASE4_PLAN.md` (§ 8, interface com a Fase 5). Sem alteração de arte (`LOG_images.txt` não foi tocado nesta fase — registrado aqui conforme a regra).

**Feito — 390 chaves `data.card.*` novas nos 3 arquivos (546 → 936 chaves por arquivo):**
* Nomes das 195 cartas (`data.card.<id>.name` — 45 mágicas + 45 físicas + 45 abençoadas + 45 renegadas + 15 básicas), traduzidos em EN/ES pelo `id` estável que a carta já tem (`basic_01_strike` etc.). Exemplos: "Golpe Básico" → Basic Strike / Golpe Básico; "Postura de Guarda" → Guard Stance / Postura de Guardia; "Bola de Fogo" → Fireball / Bola de Fuego; "Cataclismo Supremo" → Supreme Cataclysm / Cataclismo Supremo; "Mortalha Abissal" → Abyssal Shroud / Mortaja Abisal; "Pacto Sombrio" → Dark Pact / Pacto Oscuro.
* Textos de exibição dos 195 efeitos (`data.card.<id>.effect`), traduzidos em EN/ES. Exemplos: "Causa 35 + (Poder × 10) de dano físico simples." → "Deals 35 + (Power × 10) physical damage." / "Inflige 35 + (Poder × 10) de daño físico simple."; "Aplica Envenenamento (35/turno por 3 turnos, ignora defesa)." → "Applies Poison (35/turn for 3 turns, ignores defense)." / "Aplica Envenenamiento (35/turno por 3 turnos, ignora la defensa)."; "Por 3 turnos, o inimigo sofre 110 + (Poder × 3) de dano sombrio toda vez que usar uma carta de ataque." → "For 3 turns, the enemy takes 110 + (Power × 3) shadow damage every time it plays an attack card." / "Por 3 turnos, el enemigo recibe 110 + (Poder × 3) de daño sombrío cada vez que usa una carta de ataque.". Números idênticos nos 3 idiomas (verificados por teste: separador de milhar `.` em PT/ES e `,` em EN — "1.040" → "1,040" / "1.040"; decimal `,` em PT/ES e `.` em EN — "Sorte × 0,35%" → "Luck × 0.35%" / "Suerte × 0,35%"; ordinal "1º turno" → "1st turn" / "1.er turno"). Nomes de status traduzidos (Poder → Power / Poder; Resistência → Resistance / Resistencia; Sorte → Luck / Suerte; Queimadura → Burn / Quemadura; Sangramento → Bleed / Sangrado; Envenenamento → Poison / Envenenamiento); nenhum efeito cita Ouro ou Guilda. O `pt-BR.json` só ganhou as 390 chaves novas com os valores PT idênticos aos de `src/data/cards.json` (nenhum valor existente mudou).

**Decisão da Fase 5 — texto de exibição separado do parser (opção (a) do plano, AUDIT.md § 6): implementado, não ficou pendente.** O `effect` de `src/data/cards.json` continua em PT e é o que o parser (`src/core/effects.ts`, regex em português) lê — traduzir o texto lido pelo parser quebraria o combate (dano viraria 0, cura sumiria, dot não aplicaria). A exibição usa um texto separado, por chave: novos helpers `cardName(id)` e `cardEffectText(id)` em `src/core/data-names.ts` (`t('data.card.<id>.name')` / `t('data.card.<id>.effect')`), usados em `gameCard` (`src/ui/views.ts:58` — grade do deck e carta jogada na arena), nos slots de cartas equipadas do deck (`views.ts:132`) e no log de combate (`src/core/combat.ts` — o parâmetro `{card}` das 8 linhas de log passa a ser `cardName(card.id)`, no idioma ativo na hora da luta; o log já era renderizado com `t()` na criação, então a carta traduzida aparece no registro da arena). `src/core/effects.ts` não foi tocado (nenhuma linha alterada), `src/data/cards.json` não foi tocado (nomes e efeitos em PT intactos) e `cardKind` (`views.ts:51`) continua classificando a carta pelo regex sobre o texto PT. A refatoração do parser para dados estruturados (opção (b) do plano) não foi feita — é trabalho de programação, não de tradução, e fica para a revisão do sistema de cartas da Beta 0.7, se o Pablo e o Claude decidirem.

**Correção encontrada neste lote (fora do escopo nominal, mas era vazamento de PT):** o nome em ES de `reneg_42_abyssal_shroud` estava "Mortalha Abisal" (grafia PT, com "lh") — passou a "Mortaja Abisal". A varredura final de marcadores de PT o flagrou (o `lh` de "Mortalha" é marcador exclusivo de PT).

**Varredura final por vazamento de PT em EN/ES (todas as chaves):** as 936 chaves de EN e ES foram varridas — **0 vazamentos**. Em EN, as únicas chaves `data.*` idênticas ao PT são as siglas ATK/XP e "Supernova" (mesma grafia nos dois idiomas, cognato legítimo); em ES, 74 valores idênticos ao PT, todos cognatos legítimos verificados um a um (36 anteriores + 37 nomes de carta: Golpe Básico, Adrenalina, Emboscada, Golpe Consagrado, Corte Radiante, Nova Sagrada, Luz Reconfortante, Aura Purificadora, Toque Milagroso, Coro Angelical, Escudo Sagrado, Juramento Sagrado, Manto de Luz, Vigor Celestial, Baluarte Divino, Arco Voltaico, Nova Gélida, Vendaval Cortante, Sobrecarga Etérea, Pilar Infernal, Supernova, Cataclismo Supremo, Armadura Gélida, Escudo Etéreo, Salto Dimensional, Fortaleza Rúnica, Corte Pesado, Golpe de Escudo, Ruptura Continental, Escudo Levantado, Escudo Torre, Corte Arterial, Mordida Vampírica, Hemorragia Grave, Dardo Envenenado, Toxina Corrosiva, Miasma Pútrido, Veneno de Hidra). As 2 varreduras finais em `src/core/data-names.test.ts` foram atualizadas (contagem `data.*` 184 → 574 e as listas de cognatos) e continuam como teste de regressão.

**Não foram mexidos:** nenhuma chave existente foi renomeada, `src/data/cards.json`, o parser de efeitos (`src/core/effects.ts`), nomes de jogador/personagem, backup (conteúdo) e `LOG_images.txt`. Nenhum nome ficou sem tradução segura neste lote (nada pendente de decisão). Quebrar o save continua aceitável (decisão do Pablo, beta, só ele testa) — esta fase não toca no save (o deck guarda só IDs de carta, que não mudaram).

**Pendente (fora desta fase):** Fase 6 — polimento e release (teste de paridade final nos 3 arquivos; playthrough final nas 3 línguas, incluindo troca de idioma no meio do jogo e reabertura com save antigo; `index.html` — `lang`, título, meta description — e `public/manifest.webmanifest` — `lang`, nome, corrigindo a versão 0.6.1 desatualizada — por idioma; aviso de nova versão). O caso-limite do `{cards}` em `level.up` (a forma é escolhida pelo `{levels}`), já registrado na Fase 2.

**Testes:** `npm test` (vitest) — 160 testes, todos passando (152 anteriores + 8 novos em `src/core/cards-i18n.test.ts` — chaves das 195 cartas nos 3 idiomas, pt-BR idêntico ao `cards.json`, números dos efeitos iguais nos 3 idiomas, nenhum efeito em EN/ES ficou em PT (verbos e nomes de status), helpers `cardName`/`cardEffectText` nos 3 idiomas, deck renderizado em EN/ES/PT, arena em EN com a carta jogada (mão) e o log com o nome traduzido, e combate funcionando com a exibição traduzida ligada — o herói vence o Slime em mais de 180 de 200 lutas, como antes); `npm run build` (tsc + vite) OK. **Verificação por render:** deck (grade + cartas equipadas), carta jogada na arena e log de combate renderizados em EN e ES (nos testes) — nomes e efeitos traduzidos, sem vazamento de PT; em pt-BR os textos seguem idênticos (o `pt-BR.json` só ganhou as chaves novas com os valores PT). Playthrough no navegador não foi feito neste ambiente (sem navegador disponível na execução). O playthrough completo nas 3 línguas (criar personagem, deck, caça, trabalho, Guilda, carteira, notificações, backup, troca de idioma no meio do jogo) é coberto pelos testes: playthroughs dedicados em EN (17 testes) e ES (17 testes) por render, mais as suítes em pt-BR (idioma padrão) de regras, save, trabalho, guilda e i18n — todos passando.

**Status:** branch `i18n/fase-5-cartas-r2` (rebase da Fase 5 sobre a `main` eced38f, merge do lote 6 via PR #12) enviada via snapshot do conector GitHub. PR a ser aberta e merged na `main` em seguida, por decisão do Pablo. O rebase resolveu os conflitos nos docs (GDD, GDD_GAPS, log) mantendo os dois lados: entradas dos lotes já mergeadas + entrada da Fase 5; revisão do GDD 0.6.5 sem colisão (a `main` estava em 0.6.4). **Fase 5 fechada:** todos os 574 valores `data.*` estão traduzidos em EN/ES (salvo as siglas neutras ATK/XP, "Supernova" em EN e os 74 cognatos legítimos em ES); o conteúdo de dados e de cartas não vaza mais PT em nenhum idioma.

## Fase 6 — Polimento e release da multi-língua (Beta 0.7) (07/12/2026)

**Base:** branch `i18n/fase-6-polimento` criada a partir da branch da Fase 5 (`i18n/fase-5-cartas`, head remoto 20b62a1f confirmado via `list_commits` antes da criação da branch). A branch remota foi criada com `create_branch` usando `from_branch` com o NOME da branch da Fase 5 (lição do lote 3: o parâmetro `sha` é ignorado e a branch nasceria da `main`); no clone local, a árvore estava limpa (só o `package-lock.json` não rastreado, que não entra no push) e correspondia ao head remoto 20b62a1f (registro de sincronização do snapshot-push). Clone `~/workspace/brave-isekai-fase4`; os clones `~/workspace/brave-isekai` (trabalho de avatar não commitado), `~/workspace/brave-isekai-fase2` e `~/workspace/brave-isekai-fase3` não foram tocados. Plano seguido: `~/workspace/brave-isekai-i18n-audit/AUDIT.md` (§ 6, Fase 6). Sem alteração de arte (`LOG_images.txt` não foi tocado nesta fase — registrado aqui conforme a regra).

**Paridade final nos 3 arquivos (936 → 937 chaves por idioma):** 0 chaves faltando, 0 sobrando e 0 placeholders divergentes entre `pt-BR.json`, `en.json` e `es.json` (574 chaves `data.*`), verificados pelo teste de paridade (`parityIssues`) e por varredura independente fora dos testes. A única chave nova é `ui.settings.language` (ver a correção abaixo); `pt-BR.json` segue idêntico ao de hoje, salvo a chave nova; nenhuma chave existente foi renomeada.

**Varredura final por vazamento de PT em EN/ES (todas as 937 chaves):** 0 vazamentos — nenhum marcador exclusivo de PT ("Ouro", "Guilda", "não", "ão", "ç", "nh", "lh", "do/da/em/na/um/com/seu/mais/quando/hoje" etc.) em EN ou ES, e nenhum "Ouro"/"Guilda" em nenhum dos dois; ES usa "Gremio", nunca "Guild". Valores idênticos ao PT, verificados um a um: em EN só 11 — nome próprio ("Brave Isekai RPG"), templates sem texto ("T{turn} {name}: {card}{notes}.", "{name}: {effects}", "+{amount} Mana"), "Drop"/"Deck"/"Rank" (mesma grafia em EN) e "Selos" (termo mantido por decisão do Pablo); em ES 129 — 74 de `data.*` (cognatos já listados nas fases anteriores) + 55 fora de `data.*`, todos grafia correta em ES (ex.: "Atributos", "Derrota", "Empate", "Mercado", "Poder", "Todas", "Sistema", "Contratos", "15 minutos", "Deck" como empréstimo usado no jogo). O único valor vazio é `data.recipe.talisman_luck_suffix` em EN — intencional ("+5 Luck", sem preposição).

**Correção encontrada nesta fase (única correção de código):** o rótulo do seletor de idioma no modal de Ajustes era um literal fixo em PT — "Idioma" (`src/ui/views.ts:216`) — e aparecia em PT mesmo com o jogo em EN. Passou a usar a chave nova `ui.settings.language` ("Idioma" / "Language" / "Idioma") nos 3 arquivos. A mesma chave existe na branch paralela do seletor de idioma (`i18n/seletor-idioma-criacao`, 635cd00) com os mesmos valores — o merge deve reconciliar as duas (ver "Pendente" abaixo). Achado da varredura por render que NÃO é vazamento: o regex de marcadores de PT, aplicado no HTML cru, casa com os IDs estáveis em PT que vivem nos atributos (`data-page="trabalhar"` tem "lh", `data-craft="pao_de_viagem"` tem "_de") — por isso a varredura por render da Fase 6 extrai só o texto visível (sem tags/atributos/SVG) antes de aplicar o regex; os IDs em PT nos atributos são desenho (slug do nome canônico), não texto do jogador.

**Playthrough final nas 3 línguas (por render, `src/core/fase6.test.ts`):** criar personagem, deck, caça, trabalho, Guilda, carteira, notificações e backup — em pt-BR, EN e ES, com todas as telas e os 3 modais renderizados e sem chaves vazando; entrega de contrato em EN/ES com extrato e notificações re-traduzidos. **Troca de idioma no meio do jogo:** herói rico em conteúdo traduzível (herdeiro, 4 cartas, notificações e transações com chave + parâmetros) renderizado em PT → EN → ES → PT — cartas (nome e efeito), título de herdeiro, extrato da carteira e notificações re-traduzem a cada troca, sem resto do idioma anterior. **Reabertura com save v4 existente:** save em ES reabre em ES e re-traduz; trocar para PT e salvar faz a próxima abertura ser PT; um save v4 reaberto na Beta 0.7 recebe a notificação `system.updated` (errata 0.6.17: a frase original citava um "save v4 da Beta 0.6.6", que não existe — um save da Beta 0.6.6 é v3 e é descartado, com backup bruto em `brave-isekai-save-v2-backup`). **Comportamento registrado (não é bug):** o log de combate é renderizado na hora da luta (`t()` na criação, `src/core/combat.ts`) — o registro de uma luta antiga não é re-traduzido; só lutas novas usam o idioma ativo. O caso-limite do `{cards}` em `level.up` (a forma é escolhida pelo `{levels}`) continua registrado desde a Fase 2.

**Versão e metadados (release Beta 0.7):** `src/core/version.ts` passou de `'BETA 0.6.6'` para `'BETA 0.7'`; título do `index.html` para "Brave Isekai RPG — Beta 0.7"; nome do `public/manifest.webmanifest` para "Brave Isekai RPG — Beta 0.7", corrigindo o "Beta 0.6.1" desatualizado apontado no audit (§ 5.6). O `index.html` estático continua com `lang="pt-BR"` e meta description em PT — é o idioma padrão/fallback; em execução o `render()` (`src/main.ts:39`) já atualizava `document.documentElement.lang` e a meta description (`t('ui.meta.description')`, traduzida nos 3 idiomas) para o idioma ativo — verificado nesta fase, sem mudança de código. O manifest é estático e fica com `lang: "pt-BR"`: não há manifest por idioma num PWA estático (registrado no GDD_GAPS).

**Aviso de nova versão:** o mecanismo já existia e foi confirmado, sem criar mecanismo novo — `milestones()` (`src/core/events.ts`) gera a notificação `system.updated` quando `seenVersion !== VERSION` (uma única vez), e o PWA aplica a nova versão sozinho quando o novo service worker assume (`src/main.ts`); o aviso só aparece para saves v4 (criados já na Beta 0.7). Errata (0.6.17): um save da Beta 0.6.6 é v3 — `migrate()` o descarta (`bad_save`), o jogo começa do zero e o progresso NÃO é mantido; o backup bruto fica em `brave-isekai-save-v2-backup`. O botão "Atualizar Agora" no aviso continua pendente (GDD_GAPS) — hoje o PWA atualiza sozinho e apenas avisa.

**Não foram mexidos:** `src/core/effects.ts` (nenhuma linha), `src/data/cards.json`, nenhuma chave existente renomeada, nomes de jogador/personagem, conteúdo do backup e `LOG_images.txt`. Quebrar o save continua aceitável (decisão do Pablo, beta, só ele testa) — esta fase não toca no save (a versão do save continua 4; só a versão do jogo sobe para Beta 0.7, o que dispara o aviso de nova versão, não o descarte do save).

**Testes:** `npm test` (vitest) — 175 testes, todos passando (160 anteriores + 15 novos em `src/core/fase6.test.ts` — paridade final com 937 chaves, allowlist completo de valores idênticos ao PT em EN/ES, varredura de marcadores em todas as chaves, "Ouro"/"Guilda"/"Guild", versão e metadados da release, aviso de nova versão, playthrough nas 3 línguas, entrega de contrato em EN/ES, troca de idioma no meio do jogo com re-tradução de cartas/título/carteira/notificações, luta nova após a troca, e reabertura com save v4); `npm run build` (tsc + vite) OK. Playthrough no navegador não foi feito neste ambiente (sem navegador disponível na execução) — recomenda-se o playthrough ao vivo nas 3 línguas após o merge, incluindo o layout do aviso de Mana do IFA em ES (194 caracteres).

**Status:** branch `i18n/fase-6-polimento-r2` (rebase da Fase 6 sobre a `main` 9e63879, merge da Fase 5 via PR #13) enviada via snapshot do conector GitHub. PR a ser aberta e merged na `main` em seguida, por decisão do Pablo. O rebase resolveu os conflitos nos docs (GDD, GDD_GAPS, log) mantendo os dois lados: entradas dos lotes e da Fase 5 já mergeadas + entrada da Fase 6; revisão do GDD 0.6.6 sem colisão (a `main` estava em 0.6.5) e a entrada 0.6.5 da Fase 5 foi movida para antes do cabeçalho "Estado do Projeto" (estava depois dele no merge da Fase 5). **Multi-língua fechada (07/12/2026):** UI, core, dinâmicos, dados, cartas e release traduzidos em EN/ES; o jogo é a Beta 0.7.

**Pendente (fora desta fase, para a revisão final / merge):** o merge do restante da cadeia i18n na `main` — **autorizado pelo Pablo (07/12/2026): "Terminando as traduções, verifique, análise e faça o Merge já com o seletor para rodar e vou testando na prática"** — em andamento pelo coordenador: lotes 2 a 6 mergeados via PRs #7–#12, Fase 5 via PR #13, Fase 6 nesta branch, depois a branch `i18n/seletor-idioma-criacao` (635cd00) com rebase sobre a `main` mergeada (ela adiciona a mesma chave `ui.settings.language` e o `languagePicker()` na criação e em Ajustes; renumerar os GDDs 0.6.0 colidentes). O branch `art/avatar-pacotes-nivel` NÃO entra neste merge (só depois de i18n + temas). A refatoração do parser para dados estruturados (opção (b) da Fase 5) fica para a revisão do sistema de cartas da Beta 0.7, se o Pablo e o Claude decidirem. O caso-limite do `{cards}` em `level.up` (a forma é escolhida pelo `{levels}`), já registrado na Fase 2.

## Seletor de idioma visível na criação de personagem (07/12/2026)

**Base:** branch `i18n/seletor-idioma-criacao-r2` (rebase sobre a `main` b6c0905, merge da Fase 6 via PR #14; base original a `main` c49da45, merge dos avatares PR #5). Clone `~/workspace/brave-isekai-fase4` (coordenador da multi-língua); os clones `~/workspace/brave-isekai` (trabalho de avatar não commitado), `~/workspace/brave-isekai-fase2`, `~/workspace/brave-isekai-fase3` e `~/workspace/brave-isekai-seletor-idioma` (só leitura, para comparar) não foram tocados. Sem alteração de arte (`LOG_images.txt` não foi tocado — registrado aqui conforme a regra).

**Pedido do Pablo (07/12/2026):** na tela de criação de personagem, a seleção de idiomas estava bem escondida — só existia um `<select>` simples dentro do modal de Ajustes (atrás do ícone de engrenagem). Pediu algo mais intuitivo e polido, respeitando o tema criado pelo Claude.

**Feito — controle segmentado visível, um só componente nos dois lugares:**
* Novo helper `languagePicker()` em `src/ui/views.ts`: 3 botões lado a lado (Português / English / Español), com o idioma atual marcado (`class="active"`, `aria-pressed`), no padrão visual das abas de filtro (`.tabs`) — sem paleta nova, só as variáveis do tema atual (`--grad`, `--line`, `--card`), funciona em claro e escuro; `.lang-picker` em `src/style.css` (coluna com rótulo + pílulas, gap 8px).
* Tela de criação (`createView`): o seletor fica logo abaixo do banner e antes do passo 1, fora do `<form>` (os botões são `type="button"`, não submetem o formulário). Trocar o idioma redesenha a criação inteira no novo idioma na hora (banner, passos, botões); o que o jogador já digitou é preservado pelo `keepFields()` do `render()`.
* Ajustes (`modalView`, modal `settings`): o mesmo `languagePicker()` substitui o `<select id="language-select">` — não há mais dois controles nem id duplicado.
* Clique tratado em `src/main.ts`: `data-language` no `handle()` (com `isLanguage()` + `setLanguage()`; se houver personagem, grava o idioma no save via `update()`); o redesenho acontece no `render()` do fim do clique. O handler antigo de `change` em `#language-select` foi removido; nenhuma referência a `language-select` resta no código.
* Nenhuma chave nova: a chave `ui.settings.language` ("Idioma"/"Language"/"Idioma") já existia desde a Fase 6, com os mesmos valores nos 3 arquivos (937 chaves por idioma; teste de paridade continua passando); nenhuma chave existente renomeada. A reconciliação foi automática no rebase — o seletor e a Fase 6 adicionaram a mesma chave com os mesmos valores. Rótulo de exibição do pt-BR encurtado de "Português (Brasil)" para "Português" em `src/core/i18n.ts` (`LANGUAGE_LABELS` só era usado pelo seletor antigo) para as 3 pílulas caberem no celular.

**Testes:** `npm test` (vitest) — 178 testes, todos passando (175 anteriores + 3 novos em `src/core/language-picker.test.ts`: criação exibe os 3 idiomas com o atual marcado e sem o `<select>` antigo; troca de idioma redesenha a criação em EN ("You have been summoned!", "Who are you?", "Choose your class") e ES ("¡Has sido invocado!") sem chaves vazando; Ajustes usa o mesmo controle segmentado); `npm run build` (tsc + vite) OK. Playthrough no navegador não foi feito neste ambiente; recomenda-se confirmar o seletor no ar após o merge. Revisão do GDD 0.6.7 (a main estava em 0.6.6; a 0.6.0 original colidia com a do lote 2, já mergeada via PR #8). **Ajuste de teste no rebase:** 3 asserções em `src/core/fase6.test.ts` afirmavam o `<select>` antigo (`>Language<select`) — passaram a afirmar o controle segmentado (`>Language</label>` + `data-language="…" class="active"`, e a ausência de `language-select`).

**Status:** branch `i18n/seletor-idioma-criacao-r2` (rebase sobre a `main` b6c0905) enviada via snapshot do conector GitHub. PR a ser aberta e merged na `main` em seguida, por decisão do Pablo. O rebase resolveu os conflitos nos docs (GDD, CHANGELOG, GDD_GAPS, log) e em `src/ui/views.ts` (modal de Ajustes) mantendo os dois lados: entradas da multi-língua já mergeadas + entrada do seletor; a chave `ui.settings.language` não foi duplicada (já existia desde a Fase 6, mesmos valores). **Multi-língua + seletor fechados.**

---

## Artes da Deusa na criação de personagem — IMG_GODDESS_PORTRAIT + 3 bênçãos (07/12/2026)

**Base:** `main` em 3e08360 (merge do seletor de idioma, multi-língua concluída, Beta 0.7). Clone limpo novo (`~/workspace/brave-isekai-deusa`); os clones `~/workspace/brave-isekai` (trabalho de avatar não commitado), `~/workspace/brave-isekai-fase4` e `~/workspace/brave-isekai-banner-summon` não foram tocados. Decisão do Pablo (07/12/2026, a partir do print da tela de criação em EN): criar e enviar para a `main` as 4 imagens pendentes do passo 3, "O Bônus da Deusa".

**Feito — 4 artes da criação (WebP qualidade 82, leveza e qualidade):**
* `IMG_GODDESS_PORTRAIT` (1024x1024, 199 KB): a Deusa invocadora, mulher adulta serena de cabelos longos claros, vestes brancas e douradas modestas, templo de luz, da cintura para cima, com a mesma moldura ornamental dourada das 4 classes. Referências de estilo: `IMG_CLASS_BLESSED` e `IMG_CITY_VERENA`.
* `IMG_BOON_WEALTH` (512x512, 53 KB): mãos de luz oferecendo moedas e gemas, fundo escuro liso com brilho suave (referência: `IMG_CLASS_BLESSED`).
* `IMG_BOON_DIVINE_POWER` (512x512, 36 KB): espada envolta em aura divina dourada, fundo escuro liso com brilho suave (referência: `IMG_CLASS_BLESSED`).
* `IMG_BOON_WORKER` (512x512, 61 KB): ferramentas de coleta e cesta farta iluminadas, fundo escuro liso com brilho suave (referência: `IMG_CITY_VERENA`).
* Todas geradas com o prompt completo da ficha no `LOG_images.txt` (geradas em 1600x1600 e redimensionadas para o tamanho exato da ficha, sem corte — os 4 originais são quadrados 1:1). Sem texto, letras, logotipos ou marca d'água. Total do pacote: ~349 KB.
* IDs registrados em `src/data/art.ts` (`ART_READY`, em ordem alfabética); `src/ui/views.ts` já usava os 4 IDs no passo 3, então nenhuma tela foi alterada — a criação passa a exibir as artes em vez das etiquetas de espaço reservado. Com estas 4, **toda imagem da tela de criação está entregue** (banner, avatares, classes, Deusa e bênçãos); os 3 pendentes restantes do grupo 1 são `IMG_CITY_KAELIS`, `IMG_CITY_ZARIK` e `IMG_UI_BRAND_EMBLEM`, que não aparecem na criação.
* `LOG_images.txt` regerado com `bun scripts/art-log.ts`: 346 espaços, 23 entregues, 323 pendentes (grupo 3: 39 pendentes).
* Documentação (regra dos cinco arquivos): GDD revisão 0.6.7 → 0.6.8, CHANGELOG, GDD_GAPS.md, `LOG_images.txt` e este log.

**Não foram mexidos:** `src/data/i18n/*`, cartas, parser de efeitos, `src/data/art-slots.ts`, `scripts/art-specs-*.txt` e nenhum outro ID de arte.

**Testes:** `npm test` (vitest) — 178 testes, todos passando; `npm run build` (tsc + vite) OK. **Verificação por render:** a tela de criação contém `/art/IMG_GODDESS_PORTRAIT.webp` e os 3 `/art/IMG_BOON_*.webp`, sem nenhuma etiqueta de espaço reservado dessas 4 (teste temporário, removido após o uso).

**Status:** enviado direto para a `main` por decisão do Pablo. Textos e código via snapshot do conector GitHub; as 4 imagens WebP não passam pelo conector (o snapshot só aceita UTF-8) e foram enviadas pelo navegador no github.com, como no banner `IMG_BANNER_SUMMON`.

---

## Avatares negros na criação de personagem — M03/F03/N03 (07/12/2026)

**Base:** `main` em 7039a09 (artes da Deusa, GDD 0.6.8, multi-língua concluída, Beta 0.7). Clone limpo novo (`~/workspace/brave-isekai-criacao-negros`); os clones `~/workspace/brave-isekai` (trabalho de avatar não commitado), `~/workspace/brave-isekai-fase4`, `~/workspace/brave-isekai-avatar-merge`, `~/workspace/brave-isekai-avatar-pacotes` e `~/workspace/brave-isekai-avatar-swap` não foram tocados.

**Pedido do Pablo (07/12/2026, a partir do print da tela de criação):** a criação mostra só 3 avatares; seguindo a ideia de inclusão, os avatares negros M03/F03/N03 (já entregues na `main` via PR #5) devem estar disponíveis na mesma tela, como avatares iniciais.

**Feito — 6 avatares na criação:**
* `src/ui/views.ts`: a lista `AVATARS` ganha `{ id: 'avatar_07', image: 'IMG_AVATAR_GALLERY_M03' }`, `{ id: 'avatar_08', image: 'IMG_AVATAR_GALLERY_F03' }` e `{ id: 'avatar_09', image: 'IMG_AVATAR_GALLERY_N03' }`, e `AVATAR_LABEL` ganha as chaves `ui.avatar.avatar_07/08/09`. A grade continua `.pick-grid.three` (3 colunas x 2 linhas, sem mudança de CSS). Nenhuma outra lógica de criação foi alterada.
* Os IDs `avatar_07/08/09` são os mesmos já definidos no branch preparado `art/avatar-pacotes-nivel` (troca de avatar por nível, 31 avatares, ainda não mergeado — só depois de i18n + temas): no merge dele será preciso reconciliar `src/ui/views.ts` (lista de criação) e as chaves `ui.avatar.avatar_07/08/09`.
* Tradução: 3 chaves novas `ui.avatar.avatar_07/08/09` nos 3 arquivos, espelhando os rótulos de `avatar_01/02/03` (pt-BR: Aventureiro/Aventureira/Andarilho; EN: Adventurer/Adventuress/Wanderer; ES: Aventurero/Aventurera/Caminante); 937 → 940 chaves por idioma, paridade mantida. O teste de contagem de chaves da Fase 6 (`src/core/fase6.test.ts`) foi atualizado de 937 para 940 (o teste de allowlist de valores idênticos ao PT não precisou mudar — nenhum dos 3 valores novos é idêntico ao PT em EN/ES).
* M02/F02/N02 (remakes jovens) continuam fora da criação — seguem só para a futura troca de avatar.
* Nenhuma arte nova: os 3 arquivos já estavam entregues em `public/art/` e registrados em `ART_READY` desde a PR #5. `LOG_images.txt` regerado com `bun scripts/art-log.ts` sem alteração (346 espaços, 23 entregues, 323 pendentes).
* Documentação (regra dos cinco arquivos): GDD revisão 0.6.8 → 0.6.9, CHANGELOG, GDD_GAPS.md, `LOG_images.txt` e este log.

**Testes:** 1 teste novo (`src/core/language-picker.test.ts`: a criação mostra os 6 avatares, com os 3 `.webp` negros e 6 `name="avatar"`); `npm test` (vitest) — 179 testes, todos passando; `npm run build` (tsc + vite) OK.

**Status:** branch `feature/avatares-negros-criacao` (a partir da `main` 7039a09) enviada via snapshot do conector GitHub. PR aberta para a `main`, SEM merge — o Pablo faz o merge quando disser.

---

## Carta da Deusa: lore ao clicar no retrato na criação (07/12/2026)

**Base:** `main` em dcf63e1 (merge da PR #16, avatares negros na criação, Beta 0.7). Clone limpo novo (`~/workspace/brave-isekai-carta-deusa`); os clones `~/workspace/brave-isekai`, `~/workspace/brave-isekai-deusa` e `~/workspace/brave-isekai-banner-summon` não foram tocados. Ideia do Pablo (07/12/2026, a partir do print da criação): o retrato da Deusa ficou tão bonito que merecia abrir uma carta com lore envolvente. Lore canônica definida pelo Pablo e melhorada pela Lume (erro no Livro dos Destinos, Eloria à beira do abismo, bênção como compensação): o herói morre por engano; como pedido de desculpas, a Deusa o envia ao mundo de fantasia Eloria, concede uma bênção (1 de 3) e dá a missão de derrotar o Lorde Demônio de Eloria. Sem nome próprio para a Deusa ("a Deusa da Luz") nem para o Lorde Demônio.

**Feito — carta/modal da Deusa:**
* `src/ui/views.ts`: o retrato `IMG_GODDESS_PORTRAIT` no passo 3 da criação vira `<button type="button" class="goddess-btn" data-modal="goddess">` — o handler genérico de `data-modal` em `src/main.ts` (que só reage a `<button>`, e ignora `type="submit"`) abre o modal; como o botão é `type="button"`, o clique não envia o formulário nem cria o herói. Abaixo do retrato, a dica `ui.create.goddess.hint` ("Toque para conhecer a Deusa").
* O modal vive em `modalView` logo após o branch de `settings`, antes do retorno para `c === null` — a criação não tem personagem, então o modal precisa ser tratado antes desse retorno, como o de Ajustes. Mostra: o retrato grande, o título `ui.create.goddess.lore.title`, os 3 parágrafos da lore e, no final, as 3 bênçãos com nome e descrição (reuso das chaves `data.goddess.*` via `goddessName`/`goddessDescription` — nenhuma chave nova para as bênçãos). Fecha pelo × (`data-close`) e por Escape, como os demais modais. Observação: não há handler de clique no backdrop neste código — nenhum modal fecha clicando fora; a carta segue o mesmo comportamento dos demais.
* `src/style.css`: `.goddess-btn` (botão sem fundo/borda, centralizado) e `.goddess-hint` (dica centralizada); o retrato reusa `.art.goddess` (220px, centralizado).
* Tradução: 5 chaves novas `ui.create.goddess.*` (`hint`, `lore.title`, `lore.p1`, `lore.p2`, `lore.p3`) nos 3 arquivos, em ordem alfabética; 940 → 945 chaves por idioma, paridade mantida. "Eloria" não traduz; "Lorde Demônio" / "Demon Lord" / "Señor Demonio"; "Livro dos Destinos" / "Book of Fates" / "Libro de los Destinos". O teste de contagem de chaves da Fase 6 (`src/core/fase6.test.ts`) foi atualizado de 940 para 945 (nome, 3 expects e comentário do cabeçalho).
* Nenhuma arte nova: o retrato e as 3 bênçãos já estavam entregues em `public/art/` e registrados em `ART_READY` desde a revisão 0.6.8. `LOG_images.txt` não muda (346 espaços, 23 entregues, 323 pendentes).
* Documentação (regra dos cinco arquivos): GDD revisão 0.6.9 → 0.6.10, CHANGELOG, GDD_GAPS.md, `LOG_images.txt` (sem alteração) e este log.

**Não foram mexidos:** `src/data/art.ts`, `src/data/art-slots.ts`, `src/core/data-names.ts`, `src/main.ts` (nenhuma mudança de handler — o `data-modal` genérico já existia), cartas, parser de efeitos e `src/data/i18n/*` além das 5 chaves novas por idioma.

**Testes:** 4 testes novos (`src/core/goddess-card.test.ts`: retrato clicável com `type="button"` + dica, e o modal com título, 3 parágrafos e 3 bênçãos em pt-BR/en/es, com verificação de vazamento de chave em EN/ES); `npm test` (vitest) — 183 testes, todos passando (179 + 4 novos); `npm run build` (tsc + vite) OK. **Verificação por render:** teste temporário com a criação em EN e o modal aberto (retrato clicável, dica, lore completa com "Book of Fates"/"Eloria"/"Demon Lord" e 3 bênçãos) — passou e foi removido após o uso.

**Status:** branch `feature/carta-deusa-lore` (a partir da `main` dcf63e1) enviada via snapshot do conector GitHub. PR aberta para a `main`, SEM merge — o Pablo revisa.

---

## Deusa: retrato grande com brilho + botão "Fale com a Deusa" + novo banner na carta (07/12/2026)

**Base:** `main` em 80dff89 (merge da PR #17, carta da Deusa). Clone limpo novo (`~/workspace/brave-isekai-deusa-v2`); os clones anteriores não foram tocados. Decisão do Pablo (07/12/2026, a partir do print ao vivo em EN): o retrato ficou minúsculo depois da PR #17 — corrigir e melhorar a carta, jogando direto na `main` e testando ao vivo (sem PR desta vez).

**Diagnóstico do retrato encolhido:** a PR #17 enrolou o retrato num `<button class="goddess-btn">`. O navegador dispõe o conteúdo do botão como itens flex e o `<div class="art">` encolhe para o tamanho do conteúdo — e o `<img>` dentro dele é `position:absolute`, ou seja, não dá tamanho nenhum ao `<div>`. Resultado: só o padding e o fundo gradiente, um pontinho no meio da tela. A correção é não enrolar arte em botão: o retrato volta solto, no tamanho de antes (máx. 220 px, centralizado, moldura dourada).

**Feito:**
* Retrato no passo 3 ("O Bônus da Deusa") solto de novo, com brilho dourado celestial animado (`.art.goddess` com `box-shadow` dourado + animação `goddess-glow` de 3,2 s, com `prefers-reduced-motion` desligando a animação; funciona no tema claro e no escuro).
* Abaixo do retrato, um botão "Fale com a Deusa" (`ui.create.goddess.talk`: "Fale com a Deusa" / "Talk to the Goddess" / "Habla con la Diosa", `type="button"` com `data-modal="goddess"` — não envia o formulário nem cria o herói). A dica antiga "Toque para conhecer a Deusa" foi removida (chave `ui.create.goddess.hint` apagada dos 3 idiomas; 945 chaves por idioma, sem mudança no total).
* Modal (`modalView 'goddess'`): agora mostra o novo banner `IMG_GODDESS_BANNER` no topo + título e os 3 parágrafos da lore (chaves `ui.create.goddess.lore.*` inalteradas). As 3 bênçãos NÃO aparecem mais no modal — a tela anterior já as explica. Fecha pelo × e por Escape, como os demais modais.
* Arte nova `IMG_GODDESS_BANNER` (1600x600, WebP qualidade 82, 158 KB): a Deusa da Luz em seu templo de luz, à direita, banhada em luz celestial dourada, com a esquerda calma e escura para o título — gerada com o prompt da ficha (adaptado do retrato) e com `IMG_GODDESS_PORTRAIT` e `IMG_CITY_VERENA` como referência de estilo. ID em `ART_READY` (ordem alfabética); slot novo em `src/data/art-slots.ts` (grupo 3, formato `banner`, "Carta da Deusa na criação") e ficha em `scripts/art-specs-world.txt`; `LOG_images.txt` regerado: 347 espaços, 24 entregues, 323 pendentes.
* Documentação (regra dos cinco arquivos): GDD revisão 0.6.10 → 0.6.11, CHANGELOG, GDD_GAPS.md, `LOG_images.txt` e este log. Atenção: a PR #18 (cartas de lore dos avatares, ainda aberta) também usa a revisão 0.6.11 do GDD e toca os mesmos arquivos (`views.ts`, `style.css`, i18n) — no merge dela será preciso renumerar o GDD e reconciliar as chaves (ela parte de 945 chaves).

**Não foram mexidos:** as chaves da lore (`ui.create.goddess.lore.*`), as bênçãos (`data.goddess.*`), `src/main.ts`, `src/data/art-slots.ts` fora o slot novo e nenhum outro ID de arte.

**Testes:** `npm test` (vitest) — 186 testes, todos passando (183 + 3 novos no `goddess-card.test.ts` reescrito: retrato solto + botão, modal com banner e lore sem bênçãos nos 3 idiomas, botão com o texto nos 3 idiomas); `npm run build` (tsc + vite) OK. **Verificação por render:** a criação mostra o retrato acima do botão "Fale com a Deusa" e o modal abre com o banner 8:3 e a lore (teste temporário, removido após o uso).

**Status:** enviado direto para a `main` por decisão do Pablo. Banner WebP enviado pelo navegador no github.com; textos e código via snapshot do conector GitHub.
## Cartas de lore dos 6 avatares da criação (07/12/2026)

**Base:** `main` em 80dff89 (merge da carta da Deusa, PR #17, Beta 0.7). Clone limpo novo (`~/workspace/brave-isekai-cartas-avatar`); a branch da Deusa já estava mergeada na main quando este trabalho começou, então não há conflito com a PR #17 — o padrão do modal foi copiado da main, não da branch. Ideia do Pablo (07/12/2026, a partir do print da criação): os nomes genéricos repetidos (Aventureiro/Aventureira/Andarilho) não diziam quem era cada herói; cada avatar passa a ter nome próprio, título e uma pequena lore da vida no nosso mundo antes de renascer em Eloria. Nomes e lores aprovados pelo Pablo antes da implementação ("Sim, implementa com esses nomes e lores").

**Feito — nomes próprios e cartas de lore:**
* `src/ui/views.ts`: as chaves `ui.avatar.avatar_01/02/03/07/08/09` passam a valer os nomes próprios (Ren, Aiko, Sora, Malik, Amara, Noa) — os IDs não mudam. O retrato dentro de cada `<label class="pick">` vira `<button type="button" class="avatar-btn" data-modal="avatar:<id>">` — o handler genérico de `data-modal` em `src/main.ts` abre o modal; como o botão é conteúdo interativo dentro do label, o clique não marca o radio nem envia o formulário (a seleção continua clicando no nome do avatar, ou pelo botão "Escolher este herói" dentro da carta).
* O modal vive em `modalView` logo após o branch da Deusa, antes do retorno para `c === null` — mostra o retrato grande (reuso do WebP 768x1024), o nome, o título, os 2 parágrafos da lore e o botão "Escolher este herói" (`data-choose-avatar`). Fecha pelo × (`data-close`) e por Escape, como os demais modais; nenhum modal fecha clicando fora.
* `src/main.ts`: handler novo `d.chooseAvatar` (antes do guarda `if (!c) return` — a criação não tem personagem): marca o radio `input[name="avatar"][value="<id>"]` e fecha o modal; o `render` no fim do clique preserva o formulário (`keepFields`), então o nome digitado não se perde.
* `src/style.css`: `.avatar-btn` (botão sem fundo/borda, largura total) e `.modal.avatar-card .art.portrait` (retrato de 220px só na carta do avatar, com escopo — ver o polimento abaixo). Abaixo do nome de cada avatar, o botão explícito "Conhecer o herói" (`.pick .avatar-meet-btn`, escopado, largura total e compacto — mesmo padrão do botão "Fale com a Deusa"); a dica genérica abaixo da grade e sua regra `.avatar-hint` foram removidas.
* Tradução: 20 chaves novas por idioma (945 → 965, paridade mantida): `ui.avatar.*.title` (6), `ui.avatar.*.lore.p1/p2` (12), `ui.create.avatar.meet` ("Conhecer o herói" / "Meet the hero" / "Conocer al héroe") e `ui.create.avatar.choose` ("Escolher este herói"), em ordem alfabética. Os nomes próprios não traduzem (iguais nos 3 idiomas) e entraram no allowlist de valores idênticos da Fase 6 (`src/core/fase6.test.ts`, EN_IDENTICAL e ES_IDENTICAL). Lores fiéis aos fatos aprovados: Ren entregador de bicicleta (desviou para salvar uma criança), Aiko enfermeira da madrugada (plantão em que salvou três vidas), Sora da biblioteca (voltou para salvar os livros do incêndio), Malik bombeiro (salvou uma família do prédio em chamas), Amara chef comunitária (entrega de marmitas na tempestade), Noa músico de rua (protegeu o violão e uma criança no assalto). Sem bônus de stats — só flavor.
* Nenhuma arte nova: os 6 retratos já estavam entregues em `public/art/` e registrados em `ART_READY`. `LOG_images.txt` não muda (346 espaços, 23 entregues, 323 pendentes).
* Documentação (regra dos cinco arquivos): GDD revisão 0.6.10 → 0.6.12, CHANGELOG, GDD_GAPS.md, `LOG_images.txt` (sem alteração) e este log.

**Não foram mexidos:** `src/data/art.ts`, `src/data/art-slots.ts`, `src/core/data-names.ts`, `src/core/avatars.ts`, cartas, parser de efeitos, M02/F02/N02 (seguem só para a futura troca de avatar) e `src/data/i18n/*` além das 20 chaves novas por idioma e da troca dos 6 valores de nome.

**Testes:** 6 testes novos (`src/core/avatar-cards.test.ts`: nomes próprios sem os rótulos genéricos, retrato clicável com `type="button"` + botão explícito "Conhecer o herói", e o modal de cada avatar com nome, título, 2 parágrafos e botão de escolher em pt-BR/en/es, com verificação de vazamento de chave em EN/ES; fallback de avatar desconhecido para o primeiro); 1 teste existente atualizado (`src/core/i18n.test.ts`: `ui.avatar.avatar_02` em ES agora é "Aiko"); `npm test` (vitest) — 189 testes, todos passando (183 + 6 novos); `npm run build` (tsc + vite) OK. **Verificação por render:** texto visível da criação em pt-BR comparado entre a main e a branch (worktree temporário, removido após o uso) — idêntico exceto pelos 6 nomes e pelo botão novo; o modal do Ren renderiza nome, título, 2 parágrafos e o botão "Escolher este herói".

**Revisão de polimento na branch (07/12/2026, antes do merge):** a revisão encontrou 1 regressão real e 3 pontos de polimento, todos corrigidos na branch (nomes, títulos e fatos das lores não mudaram; nenhuma arte nova; chaves continuam 965 por idioma, paridade mantida; GDD 0.6.12):
* Regressão de CSS: a regra do retrato grande estava sem escopo (`.modal .art.portrait`) e venceria `.fighter .art` por especificidade — os retratos da arena no modal de batalha cresceriam de 130px para 220px. Corrigido para `.modal.avatar-card .art.portrait`, com 1 teste novo de regressão que lê o `src/style.css` e trava o escopo.
* Acessibilidade: os 6 botões de retrato repetiam o mesmo `aria-label` (a dica genérica), indistinguíveis para leitor de tela — cada um agora tem `aria-label` próprio com nome + título (ex.: "Ren — O Mensageiro Incansável"), usando as chaves já existentes, sem chave nova.
* Visual do modal: o título ganhou a classe `.avatar-title` (centralizado, cor suave) e o botão "Escolher este herói" ficou em largura total (`.modal.avatar-card .row .btn{flex:1}`), como CTA principal do modal.
* Tradução: o ES da Amara trocou "viandas" por "comida" ("murió de camino a una entrega de comida"), com o teste atualizado.
* **Verificação por render após o polimento** (script temporário com vite-node, removido após o uso): criação em pt-BR/en/es com o modal de Ren e de Amara aberto — 6 botões e 6 radios na grade, modal com nome, título, 2 parágrafos (141–166 caracteres), retrato WebP e botão "Escolher este herói", sem vazamento de chave em EN/ES; CSS compilado (`dist/`) com a regra com escopo, sem a regra sem escopo, e `.fighter .art` em 130px. `npm test` — 190 testes, todos passando (189 + 1 novo); `npm run build` OK.

**Botão explícito "Conhecer o herói" (07/12/2026, decisão do Pablo, antes do merge):** padronização com a Deusa nova, que ganhou o botão explícito "Fale com a Deusa" — cada avatar passa a ter o botão "Conhecer o herói" abaixo do nome (`<button type="button" class="btn small ghost avatar-meet-btn" data-modal="avatar:<id>">`, `aria-label` próprio "Conhecer o herói <nome>"), que abre a mesma carta que o retrato (o handler genérico de `data-modal` já cobre os dois; como ambos são conteúdo interativo dentro do `<label class="pick">`, o clique não marca o radio nem envia o formulário). A dica genérica abaixo da grade foi removida por redundância: chave `ui.create.avatar.hint` apagada dos 3 idiomas e substituída por `ui.create.avatar.meet` ("Conhecer o herói" / "Meet the hero" / "Conocer al héroe") — o total segue 965 chaves por idioma, paridade mantida (o cabeçalho do `fase6.test.ts` foi atualizado; as asserções de contagem não mudaram). CSS `.pick .avatar-meet-btn` (escopado, largura total, compacto, com `:focus-visible`) e a regra `.avatar-hint` removida. Testes atualizados (`src/core/avatar-cards.test.ts`: botão presente nos 6 avatares com `type="button"` e `aria-label` próprio, dica ausente, regra CSS escopada e sem `.avatar-hint`). **Verificação por render** (script temporário com vite-node, removido após o uso): criação em pt-BR/en/es — 6 botões "Conhecer o herói", dica removida, nenhuma chave vazando; modal da Amara aberto com nome, título, lore e botão "Escolher este herói". `npm test` — 190 testes, todos passando; `npm run build` OK.

**Rebase sobre a Deusa v2 + merge (07/12/2026):** a Deusa v2 subiu para a `main` por push direto (106d893, GDD 0.6.11) e esta branch foi rebasada sobre ela: conflitos resolvidos em `views.ts` (modal da Deusa com banner + modal do avatar), `style.css` (brilho da Deusa + regras do avatar, sem o `.goddess-btn`/`.goddess-hint` antigos), i18n (chave `talk` da Deusa e `meet` do avatar presentes, hints removidas — 965 chaves por idioma, paridade mantida) e docs (GDD renumerada 0.6.11 → 0.6.12). Testes 193 passando, build OK, render em pt-BR/en/es com Deusa v2 + cartas. Merge autorizado pelo Pablo, para testar ao vivo.

---

## Layout do passo 3 da Deusa: banner como herói + ícones das bênçãos com fundo claro (07/12/2026)

**Base:** `main` em f579799 (merge da PR #19, cartas dos avatares, Beta 0.7). Clone limpo novo (`~/workspace/brave-isekai-deusa-v3`); os outros clones não foram tocados. Pedido do Pablo (07/12/2026, após testar ao vivo com o print): os ícones das bênçãos estavam feios com o fundo preto e a Deusa precisava de um banner maior, com mais destaque, já que ela é a divindade.

**Feito — layout do passo 3 (`src/ui/views.ts` + `src/style.css`):**
* O banner wide `IMG_GODDESS_BANNER` vira o herói do passo 3 — grande, largura total do cartão, com o brilho celestial animado (nova classe `.art.goddess-banner`, que reusa o `@keyframes goddess-glow`; `prefers-reduced-motion` desliga a animação). O botão "Fale com a Deusa" (`ui.create.goddess.talk`, já existente) fica abaixo do banner.
* O retrato `IMG_GODDESS_PORTRAIT` sai do passo 3 e passa a ser a imagem do modal da carta (grande — `.modal.goddess .art.goddess` com 280px), para a Deusa não aparecer duplicada na mesma tela. A lore do modal não muda; as bênçãos continuam só na tela anterior, sem repetição no modal.
* As 3 bênçãos continuam nas fileiras do passo 3 como antes (ícone + nome + descrição), só com a arte nova.

**Feito — ícones das bênçãos refeitos com fundo claro (WebP qualidade 82):**
* `IMG_BOON_WEALTH` (512x512, 56 KB): mãos de luz oferecendo moedas e gemas, fundo claro suave em tons de marfim e dourado.
* `IMG_BOON_DIVINE_POWER` (512x512, 31 KB): espada envolta em aura divina dourada, fundo claro suave em tons de marfim e dourado.
* `IMG_BOON_WORKER` (512x512, 70 KB): ferramentas de coleta e cesta farta iluminadas, fundo claro suave em tons de marfim e dourado.
* Todas geradas com o prompt completo da ficha (geradas em 1600x1600 e redimensionadas para 512x512), com os ícones antigos como referência de composição e o retrato da Deusa como referência de paleta clara/dourada. Sem texto, letras, logotipos ou marca d'água. Total do pacote: ~157 KB. Mesmos IDs (já estavam em `ART_READY` e `art-slots.ts`) — nada muda neles.
* Formato novo `icon-light` em `scripts/art-log.ts` e `src/data/art-slots.ts`: o fundo ("fundo escuro liso" → "fundo claro suave em tons de marfim e dourado") vivia na tabela compartilhada `FORMATS.icon` — mudar ali reescreveria o prompt de todos os ícones (profissões, itens). O formato novo isola a mudança só nas 3 fichas das bênçãos; `LOG_images.txt` regerado com `bun scripts/art-log.ts` confirma: 347 espaços, 24 entregues, 323 pendentes — só os 3 prompts mudaram.
* Documentação (regra dos cinco arquivos): GDD revisão 0.6.12 → 0.6.13, CHANGELOG, GDD_GAPS.md, `LOG_images.txt` e este log.

**Não foram mexidos:** `src/data/art.ts`, `src/data/i18n/*` (nenhuma chave nova — 965 por idioma, paridade mantida), cartas, parser de efeitos, `src/main.ts` e nenhuma outra arte.

**Testes:** `npm test` (vitest) — 193 testes, todos passando (mesmo total da main; `goddess-card.test.ts` reescrito para o novo layout: passo 3 com banner + botão e sem retrato, modal com retrato + lore sem banner nem bênçãos, nos 3 idiomas); `npm run build` (tsc + vite) OK. **Verificação por render:** passo 3 com banner herói + botão "Fale com a Deusa" e as 3 bênçãos, sem retrato e sem placeholder; modal com retrato grande + lore, sem banner (teste temporário, removido após o uso).

**Status:** pronto para envio direto na `main` por decisão do Pablo (ele testa ao vivo). Os 3 WebPs novos não passam pelo conector (o snapshot só aceita UTF-8) e vão pelo navegador no github.com; textos e código via snapshot do conector GitHub.

---

## Temas temáticos na criação: Caçador de Goblins, Renascimento e Aincrad (07/12/2026)

**Base:** `main` em edcbb17 (layout do passo 3 da Deusa, GDD 0.6.13, Beta 0.7). Clone limpo novo (`~/workspace/brave-isekai-temas`), branch `feature/temas-tematicos`. Pedido do Pablo (07/12/2026): o claro/escuro vira temas temáticos inspirados em animes — Goblin Slayer, Mushoku Tensei e Sword Art Online, com mais no futuro — e o jogador já escolhe o tema na criação de personagem, podendo mudar depois numa futura configuração de personalização. Aproveitando, o passo 1 da criação ("1. Who are you?") vira uma frase isekai. O Pablo autorizou a edição, os testes e o build ("Pode prosseguir com a edição, testes e build") após o aviso de segurança do sistema sobre o clone; o trabalho fica só em commit local na branch, sem push nem PR — o envio é feito pelo chat principal.

**Feito — os 3 temas (`src/core/themes.ts` + `src/style.css`):**
* Novo módulo `src/core/themes.ts`: `ThemeId = 'goblin' | 'rebirth' | 'aincrad'`, lista `THEMES` (id + chaves de nome/descrição), `THEME_KEY = 'brave-isekai-theme'` (a mesma chave de antes), `isTheme`, `resolveTheme`, `readTheme`/`storeTheme` com try/catch como `i18n.ts`. Padrão: Renascimento.
* Paletas em `src/style.css`: `:root` segue a paleta clara de antes e `:root[data-theme=rebirth]` a duplica (o valor explícito precisa existir); `:root[data-theme=goblin]` — aço e couro escuros, texto osso, vermelho sangue (bg #191410, card #241d17, ink #ece0c8, pink #a31621, grad #5a4a33 → #a31621, `color-scheme:dark`); `:root[data-theme=aincrad]` — azul-aço e ciano (bg #0e1e33, card #12283f, ink #e8f4ff, pink/cyan #4dd0e1, gold #ffd166, grad #2a6fdb → #4dd0e1, `color-scheme:dark`). O bloco antigo `:root[data-theme=dark]` saiu — nenhum `data-theme="dark"` ou `"light"` é mais emitido. `.theme-picker` reusa o layout de `.lang-picker`.
* Legado sem migração: a escolha vive só no `localStorage`, não entra no save — `resolveTheme` mapeia 'dark' → Goblin (o tema escuro) e 'light' → Renascimento (o tema claro); qualquer outro valor vira o padrão. O `storage` de outra aba também re-lê o tema (`THEME_KEY` entrou na lista de chaves observadas em `src/main.ts`).

**Feito — seletor (`src/ui/views.ts` + `src/main.ts`):**
* `themePicker(ui)` espelha `languagePicker()`: controle segmentado (`.tabs`) com um botão `data-theme` por tema, o ativo com `class="active"` e `aria-pressed`, e abaixo a descrição do tema ativo (`ui.theme.<id>.desc`). Um só componente, usado na criação (logo abaixo do seletor de idioma, fora do formulário) e em Ajustes (logo após o seletor de idioma) — a troca depois da criação já funciona por Ajustes; a futura tela de personalização pode reutilizar o componente.
* `src/main.ts`: o clique em `data-theme` valida com `isTheme`, aplica em `ui.theme`, persiste com `storeTheme` e o `render()` do fim do clique redesenha no novo tema (`document.documentElement.dataset.theme = ui.theme`). O botão sol/lua da barra superior saiu (e com ele o `data-action="theme"` e o `icon('sun'/'moon')` da topbar — os glifos `sun`/`moon` seguem definidos em `src/ui/icons.ts` e `moon` ainda é usado no banner do memorial e na estalagem). `UiState.dark: boolean` virou `UiState.theme: ThemeId`; os 7 testes que construíam `UiState` com `dark: false` passaram a `theme: 'rebirth'`.
* Frase isekai: só o valor de `ui.create.step1` mudou — "1. Como deseja se chamar em sua nova vida?" / "1. What would you like to be called in your new life?" / "1. ¿Cómo deseas que te llamen en tu nueva vida?".

**Feito — tradução:** 7 chaves novas `ui.theme.*` nos 3 arquivos (título + 3 nomes + 3 descrições), em ordem alfabética; 965 → 971 chaves por idioma, paridade mantida. Na revisão dos seletores compactos entrou mais 1 chave, `ui.theme.label` ("Tema"/"Theme"/"Tema"), e 971 → 972 chaves por idioma. "Aincrad" é idêntico nos 3 idiomas e entrou no allowlist de valores idênticos da Fase 6 (`EN_IDENTICAL` e `ES_IDENTICAL` em `src/core/fase6.test.ts`); "Tema" (idêntico em PT e ES) entrou no allowlist ES; a contagem do teste foi atualizada de 965 para 971 e depois para 972. A chave `ui.aria.theme` foi apagada dos 3 arquivos (o botão sumiu). A varredura de marcadores de PT em EN/ES continua passando — nenhum dos valores novos em EN/ES contém marcador de PT.

**Revisão — seletores compactos na criação (feedback do Pablo no preview ao vivo, mesma GDD 0.6.14, sem subir a revisão):** as duas fileiras de pílulas empilhavam e poluíam a tela — idioma e tema agora dividem uma barra enxuta (`.prefs-bar` em `src/style.css`: `flex` com quebra de linha, `gap: 4px 24px`, alinhada embaixo). `themePicker(ui, compact)` ganha o modo compacto, usado só na criação: rótulo curto `ui.theme.label` ("Tema"/"Theme"/"Tema", nova chave — 971 → 972 chaves por idioma, paridade mantida; "Tema" é idêntico em PT e ES e entrou no allowlist ES da Fase 6), título longo só no `aria-label`, ponto de cor por tema (`swatch` em `THEMES`: Goblin `#5a4a33 → #a31621`, Renascimento `#6b46e5 → #e83a80`, Aincrad `#2a6fdb → #4dd0e1`, como `<span class="dot">`) e sem a linha de descrição. Em Ajustes o seletor segue completo (título longo + descrição do tema ativo). CSS: os chips de idioma/tema ficam menores (`padding: 5px 11px`, 12px, borda 1.5px, `inline-flex` com `gap: 6px`), as abas quebram linha (`flex-wrap: wrap`, sem rolagem horizontal) e os rótulos viram legendas pequenas em caixa alta (`11px`, `letter-spacing: .08em`, `var(--muted)`); o `.tabs` global (filtros etc.) não muda. `src/main.ts` não foi mexido — o clique continua sendo `data-language`/`data-theme`.

**Polimento — paletas harmonizadas e brilho da Deusa no lugar da aura (feedback do Pablo nos prints do preview ao vivo, mesma GDD 0.6.14):** cada bloco de tokens em `src/style.css` agora pertence só à família do seu tema — Goblin: `--violet` `#8a7a5a → #7d6b4a` (bronze) e `--cyan` `#6b8e7a → #7a8b5a` (oliva), então topbar, chips ativos, botões primários e cartões selecionados leem bronze/vermelho sangue, nunca roxo; Renascimento: rosa `#e8418b → #e83a80`, dourado `#f6a800 → #e89b00` e `--sky2` `#ffe1f1 → #ffe3ec`, um pouco mais quente para combinar com o banner da Deusa (o `swatch` de Renascimento em `THEMES` acompanhou: `#e8418b → #e83a80`); Aincrad: `--violet` `#4a7fd4 → #3f74c9` (azul-aço mais fechado) e `--green` `#2ec4b6 → #2bb3a3`, sem roxo em lugar nenhum. A aura dourada pulsante saiu (`@keyframes goddess-glow` apagado, junto com os `#ffd97a`/`#fff0b3`): `.art.goddess` (retrato do modal) e `.art.goddess-banner` (passo 3) ganharam moldura fina `box-shadow: 0 0 0 2px color-mix(in srgb, var(--gold) 55%, transparent)` + `var(--shadow)` e um `::after` de brilho diagonal — faixa de 42% inclinada `-20deg`, gradiente transparente → `color-mix(var(--gold) 30%, #fff 70%)` → transparente, `opacity: .5`, `animation: goddess-shine 4.5s` (`left: -60%` → `110%` aos 45% e parado até o fim do ciclo) — contido pelo `overflow: hidden` da `.art`, então não cobre o botão "Fale com a Deusa" nem as bênçãos; em `prefers-reduced-motion` o `::after` some. A sombra do cartão selecionado (`.pick:has(input:checked)`) era rosa fixo `#e8418b40` e virou `color-mix(in srgb, var(--pink) 25%, transparent)`. Deixados de propósito: o gradiente dourado da carteira (`.wallet`, dourado em todos os temas) e o rosa do Rank S (identidade do rank). Novo teste em `src/core/themes.test.ts` lê `src/style.css` e garante: sem `goddess-glow`/`#ffd97a`/`#fff0b3`/`#e8418b40`, com `goddess-shine` e com os dois `color-mix`. Sem mudança de chaves (972 por idioma) nem de save; `npm test` 202 passando, `npm run build` OK.

**Não foram mexidos:** `src/data/art.ts`, `src/data/art-slots.ts`, `src/core/data-names.ts`, cartas, parser de efeitos, save (sem mudança de formato, sem migração) e nenhuma arte. `LOG_images.txt` não muda: 347 espaços, 24 entregues, 323 pendentes — nenhuma imagem nova nesta mudança.

**Testes:** 8 testes novos (`src/core/themes.test.ts`: os 3 temas, `isTheme`, mapeamento legado 'dark'→'goblin'/'light'→'rebirth', persistência na mesma chave, seletor na criação e em Ajustes, frase isekai nos 3 idiomas e seletor traduzido); 1 teste existente atualizado (`src/core/language-picker.test.ts`: "Who are you?" → a frase nova em EN); `npm test` (vitest) — 201 testes, todos passando (193 + 8 novos); `npm run build` (tsc + vite) OK. **Verificação por render:** criação em pt-BR/en/es com os 3 botões `data-theme`, o ativo marcado e a descrição dele; Ajustes com o mesmo seletor; sem `data-action="theme"` nem "Alternar tema" em nenhuma tela. Revisão compacta: testes de `themes.test.ts` atualizados (criação com `prefs-bar`, ponto de cor e sem a descrição; Ajustes completo com título longo e descrição) e contagem da Fase 6 em 972 chaves; `npm test` segue com 201 testes passando e `npm run build` OK. Polimento: +1 teste em `themes.test.ts` (CSS sem `goddess-glow`, com `goddess-shine`); `npm test` 202 passando e `npm run build` OK.

**Documentação (regra dos cinco arquivos):** GDD revisão 0.6.13 → 0.6.14, CHANGELOG, GDD_GAPS.md, `LOG_images.txt` (sem alteração) e este log.

**Decisão — temas iniciais gratuitos e desbloqueio por nível (Pablo, 08/12/2026, mesma GDD 0.6.14, só documentação, sem mudança de código):** os 3 temas são oficializados como os **temas iniciais gratuitos**, disponíveis desde o nível 0. Novos temas no futuro serão **desbloqueados por nível, como os avatares desbloquearão**, e selecionados num **menu de personalização no perfil do personagem** (ficha do herói, junto com a troca de avatar) — a implementar. Os níveis exatos de cada pacote futuro ficam para definir quando os novos temas forem criados; por enquanto a troca segue na criação e em Ajustes. Registrado no GDD (revisão 0.6.14 e nota abaixo do Menu Barra Superior — a linha "Tema" do menu saiu na 0.6.17, pois não há controle de tema na topbar), no CHANGELOG e no GDD_GAPS.md como item pendente; `LOG_images.txt` não muda (sem arte nova).

**Status:** commit local na branch `feature/temas-tematicos`, sem push nem PR — o envio para o GitHub é feito pelo chat principal. Próximo passo sugerido: Pablo testar ao vivo na criação (trocar os 3 temas e ver o jogo inteiro mudar) e em Ajustes.

---

## Monstros, regiões, locais e banners de telas — 54 artes (08/12/2026)

**Base:** `main` em 5362198 (merge da PR #20, temas temáticos, Beta 0.7). Clone limpo novo (`~/workspace/brave-isekai-monstros-locais`); os clones anteriores não foram tocados. Decisão do Pablo (08/12/2026): "Gere essas imagens e upei para a Main" — monstros que faltavam + banners de locais e mapas.

**Feito — 54 artes (WebP qualidade 82, tamanhos exatos da ficha, prompt completo do `LOG_images.txt`):**
* Monstros, lote A (9, 768x768, ~1,5 MB): Goblin Batedor, Javali Blindado, Treant Jovem, Esqueleto Guardião, Gárgula de Pedra, Minotauro de Pedra, Lobo Invernal, Elemental de Gelo, Yeti das Neves. Referências: Slime Azul, Lobo Cinzento, Coelho Chifrudo.
* Monstros, lote B (12, 768x768, ~2,0 MB): Harpia Tempestuosa, Bandido Renegado, Grifo Real, Golem de Mitril, Wyvern Glacial, Hidra Criogênica, Cão Infernal, Cavaleiro do Abismo, Quimera Ígnea, Salamandra Gigante, Golem de Obsidiana, Dragão Vermelho Jovem. O Golem de Obsidiana foi refeito 1 vez (a 1ª versão veio com prado verde em vez da cratera vulcânica da ficha).
* Monstros, lote C (10, 768x768, ~1,6 MB): General Demônio, Arquilich Abissal, Ignis (Dragão Imperador), Instrutor Novato, Javali Blindado Alfa, Examinador de Kaelis, Comandante da Guilda, Mercenário Rival, Líder dos Salteadores, Caçadora de Recompensas. Observação: a ficha do Examinador dizia "examinadora ou examinador" — foi gerada a versão feminina; trocar para a masculina é só pedir.
* Regiões (9, 1600x600, ~1,9 MB): Campos Esmeralda, Bosque das Sombras, Ruínas do Antigo Altar, Pinheiros Gélidos, Desfiladeiro do Vento, Mina Cristalina, Planície de Cinzas, Cratera de Drakkar, Cidadela do Eclipse. Locais (8, 1600x900, ~2,7 MB): tavernas e estalagens de Verena, Kaelis e Zarik, Mercado e Oficina. Referência: IMG_CITY_VERENA.
* Banners das telas (6, 1600x600, ~1,0 MB): Memorial, Deck, Bolsa, Caçar, Trabalho, Guilda. Referência: IMG_BANNER_SUMMON; composição com elemento principal à direita e esquerda calma para o título, como no banner de invocação.
* Total do pacote: ~10,4 MB. Todas verificadas visualmente (sem texto legível, logotipo, marca d'água ou gore; duelistas/examinadores adultos). Sem texto, letras, logotipos ou marca d'água.
* IDs registrados em `src/data/art.ts` (`ART_READY`, em ordem alfabética, 24 → 78); os slots já existiam gerados em `src/data/art-slots.ts` (a partir de `REGIONS`/`EXAMINERS`/`DUELISTS`/`CITIES`) — nenhum slot novo foi preciso. Nenhum código de tela foi alterado (as telas já usavam os IDs).
* `LOG_images.txt` regerado com `bun scripts/art-log.ts`: 347 espaços, 78 entregues, 269 pendentes (grupo 2, monstros: 0 pendentes; grupo 3: 16 pendentes — profissões, emblemas e resultados).
* Documentação (regra dos cinco arquivos): GDD revisão 0.6.14 → 0.6.15, CHANGELOG, GDD_GAPS.md, `LOG_images.txt` e este log.

**Não foram mexidos:** `src/data/i18n/*`, cartas, parser de efeitos, `src/data/art-slots.ts`, `scripts/art-specs-*.txt` e nenhum outro ID de arte. Fora do escopo, como pedido: 5 `IMG_JOB_*`, 7 `IMG_EMBLEM_RANK_*` e 4 `IMG_RESULT_*`.

**Testes:** `npm test` (vitest) — 202 testes, todos passando; `npm run build` (tsc + vite) OK. **Verificação por render:** as telas de Caçar, arena e telas com banner exibem as artes em vez das etiquetas de espaço reservado (teste temporário, removido após o uso).

**Status:** enviado direto para a `main` por decisão do Pablo. Textos e código via snapshot do conector GitHub; as 54 imagens WebP não passam pelo conector (o snapshot só aceita UTF-8) e foram enviadas pelo navegador no github.com, como nas entregas anteriores — 5 commits (um por lote) + 1 commit de textos.

---

## Resto do grupo 3 — profissões, emblemas de rank e resultados de luta (08/12/2026)

**Base:** `main` em 02e1f40 (textos das 54 artes — monstros, regiões, locais e banners). Clone limpo novo (`~/workspace/brave-isekai-resto-grupo3`); os clones anteriores não foram tocados. Decisão do Pablo (08/12/2026): fazer as 16 imagens restantes do grupo 3 que faltavam e enviar direto para a `main`.

**Feito — 16 artes do grupo 3 (WebP qualidade 82, leveza e qualidade):**
* Profissões (5, 512x512): `IMG_JOB_FLORES` (~68 KB — flores orvalhadas, cesta e tesoura de poda), `IMG_JOB_MINERIOS` (~65 KB — picareta e veio de minério brilhante), `IMG_JOB_AGRICULTURA` (~56 KB — trigo dourado, foice e fardos), `IMG_JOB_LENHADOR` (~55 KB — machado cravado em tronco, floresta ao fundo) e `IMG_JOB_ALGODAO` (~65 KB — cesto cheio de algodão). Geradas com o prompt completo da ficha, mas com FUNDO CLARO marfim/dourado (mesmo tratamento dos ícones das bênçãos): o fundo escuro da ficha ficava feio nos cartões claros do jogo, como o Pablo já tinha apontado no layout da Deusa. Os slots das profissões passam a usar o formato `icon-light` em `src/data/art-slots.ts` (o formato já existia para as bênçãos) e o `LOG_images.txt` passa a registrar o prompt com fundo claro. Detalhe: o cesto de Algodão herdou luva e corda da referência (o ícone do Trabalhador) — a cena continua sendo o cesto cheio de algodão.
* Emblemas de rank da Guilda (7, 512x512): `IMG_EMBLEM_RANK_F` (~36 KB — madeira clara, 1 estrela), `IMG_EMBLEM_RANK_E` (~69 KB — cobre), `IMG_EMBLEM_RANK_D` (~58 KB — ferro), `IMG_EMBLEM_RANK_C` (~57 KB — prata), `IMG_EMBLEM_RANK_B` (~71 KB — ouro), `IMG_EMBLEM_RANK_A` (~58 KB — mitril azul-prateado com asas) e `IMG_EMBLEM_RANK_S` (~73 KB — adamantina escura com ouro e aura). Frontais e simétricos, fundo escuro liso, sem nenhuma letra ou número renderizado — os ranks se distinguem pelo material e pelo desenho. O rank C foi refeito 1x (a primeira versão tinha gravações que lembravam escrita).
* Resultados de luta (4, 1600x900): `IMG_RESULT_VICTORY` (~219 KB — espada erguida, céu dourado, confetes de luz), `IMG_RESULT_DEFEAT` (~168 KB — espada caída sob chuva suave, sem gore), `IMG_RESULT_DRAW` (~211 KB — duas lâminas cruzadas em equilíbrio) e `IMG_RESULT_FLED` (~235 KB — pegadas e poeira na trilha, capa ao vento).
* Total do pacote: ~1,6 MB. Todas geradas com o prompt completo da ficha no `LOG_images.txt`, verificadas visualmente (sem texto legível, logotipo, marca d'água ou gore).
* IDs registrados em `src/data/art.ts` (`ART_READY`, em ordem alfabética, 78 → 94); os slots já existiam gerados em `src/data/art-slots.ts` (a partir de `JOBS`/ranks/resultados) — só o formato das profissões mudou para `icon-light`. Nenhum código de tela foi alterado (as telas já usavam os IDs).
* `LOG_images.txt` regerado com `bun scripts/art-log.ts`: 347 espaços, 94 entregues, 253 pendentes (grupo 3: 0 pendentes — grupo zerado).
* Documentação (regra dos cinco arquivos): GDD revisão 0.6.15 → 0.6.16, CHANGELOG, GDD_GAPS.md, `LOG_images.txt` e este log.

**Não foram mexidos:** `src/data/i18n/*` (nenhuma chave nova), cartas, parser de efeitos, `src/ui/views.ts`, `src/style.css` e nenhum outro ID de arte.

**Testes:** `npm test` (vitest) — 202 testes, todos passando; `npm run build` (tsc + vite) OK. **Verificação por render:** a tela de Trabalho exibe os 5 ícones das profissões, a tela da Guilda exibe o emblema do rank (F a S) e a tela de resultado da luta exibe a arte do desfecho (vitória, derrota, empate e fuga), sem etiquetas de espaço reservado (teste temporário, removido após o uso).

**Status:** pronto para envio direto para a `main` por decisão do Pablo. Textos e código via snapshot do conector GitHub; as 16 imagens WebP não passam pelo conector (o snapshot só aceita UTF-8) e foram enviadas pelo navegador no github.com, um commit por lote (F, G, H), como no lote anterior de 54 artes.

---

## Correção dos 56 achados da auditoria (GDD 0.6.17) (08/12/2026)

**Base:** `main` em 4226003 (GDD 0.6.16, Beta 0.7). Auditoria de 08/12/2026 (pedido do Pablo: verificar todo o código da `main` e suas documentações): 56 achados — 2 críticos, 10 altos, 21 médios, 23 baixos. Decisão do Pablo (08/12/2026): corrigir tudo usando as sugestões da auditoria. Trabalho na branch `fix/auditoria-56-achados`, sem merge, sem PR — frentes separadas para código (F1), i18n (F2), testes (F3) e documentação (F5, esta entrada).

**Críticos:** C-02 — Cataclismo Supremo (`mage_30_apocalypse_nova`) com mana 1 em `cards.json` → 1.000, como diz o GDD (única divergência numérica das 195 cartas). C-01 — errata da 0.6.6 nos 3 documentos: um save da Beta 0.6.6 (v3) reaberto na Beta 0.7 é descartado por `migrate()` (`bad_save`); o jogo começa do zero e o backup bruto fica em `brave-isekai-save-v2-backup`; o aviso "Seu progresso foi mantido" (`system.updated`) só aparece para saves v4. O teste do aviso foi reescrito para o cenário real (F3).

**Altos:** A-01 — curva de XP nova (decisão do Pablo): XP para o próximo nível = 100 + nível² × 10 + nível × 60; total 0→100: 3.590.500 XP; 20 lutas/dia → nível 100 em ~178 dias (~6 meses, meio da meta de 4–8 meses); 10 lutas/dia + 6 h de trabalho diárias → ~306 dias; nos dois ritmos o herói chega ao nível 100 antes dos 504 dias de vida. A-02 — troca de avatares NÃO implementada agora (decisão do Pablo); o GDD deixa de citar o desbloqueio de avatares como modelo existente. A-03 — materiais reais das placas de rank na tabela da Guilda (F madeira com estrela, E cobre, D ferro, C prata, B ouro, A mitril com asas, S adamantina com ouro e aura). A-04 — Estado do Projeto alinhado à Beta 0.7 (sem "falta Fase 6"). A-05 — "Maná" corrigido em ES (16 chaves; frente F2). A-06–A-10 — testes de `main.ts`, exame/promoção, travas de viagem, combate por branch e efeitos simplificados (F3).

**Médios e baixos (documentação):** M-01 — desconto de 5% documentado para os ranks E, D e C (10% a partir de B). M-02 — Poder Divino: +15% contra qualquer monstro e +5% adicionais contra chefes (20% no total); o texto de exibição em `data.goddess.divine_power.description` foi corrigido nos JSONs em `cefa1d5` ("+5%" → "+5% adicionais") e a errata 0.6.17 explicita o total ("(total de 20% contra chefes)") nos 3 idiomas. M-05 — limitação conhecida registrada no GDD: arquivos estáticos em pt-BR (`index.html`/`manifest`); `app.title` removida. M-07 — formato `class-768` separado da Deusa; `LOG_images.txt` regerado, só as 4 fichas de classe mudaram (1024→768). M-08 — "Tema" removido do Menu Barra Superior. M-09 — errata da contagem de testes da 0.6.12: 193, não 190 (186 da Deusa v2 + 7 novos). M-10 — fuga por Sorte alinhada ao real (só via Fumaça de Fuga). M-11/M-12 — `GDD_GAPS.md` com cabeçalho Beta 0.7 (GDD 0.6.17) e frase obsoleta removida; CHANGELOG e GDD_GAPS passam a citar 0.6.15 (54 artes, commits `c171500`/`c6dc645`/`abc6429`/`a0d9fca`/`f08990b` + textos `02e1f40`) e 0.6.16 (16 artes, commits `35e7590`/`9f50b41`/`dc08c63` + textos `4226003`). M-13 — visão online do Pablo registrada (plano guardado, decisão de 07/12/2026). M-14 — "31 monstros" reconciliado (24 + 7 duelistas/examinadores; 3 de Campos Esmeralda já entregues na Beta 0.6.2; grupo 2 do LOG com 34 espaços, 0 pendentes). B-04 — entrada em região um nível antes do mínimo documentada (a trava de 25% de HP já estava no GDD, §Batalhas). B-12 — pasta legada de 34 MB mantida como backup intencional. B-13 — dona da troca de avatar: Lume (não mais o Claude). B-14 — M03/F03/N03 já aparecem na criação desde a 0.6.9; só M02/F02/N02 seguem fora. B-15 — blocos defasados de Notificações corrigidos. B-17 — redação dos cognatos do lote 2 corrigida (os 5 em ES estão traduzidos). B-18 — Kaelis "Guilda (Ranks C a A)" → "Ranks C a B": não há nenhum contrato de Rank A; Rank A em Kaelis só vê C e B, e em Zarik vê os de Rank S (regra de 1 Rank acima). B-19 — `scripts/art-log.ts`. B-09/B-10/B-11 — confirmados como pendentes no `GDD_GAPS.md` (Kaelis/Zarik sem arte, emblema da marca, backlog de 250 artes de cartas/itens); sem mudança.

**Números finais:** `npm test` 298 passando; `npm run build` OK; 969 chaves i18n por idioma. Sem arte nova (`LOG_images.txt` só com as 4 fichas de classe, já regeneradas pela F1).

**Documentação (regra dos cinco arquivos):** GDD revisão 0.6.16 → 0.6.17, CHANGELOG, GDD_GAPS.md, `LOG_images.txt` (só as 4 fichas de classe) e este log.

**Status:** branch `fix/auditoria-56-achados`, sem commit, sem push, sem PR — revisão, testes e commit pelo coordenador.

## Redesenho dos mini eventos de trabalho (GDD 0.6.18) (08/12/2026)

**Base:** `main` em a2422b5 (GDD 0.6.17, Beta 0.7). Bug visto ao vivo pelo Pablo: Mirolune (Nv 3, HP máx 1.195) ficou em 1/1.195 durante horas de Agricultura em Verena — 3x Insolação (-5% HP máx, -10 Mana cada) + 2x Ferramenta Quebrada (-8 Mana) + 1x Colheita Farta (+3 itens) em 21 ciclos. Decisão do Pablo (08/12/2026): "Redesenhar com postura e escolhas". Trabalho na branch `feature/trabalho-mini-eventos-v2`, sem merge — PR para revisão.

**Bug:** `startWork` só checava Mana, não HP; `previewWork` travava o HP em no mínimo 1 (`Math.max(1, ...)`) e o trabalho só parava por Mana zerada; `progressWork` criava uma notificação por evento (o mesmo Insolação apareceu 3 vezes no mesmo segundo). Os 3 Insolação sozinhos tiram ~180 HP, por isso o 1/1.195 indica que o herói já entrou no trabalho com o HP baixo — e o jogo deixou.

**Redesenho:** postura ao iniciar (Cauteloso: evento ruim ×0,5, bom ×0,8, dano -50%, recompensa -10%; Equilibrado: como antes; Ambicioso: ruim ×1,5, bom ×1,5, dano +50%, recompensa +20%; ruim+bom < 0,59 por ciclo), guardada em `idle.posture` (padrão Equilibrado); trava de HP — o trabalho não começa com HP ≤ 30% do máx (`core.error.work_low_hp`) e encerra quando um evento deixa o HP ≤ 30% (notificação `work.hp_low`; fim do piso de 1 HP — o maior dano de um evento é 7% do HP máx, então o HP final fica sempre acima de 23%); eventos com escolha na volta — `previewWork` simula até ao primeiro evento sem decisão e devolve `pendingEvent` (o ciclo ainda não valeu), `progressWork` não avança e gera UMA só notificação (`work.event_pending`), `resolveWorkEvent` guarda a decisão em `idle.decisions[ciclo]` e o sorteio determinístico (semente = início do trabalho) retoma do mesmo ponto; opções — nos ruins, segura (metade do dano, perde o XP do ciclo) vs ousada (dano total, +25% XP); nos bons, guardar os itens extra vs trocar por +5 XP cada; sem repetição do mesmo evento ruim em ciclos consecutivos; encerrar o trabalho com evento pendente descarta só esse ciclo; `settleWork` nunca encerra com evento pendente. UI: seletor de postura na tela de início do trabalho e cartão de decisão no painel do trabalho com o efeito concreto de cada opção (`eventChoices`); a notificação do evento pendente resolve a linha com os números já ajustados pela postura (`resolveParams` lê o parâmetro `posture`).

**Save:** sem quebra — `posture`, `decisions` e `pendingNotified` são opcionais em `IdleJob`; trabalhos antigos seguem como Equilibrado.

**i18n:** 23 chaves novas nos 3 arquivos (969 → 992, paridade mantida; "Cauteloso"/"Equilibrado"/"Ambicioso"/"Postura" são cognatos idênticos em ES, na allowlist da Fase 6; `ui.work.posture_current` também é idêntico em ES).

**Testes:** 13 novos em `src/core/work-events-v2.test.ts` (posturas, trava de HP, pausa e decisão, evento bom, sem repetição, o caso do Mirolune); testes antigos de trabalho atualizados para o modelo com decisão (trava de HP no lugar do HP 5, pausa no evento em vez de aplicação na hora, sementes sem evento nos testes de efeito de XP, playthroughs EN/ES do lote 5 com `work.event_pending` + `resolveWorkEvent`). `npm test` 311 passando; `npm run build` OK. Sem arte nova (`LOG_images.txt` sem alteração).

**Documentação (regra dos cinco arquivos):** GDD revisão 0.6.17 → 0.6.18, CHANGELOG, GDD_GAPS.md, `LOG_images.txt` (sem alteração) e este log.

**Status:** branch `feature/trabalho-mini-eventos-v2`, mergeado na main em 08/12/2026 (PR #22).

---

## Errata 0.6.17: correções de redação pós-auditoria (V-01 a V-11) (08/12/2026)

**Base:** `main` em `a2422b5` (GDD 0.6.17, Beta 0.7). Auditoria pós-merge da PR #21 (08/12/2026): 1 achado médio (V-01) e 12 baixos (V-02 a V-13). Decisão do Pablo (08/12/2026): fazer agora, direto na `main`, porque o update dos mini eventos está numa PR separada (#22, não mergeada). Só redação — nenhum comportamento de código muda (só um comentário em `src/core/work.ts`, V-05, e os textos de exibição do Poder Divino nos 3 JSONs, V-04); a revisão do GDD NÃO sobe — a 0.6.18 já está reservada para a PR #22.

**Correções:** V-01 — "Maná" corrigido em ES: 3 → 16 chaves nos 3 documentos (GDD, CHANGELOG e este log); o diff tocou 16 chaves com `Mana` → `Maná` (19 no tema Maná, contando 3 ajustes de concordância de gênero); conferido: as 16 chaves listadas na auditoria trazem "Maná" em `es.json`, e 37 chaves com "Maná" em ES = 37 com "Mana" em pt-BR/EN. V-02 — desconto de 5% mantido/documentado para os ranks E, D e C (antes "D e C") no GDD e no CHANGELOG; este log já tinha a forma correta (M-01). V-03 — `GDD_GAPS.md`: nota de reconciliação dos "31 monstros" (24 + 7; 3 de Campos Esmeralda já entregues na 0.6.2; grupo 2 do LOG com 34 espaços, 0 pendentes) e do backlog de 250 artes (195 cartas + 55 itens = 250; os outros 3 pendentes dos 253 são Kaelis, Zarik e o emblema da marca — grupo 1 do LOG). V-04 — `data.goddess.divine_power.description` explicita o total nos 3 idiomas ("(total de 20% contra chefes)" / "(20% total against bosses)" / "(20% en total contra jefes)"); 969 chaves por idioma, sem mudança de contagem; nenhum teste trava a string exata (só `toContain` dos trechos mantidos). V-05 — comentário em `src/core/work.ts`: "Maná" em ES vem da Fase 3 (a Fase 2 foi English). V-06 — CHANGELOG passa a citar 0.6.8, 0.6.11 e 0.6.13 (entradas reconstruídas — o conteúdo já existia sob títulos sem número de revisão; o clone é raso e não dá o histórico via `git log`). V-07 — "AUDIT.md § 6" removido do GDD, do CHANGELOG e do `GDD_GAPS.md` (o arquivo não existe no repo; as menções deste log ao plano trazem o caminho completo `~/workspace/brave-isekai-i18n-audit/AUDIT.md`, fora do repo, e foram mantidas). V-08 — narrativa histórica no passado ("Ficou para a Fase 6", "faltava só a Fase 5/6") e "o Claude atualiza este GDD" → "a Lume atualiza este GDD" (GDD). V-10 — nota defasada deste log (M-02) atualizada: os JSONs foram corrigidos em `cefa1d5` e o total agora está explícito (V-04). V-11 — H1 "Estado do Projeto (Atualização 0.3)" → "(Atualização 0.6.17)" no GDD (só o rótulo).

**Fora deste escopo:** V-09 (B-22 parcial — `any` em `save.ts` + lint), V-12 (ícones do PWA) e V-13 (ruído `window.scrollTo`) — seguem pendentes de decisão/escopo.

**Números finais:** `npm test` 298 passando; `npm run build` OK; 969 chaves i18n por idioma. Sem arte nova (`LOG_images.txt` não muda).

**Documentação (regra dos cinco arquivos):** GDD (sem subir a revisão), CHANGELOG, GDD_GAPS.md, `LOG_images.txt` (sem alteração) e este log.

**Status:** commit único local, sem push, sem PR, sem merge — "Errata 0.6.17: correções de redação pós-auditoria (V-01 a V-11)".

---

## Opção 2, Fase 0 — espécie e elemento nos monstros (GDD 0.6.19) (08/12/2026)

**Base:** `main` em 21e454b (GDD 0.6.18, Beta 0.7). Decisão do Pablo (08/12/2026): implementar todas as fases da Opção 2 — Estratégia por Preparação (estratégia antes da luta, combate continua automático). Plano em `~/workspace/brave-isekai-opcao2-plano.md` (fora do repo). Trabalho na branch `feature/opcao2-fase0-especie-elemento`, sem merge — PR para revisão.

**Mudança:** os 27 monstros de `REGIONS` ganham `species` e `element` opcionais em `src/core/monsters.ts` (IDs estáveis, slug do nome canônico em PT; fonte: Bestiário v1.2 — Slime/Água, Fera/Neutro, Fera/Vento, Goblin/Escuridão, Fera/Terra, Planta/Terra, Morto-Vivo/Escuridão, Constructo/Terra, Mítico/Terra, Fera/Água, Elemental/Água, Mítico/Água, Harpia/Vento, Humanoide/NPC/Escuridão, Harpia/Vento, Constructo/Terra, Dragão/Água, Mítico/Água, Fera/Fogo, Demônio/Escuridão, Mítico/Fogo, Dragão/Fogo, Constructo/Terra, Dragão/Fogo, Demônio/Escuridão, Morto-Vivo/Escuridão, Dragão/Fogo); examinadores e duelistas ficam sem os campos. Exibição na tela de Caçar (`huntView` em `src/ui/views.ts`): o botão de cada monstro mostra "Espécie · Elemento" (`ui.hunt.species_element`, via `speciesName`/`elementName` novos em `src/core/data-names.ts`).

**Só dados + exibição:** nenhum comportamento de combate muda — sem mudança em curvas de HP/Mana, deck, cartas, ouro/XP ou save (campos opcionais; nada a migrar).

**i18n:** 19 chaves novas nos 3 arquivos (992 → 1011, paridade mantida — 12 `data.species.*`, 6 `data.element.*`, 1 `ui.hunt.species_element`; o template "{species} · {element}" é idêntico nos 3 idiomas; "Slime"/"Goblin"/"Elemental" idênticos em EN; em ES somam "Constructo", "Mítico", "Planta" e "Neutro").

**Testes:** `npm test` 314 passando (311 + 3 novos em `src/core/monsters-species.test.ts` — tabela completa dos 27 monstros, nomes traduzidos nos 3 idiomas, examinadores/duelistas sem os campos). Contagens fixas atualizadas nos testes existentes: `data.*` 574 → 592 e total 992 → 1011 (`src/core/data-names.test.ts`, `src/core/fase6.test.ts`), allowlists de valores idênticos ao PT atualizadas; correção de comentário defasado na Fase 6 (cognatos ES de `data.*`: 74 → 79, contagem conferida nos JSONs). `npm run build` OK.

**Documentação (regra dos cinco arquivos):** GDD revisão 0.6.18 → 0.6.19, CHANGELOG, GDD_GAPS.md, `LOG_images.txt` (sem alteração — sem arte nova) e este log.

**Status:** branch `feature/opcao2-fase0-especie-elemento`, sem merge — PR para revisão do Pablo.

## Opção 2, Fase 1 — Waifu como companheira (GDD 0.6.20) (08/12/2026)

**Base:** branch da Fase 0 `feature/opcao2-fase0-especie-elemento` em `da0a35f` (GDD 0.6.19, Beta 0.7). Decisão do Pablo (08/12/2026): NÃO mergear a Fase 0 sozinha — terminar TODAS as fases da Opção 2 (0–4) primeiro e mergear juntas, em ordem; a PR #24 fica aberta sem merge. Por isso esta fase é empilhada sobre a branch da Fase 0, sem merge. Plano em `~/workspace/brave-isekai-opcao2-plano.md` (fora do repo). Trabalho na branch `feature/opcao2-fase1-waifu`.

**Mudança:** as 6 Waifus do catálogo viram companheiras de luta, não cartas. Novo `src/core/waifus.ts`: `WAIFUS`/`WAIFU_BY_ID`/`WAIFU_IDS` (IDs estáveis, slug do nome canônico em PT), `isWaifuUnlocked(c, id)` (Elena ao se registrar na Guilda — Rank F; Ignis-Lia no Rank D; Sylphie e Freya no nível 36 — Kaelis; Morgana e Kaelen no nível 71 + Rank A — Zarik), `selectWaifu` (erro traduzido se bloqueada), `affinityOf`/`affinityScale` (×(1 + 0,05 × (afinidade − 1))) e `waifuPassiveMods` (mods longos, turns 999, padrão `npcGuard`). `Character` ganha os campos opcionais `waifu` e `waifuAffinity` (`src/core/types.ts`) — desvio documentado do plano (que dizia `waifu {id, affinity}`): a afinidade precisa sobreviver à troca de companheira, por isso o mapa separado. `save.ts` valida no `migrate()`: ID desconhecido some, afinidade presa a 1–5, mapa vazio some; saves antigos sem os campos = sem companheira, sem quebra de save.

**Combate (`src/core/combat.ts`):** passiva aplicada em `playerFighter` (Elena +10% cura, Sylphie +5 Sorte, Ignis-Lia +5% dano, Freya +5% Resistência, Kaelen +5% Poder como mods; Morgana +10% dano crítico virou o campo novo `critDamageBonus` no Fighter — a passiva não cabe em `Mod`, que não tem `critDamage` — somado na fórmula do crítico em `playCard`). Intervenção em `triggerWaifu`, chamada no loop de `simulate` no início do turno do jogador (mesmo atordoado; nunca se a luta já acabou), 1x por luta (`waifuUsed`): Elena/Sylphie com HP < 30% (Elena cura 25% do HP máx + purifica debuffs; Sylphie HoT de 8% do HP máx/turno por 3 turnos); Ignis-Lia/Morgana/Freya/Kaelen no turno 8 (Ignis-Lia dano mágico de Fogo (Nv×9,6 + Poder×10,8) + Queimadura (Nv×1,6/turno por 3 turnos); Morgana destrói 100% das barreiras do alvo antes do dano (Nv×11,2 + Poder×12); Freya dano (Nv×6,8 + Poder×8,4) + barreiras física e mágica de (Nv×5,6 + Resistência×7,2) cada; Kaelen dano (Nv×7,6 + Poder×9) + barreiras de (Nv×6,4 + Resistência×8,4) + −20% Poder do alvo por 2 turnos). Reusa `hurt()`, dots, hots, shields e mods; uma linha no log por intervenção (`core.combat.waifu_*`). Todos os valores de intervenção são [PROV] — calibrar por simulação. Afinidade: +1 por vitória com a Waifu equipada, teto 5, no ramo de vitória de `fight()`.

**UI (`src/ui/views.ts`, `src/main.ts`, `src/style.css`):** seção "Companheira" na ficha do herói (`waifuPanel`, depois do painel da bênção): as 6 Waifus com retrato, papel, elemento, cidade, descrição e afinidade; só as desbloqueadas são selecionáveis (botão `data-waifu`, handler em `main.ts` via `selectWaifu`); as bloqueadas mostram "Bloqueada — <requisito>". Retrato usa o `.webp` quando entregue (`ART_READY`), senão o glifo + ID — nunca imagem quebrada. CSS mínimo (`.pick.waifu`, `.locked`, `.active`).

**i18n:** 41 chaves novas nos 3 arquivos (1011 → 1052, paridade mantida — 1 `data.element.luz` (a Fase 0 só tinha 6 elementos; Luz é o 7º), 24 `data.waifu.*`, 8 `ui.hero.waifu_*`, 6 `core.combat.waifu_*`, 2 `core.error.waifu_*`; os 6 nomes são idênticos em EN/ES, os 6 papéis e "Luz" idênticos em ES, "Bloqueada" idêntica em ES; papéis em EN: Serene/Fierce/Balanced). Helpers novos em `src/core/data-names.ts` (`waifuName`/`waifuRole`/`waifuDescription`/`waifuUnlock`).

**Testes:** `npm test` 345 passando (314 + 31 novos em `src/core/waifus.test.ts` — catálogo e desbloqueio, escolha e afinidade, passivas no `playerFighter`, gatilhos HP baixo e turno 8 com valores exatos, uso único por luta, sem intervenção sem turno 8, escala por afinidade, ganho e teto de afinidade por vitória, round-trip de save e validação do `migrate`, i18n nos 3 idiomas e render da ficha do herói). Contagens fixas atualizadas nos testes existentes: `data.*` 592 → 617 e total 1011 → 1052 (`src/core/data-names.test.ts`, `src/core/fase6.test.ts`), allowlists de valores idênticos ao PT atualizadas (EN +6 nomes; ES +13 — Luz, 6 nomes e 6 papéis — e `ui.hero.waifu_locked`, "Bloqueada" idêntica em PT/ES). `npm run build` OK.

**Arte:** 6 retratos 768x1024 WebP 80% entregues em `public/art/` (`IMG_WAIFU_ELENA`, `IMG_WAIFU_SYLPHIE`, `IMG_WAIFU_IGNIS_LIA`, `IMG_WAIFU_MORGANA`, `IMG_WAIFU_FREYA`, `IMG_WAIFU_KAELEN`), registrados em `ART_READY` (`src/data/art.ts`), com espaços no formato novo `portrait-768` (`src/data/art-slots.ts`, `scripts/art-log.ts`) e especificações em `scripts/art-specs-world.txt`; `LOG_images.txt` regerado por `bun scripts/art-log.ts` (353 espaços, 100 entregues — o diff da regeneração foi só o RESUMO e as 6 fichas novas no grupo 1, sem churn).

**Documentação (regra dos cinco arquivos):** GDD revisão 0.6.19 → 0.6.20 (tabela de revisões, bloco da Waifu em §Batalhas, Estado do Projeto), CHANGELOG, GDD_GAPS.md, `LOG_images.txt` (regerado) e este log.

**Status:** branch `feature/opcao2-fase1-waifu`, sem merge — aguardando as Fases 2–4 para os merges juntos, em ordem, por decisão do Pablo.

## Opção 2, Fase 2 — Preparação de batalha (GDD 0.6.21) (08/12/2026)

**Base:** branch da Fase 1 `feature/opcao2-fase1-waifu` em `2f7d404` (head remoto, já com os 6 retratos; GDD 0.6.20, Beta 0.7). Decisão do Pablo (08/12/2026): NÃO mergear as fases sozinhas — terminar TODAS as fases da Opção 2 (0–4) primeiro e mergear juntas, em ordem; as PRs #24 e #25 ficam abertas sem merge. Por isso esta fase é empilhada sobre a branch da Fase 1, sem merge. Plano em `~/workspace/brave-isekai-opcao2-plano.md` (fora do repo). Trabalho na branch `feature/opcao2-fase2-preparacao`.

**Mudança:** a estratégia passa para antes da luta. Novo `src/core/preparation.ts`: `BATTLE_POSTURES`/`BATTLE_POSTURE_MULTS` (Cauteloso 0,9 causado/0,85 recebido, Equilibrado 1/1, Ambicioso 1,15/1,15 — valores [PROV]), `battlePostureOf`/`setBattlePosture`, `elementWeakness` (círculo Fogo > Vento > Terra > Água > Fogo; Luz ↔ Escuridão; Neutro sem fraqueza) e presets (`isValidDeckPreset`, `saveDeckPreset`, `loadDeckPreset`, `MAX_DECK_PRESETS` = 3). `Character` ganha os campos opcionais `battlePosture` e `deckPresets` (`src/core/types.ts`, tipo `BattlePosture` ao lado de `WorkPosture`); `save.ts` valida no `migrate()`: postura desconhecida some (volta a Equilibrado), presets ficam só com cartas existentes (até 5 cópias, 20 por espaço), sem preset válido o campo some; saves antigos sem os campos = Equilibrado e sem presets, sem quebra de save.

**Combate (`src/core/combat.ts`, `src/core/guild.ts`):** Fighter ganha `dealtMul`/`takenMul` (padrão 1/1 em `makeFighter`, mesmo padrão do `critDamageBonus` da Fase 1); `hurt()` multiplica o dano direto pelo que o atacante causa e pelo que o alvo recebe (só o jogador tem postura). `playerFighter(c, foe, posture?)` aplica os multiplicadores — o parâmetro vence a postura guardada no save, sem nenhum dos dois, Equilibrado. `fight()` e `hunt()` aceitam a postura por parâmetro opcional, sem gravá-la (a persistência é na escolha da UI). O loop de `simulate` não muda. Decisão documentada: a intervenção da Waifu NÃO segue a postura — o dano da intervenção chama `hurt()` com `applyPosture: false` (a companheira age sozinha); DoTs também não são afetados (desconto direto em `startTurn`, sem passar por `hurt()`). Reconhecimento: `scoutMonsterDeck(monster, region, deckSize = 20)` — mesmo `buildMonster` da luta, com RNG de semente fixa derivada do ID do monstro (`seeded` de `work.ts`, reutilizado em vez de duplicar); classifica as 20 cartas em ataque físico/mágico (`isMagic`) ou suporte; dominante é o tipo de ataque com 60% ou mais, senão equilibrado. A tendência é real (derivada da montagem do deck) — a luta real sorteia, então o reconhecimento mostra a tendência, não o deck exato da próxima luta.

**UI (`src/ui/views.ts`, `src/main.ts`):** tela de Caçar ganha o seletor de postura (controle segmentado com as 3 posturas + descrição da ativa, mesmo padrão do seletor de idioma/tema; botão `data-battle-posture`, handler em `main.ts` via `setBattlePosture` — persiste na hora, sem esperar a luta) e, no botão de cada monstro, a linha de reconhecimento ("Fraqueza: <elemento>" ou "Sem fraqueza" + "Deck: <tendência>"). Menu Deck ganha o painel "Presets de deck" (3 espaços com "Salvar deck atual"/"Carregar"; botões `data-save-preset`/`data-load-preset`, handlers em `main.ts` via `saveDeckPreset`/`loadDeckPreset`; erro traduzido se o espaço está vazio ou o preset é inválido). Sem CSS novo (reuso de `.tabs`, `.list`, `.line` e `.row`).

**i18n:** 22 chaves novas nos 3 arquivos (1052 → 1074, paridade mantida — 7 `ui.hunt.posture_*`, 6 `ui.hunt.scout_*`, 7 `ui.deck.preset_*`, 2 `core.error.preset_*`; "Cauteloso"/"Equilibrado"/"Ambicioso", "equilibrado" e "{count} cartas" idênticos em ES — allowlist da Fase 6 atualizada com 5 entradas; `data.*` segue 617, sem chave nova de dados).

**Testes:** `npm test` 360 passando (345 + 15 novos em `src/core/preparacao.test.ts` — multiplicadores com valores exatos de dano causado (121/135/155) e recebido (29/35/40) via `playCard`, padrão Equilibrado, parâmetro vencendo o save, intervenção da Waifu fora da postura (Ignis-Lia Nv 20: 300 de dano + 96 de Queimadura, igual em Equilibrado e Ambicioso, empate em 50 turnos), `fight()`/`hunt()` com postura por parâmetro, fraqueza dos 7 elementos, tendência determinística com soma de 20 cartas e regra dos 60%, salvar/carregar presets e rejeição de preset vazio/inválido, round-trip de save e validação do `migrate`, render das telas de Caçar e Deck). Contagem fixa atualizada no teste existente: total 1052 → 1074 (`src/core/fase6.test.ts`). `npm run build` OK (tsc + vite).

**Arte:** sem arte nova nesta fase — `LOG_images.txt` sem alteração.

**Documentação (regra dos cinco arquivos):** GDD revisão 0.6.20 → 0.6.21 (tabela de revisões, bloco da Preparação em §Batalhas, Estado do Projeto), CHANGELOG, GDD_GAPS.md, este log. `LOG_images.txt` sem alteração (sem arte nova).

**Status:** branch `feature/opcao2-fase2-preparacao`, sem merge — aguardando as Fases 3–4 para os merges juntos, em ordem, por decisão do Pablo.

## Opção 2, Fase 3 — Vantagem elemental e bônus contra espécie (GDD 0.6.22) (08/12/2026)

**Base:** branch da Fase 2 `feature/opcao2-fase2-preparacao` em `34fa63b` (head remoto; GDD 0.6.21, Beta 0.7). Decisão do Pablo (08/12/2026): NÃO mergear as fases sozinhas — terminar TODAS as fases da Opção 2 (0–4) primeiro e mergear juntas, em ordem; as PRs #24, #25 e #26 ficam abertas sem merge. Por isso esta fase é empilhada sobre a branch da Fase 2, sem merge. Plano em `~/workspace/brave-isekai-opcao2-plano.md` (fora do repo). Trabalho na branch `feature/opcao2-fase3-vantagem-elemental`.

**Elemento das cartas:** campo opcional `element` em `Card` (`src/core/types.ts`; sem o campo = Neutro). As 195 cartas de `src/data/cards.json` ganham elemento — Fogo 10, Água 6, Vento 8, Terra 7, Luz 45, Escuridão 32, Neutro 87. Atribuição por palavras-chave de nome/efeito (ordem: fogo, vento, terra, água, escuridão, luz), com revisão manual carta por carta da tabela inteira e 16 exceções explícitas: Água Benta é Luz; Chuva Estelar é Fogo (meteoros, não chuva); Zero Absoluto é Água; Vento da Peste é Neutro (a identidade é o veneno); Banquete Carmesim e Selo de Silenciamento são Escuridão; Poção de Cura é Neutro; Aura de Zelo é Luz; Chama Purificadora é Fogo (a chama é a fonte do dano); Purificação, Aura Purificadora e Toque Milagroso são Luz; Égide Elemental é Neutro (égide genérica); Quebra-Guarda, Fraqueza e Azar são Neutro (maldições simples do básico). A revisão pegou 5 erros da primeira passada das regras (Égide Elemental como Água por "Congelamento", Inquebrável como Luz por "purifica", Purificação e Toque Milagroso como Escuridão por "Maldição", Bile Necrótica como Luz por "cura", Punhalada/Presa Sombria como Neutro por "sombria" não casar "sombrio") — as regras foram corrigidas (`sombr`, `necr`, sem `purific`/`congel`) e a tabela foi re-revisada. A classe Abençoada inteira é Luz (45 cartas); a Escuridão concentra 29 Renegadas + 3 arcanas do Vazio/Abismo; veneno não tem elemento (Neutro).

**Vantagem elemental:** `ELEMENT_ADVANTAGE` ({ strong: 1,15, weak: 0,85 }) e `elementalDamageMul` em `src/core/preparation.ts`, reusando `elementWeakness` da Fase 2 (nada de círculo duplicado). O dano direto da carta é multiplicado em `playCard` (`src/core/combat.ts`), antes do `hurt()`; o elemento do alvo vem dos campos novos `element`/`species` do `Fighter`, preenchidos por `buildMonster` a partir de `Monster` (sem elemento = Neutro; o jogador não tem elemento nem espécie, então a vantagem só se aplica às cartas do jogador contra o monstro). A conta é em por cento (×115/100): 220 × 1,15 em ponto flutuante dá 252,99… e o `hurt` arredonda para baixo — com a conta em por cento o dano inteiro fica exato (253). Descoberto pelo teste de valores exatos (esperava 253, veio 252).

**Decisão registrada no GDD:** DoTs não seguem a vantagem (são descontados direto em `startTurn`, sem passar por `hurt()`) e a intervenção da Waifu também não (não usa carta) — mesmo critério da postura na Fase 2.

**Bônus contra espécie:** novo `when: 'foeSpecies'` em `Effect.bonus` (`src/core/effects.ts`), com `species?: string[]` e `boss?: boolean`; o parser reconhece "+X% de dano contra <espécie>" no texto canônico em PT e converte o nome para o slug estável (`SPECIES_BY_NAME` — "Mortos-Vivos" → `morto_vivo`, "Monstros Míticos" → `mitico`, "Chefes" → `boss: true`); "contra ataques físicos/mágicos" e "teto de 800 contra chefes" não casam com o padrão e continuam ignorados. Em `playCard`, o bônus só multiplica o dano quando a espécie do alvo confere (ou o alvo é chefe). **Correção de premissa:** nenhuma das 195 cartas tinha bônus "contra X" no texto antes desta fase — os bônus do catálogo v1.2 ("+25% contra Mortos-Vivos" etc.) eram de outro conjunto de cartas (459, rejeitado na análise); o parser foi implementado e o bônus foi acrescentado a 6 cartas existentes, com os valores do catálogo v1.2: Lança Sagrada +25% contra Mortos-Vivos e Demônios; Presa do Dragão +30% contra Dragões; Quebra-Armadura +25% contra Constructos; Investida do Leão +25% contra Feras e Harpias; Bola de Fogo +20% contra Planta; Julgamento da Deusa +25% contra Monstros Míticos e Chefes. O texto do efeito mudou em `cards.json` e nos 3 arquivos i18n (`data.card.<id>.effect`, traduzido com os mesmos números).

**Exibição:** o elemento da carta aparece no deck/arena ao lado do tipo ("Ataque · Fogo", traduzido via `data.element.*` já existente) em `gameCard` (`src/ui/views.ts`); Neutro não mostra nada. Sem a exibição, o jogador não conseguiria usar a informação do reconhecimento da Fase 2 para escolher as cartas.

**Calibragem:** script temporário `src/core/calibracao-fase3.test.ts` (200 lutas por faixa/classe, mesmo herói sintético antes/depois, apagado antes do commit): Física 75,5% → 75,5% (nv8 vs Lobo), 81,0% → 81,0% (nv25 vs Esqueleto), 100% → 100% (nv50 vs Harpia), 72,0% → 60,5% (nv73 vs Cão Infernal), 77,0% → 77,0% (nv93 vs General); Mágica 0,0% → 0,0% (nv8), 91,5% → 91,5% (nv25), 67,5% → 71,5% (nv50), 86,0% → 82,5% (nv73), 82,5% → 82,5% (nv93); Abençoada 0,0% → 0,0% (nv8), 93,5% → 97,0% (nv25), 63,0% → 63,0% (nv50), 90,5% → 90,5% (nv73), 98,5% → 99,5% (nv93). Maior variação −11,5 p.p. (Física nv73 vs Cão Infernal — cartas de Vento fracas contra Fogo); nenhuma catastrófica — valores [PROV] mantidos, calibração por simulação fica para ajuste posterior. Ressalva registrada no CHANGELOG: o 0,0% da Mágica/Abençoada no nv8 é artefato do herói sintético (o deck pega 5 cópias das 4 cartas de maior nível, pesado em buffs/escudos sem dano no nível baixo), não uma medida do jogo real — a comparação antes/depois usa o mesmo herói, então o delta é válido.

**i18n:** nenhuma chave nova nos 3 idiomas (1074 por idioma, paridade mantida — os 6 textos de efeito mudaram nos 3 arquivos, com os mesmos números; contagem fixa em `fase6.test.ts` segue 1074).

**Testes:** `npm test` 378 passando (360 + 18 novos em `src/core/vantagem-elemental.test.ts` — círculo completo com valores exatos, Luz ↔ Escuridão mútua, distribuição dos 195 elementos e casos da revisão manual, dano elemental exato em `playCard` (253/187/220, 74, 816), lutador monstro com espécie/elemento, luta só com cartas neutras inalterada, parser do bônus de espécie e os falsos positivos ignorados, dano do bônus com valores exatos (293/235, 1352, 2312/1850) e render do elemento na carta em PT/EN). `npm run build` OK (tsc + vite).

**Arte:** sem arte nova nesta fase — `LOG_images.txt` sem alteração.

**Documentação (regra dos cinco arquivos):** GDD revisão 0.6.21 → 0.6.22 (tabela de revisões, bloco da Vantagem elemental em §Batalhas, Estado do Projeto), CHANGELOG, GDD_GAPS.md, este log. `LOG_images.txt` sem alteração (sem arte nova).

**Status:** branch `feature/opcao2-fase3-vantagem-elemental`, sem merge — aguardando a Fase 4 para os merges juntos, em ordem, por decisão do Pablo.

## Opção 2, Fase 4 — Governança automática dos chefes + contratos por espécie/elemento (GDD 0.6.23) (08/12/2026)

**Base:** branch da Fase 3 `feature/opcao2-fase3-vantagem-elemental` em `2bbbfca` (head remoto; GDD 0.6.22, Beta 0.7). Decisão do Pablo (08/12/2026): NÃO mergear as fases sozinhas — terminar TODAS as fases da Opção 2 (0–4) primeiro e mergear juntas, em ordem; as PRs #24, #25, #26 e #27 ficam abertas sem merge. Por isso esta fase é empilhada sobre a branch da Fase 3, sem merge. Plano em `~/workspace/brave-isekai-opcao2-plano.md` (fora do repo). Trabalho na branch `feature/opcao2-fase4-governanca-contratos`. **Última fase da Opção 2: com ela, a Opção 2 está completa.**

**Governança automática dos chefes:** novo `src/core/governance.ts` com `GOVERNANCE_BY_MONSTER` (tabela por ID do monstro, valores do catálogo v1.2, [PROV]) e `triggerGovernance` em `src/core/combat.ts`, espelho da intervenção da Waifu (Fase 1): dispara no início do turno do chefe no turno 8, 1x por luta, mesmo atordoado, nunca se a luta já acabou (o `simulate` verifica `over()` antes). O `Fighter` ganha `monsterId` (preenchido por `buildMonster`) e `governanceUsed`. Valores: Minotauro de Pedra — Colapso Sísmico, 730 de dano físico; Hidra Criogênica — Dilúvio Glacial, 965 de dano mágico + −25% de Poder/Resistência do herói por 3 turnos (mods com `turns: 4` — +1 porque a contagem cai no início do turno de quem carrega o efeito, mesmo padrão de `playCard` e da Kaelen); Ignis — Decreto do Imperador, 1300 de dano mágico + Queimadura Abissal de 100 por turno por 3 turnos (dot com `turns: 3` — o DoT desconta antes de a contagem cair, então 3 turnos = 3 ticks, como a Queimadura da Ignis-Lia). Os 3 chefes de `REGIONS` são os únicos chefes do jogo — verificado no código antes de implementar; examinadores e duelistas não são chefes e não usam Governança (chefe sem entrada na tabela não faz nada no turno 8). A Governança registra uma linha no log da arena (`core.combat.governance_damage`/`governance_weaken`/`governance_burn`, nome via `data.governance.<id>.name` em `governanceName`, `src/core/data-names.ts`).

**Decisão registrada no GDD:** a postura do herói se aplica ao dano da Governança (`hurt` com o padrão `applyPosture: true`) — a Governança é o ataque do próprio chefe, então Cauteloso recebe 15% menos e Ambicioso 15% mais. Diferente da intervenção da Waifu, que age sozinha e não segue a postura (Fase 2). A Queimadura Abissal é um DoT e não passa pelo caminho de dano, como os outros DoTs.

**Contratos por espécie/elemento:** `Contract` (`src/core/guild.ts`) ganha os campos opcionais `species?`/`element?` (`target` passa a ser o slug da espécie ou do elemento nesses contratos; o `k()` aceita um `extra` opcional). `recordKill` casa pelo nome exato do monstro (comportamento antigo, preservado — `x.target === monsterId`) ou pela espécie/elemento do abatido (espécie e elemento vindos de `findMonsterById`, campos da Fase 0); `categoryOf` devolve Subjugação para os novos contratos antes de tentar `findMonsterById` com o slug (que lançaria erro). 4 contratos novos no mural: Feras à Solta (derrotar 6 Feras, Verena Rank F, 130 Ouro/100 XP/30 PMG); Mortos que Andam (derrotar 3 Mortos-Vivos, Verena Rank D, 420/340/75); Maré Hostil (derrotar 4 monstros de Água, Kaelis Rank C, 1000/850/160); Filhos do Abismo (derrotar 4 Demônios, Zarik Rank B, 2600/2200/300). A linha do alvo na Guilda mostra a espécie ou o elemento (`contractTargetLine` em `src/ui/views.ts`, com `ui.guild.kill_species`/`ui.guild.kill_element`; `resolveParams` em `src/core/data-names.ts` passa a resolver `species`/`element` no idioma ativo via `data.species.*`/`data.element.*`).

**i18n:** 12 chaves novas nos 3 idiomas (1074 → 1086, paridade mantida — 4 `data.contract.*`, 3 `data.governance.*.name`, 3 `core.combat.governance_*`, 2 `ui.guild.kill_*`; "Colapso Sísmico" e "Derrotar {amount}× {species}" idênticos em ES — allowlists da Fase 6 e do lote 5 atualizadas; contagens fixas em `fase6.test.ts` e `data-names.test.ts`: 617 → 624 chaves `data.*`; o lote 5 passa a ter 45 chaves com os 4 nomes novos de contrato; os nomes dos 4 contratos entram nas listas `PT_CONTRACTS` dos playthroughs em EN/ES).

**Testes:** `npm test` 399 passando (378 + 21 novos em `src/core/governanca-contratos.test.ts` — tabela de Governança com os 3 chefes, nomes traduzidos nos 3 idiomas, valores exatos de dano/debuff/DoT, uso único por luta, não dispara antes do turno 8 nem para monstro comum ou chefe sem entrada, postura aplicada ao dano da Governança (730 × 0,85 = 620 e × 1,15 = 839), Governança no loop de `simulate` (1x no turno 8 contra o Minotauro, chefe morto antes do turno 8 não usa, monstro comum em luta de 50 turnos não usa), `recordKill` por espécie/elemento e por nome exato preservado, contrato de espécie completando e resgatando, categorias, linha do alvo nos 3 idiomas e render do mural). `npm run build` OK (tsc + vite). Correções durante os testes: `register(hero())` sem nível lançava erro — os testes passam a usar `member()` (nível 1); literais de cidade precisaram de `as const` para o `tsc`.

**Arte:** sem arte nova nesta fase — `LOG_images.txt` sem alteração.

**Documentação (regra dos cinco arquivos):** GDD revisão 0.6.22 → 0.6.23 (tabela de revisões, bloco da Governança em §Batalhas, Estado do Projeto), CHANGELOG, GDD_GAPS.md, este log. `LOG_images.txt` sem alteração (sem arte nova).

**Status:** branch `feature/opcao2-fase4-governanca-contratos`, sem merge — Opção 2 completa (Fases 0–4), aguardando revisão do Pablo e merges juntos, em ordem, por decisão dele.


## Redesign da Companheira — escolha no Deck, card compacto (GDD 0.6.24) (09/12/2026)

**Base:** main `dc5f8d9` (Opção 2 completa, GDD 0.6.23, Beta 0.7). Decisão do Pablo (09/12/2026): o card de escolha de companheira na ficha do Herói estava ruim (print do celular — 3 colunas espremidas, parágrafo único com papel, passiva, intervenção e fórmula); o protótipo redesenhado ficou ótimo, com a ressalva do tamanho do card — resolvido com o card compacto (~245 px no protótipo) e com a mudança de lugar: a escolha vai para uma tela própria no Deck e o Herói só mostra a escolhida (nada, se nenhuma). Trabalho na branch `feature/companheira-deck-compacta`. **Implementação via conector GitHub, sem clone** (o clone fresco tentado antes foi interrompido por um aviso de segurança de risco de execução; Pablo escolheu tentar pelo conector).

**Mudança:** a seleção completa das 6 Waifus sai de `characterView` e vive na aba `Companheira` do Deck (`waifuSelectPanel` em `src/ui/views.ts`); o Deck ganha abas Cartas / Preparação / Companheira (`deckTab` opcional em `UiState`, sem campo no save; Cartas é a padrão; a aba Preparação reúne os 3 presets de deck). Na ficha do Herói, `waifuActiveSummary` mostra só a ativa em resumo compacto (retrato, passiva, intervenção, afinidade em corações, botão "Trocar no Deck" que abre o Deck já na aba Companheira) — e retorna string vazia quando nenhuma foi escolhida, então nenhum painel de companheira aparece. O clique nas abas passa por `handle()` em `src/main.ts` (`data-deck-tab`, validado contra as 3 abas; combinado com `data-page` no botão do Herói).

**Card compacto:** `waifuCard` + `.waifu-card` em `src/style.css` (~200 px, retrato lateral 96 px desktop / 76 px celular, 1 coluna no celular e 2 no desktop). Passiva e intervenção em blocos separados com rótulo — `waifuPassive`/`waifuIntervention` em `src/core/data-names.ts` separam a `data.waifu.*.desc` por marcador nos 3 idiomas (verificado nas 18 descrições), sem chave nova e sem mudar os valores. Bloqueada: cadeado sobre o retrato, requisito e barra de progresso até ele (`waifuProgress` — nível e/ou rank, só exibição). Ativa: selo "Ativa" e borda de destaque.

**Sem mudança de mecânica:** desbloqueio, afinidade (1–5, skin no nível 5), seleção (`selectWaifu`), valores de passiva/intervenção, ouro/XP e save continuam os da Fase 1. Não há botão de remover companheira (não existe esse mecanismo — trocar é escolher outra desbloqueada). Sem quebra de save (nenhum campo novo no save — só `deckTab` em `UiState`, que não é persistido).

**i18n:** saldo +6 chaves por idioma (1086 → 1092, paridade mantida — 7 novas: 3 `ui.deck.tab_*`, `ui.deck.companion_hint`, `ui.hero.waifu_change`, `ui.hero.waifu_passive`, `ui.hero.waifu_intervention`; menos a morta `ui.hero.waifu_none`, removida dos 3 arquivos; "Cartas" idêntico em ES, allowlist `ES_IDENTICAL` atualizada; `data.*` segue 624).

**Testes:** `waifus.test.ts` atualizado para o novo lugar da escolha (seleção na aba Companheira do Deck; Herói sem lista quando nenhuma escolhida e só o resumo da ativa depois de escolher; abas Cartas/Preparação) + teste da separação passiva/intervenção nos 3 idiomas; contagens fixas em `fase6.test.ts` 1086 → 1092.

**Testes e build NÃO executados nesta sessão** (implementação via conector GitHub, sem clone — `npm test` e `npm run build` não rodaram; validar num ambiente seguro antes do merge, junto com um playthrough renderizando Deck/Herói nos 3 idiomas).

**Arte:** sem arte nova nesta fase — `LOG_images.txt` sem alteração.

**Documentação (regra dos cinco arquivos):** GDD revisão 0.6.23 → 0.6.24 (tabela de revisões, bloco do redesign em §Batalhas, frase da Fase 1 corrigida, Estado do Projeto), CHANGELOG, GDD_GAPS.md, este log. `LOG_images.txt` sem alteração (sem arte nova).

**Status:** branch `feature/companheira-deck-compacta`, sem merge — aguardando validação (testes/build + playthrough) e decisão do Pablo para PR/merge.

## Ajustes da Companheira — botão Remover e classe no lugar do elemento (GDD 0.6.25) (09/12/2026)

**Pedido do Pablo antes do merge:** (1) gerar o botão de remover para voltar a ficar sem nenhuma companheira; (2) tirar o elemento das Waifus — monstros e chefes têm elemento, personagens não.

**Botão Remover:** `clearWaifu` novo em `src/core/waifus.ts` — zera `c.waifu` e mantém `waifuAffinity` intacto (a afinidade de cada Waifu sobrevive à remoção); idempotente quando já não há nenhuma. Botões "Remover" (`data-waifu-remove="1"`, tratado em `src/main.ts`) no resumo da ativa no Herói e no card da ativa na aba Companheira do Deck. Depois de remover, o Herói volta a não mostrar nenhum card de companheira. Nova chave de i18n `ui.hero.waifu_remove` nos 3 idiomas ("Remover"/"Remove"/"Quitar").

**Classe no lugar do elemento:** regra do Pablo (ELEMENTS RULE) — só monstros e chefes têm elemento; Waifus têm classe, não elemento. Campo `gameClass` novo em `WAIFUS` (Elena Abençoada, Sylphie Mágica, Ignis-Lia Mágica, Morgana Renegada, Freya Abençoada, Kaelen Física), exibido via `classLabel` no lugar de `elementName(w.element)` — era a única exibição de elemento da companheira em `src/ui/views.ts`; monstros, chefes e cartas continuam exibindo elemento normalmente. O campo `element` interno foi mantido como dado legado, sem exibição e sem uso no cálculo (o dano da intervenção é uma tabela por ID em `src/core/combat.ts`, que nunca leu `w.element`).

**Sem mudança de mecânica:** desbloqueio, afinidade, seleção, valores de passiva/intervenção, ouro/XP e save continuam os da Fase 1; nenhum campo novo no save.

**i18n:** +1 chave por idioma (1092 → 1093, paridade mantida; `data.*` segue 624).

**Testes:** `waifus.test.ts` com testes de remover (ativa zerada, afinidade preservada, idempotente, reescolha, sem passiva após remover) e de exibição (classe no lugar do elemento, botões Remover, Herói sem card após remover); contagens fixas em `fase6.test.ts` 1092 → 1093.

**Testes e build NÃO executados nesta sessão** (implementação via conector GitHub, sem clone — `npm test` e `npm run build` não rodaram; validar num ambiente seguro antes do merge, junto com um playthrough renderizando Deck/Herói nos 3 idiomas).

**Arte:** sem arte nova nesta fase — `LOG_images.txt` sem alteração.

**Documentação (regra dos cinco arquivos):** GDD revisão 0.6.24 → 0.6.25 (tabela de revisões, bloco dos ajustes em §Batalhas, Estado do Projeto), CHANGELOG, GDD_GAPS.md, este log. `LOG_images.txt` sem alteração (sem arte nova).

**Status:** branch `feature/companheira-deck-compacta`, sem merge — aguardando validação (testes/build + playthrough) e decisão do Pablo para PR/merge.

## Correção dos 2 testes falhando após o merge da Companheira (GDD 0.6.25, sem revisão nova) (09/12/2026)

**Pedido do Pablo após o merge da PR #29:** rodar os testes na main. Resultado: `npm test` 405 passando e 2 falhando (407 no total); `npm run build` OK.

**Falha 1 — `src/core/preparacao.test.ts` ("render da preparação"):** o teste esperava "Presets de deck" na página padrão do Deck, mas desde o redesign o Deck abre na aba Cartas e os presets vivem na aba Preparação. Correção só no teste: ele agora renderiza o Deck na aba Preparação para os presets e afirma que a aba padrão não os mostra; o helper `ui` do arquivo ganhou o parâmetro `deckTab`.

**Falha 2 — `src/core/waifus.test.ts` ("passiva e intervenção se separam da descrição nos 3 idiomas"):** o teste esperava "regenera 8% del HP máximo" em ES, mas o texto real do jogo é "regenera el 8% del HP máximo por turno…". Correção só no teste: passou a esperar a frase real, com o artigo "el" (espanhol natural). O texto do jogo não foi alterado.

**Sem mudança no jogo:** nenhum arquivo de produção foi alterado e nenhum comportamento muda — por isso não há revisão nova do GDD (segue 0.6.25).

**Verificação:** `npm test` 407 passando (407 no total, 23 arquivos) e `npm run build` OK, em clone fresco da main (`3322aef`).

**Arte:** sem arte nova — `LOG_images.txt` sem alteração.

**Documentação:** CHANGELOG e este log. GDD sem alteração (só ajuste de teste, sem revisão nova).

**Status:** branch `fix/testes-companheira-0-6-25`, sem merge e sem PR — aguardando decisão do Pablo para PR/merge do conserto.

## Batalha polida — sem Pular, Fugir + 2×, destaque da companheira (GDD 0.6.26) (09/12/2026)

**Pedido do Pablo após ver o print da arena ao vivo:** deixar a tela de batalha mais bonita e polida, com boas animações e um destaque mostrando a Waifu sendo usada; remover o botão Pular e deixar só Fugir e 2×.

**Sem Pular:** o botão `Pular` (`data-replay="skip"`, tratado em `src/main.ts`) sai da arena e a chave `ui.arena.skip` morre nos 3 idiomas. Durante a luta só ficam **Fugir** (`data-replay="flee"`, com `confirm()` — `ui.arena.flee_confirm`) e **velocidade 2×** (`data-replay="speed"`, agora com estado ativo visível: classe `primary` + `aria-pressed` quando ligada).

**Fugir — o que ele faz de verdade:** a luta é pré-simulada — `fight()` calcula e aplica o resultado (recompensa, HP/Mana, morte) quando a caçada começa e a arena só reproduz os passos gravados em `frames`. Por isso Fugir **encerra a exibição da luta e volta para Caçar**, sem mudar recompensa, HP ou Mana; a fuga com recompensa zerada continua sendo só a da carta Fumaça de Fuga (`fled`, `core.combat.fled_summary`). Uma fuga "de verdade" (mudar o resultado no meio da exibição) exigiria adiar a aplicação de `fight()` para o fim da reprodução — fora do escopo desta mudança, que é só apresentação.

**Companheira em destaque:** o `Replay` ganha a ativa (`waifu?`, só estado de UI, fora do save — preenchido em `src/main.ts` com `c.waifu`) e o passo da intervenção ganha a marca `waifu` no `Frame` (`src/core/combat.ts`: `record()` aceita o 4º parâmetro e `simulate()` passa o ID quando `triggerWaifu` dispara; só o passo marcado carrega a chave). Na arena (`arena()` em `src/ui/views.ts`): chip permanente ao lado do herói (retrato `IMG_WAIFU_*` já entregue, nome via `waifuName`, passiva via `waifuPassive`, estado **Pronta/Usada** — usado quando algum passo exibido tem a marca; nada se nenhuma foi escolhida) e **destaque na intervenção** (overlay `.waifu-spotlight`: tela escurece, retrato grande com nome e descrição via `waifuIntervention`); `playReplay()` (`src/main.ts`) deixa o passo da intervenção 2× mais tempo na tela (2.600 ms em 1×, 1.300 ms em 2×) para dar tempo de ler; a entrada da intervenção fica em destaque no registro completo e no mini-log (classe `waifu-line`). Gatilho (HP < 30% ou turno 8), valores, afinidade e desbloqueio **não mudam**.

**Carta sem placeholder:** `gameCard()` ganha `hideArtId` e `art()` ganha `showId` (`src/ui/views.ts`) — na arena a carta jogada não mostra mais o rótulo `IMG_CARD_*`; sem arte entregue, aparece só o ícone do tipo. O deck mantém o rótulo. Com as 15 básicas registradas em `ART_READY` (main `b6dc1a3`), a Aura Protetora do print já aparece com a arte real.

**Animações (`src/style.css`, só tokens dos 3 temas):** balanço contínuo do herói e do monstro (`bob` 2,6 s, fase em `--bob-phase` calculada do passo — a arena recria o HTML a cada passo, então a fase evita o reinício do zero), avanço de quem age (`lunge`, espelhado no monstro), tremor de quem recebe dano (`shake`, regra já existente, mantida e re-declarada depois do avanço para vencer o empate de especificidade), dano flutuante (`rise`, já existente), virada da carta jogada (`deal`, já existente), brilho da barreira em carta de defesa (`.fighter.shielded` + `.play .tcg.defense`), barra de HP animando do valor antigo ao novo (`barfill`, com de/para em `--from`/`--to` — a transição CSS sozinha não anima porque o elemento é recriado), pulso de HP baixo (`.bar.hp.low`, ≤ 30%) e pulso do selo de turno (`turnpop`); mini-log com as 3 últimas entradas. `prefers-reduced-motion` já pula a reprodução em `src/main.ts` e o CSS já zera as animações.

**Sem mudança de mecânica:** dano, HP/Mana, deck, ouro/XP, save (só `Replay.waifu?` e `Frame.waifu?`, opcionais e fora do save), classes das Waifus (só as 4 do jogo) e elementos (só monstros e chefes) continuam iguais.

**i18n:** saldo +4 chaves por idioma (1093 → 1097, paridade mantida — 5 novas: `ui.arena.flee` "Fugir"/"Flee"/"Huir", `ui.arena.flee_confirm`, `ui.arena.waifu_intervention` "Intervenção!"/"Intervention!"/"¡Intervención!", `ui.arena.waifu_ready` "Pronta"/"Ready"/"Lista", `ui.arena.waifu_used` "Usada"/"Used"/"Utilizada" — o ES usa "Utilizada" para não colidir com o PT; menos a morta `ui.arena.skip`; `data.*` segue 624).

**Testes:** arquivo novo `src/core/batalha-polida.test.ts` (passo da intervenção marcado no `Frame` — 1x por luta, só com Waifu ativa e gatilho; arena sem Pular, Fugir + 2× com estado ativo, chip Pronta/Usada, destaque só no passo da intervenção, mini-log com a linha em destaque, carta sem rótulo `IMG_CARD_*`, HP baixo e barreira de defesa) e contagens fixas em `fase6.test.ts` 1093 → 1097.

**Testes e build NÃO executados nesta sessão** (implementação via conector GitHub, sem clone — `npm test` e `npm run build` não rodaram; validar num ambiente seguro antes do merge, junto com um playthrough renderizando a arena nos 3 idiomas, com e sem companheira).

**Arte:** sem arte nova nesta fase — `LOG_images.txt` sem alteração (as 15 básicas já estão em `ART_READY` desde a main `b6dc1a3`).

**Documentação (regra dos cinco arquivos):** GDD revisão 0.6.25 → 0.6.26 (tabela de revisões, linha da arena e bloco da batalha polida em §Batalhas, Estado do Projeto), CHANGELOG, GDD_GAPS.md, este log. `LOG_images.txt` sem alteração (sem arte nova).

**Status:** branch `feature/batalha-polida-0-6-26`, sem merge — aguardando validação (testes/build + playthrough) e decisão do Pablo para PR/merge.

## Beta 0.7 — Ajustes da batalha: barreira visível, crítico, Waifu como carta e tela de Log (GDD 0.6.27)

**Pedido do Pablo após o teste ao vivo da batalha polida:** ao usar uma carta de defesa que gera barreira, ela não aparecia; o chip da Waifu no topo ("+10% healing." + selo "Ready") era confuso; e ele pediu a Waifu aparecendo como uma carta ao realizar a ação dela, o log numa tela só dele (acessível por um botão Log na batalha) e efeitos próprios para o crítico e para a barreira quebrando.

**Causa da barreira invisível (confirmada no código, não só no CSS):** o `Frame` (`src/core/combat.ts`) não carregava nenhum dado de barreira — a arena (`arena()` em `src/ui/views.ts`) só adivinhava pelo tipo da carta do passo (`cardKind(card) === 'defense'`), acendendo o brilho ciano por um único passo, sem valor. E justamente quando a barreira fazia o trabalho — absorvendo o ataque do inimigo — a carta da vez era o ataque, então nem o brilho aparecia. A mecânica estava certa (a barreira durava até o ataque do inimigo e absorvia), só a exibição não tinha o que mostrar. Corrigido na origem, não só com CSS: o `Frame` passa a carregar `shield` (maior barreira ativa de cada lado ao fim do passo), `shieldBroke` (uma barreira quebrou neste passo) e `crit` (a carta causou ao menos um crítico). A barreira mostrada é a **maior** ativa, não a soma — o log anuncia o valor de um único escudo ("barreira de {value}") e a soma contaria duas vezes as duas barreiras da intervenção da Freya/Kaelen (uma física, uma mágica). Detalhe de mecânica confirmado na leitura: a Aura Protetora é uma barreira **mágica** (`vs: 'magical'`) — um ataque físico atravessa sem tocá-la; o teste de quebra usa a Faísca Arcana (dano mágico) por isso.

**Barreira visível:** `hurt()` marca `target.shieldBroke` quando um escudo é consumido até zerar e registra a linha "A barreira de {name} quebrou!" (nova chave `core.combat.shield_break`, uma só por chamada mesmo que dois escudos quebrem juntos). `record()` lê a maior barreira de cada lado ao fim do passo e consome os transitórios (`shieldBroke` dos dois lados e `crits` de quem agiu) **antes** do retorno antecipado — sem isso a quebra ou o crítico de um passo sem entrada no log vazariam para o passo seguinte. Na arena, o herói (e o monstro, se tiver barreira) mostra o escudo com o valor (`ui.arena.barrier`, ex.: "Barreira 90") enquanto durar; o tipo da carta fica só como reserva para o passo da jogada sem `shield` (o teste antigo da Aura continua passando).

**Barreira quebrando:** no passo em que a barreira quebra, o lutador alvo treme com a animação `shieldbreak` (rachadura) e o selo "Barreira quebrada!" (`ui.arena.barrier_broken`) aparece sobre ele; a entrada fica marcada no log, no mini-log e na tela de Log (classe `break-line`, ciano).

**Crítico com efeito próprio:** `playCard` guarda os críticos da carta em `self.crits` (transitório do `Fighter`, fora do save) e `record()` marca `crit` no `Frame`. Na arena, o número de dano do passo crítico fica maior e dourado (`.float.crit`), com o selo "CRÍTICO!" (`ui.arena.crit`) e tremor mais forte (`crit-hit`/`critshake`) — distinto do dano normal. Só passos com a marca mostram o efeito.

**Chip sem confusão:** a passiva passa a ter o rótulo "Passiva" (nova chave `ui.arena.waifu_passive`, sempre ativa) e o selo de estado vira "Intervenção pronta" / "Intervenção usada" (`ui.arena.waifu_intervention_ready`/`_used`) — o que antes se lia como "+10% healing." + "Ready" agora se lê como passiva de um lado e estado da intervenção do outro. As chaves `ui.arena.waifu_ready`/`ui.arena.waifu_used` morrem.

**Waifu como carta:** no passo da intervenção, o destaque vira uma carta jogada (`.waifu-card-play` dentro do fundo escurecido `.waifu-spotlight`, que fica só como pano de fundo): retrato, nome e descrição da intervenção deslizando/virando no centro (animação `waifu-card-in`), com o passo durando 2× mais na tela como antes. Nada sem nenhuma companheira escolhida.

**Tela só do Log:** botão **Log** (`data-replay="log"`, nova chave `ui.arena.log`) na fileira de controles da batalha — e ao lado de Continuar quando a luta termina — abre a tela só do log (`.battle-log`): o histórico completo organizado por turno (T1, T2...), com intervenção (`waifu-line`), crítico (`crit-line`) e barreira quebrada (`break-line`) marcados. `playReplay()` (`src/main.ts`) pausa a reprodução enquanto a tela está aberta (espera 500 ms e recheca, sem avançar o passo nem recriar a tela e perder a rolagem); fechar volta com "Voltar à luta" (`ui.arena.log_close`). O mini-log continua resumido (3 últimas entradas), agora também com as marcas de crítico e quebra; o `<details>` do registro completo ao fim da luta também usa as mesmas classes.

**Sem mudança de mecânica:** dano, cura, barreira, crítico, deck, ouro/XP, gatilho/valores da intervenção, afinidade e save continuam iguais (só os campos opcionais novos no `Frame` — `shield?`, `shieldBroke?`, `crit?` — e o estado de UI `Replay.log?`, fora do save; os transitórios `crits?`/`shieldBroke?` no `Fighter` só vivem durante a simulação).

**i18n:** saldo +8 chaves por idioma (1097 → 1105, paridade mantida — 10 novas: `core.combat.shield_break` "A barreira de {name} quebrou!"/"The barrier of {name} broke!"/"¡La barrera de {name} se rompió!", `ui.arena.barrier`, `ui.arena.barrier_broken`, `ui.arena.crit`, `ui.arena.log`, `ui.arena.log_close`, `ui.arena.log_title`, `ui.arena.waifu_intervention_ready`, `ui.arena.waifu_intervention_used`, `ui.arena.waifu_passive"; menos as mortas `ui.arena.waifu_ready`/`ui.arena.waifu_used`; `data.*` segue 624; "Log" é idêntico em EN e entra no `EN_IDENTICAL`).

**Testes:** arquivo novo `src/core/batalha-ajustes.test.ts` (Aura com Resistência 3 grava `shield: [90, 0]` no `Frame` e a arena mostra "Barreira 90"; sem defesa, nenhum passo carrega barreira; quebra com Faísca Arcana marca o passo, entra no log e aparece na arena; crítico com Sorte 100 marca o passo e mostra CRÍTICO! em destaque; sem crítico, nenhuma marca; chip com "Passiva" e "Intervenção pronta"; intervenção como carta; tela de Log com os dois turnos e as marcas) e contagens fixas em `fase6.test.ts` 1097 → 1105 (mais `ui.arena.log` no `EN_IDENTICAL` e o histórico de contagens), com ajustes de redação no `batalha-polida.test.ts`.

**Testes e build NÃO executados nesta sessão** (implementação via conector GitHub, sem clone — `npm test` e `npm run build` não rodaram; validar num ambiente seguro antes do merge, junto com um playthrough renderizando a arena nos 3 idiomas, com e sem companheira).

**Arte:** sem arte nova nesta fase — `LOG_images.txt` sem alteração.

**Documentação (regra dos cinco arquivos):** GDD revisão 0.6.26 → 0.6.27 (tabela de revisões, bloco dos ajustes em §Batalhas, Estado do Projeto), CHANGELOG, GDD_GAPS.md, este log. `LOG_images.txt` sem alteração (sem arte nova).

**Status:** branch `feature/batalha-ajustes-0-6-27`, sem merge — aguardando validação (testes/build + playthrough) e decisão do Pablo para PR/merge.

## Avatar da criação centralizado no PC (GDD 0.6.27, sem revisão nova) (09/12/2026)

**Pedido do Pablo (print da criação no PC):** os 6 retratos da criação (Ren, Aiko, Sora, Malik, Amara, Noa) ficavam alinhados à esquerda dentro do card, com um vazio escuro à direita, em vez de centralizados.

**Causa (confirmada no código):** o retrato da criação não é filho direto do `.pick` — ele está dentro de `<button class="avatar-btn">` (passo 1 da criação, `src/ui/views.ts`). O CSS tinha `.avatar-btn{display:block;width:100%;padding:0;border:0;background:none}` e `.pick-grid.three .art.portrait{max-width:170px}` (desktop), então o `.art` ficava com 170 px de largura alinhado à esquerda, sem `margin:auto` e sem centralização. Nos outros lugares o `.art` é filho direto do `.pick` (flex, `align-items:center`) ou tem `margin:0 auto`, por isso centraliza. O nome e o botão "Conhecer o herói" já estavam certos — só o retrato estava torto.

**Correção mínima em `src/style.css`:** `.avatar-btn` passa a `display:flex;justify-content:center` — o retrato fica centralizado dentro do botão, com a mesma largura de antes (max-width 170 px no desktop). Sem mudança de tamanho, de texto, de save ou de mecânica.

**Testes e build NÃO executados nesta sessão** (implementação via conector GitHub, sem clone — `npm test` e `npm run build` não rodaram; validar num ambiente seguro antes do merge, junto com a conferência visual da criação no PC).

**Arte:** sem arte nova — `LOG_images.txt` sem alteração.

**Documentação:** CHANGELOG e este log. GDD sem alteração (só correção de CSS, sem revisão nova — segue 0.6.27).

**Status:** branch `fix/avatar-criacao-centralizado`, sem merge e sem PR — aguardando validação (testes/build + conferência visual da criação no PC) e decisão do Pablo para PR/merge.

## Itens finais: 55 itens, Kaelis, Zarik e emblema da marca (GDD 0.6.29) (09/12/2026)

**Pedido do Pablo:** gerar num único lote as 58 imagens restantes do LOG e enviar para a main ("Pode começar o lote de 58").

**O que foi feito:** as 58 últimas artes do `LOG_images.txt`, geradas a partir do PROMPT completo de cada ficha, em 5 sublotes (materiais 16, drops 13 + 13, consumíveis/talismãs/pacotes 13, cidades + emblema 3), com as artes já entregues como referência de estilo (Verena para Kaelis e Zarik; bênçãos e emblemas de rank para os itens). Formato: WebP qualidade 82 — 55 itens em 512x512, Kaelis e Zarik em 1600x900, emblema da marca em 512x512. O gerador entregou tudo em 1600x1600 (cidades em 2096x1184, emblema em 1600x1600) e cada arquivo foi ajustado para o tamanho exato com PIL e regravado em WebP 82.

**Integração (clone novo, base main `7d312fe`):** 58 arquivos em `public/art/`; registro em `src/data/art.ts` (`ART_READY`, 295 → 353 IDs, em ordem alfabética); `LOG_images.txt` regenerado com `bun scripts/art-log.ts` — **353 espaços, 353 entregues, 0 pendentes** (o LOG na main ainda marcava 253 pendentes porque não tinha sido regenerado após o merge das 195 cartas).

**Retrabalhos para fidelidade à ficha:** pacotes comerciais de Verena e Zarik vieram como baús abertos cheios de moedas — refeitos como caixotes fechados; Ébano Vulcânico veio como tigre/pantera (duas vezes) — refeito como tora negra com fissuras de brasa; Escama de Wyvern veio como balança de gelo — refeita como escama. Versões descartadas guardadas em `backup-v1/` no staging.

**Testes e build:** `npm test` com 424 passando e 6 falhando — os 6 são pré-existentes na main `7d312fe` (`src/core/batalha-polida.test.ts`: botão 2×, mini-log, rótulo da carta e brilho da barreira), confirmados rodando os testes no clone limpo antes da integração; `npm run build` OK.

**Arte:** 58 artes novas — `LOG_images.txt` sem pendências.

**Documentação:** GDD 0.6.29, CHANGELOG, GDD_GAPS, `LOG_images.txt` regenerado e este log. **Atenção — versão 0.6.28 pulada e renumerada:** a branch `feature/luta-continua` usava 0.6.28 quando este lote foi feito; no rebase sobre a main `17c906c` a luta contínua foi renumerada para **0.6.30** (este lote segue 0.6.29).

**Status:** tudo pronto localmente no clone `~/workspace/brave-isekai-itens-finais`, sem envio ao GitHub — aguardando o envio para a main, com o Pablo.
## Luta Contínua, Lotes 0 e 1: sem velocidade 2× e núcleo puro da luta (GDD 0.6.30) (09/12/2026)

**Pedido do Pablo:** depois do avatar, remover a velocidade 2× das batalhas e adicionar a luta contínua (Idle até 6 h lutando de forma automática, com os dados no IFA e nas notificações). Decisões do Pablo já aplicadas ao desenho: chefes fora da contínua (só manuais, com cooldown global de 12 h — lote futuro); sem parada em 30% de HP — a derrota segue o caminho existente (10% do ouro, HP 1, volta a Verena); a Waifu participa, mas sem afinidade na contínua; trabalho + luta ao mesmo tempo só com Clone (lote futuro). Plano completo em `workspace/brave-isekai-luta-continua/PLANO_LUTA_CONTINUA.md`.

**Lote 0 — a velocidade 2× sai da arena:** botão `data-replay="speed"` removido de `arena()` (`src/ui/views.ts`), junto com o estado `fastReplay` em `src/main.ts` (o ramo `d.replay === 'speed'` some; ficam `log` e `flee`), o campo `fast` do `Replay` (`bobPhase` passa a `(r.step * 1300) % 2600`) e as chaves `ui.arena.speed1`/`ui.arena.speed2` nos 3 idiomas. A reprodução passa a esperar sempre 1.300 ms por passo (×2 no passo da intervenção, como antes — isso é legibilidade, não velocidade). A luta continua pré-simulada; Fugir continua só encerrando a exibição.

**Lote 1 — núcleo puro da luta:** `fight()` em `src/core/combat.ts` é dividido em `resolveFight(c, monsterId, rng, posture, { grantAffinity })` — puro e determinístico: simula com `simulate()`, calcula ouro (`goldReward`), XP (com bônus de pergaminho), subida de nível (mesma conta de `addXp`, com restore de HP/Mana no novo máximo), drop (mesma chance e ordem de sorteios de antes), afinidade (+1 por vitória, teto 5, salvo com `grantAffinity: false`) e derrota (10% do ouro, HP 1, volta a Verena) — e devolve `FightResolution` com o `character` final e os descritores de notificações (`level.up`, `combat.death`, `combat.lowhp`) e transações (`wallet.victory`, `wallet.defeat_penalty`) na ordem de antes. `fight()` passa a só aplicar esses descritores (notificações via `notice()`, transações com o mesmo formato de `addGold`). Nenhum número muda: a ordem dos sorteios é a mesma (simulação, chance de drop, quantidade), e o `huntBlock` continua sendo a guarda de entrada. Ainda não há `idleFight`, Clone, IFA de luta nem cooldown de chefe — isso é dos lotes seguintes.

**i18n:** saldo −2 chaves por idioma (1105 → 1103, paridade mantida — só as mortas `ui.arena.speed1`/`speed2` saem; `data.*` segue 624).

**Testes:** arquivo novo `src/core/nucleo-luta.test.ts` (paridade `fight()` × `resolveFight()` com a mesma semente — mesmo personagem, resumo, log, frames, notificações e transações; determinismo com a mesma semente; pureza — a entrada não muda e o núcleo não notifica nem registra; drop com Riqueza e rng 0,8; level-up no nível 99 com restore de HP/Mana e descritor `level.up`; derrota contra o Dragão Vermelho Jovem com 10% do ouro, HP 1, Verena e só `combat.death`; afinidade +1 na manual com teto 5 e `grantAffinity: false` sem mudar o resto); `batalha-polida.test.ts` e `batalha-ajustes.test.ts` sem o botão/estado de velocidade; contagens fixas em `fase6.test.ts` 1105 → 1103.

**Testes e build NÃO executados nesta sessão** (implementação via conector GitHub, sem clone — `npm test` e `npm run build` não rodaram; validar num ambiente seguro antes do merge, junto com um playthrough renderizando a arena nos 3 idiomas, com e sem companheira).

**Arte:** sem arte nova — `LOG_images.txt` sem alteração.

**Documentação (regra dos cinco arquivos):** GDD revisão 0.6.27 → 0.6.30 (tabela de revisões, bloco dos lotes 0 e 1 em §Batalhas, resumo de combate sem o 2×), CHANGELOG, GDD_GAPS.md, este log. `LOG_images.txt` sem alteração (sem arte nova).

**Status:** branch `feature/luta-continua`, sem merge e sem PR — aguardando validação (testes/build + playthrough) e decisão do Pablo para PR/merge. Lotes 2 em diante (luta contínua, Clone, IFA, cooldown do chefe) ainda não implementados.

## Notas de arena — revanche, Estatísticas, mini-log fora e cartas lado a lado (GDD 0.6.30, sem revisão nova)

- Notas de arena (09/12/2026, pedido do Pablo, no mesmo update da Luta Contínua, Lotes 0 e 1), na branch `feature/luta-continua`, a partir da main `7d312fe`. Sem revisão nova do GDD (segue 0.6.30 — as notas entram no bloco 0.6.30 do GDD e no CHANGELOG; é o mesmo update, na mesma branch, sem mudança de mecânica).
- Nota 1 — revanche: na vitória da caça normal, o fim de luta mostra **Lutar novamente** e **Voltar a Caçar** (o antigo "Continuar" muda de rótulo nos 3 idiomas). `data-replay="again"` em `src/main.ts` refaz a luta pelo mesmo caminho da caçada manual (`hunt()`, mesma postura e deck salvos). A guarda vive em `rematchBlock()` (`src/core/combat.ts`): HP < 25%, sem deck, ou Mana abaixo da carta mais barata do deck → botão desabilitado com o motivo (a Mana usa a carta mais barata porque não há custo fixo de Mana por luta — com Mana 0 as cartas viram Golpe Exausto, então a revanche exige ao menos uma carta jogável; com carta de custo 0 no deck, Mana 0 não bloqueia). Contra chefe o botão nem aparece (`'boss'`) — o cooldown global de 12 h é do Lote 2 (TODO registrado no código e no plano). Exame e duelo também não têm revanche (`Replay.kind`).
- Nota 2 — Estatísticas: botão **Estatísticas** na arena (durante a luta e no fim) abre o comparativo jogador × oponente: dano causado/recebido, barreiras usadas e valor total absorvido, críticos, cartas jogadas, intervenções da Waifu e turnos. Tudo calculado dos `Frame`s por `fightStats()` (`src/core/combat.ts`) — dano é a perda bruta de HP (a cura não desconta dano); o `Frame` ganha `barriers` (totais acumulados: usadas, valor, absorvido), contados na origem sem mudar nenhum número de combate (`hurt()` soma o absorvido; `playCard` e a intervenção da Waifu contam as erguidas; a intervenção da Fenra conta como uma barreira só — só ela cria barreira; Brenna e Mina não criam). A reprodução pausa com as Estatísticas abertas, como com o Log.
- Nota 3 — mini-log fora: o mini-log (3 últimas entradas) sai da tela da luta e o CSS `.mini-log` é removido; o `<details>` do registro completo também sai da tela de fim de luta. O log continua acessível só na tela própria do Log, pelo botão **Log** (nada muda nele).
- Nota 4 — cartas lado a lado: durante a luta, a área de jogo mostra as cartas do turno lado a lado (jogador e oponente, com o verso quando o lado ainda não jogou) e uma faixa fixa **Últimas cartas** mostra a última carta de cada lado (nome + efeito). Só contam os passos já exibidos (`step`) — a faixa não revela a próxima jogada.
- i18n: saldo +16 chaves por idioma (1103 → 1119, paridade mantida — 17 novas, menos a morta `ui.arena.full_log`; `data.*` segue 624).
- Testes: arquivo novo `src/core/arena-notas.test.ts` (revanche, `fightStats`, tela de Estatísticas, cartas lado a lado); `batalha-polida.test.ts` (o teste do mini-log vira o teste da remoção); contagens em `fase6.test.ts` 1103 → 1119 (allowlist de ES atualizado).

**Testes e build NÃO executados nesta sessão** (implementação via conector GitHub, sem clone — `npm test` e `npm run build` não rodaram; validar num ambiente seguro antes do merge, junto com um playthrough renderizando a arena nos 3 idiomas, com e sem companheira).

**Arte:** sem arte nova — `LOG_images.txt` sem alteração.

**Documentação (regra dos cinco arquivos):** GDD segue 0.6.30 (bloco das notas em §Batalhas + linha da revisão), CHANGELOG, GDD_GAPS.md, este log. `LOG_images.txt` sem alteração (sem arte nova).

**Status:** branch `feature/luta-continua`, sem merge e sem PR — aguardando validação (testes/build + playthrough) e decisão do Pablo para PR/merge. Lotes 2 em diante (luta contínua, Clone, IFA, cooldown do chefe) ainda não implementados.

## Luta Contínua, Lote 2 — núcleo + cooldown do chefe (GDD 0.6.30, sem revisão nova)

- Lote 2 (09/12/2026, pedido do Pablo — "terminando, já pode seguir para o lote 2"), na branch `feature/luta-continua`, sobre o head `e6d0315` (Lotes 0 e 1 + notas de arena). Novo `src/core/fightIdle.ts`: `startContinuousFight` / `previewFight` / `progressFight` / `finishFight` / `settleFight`, no molde do trabalho idle — 1 luta por ciclo de 15 min, máx. 24 lutas em 6 h, contra um monstro comum, via o núcleo puro `resolveFight()` (Lote 1) com semente determinística (`startedAt`); fotografia de deck, postura, Waifu e HP/Mana/nível/XP no início. Paradas: derrota (caminho existente — 10% do ouro, HP 1, volta a Verena, uma única vez), Mana zerada, duração cumprida; sem parada em 30% de HP (decisão D3). Waifu participa (passiva + intervenção 1×/luta) sem afinidade (`grantAffinity: false`, D5). Contratos progridem como na manual (`recordKill` por vitória); resgatar continua manual. Guardas de uma atividade por vez: `startWork` recusa com luta ativa, `startContinuousFight` recusa com trabalho ativo; `huntBlock`, refeição/descanso (`main.ts`), consumo de item (`consumeItem`) e `travelBlock` olham os dois campos. `passTime()` encadeia `settleFight(progressFight(...))` ao lado do trabalho e `advanceTime()` liquida a luta no `deathAt` (ganhos vão para a herança).
- Cooldown global do chefe (regra nova, decisão D11 — não existia no código): `bossFoughtAt?: number` em `Character` (um só timestamp); `hunt()` trava todos os chefes por 12 h a partir do início da luta, ganhe ou perca, com erro `core.error.boss_cooldown` (tempo restante em `h:mm:ss`); o botão de todos os chefes na Caçar mostra o mesmo tempo restante (`ui.hunt.boss_cooldown`) e fica desabilitado; com o cooldown expirado, `rematchBlock()` libera a revanche contra chefe (resolve o TODO das notas de arena). `resolveFight()` ganha a opção `skipGuards` (só a partir da 2ª luta da sequência — dentro dela não há piso de HP) e `fight()` passa a aplicar os descritores via `applyFightResolution()` (mesma ordem de antes, sem mudar a luta manual).
- i18n: +8 chaves por idioma (1119 → 1127, paridade mantida — 7 `core.error.*` e `ui.hunt.boss_cooldown`; `data.*` segue 624).
- Testes: arquivo novo `src/core/luta-continua.test.ts` (guardas, 24 lutas em 6 h, determinismo/pureza do preview, derrota, Mana zerada, level-up com restore, Waifu sem afinidade, `progress`/`settle`/`finish`, guardas de uma atividade por vez, cooldown global com expiração e botão da Caçar, save v4, morte por idade); contagens em `fase6.test.ts` 1119 → 1127.

**Testes e build NÃO executados nesta sessão** (implementação via conector GitHub, sem clone — `npm test` e `npm run build` não rodaram; validar num ambiente seguro antes do merge, junto com um playthrough nos 3 idiomas).

**Arte:** sem arte nova — `LOG_images.txt` sem alteração.

**Documentação (regra dos cinco arquivos):** GDD segue 0.6.30 (linha da revisão + bloco do Lote 2 em §Batalhas), CHANGELOG, GDD_GAPS.md, este log. `LOG_images.txt` sem alteração (sem arte nova).

## Luta Contínua, Lote 2b — o Clone (GDD 0.6.30, sem revisão nova)

- Lote 2b (09/12/2026, pedido do Pablo — "terminando, já pode seguir para o lote 2 [...] e estando tudo pronto, com merge seguimos para o merge na Main"), na branch `feature/luta-continua`, sobre o head `b34aa7b8` (Lote 2). Novo `src/core/clone.ts`: `createClone` / `settleClonePreparing` / `settleClone`, com `CLONE_COSTS` por cidade (Verena 300 + 5× flor_de_orvalho + 5× minerio_de_cobre; Kaelis 1200 + 5× lotus_glacial + 5× minerio_de_mitril; Zarik 3000 + 5× orquidea_de_sangue + 5× minerio_de_orichalcum; sem selos), `CLONE_PREP_MS` (2 min) e `CLONE_DURATION_MS` (6 h). Criação só sem nenhuma ação em andamento (C4, decisão do Pablo): `cloneBlock()` devolve o motivo (clone ativo, em preparo, trabalhando, lutando) e o botão da Oficina fica desabilitado com ele; a cobrança segue o molde do `craft()` (ouro primeiro, depois os materiais, com as mesmas mensagens de erro) e o extrato ganha a chave `wallet.clone`. O preparo é em tempo real (`Date.now()`, como o trabalho): `settleClonePreparing` ativa o clone quando `readyAt` chega — sair da tela ou fechar o jogo não cancela — e emite a notificação `clone.ready` (categoria `guild`, prioridade 2, ação Cidade); as 6 h contam de `readyAt`. A fila de trabalho ganha o dono (`owner: 'hero' | 'clone'` no `IdleJob`, validado no `migrate()`): com o clone pronto, a próxima fila de trabalho já nasce como do clone; `startWork` e `startContinuousFight` recusam durante o preparo e aceitam a segunda fila só com o Clone ativo. A expiração (`settleClone`, encadeado no `passTime()`) encerra a fila do clone com o `finishWork()` normal — marcado como do Clone no parâmetro `owner` da notificação (a renderização do marcador no texto é do Lote 3) — e a luta do herói continua; sem fila, o clone some em silêncio. A derrota do herói não para o clone (a luta contínua aplica só a penalidade e o `idle` do clone sobrevive ao `finishFight`); a morte por idade (`advanceTime`) liquida as duas filas no `deathAt` e o clone morre junto (campos limpos no ramo da morte). UI na Oficina (`cloneSection`/`cloneTimer` em `src/ui/views.ts`, `#clone-timer` atualizado pelo `tick()` em `main.ts`, como o `#work-timer`): custo com contagens da bolsa, botão `data-action="create-clone"` (tratado em `main.ts`, com toast `ui.toast.clone_created`), contagem regressiva `02:00` → `00:00` com barra de progresso durante o preparo e o tempo restante (`h:mm:ss`) com o clone ativo.
- i18n: +13 chaves por idioma (1127 → 1140, paridade mantida — 2 `core.error.clone_*`, `clone.ready`, `wallet.clone`, 8 `ui.clone.*`, `ui.toast.clone_created`; `data.*` segue 624; "Clone" idêntico em EN, "Clon" em ES).
- Testes: arquivo novo `src/core/clone.test.ts` (tabela de custo, cobrança/preparo, segunda fila nos dois sentidos, preparo bloqueando início, expiração com e sem fila, derrota do herói sem parar o clone, morte por idade com as duas filas e a herança, save v4, Oficina com botão desabilitado/habilitado e contagem regressiva); contagens em `fase6.test.ts` 1127 → 1140.

**Testes e build NÃO executados nesta sessão** (implementação via conector GitHub, sem clone — `npm test` e `npm run build` não rodaram; validar num ambiente seguro antes do merge, junto com um playthrough nos 3 idiomas).

**Arte:** sem arte nova — `LOG_images.txt` sem alteração.

**Documentação (regra dos cinco arquivos):** GDD segue 0.6.30 (linha da revisão + bloco do Lote 2b em §Batalhas), CHANGELOG, GDD_GAPS.md, este log. `LOG_images.txt` sem alteração (sem arte nova). Sem revisão nova do GDD: o Lote 2b é parte da mesma feature e da mesma branch dos Lotes 0–2 — e a 0.6.29 já foi usada na main pelo lote final de imagens (head `17c906c`); a renumeração, se necessária, acontece no merge.

**Status:** branch `feature/luta-continua`, sem merge e sem PR — aguardando validação (testes/build + playthrough) e decisão do Pablo para PR/merge. Lotes 4 (calibração) e 5 (fechamento) ainda não implementados.

## Luta Contínua, Lote 3 — UI em Caçar, IFA e notificações (GDD 0.6.30, sem revisão nova)

- Lote 3 (09/12/2026, pedido do Pablo), na branch `feature/luta-continua`, sobre o head `42e088d` (Lote 2b). UI em Caçar (`src/ui/views.ts`, `src/main.ts`): o card do monstro vira `<article>` com os dois botões — **Lutar** e **Luta contínua** (só monstros comuns, `isContinuousFightTarget`; chefe continua sem botão durante o cooldown); o botão de luta contínua abre o painel de início (`fightSetupPanel`, com `UiState.fightTarget`) com o resumo por luta (`goldReward`/`xpReward`), a duração nas mesmas 5 opções do trabalho (padrão 6 h, `#fight-duration`) e o aviso de que não há parada de segurança; o início usa `fightStartBlock` (novo em `src/core/fightIdle.ts` — reúne as guardas: sem chefe/exame/duelo, sem outra atividade sem Clone, HP ≥ 25%, deck equipado, Mana suficiente para a carta mais barata) e o botão fica desabilitado com o motivo; com a sequência em andamento, o placar (`fightActivePanel` + `fightTimer`, `#fight-timer` atualizado pelo `tick()` em `main.ts`, como o `#work-timer`) mostra relógio, barra, próxima luta, lutas/vitórias, ouro, XP, HP/Mana e drops, com o botão **Encerrar luta contínua** (`data-action="stop-fight"` → `finishFight(c, Date.now(), true)`, com toast `ui.toast.fight_done`).
- IFA (`src/ui/ifa.ts`, reescrito para o duplo): `activityKeys` devolve as atividades ativas — `'work:' + profissão` e/ou `'fight:' + monstro`; cada atividade tem seu par balão/painel (`buildWorkPair`/`buildFightPair`, `data-key`, `toggleIfa(key?)`/`closeIfa`); o novo `ifaFightStatus` (monstro, lutas/vitórias, ouro, XP, drops, HP/Mana, tempo restante) alimenta o balão e o painel da luta, e o `tickFightPair` atualiza os dois pares a cada segundo. O aviso de parada projetada (`fightWarn`) estima, pela média das lutas até agora (Mana gasta por luta e HP perdido por luta), a luta em que a Mana acaba ou o HP acaba — e devolve o aviso mais próximo, com a hora e a luta projetadas (sem simular o futuro; `null` quando a parada projetada cai depois do fim da sequência).
- Notificações: `finishFight` passa a emitir a notificação final única da sequência (categoria `guild`, ação Caçar, prioridade 2 — 3 na exaustão; `NoticeAction` e o whitelist do `save.ts` ganham `'cacar'`): `fight.completed` (duração cumprida), `fight.stopped` (encerramento manual, `manual=true`), `fight.exhausted` (Mana zerada); na derrota, só a `combat.death` normal — sem `fight.defeated` duplicada (D7) — e o `finishFight` automático com a sequência em andamento não emite notificação final. O marcador "Clone" entra no texto da notificação do trabalho do clone (`noticeText` em `src/core/data-names.ts` prefixa `work.clone · ` quando `params.owner === 'clone'`; `resolveParams` ganha o caso `'drops'` — `"id:qty"` vira `"3× Gel de Slime · 1× Escama de Wyvern"`, ou `"nenhum"` sem drops) e a notificação da luta ganha o `<details>` com o resumo (`fight.details` — vitórias/derrotas/empates, ouro, XP, drops, HP e Mana). A notificação `clone.ready` já existe do Lote 2b e não foi duplicada.
- Correção do Lote 3: o `huntBlock` travava até a luta contínua com o clone trabalhando — agora é consciente do Clone (com o Clone ativo, a caça manual e a revanche são liberadas; sem clone, o trabalho do herói continua travando a caça), com um parâmetro `now` explícito para os testes.
- i18n: +26 chaves por idioma (1140 → 1166, paridade mantida — 3 `fight.*` de notificação final + `fight.details` e `fight.drops_none`, `work.clone`, `ui.action.hunt`, 8 `ui.hunt.fight_*`, 9 `ui.ifa.*` e 2 `ui.toast.fight_*`; `data.*` segue 624; "Clone" e "Drops" idênticos em EN, "Clon" e "Botín" em ES).
- Testes: arquivo novo `src/core/luta-continua-lote3.test.ts` (notificações finais — concluída, exausta, manual e derrota sem duplicar; guardas de início; `huntBlock` consciente do Clone; `activityKeys`/`ifaFightStatus`/`fightWarn`; `resolveParams` de drops e `noticeText` com o marcador Clone; renders da Caçar e do modal de notificações); o teste do botão do chefe em cooldown em `luta-continua.test.ts` atualizado para o card `<article>`; contagens em `fase6.test.ts` 1140 → 1166.

**Testes e build NÃO executados nesta sessão** (implementação via conector GitHub, sem clone — `npm test` e `npm run build` não rodaram; validar num ambiente seguro antes do merge, junto com um playthrough nos 3 idiomas).

**Arte:** sem arte nova — `LOG_images.txt` sem alteração.

**Documentação (regra dos cinco arquivos):** GDD segue 0.6.30 (linha da revisão + bloco do Lote 3 em §Batalhas), CHANGELOG, GDD_GAPS.md, este log. `LOG_images.txt` sem alteração (sem arte nova). Sem revisão nova do GDD: o Lote 3 é parte da mesma feature e da mesma branch dos Lotes 0–2b — e a 0.6.29 já foi usada na main pelo lote final de imagens (head `17c906c`); a renumeração, se necessária, acontece no merge.

**Status:** branch `feature/luta-continua`, sem merge e sem PR — aguardando validação (testes/build + playthrough) e decisão do Pablo para PR/merge. Lotes 4 (calibração) e 5 (fechamento) ainda não implementados.


## Luta Contínua, Lote 4 — calibração por simulação (GDD 0.6.30, sem revisão nova) — 09/12/2026

- Lote 4 — Calibração (pedido do Pablo, na branch `feature/luta-continua`, sobre o head `2ed2efe` — Lote 3): simulação da luta contínua e da economia do Clone, sem mudar nenhuma mecânica (dano, deck, curvas, cadência de 1 luta/15 min, paradas e guardas continuam as mesmas — a única constante que mudou foi a taxa do Clone, abaixo).
- Método: "herói típico" por faixa (classe Física, pontos livres divididos 60/25/15 entre Poder, Resistência e Sorte, deck de 20 cartas no molde do deck procedural do monstro — 2/3 ataques entre os 6 melhores por nível, 1/3 utilidades, sem Fumaça de Fuga — postura Equilibrado, sem Waifu, bênção Trabalhadora, 500 de ouro, XP zerado no nível), rodando 24 sequências de 6 h por cenário (5 faixas — Nv 10/30/50/70/90 — × monstro 10 níveis abaixo, do mesmo nível e 10 acima), pelo `previewFight` real (o mesmo caminho do jogo). As faixas são travadas em `src/core/luta-continua-calibracao.test.ts` (novo), com margens largas de propósito — o que os testes afirmam são as faixas e as invariantes estruturais, não um número exato.
- Taxa de vitória e lutas até parar: 10 níveis abaixo dura ~4–5 lutas e quase sempre vence (taxa ≥ 0,5); mesmo nível dura ~2–3 lutas (taxa ≥ 0,3); 10 acima dura ~1–2 lutas (taxa ≤ 0,95); a ordenação abaixo > mesmo nível > acima vale em lutas e em vitórias; nenhuma sequência do mesmo nível chega às 24 lutas a partir do Nv 50.
- Orçamento por luta (analítico, das cartas e das curvas): Mana por luta ~70 (Nv 10) → ~1050 (Nv 90) — a Mana permite ~9 lutas no Nv 10 e ~3 no Nv 90, segundo limitador no fim do jogo; dano sofrido por luta ~28% do HP (Nv 10) → ~49% (Nv 50+, mesmo nível) — o HP é o limitador principal, porque não há recuperação entre lutas nem parada em 30% (decisão D3).
- Ouro/XP por hora real: o teto da fórmula (4 lutas/hora × recompensa) nunca é alcançado; com a derrota e a penalidade de 10% do ouro incluídas, o rendimento líquido por janela de 6 h no mesmo nível fica em ~4–8% do teto (ex.: Nv 30 contra a Gárgula de Pedra: ~123 ouro e ~728 XP líquidos, contra o teto de 3072 ouro e 11640 XP) — a melhor estratégia da contínua é o monstro ~10 níveis abaixo, e a luta contínua é conveniência, não farm. A cadência de 4 lutas/hora real é travada em teste.
- Economia do Clone — o achado do lote: a renda do trabalho em 6 h (24 ciclos, Equilibrado, sem eventos nem bônus) é 180 ouro + 360 XP (Verena), 960 + 1080 (Kaelis) e 3780 + 2640 (Zarik) — medida também pelo `previewWork` (6 sementes, decisões seguras, dentro de ±40% da fórmula). Com a tabela do Lote 2b (300/1200/3000), o custo total em ouro (taxa + materiais ao valor de venda: 350/1360/3450) só se pagava em 11,7 h / 8,5 h / 5,5 h de renda do trabalho — em Verena e Kaelis o clone nunca se pagava em ouro dentro das 6 h de vida (a meta do plano era "~1 h da renda da segunda fila" para a taxa). Taxas novas em `CLONE_COSTS` (materiais 5+5 inalterados): Verena 50, Kaelis 350, Zarik 1500 — custo total 100/510/1950, payback ~3,1–3,3 h, metade da vida do clone; o resto é lucro em ouro, mais todo o XP e os itens da segunda fila. Testes do Clone atualizados em `clone.test.ts` (tabela, cobrança, falta de ouro, Kaelis/Zarik e morte por idade com a herança).
- i18n: sem chave nova (1166 por idioma, sem alteração); sem quebra de save; sem arte nova — `LOG_images.txt` sem alteração.

**Testes e build NÃO executados nesta sessão** (implementação via conector GitHub, sem clone — `npm test` e `npm run build` não rodaram; validar num ambiente seguro antes do merge, junto com um playthrough nos 3 idiomas; os números exatos da simulação são os que os testes afirmam — se a rodada divergir das faixas, ajustar as faixas, não o jogo).

**Documentação (regra dos cinco arquivos):** GDD segue 0.6.30 (linha da revisão + bloco do Lote 4 em §Batalhas), CHANGELOG, GDD_GAPS.md, este log. `LOG_images.txt` sem alteração (sem arte nova). Sem revisão nova do GDD: o Lote 4 é parte da mesma feature e da mesma branch dos Lotes 0–3 — e a 0.6.29 já foi usada na main pelo lote final de imagens (head `17c906c`); a renumeração, se necessária, acontece no merge.

**Status:** branch `feature/luta-continua`, sem merge e sem PR — aguardando validação (testes/build + playthrough) e decisão do Pablo para PR/merge. Lote 5 (fechamento) ainda não implementado.

## Luta Contínua, Lote 5: fechamento (GDD 0.6.30, sem revisão nova)

- Lote 5 — Fechamento e revisão final da branch (09/12/2026, na branch `feature/luta-continua`, sobre o head `0860965` — Lote 4): releitura completa da branch pelo conector (Lotes 0+1, notas de arena, Lote 2, Lote 2b Clone, Lote 3, Lote 4) e conferência de coerência. i18n: paridade verificada nos 3 idiomas — 1166 chaves por idioma, 0 falta/sobra, 0 placeholder divergente, `data.*` 624 (o único valor vazio é o intencional `data.recipe.talisman_luck_suffix` em EN, pré-existente desde 0.6.2); contagem conferida em `fase6.test.ts` (1166). Decisões do Pablo conferidas como aplicadas: 2× fora da arena; chefe fora da contínua + cooldown global de 12 h (`bossFoughtAt`, um só relógio); sem parada em 30% de HP na sequência; Waifu participa sem afinidade na contínua (`grantAffinity: false`); Clone com as taxas calibradas do Lote 4 (50/350/1500 + 5+5 coletáveis). Código conferido: `resolveFight`/`fightStats`/`rematchBlock` em `combat.ts` (sem `fastReplay`/`speed1`/`speed2`), `fightIdle.ts` (1 luta/ciclo, `grantAffinity: false`, sem parada em 30%), `clone.ts` (`CLONE_COSTS` 50/350/1500, preparo de 2 min), `ifa.ts` (atividade `fight:` + IFA duplo), `main.ts` (sem `fastReplay`, `settleFight`/`settleClone` encadeados), `types.ts` (`IdleFight`/`idleFight?`/`bossFoughtAt?`/`clone?`/`clonePreparing?`/`owner`). Nenhum TODO do plano ficou sem resolver ou sem registro (a única ocorrência de "TODO" nos arquivos lidos é um comentário histórico da D11). O rodapé de versão (Beta 0.7 · rev. 0.6.29) NÃO faz parte desta branch — está na branch separada `fix/versao-exibida` (`version.ts` desta branch só tem `VERSION = 'BETA 0.7'`).
- Correção do fechamento: o bullet do Clone em §Batalhas do GDD ainda listava as taxas antigas (300/1200/3000) — atualizado para as taxas calibradas do Lote 4 (50/350/1500 + 5+5 coletáveis); o resto dos docs já trazia as taxas novas (revisão 0.6.30, linha do Lote 4, CHANGELOG e GDD_GAPS).

**Rebase + renumeração feitos:** rebase sobre a main `17c906c` feito e GDD renumerado de 0.6.28 para **0.6.30** (a branch paralela `feature/waifus-novos-nomes` usa 0.6.30 localmente, sem push — ela será renumerada para 0.6.31 no rebase dela); o `LOG_images.txt` e o `ART_READY` da main foram mantidos (353/353 — a branch não toca arte). A branch paralela `feature/waifus-novos-nomes` (renomeação das Waifus, commit local `0ec53ab`) toca os mesmos arquivos (`combat.ts`, `save.ts`, `views.ts`, i18n, 5 docs) e não foi testada junto com esta — o merge das duas precisa de reconciliação manual. **Testes e build NÃO executados nesta sessão** (implementação via conector GitHub, sem clone — validar `npm test` e `npm run build` num ambiente seguro + playthrough nos 3 idiomas antes do merge).

**Status:** branch `feature/luta-continua`, sem merge e sem PR — fechamento concluído, aguardando validação (testes/build + playthrough) e o merge autorizado pelo Pablo para ele testar ao vivo.

## Luta Contínua — correções pós-rebase (GDD 0.6.30) (10/12/2026)

- Rebase sobre a main `17c906c` feito + GDD renumerado de 0.6.28 para 0.6.30 (commit `4aa9ece`; mensagem do commit das notas de arena limpa do trailer `# Conflicts:`; `LOG_images.txt`/`ART_READY` da main mantidos, 353/353).
- Primeira rodada de testes no clone: 44 falhas em 545 — todas de causa da branch (os testes nunca tinham rodado; a branch foi escrita via conector, sem clone), nenhuma do rebase (o diff de código entre `3539f5d` e o head rebased é só comentários 0.6.28 → 0.6.30). Correções no código: `previewFight` sem as filas vivas no simulado (`idle`/`idleFight` travavam a sequência); `finishFight` preserva a fila de trabalho do herói vivo (o trabalho do clone sobrevive à derrota e à expiração); XP do preview é o XP de verdade (Nv 100 → 0); `activityKey` de volta em `src/ui/ifa.ts` (compatibilidade com `rules.test.ts`); cartas do turno lado a lado também no fim da luta; `cards-i18n.test.ts` sem o `fast: true` (o Lote 0 tirou o campo do `Replay` e o `tsc` quebrava). Correções nos testes: extrato da Bênção inicial em `nucleo-luta.test.ts`; ID `mercenario_rival`; mensagem `no_deck` completa; ouro do Clone 950/855 (taxa do Lote 4, 50); `rematchBlock`/replay de chefe com cooldown. Resultado: `npm test` 544/545 (só a pré-existente `batalha-polida.test.ts`, rótulo IMG_CARD_*, que já falhava na main `7d312fe`); `npm run build` OK; i18n 1166/idioma; playthrough dirigido 18/18 em pt-BR/en/es (caça manual com/sem Waifu, contínua 6 h com IFA simples, derrota/exaustão, Clone com IFA duplo e expiração, chefe em cooldown 12 h, revanche, renders de Caçar/Oficina/arena; celular só conferência estática — viewport + layouts fluidos, sem navegador ao vivo nesta sessão).

**Documentação (regra dos cinco arquivos):** GDD 0.6.30 (regra do XP do preview no Nv 100 + validação), CHANGELOG, GDD_GAPS (título do bullet + nota do rebase) e este log. Sem arte nova (`LOG_images.txt` sem alteração).

**Status:** branch `feature/luta-continua`, sem merge e sem PR — pronta para PR + merge autorizado pelo Pablo, para ele testar ao vivo.

## Redesign do card da luta contínua (GDD 0.6.31) (10/12/2026)

- Patch enviado pelo Pablo (`card-luta-continua_0_gpkf.patch`): novo visual do card ativo — anel de progresso, foto/nome do monstro com ponto 'ao vivo', tiles e drops em chips, encerrar em `ghost danger` largura total. Revisado contra a main antes de aplicar: `panel` já aceita o 4º argumento (classe), `icon` aceita classe, `art` aceita `showId=false`; o patch aplica limpo.
- Adaptações da Lume: painel de início na mesma linguagem (foto/nome, nível/espécie/elemento, Ouro/XP por luta em tiles, aviso em `warning`, título `ui.hunt.fight_continuous` — `fight_setup_title` fica sem uso); botão de parar o trabalho alinhado ao mesmo `ghost danger` largura total; responsivo (celular ≤560px: anel 180px, relógio 28px, tiles menores; PC ≥861px: anel 240px, relógio 38px); regra duplicada `.fc-who b` unificada.
- Testes: 545/545 passando, build OK. O teste do painel de início (`luta-continua-lote3.test.ts`) atualizado para o novo título/cabeçalho/tiles. Sem chave i18n nova (1166/idioma); sem arte nova; sem quebra de save.

**Documentação (regra dos cinco arquivos):** GDD 0.6.31, CHANGELOG, GDD_GAPS (bullet da luta contínua + renumeração das Waifus para 0.6.32) e este log. Sem arte nova (`LOG_images.txt` sem alteração).

**Status:** branch `feature/card-luta-continua-design`, sem merge e sem PR — pronta para PR + merge autorizado pelo Pablo, para ele testar ao vivo.

## Renomeação das Waifus: novos nomes, classes, lore e retratos (GDD 0.6.32) (09/12/2026)

**Pedido do Pablo:** ele enviou as 6 imagens novas das Waifus (com nomes, classes e personalidades) e pediu para completar benefícios, desbloqueios e o resto — com um banner de lore dedicado como o da carta da Deusa e um efeito de clique na imagem da Waifu. Aprovou o pacote ("Aprovado, pode preparar a troca no jogo") e liberou o trabalho neste clone ("Pode seguir com esse clone").

**O que foi feito (branch `feature/waifus-novos-nomes`, a partir da main `f08f406` (redesign do card da luta contínua, GDD 0.6.31), por rebase):**

- **Renomeação:** os 6 IDs antigos passam para os novos — `elena`→`mina`, `ignis_lia`→`fenra`, `sylphie`→`kassia`, `morgana`→`elara`, `freya`→`elowen`, `kaelen`→`brenna` (`WaifuId` e `WAIFUS` em `src/core/waifus.ts`; `WAIFU_ID_MAP` guarda o mapa antigo→novo). Idade e cidade de cada slot não mudam; o desbloqueio da Elowen mudou depois (nível 36 → Rank F, decisões das flags, 10/12/2026): Mina 19, Verena, Rank F; Fenra 21, Verena, Rank D; Kassia 22, Kaelis, nível 36; Elara 26, Zarik, nível 71 + Rank A; Elowen 23, Kaelis, Rank F; Brenna 25, Zarik, nível 71 + Rank A. A ordem de exibição passa a ser a ordem de desbloqueio (mina, elowen, fenra, kassia, elara, brenna).
- **Classes, passivas e intervenções (valores [PROV], só mecânicas existentes):** Mina Renegada (+5 de Sorte; a cada 3 turnos, dano Nv×6,0 + Poder×7,0 e destrói 50% da barreira atual do alvo — Sabotagem); Fenra Física (+5% de dano; a cada 6 turnos, dano Nv×9,6 + Poder×10,8 e barreira física Nv×6,4 + Resistência×8,4 para o herói — Guarda da Matilha); Kassia Renegada (+10% de dano crítico, via `critDamageBonus`; a cada 8 turnos, destrói 100% das barreiras do alvo e dano Nv×11,2 + Poder×12); Elara Mágica (+5% de dano; a cada 7 turnos, dano mágico Nv×9,6 + Poder×10,8 e Queimadura Nv×1,6/turno por 3 turnos); Elowen Abençoada (+10% de cura; a cada 6 turnos com HP < 30%, cura 25% do HP máx e purifica todos os efeitos negativos); Brenna Física (+5% de Poder; a cada 4 turnos, dano mágico de Terra Nv×7,6 + Poder×9 e −20% de Poder do alvo por 2 turnos). A antiga regeneração da Sylphie (HoT, `core.combat.waifu_hot`) sai; o gatilho de HP < 30% passa da antiga Elena para a Elowen (que agora só age nos turnos múltiplos de 6); a tabela de dano da intervenção em `src/core/combat.ts` (`WAIFU_DAMAGE`, `WAIFU_BARRIER`) e o `triggerWaifu` foram reescritos para os novos IDs — a barreira da Fenra é só física (`WAIFU_BARRIER` só tem a Fenra) e as chaves novas de log são `core.combat.waifu_guard` e `core.combat.waifu_barrier_break` (Sabotagem da Mina, decisões das flags); `waifu_weaken` não menciona mais barreira e ficou só na Brenna. A regra dos elementos não muda: as Waifus continuam sem elemento, só classe — o campo `element` segue como legado interno (mina luz, fenra fogo, kassia vento, elara escuridão, elowen água, brenna terra), sem exibição e sem uso no cálculo; as descrições de dano ("dano mágico de Terra" etc.) descrevem o ataque, não a Waifu.
- **Migração de save (sem quebra):** `migrate()` em `src/core/save.ts` passa `c.waifu` e as chaves de afinidade pelo `WAIFU_ID_MAP` antes de validar; IDs desconhecidos são descartados. A afinidade antiga em estrelas (`waifuAffinity`, 1–5) vira pontos do patamar (1→0, 2→500, 3→2.000, 4→5.000, 5→10.000) no mapa novo `waifuAffinityPoints` (0.6.32, afinidade por pontos); a versão do save segue 4. Teste em `src/core/waifus.test.ts` prova a migração (ativa `elena`→`mina`, afinidade `{elena: 3, kaelen: 5, freya: 2}` → pontos `{mina: 2000, brenna: 10000, elowen: 500}`).
- **Banner de lore da Waifu:** botão "Conhecer" (`ui.hero.waifu_meet`) em cada card da aba Companheira — e o retrato grande — abre um modal (`data-modal="waifu:<id>"`, `modalView` em `src/ui/views.ts`) no mesmo padrão da carta da Deusa: retrato grande, nome + título, chips de classe · cidade · desbloqueio, lore exclusiva (2 parágrafos), passiva + intervenção, afinidade em corações e botão "Escolher como companheira" / "Remover" (ou o requisito, se bloqueada). Fecha só pelo × e pelo Escape, como o modal da Deusa. Helpers novos em `src/core/data-names.ts` (`waifuTitle`, `waifuLore`, `waifuLine`).
- **Efeito de clique no retrato:** o retrato na tela da Companheira virou um botão (`data-waifu-say="<id>"`); o clique levanta o card (escala 1,03), pulsa um brilho na cor da classe (Física dourado/vermelho, Mágica azul, Renegada roxo, Abençoada dourado claro), flutua 3 faíscas (✦) e mostra uma das 3 falas da Waifu num balão de fala (`ui.waifuSay` em `UiState`, `d.waifuSay` em `src/main.ts`, com pausa de 1,5 s entre cliques). Sem custo, sem afinidade e sem efeito em combate. Na arena, o chip da companheira virou botão e o toque mostra só a fala como toast. CSS em `src/style.css` (`.waifu-art-btn`, `.waifu-card.cheer`, `.waifu-say`, `.waifu-sparkles`, animações `waifu-say-in`/`spark-float`), respeitando `prefers-reduced-motion`.
- **Retratos:** os 6 retratos antigos saem de `public/art/` e entram os 6 novos (`IMG_WAIFU_MINA/FENRA/KASSIA/ELARA/ELOWEN/BRENNA.webp`, 768x1024, WebP 80%), registrados em `src/data/art.ts` (`ART_READY`) e `src/data/art-slots.ts`; fichas em `scripts/art-specs-world.txt` atualizadas; `LOG_images.txt` regenerado com `bun scripts/art-log.ts` — **353 espaços, 353 entregues, 0 pendentes**.
- **i18n:** saldo +40 chaves por idioma (1166 → 1206; `data.*` 624 → 660) — por Waifu, título, lore (2 parágrafos) e 3 falas de clique, nos 3 idiomas; saem `core.combat.waifu_hot` e `core.combat.waifu_barrier`; entram `core.combat.waifu_guard`, `core.combat.waifu_barrier_break` (log da Sabotagem da Mina, decisões das flags), `ui.hero.waifu_meet`, `ui.arena.waifu_intervention_in.one`/`.other` (contagem do chip, ritmo novo) e `ui.hero.waifu_affinity_progress`/`ui.hero.waifu_affinity_max` (progresso em pontos e máximo, afinidade por pontos); sai a morta `ui.arena.waifu_intervention_used`. Paridade mantida, sem vazamento de PT em EN/ES (varreduras do `fase6.test.ts` e do `data-names.test.ts` passam).
- **Testes:** `src/core/waifus.test.ts` reescrito (catálogo, desbloqueios, escolha/afinidade, passivas, intervenções com valores calculados, migração, i18n/UI, banner de lore e efeito de clique); contagens atualizadas em `data-names.test.ts` (660 `data.*`) e `fase6.test.ts` (1206 chaves); `preparacao.test.ts` passou a usar a Elara como Waifu de Queimadura; um teste do `batalha-polida.test.ts` passou a usar a Elowen no gatilho de HP < 30% (antes era a Elena — a Elowen agora intervém a cada 6 turnos com HP < 30%). Total: **562 passando** (545 da main `f08f406` + 8 novos da renomeação + 2 novos das decisões das flags + 3 novos do ritmo + 4 novos da afinidade por pontos); `npm run build` OK.

**Decisões das flags do Pablo (10/12/2026):** (1) o harém aceita todas as raças — Fenra beastkin e Elowen elfa ficam; a regra antiga de Waifus só humanas está substituída ("o jogo fica mais divertido dessa forma"). (2) Elowen desbloqueia no Rank F junto com a Mina — o jogador escolhe entre as duas desde o início, o que traz mais tática ao Deck. (3) A Mina destrói 50% da barreira atual do alvo em vez de reduzir Poder — a Brenna mantém o −20% de Poder por 2 turnos. Implementado na mesma branch (ver Renomeação acima).

**Novo ritmo das intervenções (10/12/2026, decisão do Pablo):** fim da regra 1x por luta — a companheira intervém repetidas vezes, a cada N turnos conforme o poder/efeito da intervenção: Mina 3, Brenna 4, Fenra 6, Elowen 6 (só com HP < 30% no turno do intervalo), Elara 7, Kassia 8; a primeira é no turno do intervalo. O campo `trigger` ('lowHp' | 'turn8') vira `interval` por Waifu em `src/core/waifus.ts` (`lowHp` só na Elowen); `triggerWaifu` em `src/core/combat.ts` passa a devolver se agiu no turno (o `Frame` é marcado a partir disso) e a trava `waifuUsed` sai; o chip da arena mostra 'Pronta' no turno da ação e 'em N turnos' nos outros (chaves novas `ui.arena.waifu_intervention_in.one`/`.other`, com plural; sai a morta `ui.arena.waifu_intervention_used`); o destaque da intervenção continua durando o dobro (2x) a cada vez que ela age. A afinidade continua escalando só os valores, não o intervalo. A luta contínua herda o ritmo automaticamente (mesmo `fight()`), sem mudança própria. Valores [PROV] — calibrar por simulação depois; é um fortalecimento das companheiras (mais intervenções por luta). Testes: o bloco de intervenção em `waifus.test.ts` foi reescrito (lutas-tanque de 50 turnos com contagens exatas por intervalo, Elowen repetindo só com HP baixo e sem repetir no 12 quando a cura a tira de perigo, afinidade escalando a cura), `preparacao.test.ts` atualizado para 7 intervenções da Elara (dano 7×300 + Queimadura 20 ticks = 2740; HP final do alvo 97260) e os testes do chip em `batalha-polida.test.ts` e `batalha-ajustes.test.ts` atualizados para a contagem (2 novos: 'Pronta' no turno do intervalo e Elowen sem 'Pronta' com HP alto).

**Afinidade por pontos (10/12/2026, decisão do Pablo):** fim do +1 estrela por vitória — a afinidade era rápida demais (4 vitórias davam 5 estrelas). Agora é por pontos: +10 pontos por vitória manual com a Waifu equipada (a luta contínua não dá pontos, como antes); a estrela é derivada dos pontos acumulados por Waifu — 2 estrelas 500 pontos (50 vitórias), 3 estrelas 2.000 (200), 4 estrelas 5.000 (500), 5 estrelas 10.000 (1.000 vitórias). A escala da intervenção continua ×(1 + 0,05 × (afinidade − 1)) sobre a estrela derivada, e a skin cosmética continua no nível 5. O mapa antigo `waifuAffinity` (estrelas) sai — o novo é `waifuAffinityPoints` (`src/core/types.ts`, `src/core/waifus.ts`: `affinityPointsOf`, `affinityOf` derivada, `affinityProgress`, constantes `AFFINITY_POINTS_PER_WIN`/`AFFINITY_MAX_POINTS`/`AFFINITY_THRESHOLDS`); o ganho em `src/core/combat.ts` vira +10 pontos com teto 10.000; a migração em `src/core/save.ts` converte as estrelas antigas para os pontos do patamar (1→0, 2→500, 3→2.000, 4→5.000, 5→10.000), compondo com a migração de IDs antigos (elena 5 estrelas vira mina 10.000 pontos). O card da companheira (Deck e resumo do Herói) e o banner de lore passam a mostrar o progresso em pontos até a próxima estrela ("1.250 / 2.000 pontos para 3 estrelas", helper `waifuAffinityText` em `src/ui/views.ts`, chaves novas `ui.hero.waifu_affinity_progress` e `ui.hero.waifu_affinity_max` nos 3 idiomas) e "Afinidade máxima" na 5ª estrela. Os presentes (futuro, a criar pelo Pablo) darão pontos diretos nesse mesmo contador — não implementados agora, só o gancho. Testes: blocos de afinidade reescritos em `waifus.test.ts` (patamares exatos, teto, acúmulo, migração de estrelas, exibição do progresso nos 3 idiomas) e em `nucleo-luta.test.ts`/`luta-continua.test.ts` (D5: manual +10, contínua sem pontos); contagens em `fase6.test.ts` 1204 → 1206.

**Rebase sobre a main `0156ee5` feito (10/12/2026):** a luta contínua já estava mergeada (PR #34, main `5b1e4e2`) com a correção do teste (PR #35, main `0156ee5`); os conflitos do rebase foram reconciliados manualmente (`combat.ts` — barreira da Fenra só física, com a contagem de barreiras das Estatísticas da arena preservada; `save.ts` — migração de IDs + `idleFight`/Clone; `views.ts` — `Replay` com revanche/Estatísticas + `waifuSay`; i18n 1166 → 1202 chaves/idioma; 5 docs com a renomeação renumerada para 0.6.31); a renomeação e a luta contínua foram testadas juntas neste rebase (ver Testes acima).

**Rebase sobre a main `f08f406` feito (10/12/2026):** o redesign do card já estava mergeado (PR #36, main `f08f406`, GDD 0.6.31); conflitos só nos 3 docs (CHANGELOG, GDD_GAPS e dev log); código mesclou sem conflito; 5 docs com a renomeação renumerada para 0.6.32; a renomeação e o card redesenhado foram testados juntos neste rebase (ver Testes acima).

**Documentação:** GDD 0.6.32 (cabeçalho, histórico, seção da companheira atualizada para os novos nomes/passivas/intervenções e bloco novo da renomeação), CHANGELOG, GDD_GAPS, `LOG_images.txt` regenerado e este log.

**Status:** branch `feature/waifus-novos-nomes`, sem merge e sem PR — rebase sobre a main `f08f406` feito (10/12/2026), GDD renumerado 0.6.31 → 0.6.32; as 3 flags decididas pelo Pablo (10/12/2026), o novo ritmo das intervenções (10/12/2026) e a afinidade por pontos (10/12/2026) implementados na branch; aguardando o envio ao GitHub (o push fica para depois, com o Pablo) e a decisão dele sobre PR/merge.

## ⏳ Beta 0.7 — Caçar em telas divididas (GDD 0.6.33) (10/12/2026)

- Pedido do Pablo (10/12/2026): após analisar a tela de Caçar no celular e rejeitar o primeiro protótipo (só a grade adaptada — "não ficou bom visualmente"), ele aprovou o protótipo "Caçar em Telas" ("Gostei, implementa no jogo") — novas telas, conteúdo separado, limpo e polido. Implementação na branch `feature/cacar-telas-divididas`, a partir da main `50535965` (GDD 0.6.32, Waifus renomeadas mergeadas via PR #37).
- Fluxo novo: (1) lista de regiões — as 9 regiões agrupadas por cidade (Verena/Kaelis/Zarik), card com banner, nome, faixa de nível, nº de monstros e selo de bloqueio; região bloqueada abre em prévia (arte visível, selo de nível, botões desabilitados). (2) Monstros da região — só os daquela região, cards horizontais no celular (≤560px), 2 colunas no tablet, 3 no PC, botões Lutar/Luta contínua alinhados na base; sem postura. (3) Preparação em tela cheia (não pop-up) — reconhecimento (espécie, elemento, fraqueza, tendência do deck, drop), modo única/contínua, duração da contínua (mesmas 5 do trabalho, padrão 6 h), postura (as 3, mesma fonte do save), presets de deck (os 3, mesma fonte) e companheira (Nenhuma + 6, com passiva/intervenção da ativa), botão fixo Continuar. Confirmação com o resumo (alvo, região, modo/duração, postura, deck N/20, companheira) e o botão que entra na arena.
- Código: `huntView` vira despachante (`huntRegionsView`/`huntRegionView`/`huntPrepView`/`huntConfirmView` + `prepCompanionPicker` em `src/ui/views.ts`; `regionLock` exportada — viagem por cidade + nível min−1; `fightSetupPanel` removido; `deckPresetPanel` extraído do `deckView` e reutilizado); `UiState` ganha `huntRegion`/`huntPrep`/`huntConfirm` (estado de UI, fora do save) e `fightTarget` sai; `src/main.ts` ganha `goToHuntHome`/`beginFight` e os handlers `d.huntRegion`/`d.huntBack`/`d.prepMonster`/`d.prepMode`/`d.prepContinue`/`d.prepBack`/`confirm-fight` (a duração é guardada no estado da preparação no `change` de `#fight-duration`, porque o formulário some na confirmação); `src/style.css` ganha a seção "Caçar em telas (0.6.33)" (`.city-group`, `.regions`, `.region-card`, `.prep-cta` sticky, `.prep-waifus`, etc., só tokens dos 3 temas). Sem mudança de mecânica, sem quebra de save, sem arte nova.
- Sobreposição anotada: a aba Preparação do Deck continua existindo e funcionando (mesmos presets, mesma fonte `c.deckPresets`) — a preparação da Caçar é o segundo lugar onde se escolhem postura/presets/companheira; a aba não foi removida para não quebrar o fluxo existente.
- i18n: +18 chaves `ui.hunt.*` nos 3 idiomas (1206 → 1224, paridade mantida; allowlist de `fase6.test.ts` atualizada — `ui.hunt.scout_drop` em EN, `ui.hunt.prep_continue`/`prep_deck_cards`/`prep_mode` em ES).
- Testes: arquivo novo `src/core/cacar-telas.test.ts` (17 testes: `regionLock`, telas 1–3, confirmação, i18n) + 1 teste novo de confirmação em `luta-continua-lote3.test.ts`; testes atualizados em `luta-continua.test.ts`, `preparacao.test.ts`, `en-playthrough.test.ts`, `es-playthrough.test.ts` e contagens em `fase6.test.ts` (1206 → 1224). Total: **580 passando** (562 da main `50535965` + 18 novos); `npm run build` OK.

**Documentação:** GDD 0.6.33 (cabeçalho, histórico, bloco novo da Caçar em telas), CHANGELOG, GDD_GAPS, `LOG_images.txt` sem alteração (sem arte nova) e este log.

**Status:** branch `feature/cacar-telas-divididas`, sem merge e sem PR — implementação completa (10/12/2026), aguardando o envio ao GitHub (o push fica para depois, com o Pablo) e a decisão dele sobre PR/merge. Teste ao vivo no jogo (incl. visual em celular) fica para o Pablo, como nos itens anteriores.

## Versão do GDD no rodapé e na topbar (GDD 0.6.34) (10/12/2026)

**Pedido do Pablo:** mostrar sempre a versão do GDD ("mostre sempre a versão do GDD") — depois, ao ver que o rodapé do jogo não mostrava a revisão, ele pediu o merge que faltava ("Faz o Merge que faltou"). A branch `fix/versao-exibida` (commit `03911fd`, 09/12/2026) tinha só o rodapé, com a revisão 0.6.29, e nunca tinha sido testada, enviada ou mergeada.

**O que foi feito:** rebase da branch sobre a main `b0d4e67d` (Caçar em telas mergeada, GDD 0.6.33) — conflitos só nos dois docs (CHANGELOG e este log), resolvidos mantendo o conteúdo da main e reescrevendo as entradas para 0.6.34; código (`version.ts`, `views.ts`, i18n) mesclou sem conflito. Revisão atualizada 0.6.29 → 0.6.34 (`GDD_REVISION` em `src/core/version.ts`, com comentário de que deve ser atualizada junto com o cabeçalho do GDD a cada revisão nova). O rodapé passa a exibir "Brave Isekai RPG · BETA 0.7 · rev. 0.6.34 · Progresso salvo neste navegador" nos 3 idiomas (chave `ui.footer`, já com `{revision}`). **Novo:** a topbar também exibe a revisão — "BETA 0.7 · rev. 0.6.34" ao lado do nome do jogo (`src/ui/views.ts`, `<small>` da marca, com o "BETA 0.7 · " num span `.topbar-ver`); no celular (≤560px) o nome do jogo e o "BETA 0.7 · " somem (CSS `.brand span:last-child b` e `.brand .topbar-ver`), ficando só "rev. 0.6.34" ao lado do emblema, para caber — antes, o celular escondia o texto inteiro da marca. `white-space:nowrap` no `.brand small` para a versão não quebrar de linha.

**O que não muda:** `VERSION` continua `'BETA 0.7'`; título, manifest, `package.json` e cache do `sw.js` não mudam. Sem mudança de save ou de mecânica; nenhuma chave i18n criada ou removida (1224 por idioma, paridade mantida — "rev." é igual nos 3 idiomas).

**Testes:** arquivo novo `src/core/versao-exibida.test.ts` (3 testes: constantes `VERSION`/`GDD_REVISION`, rodapé com a revisão nos 3 idiomas por render, topbar com a revisão e o span `.topbar-ver` nos 3 idiomas). Total: **583 passando** (580 da main `b0d4e67d` + 3 novos); `npm run build` OK.

**Arte:** sem arte nova — `LOG_images.txt` sem alteração.

**Documentação:** GDD 0.6.34 (cabeçalho, histórico, bloco novo da versão exibida), CHANGELOG, GDD_GAPS, este log. `LOG_images.txt` sem alteração (sem arte nova).

**Atenção — colisão de revisão:** a branch do logo (`feature/logo-brave-isekai`, não mergeada) também usa 0.6.34 nos docs dela — ela precisa ser renumerada para 0.6.35 no merge dela. **Resolvido em 0.6.39.** **Resolvido em 0.6.37.**

**Status:** branch `fix/versao-exibida`, sem merge e sem PR — rebase + atualização + topbar feitos (10/12/2026), aguardando o envio ao GitHub (o push fica para depois, com o Pablo) e o merge autorizado por ele. Teste ao vivo no jogo (incl. visual do rodapé e da topbar no celular, nos 3 idiomas) fica para o Pablo, como nos itens anteriores.

## Skins das Waifus + correção do retrato da Companheira (GDD 0.6.36) (10/12/2026)

**Pedido do Pablo:** corrigir o bug do retrato ("A tela Waifu bugou!") e criar o sistema de Skins, com telas divididas como na Caçar. Ele escolheu protótipo primeiro ("Faz o protótipo primeiro"); o protótipo "Companheiras e Skins" foi entregue e aprovado, e ele autorizou implementar e fazer o merge ("Pode implementar e fazer o merge no jogo!"). Regras dele: a skin muda SÓ a imagem (nada de passiva/intervenção/afinidade); cada skin, incluindo a Padrão, tem uma mini lore ligada à aparência; desbloqueio por missões dadas pelas NPCs delas na tela Guilda › Pessoas na Guilda; a dificuldade da missão varia por skin.

**Protótipo (antes da implementação):** artefato "Brave Isekai — Companheiras e Skins (Protótipo)" — lista das 6 com retrato grande, detalhe da Waifu com fileira de skins, Guilda › Pessoas na Guilda com Mina e Elowen como NPCs e as 6 missões, simulação aceitar–concluir–desbloquear–equipar; 3 temas, celular/PC. As mini lores e missões do protótipo entram no jogo como escritas, aprovadas sem mudanças.

**O bug:** na aba Companheira do Deck, os retratos das 6 Waifus apareciam como miniaturas minúsculas no canto do card, com o cadeado grande ao lado — reproduzido no jogo ao vivo numa carga limpa, nas 6 (não era cache do celular do Pablo). Causa: a PR #37 (0.6.32) embrulhou o retrato num `<button class="waifu-art-btn">` para o efeito de clique, mas a classe não tem `width:100%` (os outros dois botões com o mesmo padrão — `.avatar-btn` e `button.waifu-chip` — têm). Correção: só essa linha em `src/style.css`, com comentário marcando a correção.

**O que foi feito (branch `feature/waifus-skins`, a partir da main `7d7ca93` — versão do GDD mergeada, GDD 0.6.34; a base mudou durante o trabalho porque o Pablo fez um commit direto na main trocando as imagens da Deusa, ver Atenção abaixo):**

- **Sistema de Skins (`src/core/skins.ts`, novo):** `SKINS` (Mina 4, Elowen 4, as outras 4 só a Padrão), `SKIN_MISSIONS` (6), `skinArtId`/`waifuSkinOf`/`waifuSkinArtId`, `isSkinUnlocked`/`equipSkin`, `acceptSkinMission`/`completeSkinMission`/`skinMissionProgress`/`isSkinMissionAccepted`, `recordSkinProgress` e os validadores de save `validWaifuSkins`/`validWaifuSkin`/`validWaifuMissions`. Catálogo: Mina Padrão / Coelha para Dormir / Samurai / Verão 2026; Elowen Padrão / Cyberpunk Neon / Natal 2026 / Verão 2026.
- **Missões e o mapeamento dos objetivos:** o texto exibido é literal do protótipo, mas os objetivos narrativos (recolher ervas/conchas/flores, entregar presentes, chefes nomeados que não existem) são mapeados para algo contável que já existe — Fácil = 3 vitórias manuais com ela equipada; Média = 3 vitórias manuais com ela equipada na região da missão (Mina Verão → Campos Esmeralda `submap_01_emerald_fields`; Elowen Natal → Bosque das Sombras `submap_02_whisper_woods`); Difícil = 1 chefe derrotado com ela equipada (os chefes nomeados "Espadachim Carmesim" e "Guardião de Luz Verde" não existem como monstros — o objetivo contável é derrotar um chefe qualquer com ela). A luta contínua não conta (mesma regra da afinidade, D5): só a vitória manual (`guild.hunt()`) chama `recordSkinProgress()`. Aceitar exige a Waifu desbloqueada; concluir com o objetivo cumprido desbloqueia a skin e tira a missão do mapa.
- **Telas (`src/ui/views.ts` + `src/main.ts`):** `waifuSelectPanel` vira o detalhe quando `ui.waifuDetail` está setado; `waifuDetailView` (retrato grande da skin em pré-visualização — clicável, com o efeito de clique —, mini lore da skin, passiva, intervenção, afinidade por pontos, fileira de skins com pré-visualizar/equipar e o botão "Ver missão na Guilda ›" na bloqueada); `guildView` ganha as abas Quadro de Contratos / Pessoas na Guilda (`UiState.guildTab`) e `guildPeopleView` (NPCs Mina e Elowen com falas + as 6 missões com dificuldade, texto, recompensa, progresso e botões). O card da lista mostra a skin equipada no rodapé e ganha o botão "Detalhe"; o seletor da preparação, o chip da arena, a intervenção e o banner de lore usam a arte da skin equipada (`Replay.waifuSkin`, definido no início da luta e na revanche). Handlers novos: `data-guild-tab`, `data-waifu-detail`, `data-waifu-detail-back`, `data-skin-preview`, `data-skin-equip`, `data-skin-mission-accept`, `data-skin-mission-complete`, `data-skin-view` (abre o detalhe já na skin) e os toasts de escolher/remover companheira.
- **Save (`src/core/types.ts`, `src/core/save.ts`):** 3 campos novos opcionais em `Character` — `waifuSkins` (desbloqueadas, sem a Padrão), `waifuSkin` (equipada por Waifu) e `waifuMissions` (aceitas, com progresso; concluir remove a entrada, a skin desbloqueada é o registro) — validados em `migrate()`; saves antigos migram para a Padrão, sem quebra; valores inválidos são descartados.
- **CSS (`src/style.css`):** além da correção do `width:100%`, seção nova "Detalhe da Waifu, skins e Pessoas na Guilda (GDD 0.6.36)" (`.waifu-detail`, `.skin-row`, `.skin-pick`, `.skin-lock`, `.npc-card`, `.skin-mission`) só com tokens dos 3 temas; o brilho do efeito de clique passa a valer também no detalhe (`.waifu-detail.cheer-*`).
- **Arte:** 6 retratos novos 768x1024 WebP 80% em `public/art/` (`IMG_WAIFU_MINA_SKIN_COELHA/SAMURAI/VERAO`, `IMG_WAIFU_ELOWEN_SKIN_CYBERPUNK/NATAL/VERAO`), registrados em `src/data/art.ts` (`ART_READY`) e `src/data/art-slots.ts` (grupo 1, `portrait-768`); fichas em `scripts/art-specs-world.txt`; `LOG_images.txt` regenerado com `bun scripts/art-log.ts` — **359 espaços, 359 entregues, 0 pendentes**. As Padrão são os retratos atuais do jogo (conferido por comparação de pixels — diferença média ~5/255), então só as 6 novas entram no repo.
- **i18n:** saldo +76 chaves por idioma (1224 → 1300; `data.*` 690 → 698 — 26 `data.waifu.*.skin.*`, incluindo nome + lore da Padrão das outras 4 Waifus, que o card e o detalhe exibem, e 12 `data.skin_mission.*`; 39 chaves `ui.skins.*`/`ui.guild.people_*`/`ui.toast.skin_*`/`core.error.skin_*`), nos 3 idiomas, paridade mantida; sai a morta `ui.hero.waifu_skin` ("Skin cosmética no Nv. 5 de Afinidade" — o placeholder da afinidade sai com o sistema real). "Samurai" e "Cyberpunk Neon" são idênticos em EN e entram no allowlist de `fase6.test.ts`/`data-names.test.ts`; a lista de idênticos em EN de `data-names.test.ts` foi reordenada (a varredura preserva a ordem das chaves no JSON — as skins vivem no fim do arquivo).
- **Testes:** arquivo novo `src/core/skins.test.ts` (22 testes: catálogo e artes, Padrão e equipamento, aceitar/progresso/concluir — vitórias, região errada não conta, chefe conta, só com ela equipada —, save com round-trip e migração, i18n e UI por render); contagens atualizadas em `fase6.test.ts` (1300 chaves, 698 `data.*`) e `data-names.test.ts` (698 `data.*`); `versao-exibida.test.ts` atualizado para 0.6.36. Total: **605 passando** (583 da main `7d7ca93` + 22 novos); `npm run build` OK. Correções achadas pelos testes nesta sessão: faltavam as chaves de nome/lore da Padrão das outras 4 Waifus (o `t()` devolvia a chave crua no card e no detalhe) e o `LOG_images.txt` precisava das fichas das 6 skins no `art-specs-world.txt` para regenerar.

**Documentação:** GDD 0.6.36 (cabeçalho, histórico, seção nova das Skins; o bullet da afinidade por pontos agora aponta para o sistema real em vez da "skin cosmética no nível 5"), CHANGELOG, GDD_GAPS, `LOG_images.txt` regenerado e este log.

**Atenção — revisão 0.6.35:** é do logo (`feature/logo-brave-isekai`, renumerado de 0.6.34 para 0.6.35 no rebase dele) — branch parada por decisão do Pablo (10/12/2026, "Ainda não, deixa o logo para depois"), sem push/PR — **resolvido em 0.6.37:** o Pablo autorizou seguir até o merge (10/12/2026, 17:45); as Skins ficam com 0.6.36, sem colisão.

**Atenção — commit direto do Pablo na main (`7d7ca93`, 10/12/2026, 17:20):** ele trocou o banner e o retrato da Deusa direto na main, sem PR e sem documentação nos 5 arquivos. A branch das Skins foi rebasada para essa main antes de começar o código (só 2 arquivos binários, sem conflito de código). A troca da Deusa fica registrada em `GDD_GAPS.md` como pendente de documentação.

**Status:** branch `feature/waifus-skins`, sem merge e sem PR — implementação completa (10/12/2026), aguardando o envio ao GitHub (o push fica para depois, com o Pablo) e o merge autorizado por ele. Teste ao vivo no jogo (incl. visual das skins e da Guilda no celular, nos 3 idiomas) fica para o Pablo, como nos itens anteriores.


## Correção do layout do modal "Conhecer" (GDD 0.6.38) (10/12/2026)

**Pedido do Pablo:** ele achou o bug no teste ao vivo no PC, logo depois do merge das Skins ("Achei um bug na tela conhecer") e autorizou corrigir e mergear ("Corrige e faz o merge").

**O bug:** o banner de lore da Waifu (botão "Conhecer" no detalhe da Companheira) renderizava em 2 colunas — a lore ficava espremida numa coluna de ~96px, uma palavra por linha, com o resto vazio à direita (confirmado nos 2 prints do Pablo: o começo da lore na coluna larga da direita, a continuação na coluna estreita da esquerda, e o mesmo padrão em Passiva/Intervenção). Causa: a seção do modal tem as classes `modal waifu-card`, e o estilo do card da lista (`.waifu-card`, `display:grid; grid-template-columns:96px minmax(0,1fr)`, linha 422 de `src/style.css`) vem depois de `.modal` (linha 172) com a mesma especificidade (0,1,0), então vence e transforma o modal numa grade de 2 colunas — cada par de filhos cai lado a lado (título+retrato, título+chips, Skin+lore[0], lore[1]+Passiva, Intervenção+afinidade). Bug PREEXISTENTE às Skins: já estava assim na main `7d7ca93` (o modal já usava a classe `waifu-card` desde 0.6.32); as Skins só adicionaram a linha "Skin: Padrão".

**O que foi feito (branch `fix/modal-conhecer-colunas`, a partir da main `15664c0` — Skins mergeadas, GDD 0.6.36):** só CSS, 1 regra em `src/style.css`, junto às demais regras `.modal.waifu-card`: `.modal.waifu-card{display:flex;flex-direction:column;align-items:stretch;padding:22px;border-radius:26px;box-shadow:0 30px 80px #0008}` — especificidade 0,2,0 vence `.waifu-card` e `.modal`, devolvendo ao modal a coluna única e restaurando o padding, o raio e a sombra do modal. O `align-items:stretch` é necessário porque `.waifu-card` traz `align-items:start`, que encolheria os filhos. Nenhuma mudança no markup (`views.ts`) nem na classe do modal. Revisão atualizada 0.6.36 → 0.6.38 (`GDD_REVISION` em `src/core/version.ts`, com o comentário atualizado — o comentário ainda dizia 0.6.34, desatualizado desde o rodapé).

**O que não muda:** sem mudança de mecânica ou de save; nenhuma chave i18n criada ou removida (1300 por idioma, paridade mantida); sem arte nova — `LOG_images.txt` sem alteração.

**Testes:** sem teste novo — a correção é só CSS; `versao-exibida.test.ts` atualizado para 0.6.38 (nome do teste, asserção de `GDD_REVISION` e checagem de "rev. 0.6.38" no rodapé). Total: **605 passando** (605 da main `15664c0`); `npm run build` OK.

**Documentação:** GDD 0.6.38 (cabeçalho, histórico), CHANGELOG, GDD_GAPS, este log. `LOG_images.txt` sem alteração (sem arte nova).

**Atenção — cadeia de revisões:** a 0.6.37 foi reservada para o logo (`feature/logo-brave-isekai`) enquanto este trabalho estava parado aguardando a autorização do Pablo para continuar no clone (a verificação de risco de execução do ambiente bloqueou o clone novo); esta correção ficou com 0.6.38 e o logo com 0.6.39, sem colisão.

**Status:** mergeado como PR #41 (main `15664c0` → `c800289`). Teste ao vivo do modal "Conhecer" no PC e no celular, nos 3 idiomas, fica para o Pablo.
## Logo do jogo: ícone do app e tela de criação (GDD 0.6.39) (10/12/2026)

- **Decisão do Pablo (10/12/2026):** ele enviou o logo oficial do jogo e aprovou "Ícone do app + tela de criação" — medalhão circular dourado com rubis, herói jovem de cabelo azul, capa vermelha e espada, castelo com cachoeira ao fundo e letra B branca com dragão. Branch `feature/logo-brave-isekai`, a partir da main `5053596` (Waifus renomeadas mergeadas, GDD 0.6.32), por rebase sobre a main `b0d4e67d` (Caçar em telas mergeada, GDD 0.6.33), depois sobre a main `c800289` (correção do modal Conhecer mergeada, GDD 0.6.38).
- **Ícone do app (PWA):** `public/icons/icon-192.png` (192x192, 85 KB) e `icon-512.png` (512x512, 492 KB) substituídos — antes era o retrato da Deusa. O `manifest.webmanifest` já apontava para esses dois arquivos (mais o `icon.svg` maskable) e não muda, nem `background_color`/`theme_color` (#e89b00).
- **Tela de criação:** `createView` em `src/ui/views.ts` exibe o logo centralizado acima do banner, nas duas variantes (invocação e memorial) — `ART_READY.includes('IMG_LOGO_BRAVE_ISEKAI')` guarda a exibição, no padrão do topbar; CSS `.game-logo img` em `src/style.css` (180x180px, `object-fit: contain`, sombra suave, sem fundo/borda). O topo do jogo mantém o emblema estrela/espada (`IMG_UI_BRAND_EMBLEM`, legível a 40px) e o favicon (`icon.svg`) não muda. Sem novas chaves i18n, sem mudança de mecânica ou save.
- **Arte nova:** `IMG_LOGO_BRAVE_ISEKAI` (512x512, WebP 80%, 72 KB) em `public/art/`, registrada em `ART_READY` (`src/data/art.ts`, ordem alfabética) e em `art-slots.ts` (grupo 1, formato `emblem`, "Logo do jogo: tela de criação"); especificação em `scripts/art-specs-world.txt` e `LOG_images.txt` regenerado por `bun scripts/art-log.ts`: 360 espaços, 360 entregues, 0 pendentes.
- **Fundo transparente e jogo leve (exigência do Pablo):** o Pablo enviou 3 versões com fundo preto ou branco (JPEG não tem transparência); a transparência foi refeita com máscara circular e, por fim, o Pablo salvou o logo em WebP com transparência real (784x784, 17:42, cantos alpha 0 conferidos) — as versões do jogo foram geradas dele (512 WebP 80%, 72 KB), substituindo a recortada; a de 1024 ficou só como arquivo de trabalho em `workspace/brave-isekai-logo/`.
- **Testes:** 605/605 passando; `npm run build` OK; arquivos conferidos no `dist/` (`art/IMG_LOGO_BRAVE_ISEKAI.webp`, `icons/icon-512.png`, `icons/icon-192.png`) e o ID presente no JS gerado.
- **Renumerado:** 0.6.33 → 0.6.34 → 0.6.35 → 0.6.36 → 0.6.37 → 0.6.38 → **0.6.39** (a Caçar ocupa a 0.6.33, a versão do GDD a 0.6.34, as Skins a 0.6.36 e a correção do modal Conhecer a 0.6.38 na main; a 0.6.35 e a 0.6.37 só existiram nos docs da branch); o GDD, o CHANGELOG, o GDD_GAPS e este log foram renumerados juntos.

**Documentação:** GDD 0.6.39 (cabeçalho, histórico, resumo e seção de arte), CHANGELOG, GDD_GAPS, `LOG_images.txt` regenerado e este log.

**Status:** branch `feature/logo-brave-isekai`, sem merge e sem PR — rebase sobre a main `c800289` feito (10/12/2026), GDD renumerado 0.6.33 → 0.6.34 → 0.6.35 → 0.6.36 → 0.6.37; push + PR + merge autorizados pelo Pablo (10/12/2026, 17:45).
## Logo só nos ícones: reverter exibição na criação, favicon e fundo de carregamento (GDD 0.6.40) (10/12/2026)

- **Decisão do Pablo (10/12/2026, 18:28):** ele achou um erro no logo mergeado na PR #43 — o logo não deve aparecer dentro da página do jogo (a tela de criação não deve mostrar o logo; ele só vai aparecer numa futura landing page). A ideia do logo é assumir TODOS os pontos onde hoje há um ícone genérico do jogo: ícone do PWA e favicon do navegador. Branch `fix/logo-so-icones`, a partir da main `ff9e4e1` (logo mergeado, GDD 0.6.39). Clone fresco `~/workspace/brave-isekai-logo-reversao`; o primeiro clone caiu na verificação de segurança do ambiente e o Pablo APROVOU continuar nele (10/12/2026, 18:34, "Pode continuar nesse clone") — mesmo caminho dos clones da Caçar e do logo.
- **Reversão da criação:** o bloco `.game-logo` de `createView` em `src/ui/views.ts` (variantes de invocação e memorial) e o CSS `.game-logo` em `src/style.css` somem; a arte `IMG_LOGO_BRAVE_ISEKAI` sai de `ART_READY` (`src/data/art.ts`), `art-slots.ts` e `scripts/art-specs-world.txt`, e o arquivo `public/art/IMG_LOGO_BRAVE_ISEKAI.webp` é excluído; `LOG_images.txt` regenerado por `bun scripts/art-log.ts`: 359 espaços, 359 entregues, 0 pendentes. A criação volta a ser só o banner, como antes da PR #43.
- **Topbar (esclarecimento do Pablo, 10/12/2026, 18:38):** o emblema estrela/espada `IMG_UI_BRAND_EMBLEM` é genérico — o conteúdo de `public/art/IMG_UI_BRAND_EMBLEM.webp` passa a ser o logo de transparência real (arquivo de staging `~/workspace/brave-isekai-logo/IMG_LOGO_BRAVE_ISEKAI_transp.webp`, 512 WebP 80%, 72 KB, md5 conferido; mesmo nome, mesmo ID em `ART_READY`/`art-slots`, descrição "Cabeçalho do jogo" mantida). O código do topbar em `views.ts` já renderizava esse arquivo quando em `ART_READY` e não muda. Não há duplicata: `IMG_LOGO_BRAVE_ISEKAI.webp` continua excluído — o logo no jogo vive só no topbar, a 40px.
- **Favicon:** `index.html` troca `<link rel="icon" href="/icons/icon.svg">` por `<link rel="icon" type="image/png" href="/icons/icon-192.png">` e ganha `<link rel="apple-touch-icon" href="/icons/icon-192.png">`. O arquivo `icon.svg` fica no disco.
- **Ícone maskable do PWA:** o manifest ainda listava o `icon.svg` genérico como "any maskable". Entra o arquivo novo `public/icons/icon-maskable-512.png` (293 KB, logo com margem de segurança de 80% sobre o azul-marinho #0e1e33, para o Android não cortar o medalhão) e a entrada maskable do manifest aponta para ele; os ícones `any` 192/512 continuam sendo o logo.
- **Fundo amarelo de carregamento:** causa confirmada — #e89b00 (âmbar) em `background_color`/`theme_color` do manifest e no meta `theme-color` de `index.html`; enquanto a página carrega, antes do CSS entrar, o navegador pinta a tela com essa cor (no PC o Pablo via o fundo amarelo ao carregar). O fundo dentro do jogo não é amarelo (gradiente lavanda #f1f0ff) — só o carregamento era. Os 3 lugares passam para #0e1e33, azul-marinho escuro do céu do logo; `--gold` em `style.css` não muda. Teste em `src/core/fase6.test.ts` atualizado para #0e1e33 (e passa a checar o maskable novo).
- **Testes:** 605/605 passando; `npm run build` OK; arquivos conferidos no `dist/` (sem `IMG_LOGO_BRAVE_ISEKAI.webp`, favicon para `icon-192.png`, manifest/meta com #0e1e33, `.game-logo` fora do CSS).

**Documentação:** GDD 0.6.40 (cabeçalho, histórico, resumo e seção de arte), CHANGELOG, GDD_GAPS, `LOG_images.txt` regenerado e este log.

**Status:** branch `fix/logo-so-icones`, sem merge — push + PR ficam para o chat principal com a autorização do Pablo; merge só com autorização dele. Teste ao vivo do Pablo depois do merge (ícone do app instalado, favicon no navegador, topbar com o logo e fundo de carregamento azul-marinho, nos 3 temas).

## Cartas de monstros (pool ponderado de 60) + valores reais nas cartas (GDD 0.6.41) (11/12/2026)

- **Decisões do Pablo (11/12/2026, uma a uma):** (1) divisão ponderada pela quantidade de monstros com piso de 4 por espécie (não 12×5); (2) elemento da carta herdado do monstro; (3) Pacto de Sangue com sacrifício de 8% do HP atual; (4) Minotauro com carta-assinatura repetida (gate uniforme, sem chefe acessar o próximo gate); (5) goblin rouba só Mana (nada de roubar ouro, nem como carta futura); (6) Javali Blindado Alfa ganha `species: 'fera'` e usa o kit fera no exame D; (7) mecânica primeiro com arte provisória, 60 artes em lotes depois. Pool confirmado em 60 para o lançamento (expansão em lotes após o teste ao vivo). Aprovação: "Aprovo, pode implementar" (11/12/2026, 12:47).
- **Regra dos valores reais (Pablo, 11/12/2026):** fórmula sozinha é chata de calcular de cabeça — toda carta mostra o valor real em tempo real (dano verdadeiro, barreira exata com tipo, efeitos com números reais), fórmula como texto secundário. Escopo: todas as cartas (monstros nesta PR; 195 do jogador em frente própria depois). Exibição decidida: número principal = valor contextual final (vantagem elemental e postura aplicadas na preparação/arena), com selo do modificador — decisão final, não provisória.
- **Implementação:** branch `feature/cartas-monstros` a partir da main `6f8b6365` (GDD 0.6.40), clone `~/workspace/brave-isekai-cartas-monstros-repo` (o clone caiu na verificação de risco e o Pablo aprovou continuar nele em 11/12/2026, 13:05). Cartas de monstros + valores reais (Beta 0.7), na branch `feature/cartas-monstros`, a partir da main `6f8b6365` (logo só nos ícones, GDD 0.6.40), por design aprovado pelo Pablo (11/12/2026, as 7 decisões uma a uma + 'Aprovo, pode implementar'): os monstros ganham cartas próprias porque não têm classe — pool ponderado de 60 cartas por espécie (piso de 4 por espécie + extras por faixa: fera 7; mítico/dragão/constructo 6; morto-vivo/harpia/demônio 5; espécies de um monstro 4; 36 de ataque e 24 de suporte, sem genéricas), acesso por gate de nível (gate ≤ nível do monstro, teto de Mana de sempre), deck de composição fixa ponderada 14 ataque/6 suporte no deck de 20 (cópias por degrau: 1→14, 2→6/8, 3→3/5/6, 4→2/3/4/5, 5→1/2/3/4/4; suporte 1→6, 2→3/3), elemento herdado do monstro (a carta não tem elemento próprio), Pacto de Sangue com sacrifício de 8% do HP atual (piso, nunca abaixo de 1 HP, ignora barreira, evento próprio no log — único motor novo, campo `selfHpPct`), Minotauro com carta-assinatura (exatamente 1 ataque acessível no Nv 35, gate uniforme sem exceção de chefe), goblin roubando só Mana, Javali Blindado Alfa com `species: 'fera'` lutando com o kit fera no exame de Rank D (5 cartas acessíveis), examinadores humanos e duelistas mantendo deck de classe (são aventureiros), Governança dos chefes e cooldown global de 12 h inalterados, `Region.classes` removido (o deck não vem mais das classes da região) e nenhuma migração de save. Calibração: 26 dos 27 monstros dentro de ±15% do dano direto esperado do sistema antigo (Arquilich −18% direto, compensado pelo suporte da espécie); teste analítico trava ±25%. **Valores reais nas cartas (regra do Pablo, 11/12/2026):** nenhuma carta mostra só a fórmula — o número principal é o valor contextual final (atributos atuais, buffs/debuffs, vantagem elemental ×1,15/×0,85 e postura já aplicados; decisão final do Pablo: contextual, não valor-base), com selo pequeno do modificador e a fórmula como texto secundário; barreira mostra quantidade exata + tipo (geral/só magia/só físico), DoT mostra por turno × turnos = total, sacrifício mostra o HP exato. Fonte única de cálculo (`contextualDamage()`/`cardValues()` em `combat.ts`, a mesma conta que `playCard()` resolve; teste compara valor exibido × dano aplicado). Nesta revisão as cartas de monstros já nascem assim — kit no reconhecimento da preparação (com o próximo gate bloqueado), carta jogada e última carta na arena (valores fotografados no `Frame` no momento da jogada) e log; as 195 cartas do jogador entram na mesma regra em frente própria logo depois, pela mesma função. i18n: +166 chaves por idioma (120 `data.monster_card.*`, 43 `ui.cardvalue.*`, 3 `ui.hunt.kit_*`, 1 `core.combat.sacrifice_note`), 1300 → 1466 por idioma, paridade nos 3. Arte provisória (decisão do Pablo: mecânica primeiro): 60 espaços `IMG_MONSTER_CARD_*` 800x600 criados com ficha e prompt no `LOG_images.txt` regenerado (419 espaços, 359 entregues, 60 pendentes; `ART_READY` segue 359) — as 60 artes entram em lotes por espécie depois da mecânica validada. Testes: 621/621 passando (16 novos em `cartas-monstros.test.ts`); `npm run build` OK.
- **Observações de balanceamento:** calibração analítica dentro do alvo (26/27 em ±15%); a simulação de calibração da luta contínua segue passando. O início do jogo fica mais longo com o kit do Slime (cura + roubo de vida + barreira com devolução): herói típico vence sempre nas simulações, mas a luta dura mais — vigiar no teste ao vivo (risco nº 1 do design). O teste de afinidade da Waifu passou a descansar o herói entre as duas lutas contra o Slime (o fixture de deck de 4 cartas/Poder 0 sai machucado da primeira; o que o teste mede é o acúmulo de pontos).

**Documentação:** GDD 0.6.41 (cabeçalho, histórico e seção nova), CHANGELOG, GDD_GAPS, `LOG_images.txt` regenerado (419 espaços, 359 entregues, 60 pendentes) e este log.

**Status:** branch `feature/cartas-monstros` — push + PR para o Pablo revisar; merge só com autorização dele, depois do teste ao vivo (kit na preparação, valores na arena, Pacto de Sangue, Minotauro, exame D com o Alfa, início do jogo, 3 idiomas). Pendências seguintes: 60 artes em lotes e valores reais nas 195 cartas do jogador.

## Moldura dourada do guia de cartas + valores reais nas 195 do jogador (GDD 0.6.42) (11/12/2026)

- **Decisões do Pablo (11/12/2026):** ele enviou o guia de cartas de habilidade e aprovou o protótipo com dois ajustes que viraram regra — nome da carta sempre completo (nunca truncar) e fórmula escondida atrás de um botão pequeno "?" na carta, para economizar espaço, com o valor real visível. Correção dele no mesmo dia: Waifus são personagens NPC, não cartas — a moldura vale só para cartas de habilidade/monstros e a apresentação da companheira não muda. Mapa de uso aprovado no teste de estresse (nomes mais longos: ES 28, EN 26, PT 25 caracteres): moldura completa no kit da preparação, compacta na arena e nas grades do Deck.
- **Implementação:** branch `feature/moldura-cartas-guia` a partir da main `fecdd71` (GDD 0.6.41), clone `~/workspace/brave-isekai-moldura-cartas` aprovado pelo Pablo. `gameCard` refeito (cabeçalho escuro, ícone do tipo, nome completo, losango de nível, arte 4:3 com "?", faixa tipo · elemento, pergaminho com valores secundários, caixinhas Mana + valor principal), CSS `.tcg` dourado fixo nos 3 temas + variante compacta, botão "?" alternando a fórmula só no DOM em `main.ts` (sem redesenhar: não dispara o Equipar nem briga com o passo da arena). Valores reais nas 195 do jogador pela mesma `cardValues()`: base com atributos do herói na grade do Deck, contextual + selo na preparação/arena; `cardValues()` estendida para agonia, fuga, dano/guarda crítica, dissipar, imunidade e cura/Mana por turno — cobertura de pelo menos uma linha nas 255 cartas travada em teste.
- **i18n:** +14 chaves por idioma (5 tipos do guia, aria do "?", 8 valores reais), 1466 → 1480, paridade nos 3. Sem mecânica/save/economia/dados novos; nenhuma arte nova.
- **Verificação:** testes 627/627 (6 novos em `moldura-cartas.test.ts`), `npm run build` OK. Sem navegador no ambiente de implementação: conferência visual foi estática (HTML renderizado pelos testes + CSS/contraste dos 3 temas) — Deck, kit, arena no celular e o "?" precisam do teste ao vivo do Pablo.

**Documentação:** GDD 0.6.42 (cabeçalho, histórico e seção nova), CHANGELOG, GDD_GAPS, `LOG_images.txt` sem mudança de espaços (419 espaços, 359 entregues, 60 pendentes — nenhuma arte nesta frente) e este log.

**Status:** branch `feature/moldura-cartas-guia` — push + PR para o Pablo revisar; merge só com autorização dele, depois do teste ao vivo (rev. 0.6.42 no rodapé/topbar; cache do PWA pode atrasar a atualização).


---

## Sessão 11/12/2026 — Três layouts simples de carta + folha de detalhes (GDD 0.6.43)

- **Contexto:** a moldura ornamentada da 0.6.42 (PR #46, merge `02cb102`) deformou no teste ao vivo do Pablo — textos de tamanhos variados quebravam as cartas. Ele propôs cartas como WebP com toque para detalhes; a direção fechada foi toque para detalhes com layout simples e direto, sem gravar texto em imagem. Protótipo v5 com 3 variantes aprovado ("Amei as 3!"), mapa de uso proposto pelo Pablo (A batalhas, B Deck com filtros) + C na preparação.
- **Implementação:** Três layouts simples de carta + folha de detalhes ao tocar (Beta 0.7), na branch `feature/cartas-3-layouts`, a partir da main `02cb102` (moldura do guia mergeada, GDD 0.6.42), por protótipo v5 aprovado pelo Pablo (11/12/2026 — ele amou os 3 layouts e propôs usar cada um onde se sai melhor). **A moldura ornamentada da 0.6.42 foi substituída porque deformou no teste ao vivo do Pablo:** textos de tamanhos variados (nome, pergaminho, valores) cresciam cada carta de um jeito e quebravam o layout. A ideia dele de gerar as cartas como WebP com toque para detalhes virou o toque para detalhes sem gravar texto em imagem (255 cartas × 3 idiomas, valor real dinâmico e rebalanceamento regenerariam imagens): só a ilustração é imagem, nome/valores são da interface. Um componente só (`gameCard` em `src/ui/views.ts`, CSS `.gcard` em `src/style.css`; o CSS/estrutura `.tcg` da moldura saiu) com três variantes, mesmos dados, cores de tipo do guia (Ataque/Magia/Barreira/Cura/Suporte) e valor real principal em destaque nas três: **A — arte cheia** (ilustração ocupa a carta, chips de nível e Mana, nome completo + tipo sobre faixa com degradê, valor real grande) nas **batalhas** — cartas do turno lado a lado na arena e faixa de últimas cartas como miniatura do mesmo A; **B — linha horizontal** (miniatura, nome completo, tipo · nível, Mana e valor alinhados, ação na ponta) para **montar o Deck junto com os filtros** — a grade vira lista, Equipar/contagem no deck/cadeado de nível na linha, filtros inalterados (no celular a linha vira grade de altura fixa com nome em cima e Mana/valor/ação embaixo, para o nome ES de 28 caracteres caber ao lado do Equipar); **C — moldura simples** (borda dourada fina, cabeçalho ícone + nome completo + nível, arte 4:3, uma linha de números) na **preparação** — kit do monstro no reconhecimento/preparação. **Folha de detalhes comum** ao tocar/clicar (ou Enter/Espaço com a carta focada) em qualquer variante: arte, nome completo, tipo · nível · custo de Mana · elemento/classe (carta de monstro mostra espécie e elemento herdado), todas as linhas de valor real do contexto tocado e o texto completo do efeito com a fórmula; fecha tocando fora, no ×, no botão Fechar ou com Escape. O botão "?" da 0.6.42 saiu, substituído pelo toque na carta — no Deck o botão Equipar continua equipando (botões dentro da carta não abrem detalhes); na arena o detalhe vive no `UiState` fora do modal, abre sobre a luta sem fechá-la e a reprodução pausa enquanto ele está aberto (como log/estatísticas), então o relógio/passos não quebram. Regras que continuam: nome sempre completo, nunca truncado (pior caso ES, 28 caracteres); alturas fixas/iguais por variante para nada deformar; valor real visível na frente pela fonte única `cardValues()` (base no Deck, contextual final + selo na preparação/arena, como na 0.6.42); fórmula só nos detalhes. Waifus fora: são NPCs, apresentação de companheira inalterada (teste trava). B/C/detalhe usam os tokens dos 3 temas; o A é arte cheia com overlay escuro fixo, como no protótipo. i18n: +3 chaves por idioma (`ui.card.details`, `ui.card.values`, `ui.card.class_basic`; `ui.card.formula` reaproveitada como título da seção no detalhe), 1480 → 1483 por idioma, paridade nos 3. Sem mudança de mecânica, save, economia ou dados de cartas; nenhuma arte nova (`LOG_images.txt` segue 419 espaços, 359 entregues, 60 pendentes). Testes: 629/629 passando (2 novos da folha de detalhes; os da moldura viraram os dos 3 layouts, cobertura de valores reais das 255 cartas continua); `npm run build` OK. Sem navegador no ambiente de implementação: conferência visual estática (HTML renderizado pelos testes + CSS) — o teste ao vivo do Pablo valida PC/celular e os 3 temas.
- **Documentação:** GDD 0.6.43 (cabeçalho, histórico e seção nova), CHANGELOG, GDD_GAPS, `LOG_images.txt` sem mudança de espaços (419 espaços, 359 entregues, 60 pendentes — nenhuma arte nesta frente) e este log.
- **Status:** branch `feature/cartas-3-layouts` — push + PR para o Pablo revisar; merge só com autorização dele, depois do teste ao vivo (rev. 0.6.43 no rodapé/topbar; cache do PWA pode atrasar a atualização).

## Sessão 12/12/2026 — Correção dos 2 bugs do teste ao vivo (GDD 0.6.44)

- **Contexto:** prints do Pablo no celular (00:10) depois do merge da PR #47 (rev. 0.6.43): (1) cartas da batalha quebradas — nome empilhado letra por letra na vertical e valor ilegível, inclusive nas miniaturas de "Últimas cartas"; (2) ao rolar a página mesmo que pouco durante a intervenção da Waifu, a batalha travava e o overlay ficava preso na tela. Pablo aprovou continuar no clone `brave-isekai-fix-arena-cartas`.
- **Implementação:** Correção de 2 bugs do teste ao vivo do Pablo (12/12/2026, prints do celular), na branch `fix/arena-cartas-intervencao`, a partir da main `cb12ba6` (três layouts de carta, GDD 0.6.43). **Bug 1 — cartas layout A quebradas na arena no celular:** o nome empilhava letra por letra na vertical ("Golpe Consagrado" em coluna, vazando pelo topo) e o valor real ficava ilegível sobre a arte escura; as miniaturas de "Últimas cartas" quebravam igual. Causa: no celular a carta da arena tem ~170px e o rodapé punha selo + nome + valor na mesma linha — a coluna do valor (46%) espremia o nome a ~25px; e a regra geral `.card-value` (cor do tema, escura no tema claro) vencia a herança dourada do rodapé. Correção: rodapé da carta A em grade (selo + nome/tipo na primeira linha com a largura toda, valor real na segunda alinhado à direita, degradê mais forte), valor dourado claro sobre a arte (`.gcard.variant-battle .card-value`) e faixa de últimas cartas com o título em linha própria no celular, para as miniaturas terem largura. Nome continua sempre completo, alturas fixas e os 3 layouts aprovados não mudam — é correção, não redesign. **Bug 2 — intervenção da Waifu travava ao rolar:** rolar a página mesmo que pouco com o destaque da intervenção na tela congelava a batalha e o overlay ficava preso. Causas: o destaque cobria a arena inteira com `backdrop-filter: blur` (repintura cara a cada quadro da rolagem no celular) capturando o toque, e um gesto curto de rolagem ainda gera clique ao soltar o dedo — clique em carta/log/estatísticas abre telas que pausam a reprodução. Correção: destaque sem blur, fundo mais opaco, `pointer-events:none` (a rolagem passa para o modal), animação só de opacidade; clique pós-rolagem suprimido em `main.ts` (deslocamento > 12px entre pointerdown e clique não é toque) e toques na arena ignorados durante o destaque, para nada abrir detalhe/log/estatísticas nem fugir sem querer — o destaque sai no tempo normal e a reprodução continua. Waifus continuam NPCs, apresentação inalterada. Sem mudança de mecânica, save, economia, dados ou i18n (1483 chaves por idioma, paridade nos 3); nenhuma arte nova (`LOG_images.txt` segue 419 espaços, 359 entregues, 60 pendentes). Testes: 634/634 passando (5 novos de regressão em `src/core/arena-cartas-fix.test.ts`); `npm run build` OK. Sem navegador no ambiente de implementação: conferência visual estática (larguras calculadas em 390px — nome com ~85px na carta do turno e ~104px nas miniaturas, contra ~25px antes — e no PC); o teste ao vivo do Pablo valida celular/PC e os 3 temas (rev. 0.6.44 no rodapé/topbar; cache do PWA pode atrasar).
- **Documentação:** GDD 0.6.44 (cabeçalho, histórico e seção nova), CHANGELOG, GDD_GAPS, `LOG_images.txt` sem mudança de espaços (419 espaços, 359 entregues, 60 pendentes — nenhuma arte nesta frente) e este log.
- **Status:** branch `fix/arena-cartas-intervencao` — push + PR para o Pablo revisar; merge só com autorização dele, depois do teste ao vivo (rev. 0.6.44 no rodapé/topbar; cache do PWA pode atrasar a atualização).

## Sessão 12/12/2026 — Correção do travamento da intervenção ao zerar o HP (GDD 0.6.45)

- **Contexto:** print do Pablo no celular (00:58) no teste ao vivo da rev. 0.6.44: a batalha travou quando o HP do adversário zerou durante a intervenção da Mina — Mercenário Rival em 0/902 com o destaque "INTERVENÇÃO!" preso sobre a tela de vitória.
- **Implementação:** Correção do travamento quando a intervenção da Waifu zera o HP do oponente (12/12/2026, print do celular do Pablo no teste ao vivo da rev. 0.6.44), na branch `fix/intervencao-hp-zero`, a partir da main `e32ffa63` (correção dos 2 bugs do teste ao vivo, GDD 0.6.44). **Bug:** a batalha travou quando o HP do adversário zerou durante a intervenção — Mercenário Rival em 0/902 (−57 da Mina) com o destaque "INTERVENÇÃO!" preso sobre a tela de vitória, sem fechar nunca. **Causa:** quando a intervenção mata, o quadro dela é o último da luta (`simulate()` encerra logo após o quadro da Waifu); na arena, o resultado e o destaque renderizavam juntos nesse quadro final, a reprodução já tinha parado (`playReplay` não avança além do último quadro) e a guarda de clique da 0.6.44 — toques na arena ignorados durante o destaque — bloqueava até o botão Continuar. **Correção:** a reprodução ganha um passo extra só quando o último quadro é o da Waifu: o destaque fica o tempo normal (2×, como sempre) e o passo seguinte mostra o resultado, já sem destaque (`arena()` em `src/ui/views.ts` limita o quadro exibido ao último e só mostra o destaque antes do fim; `playReplay()` em `src/main.ts` avança esse passo extra; movimento reduzido entra direto no resultado). Vale para qualquer desfecho com quadro final da Waifu (vitória, derrota, empate) e compõe com a correção da rolagem da 0.6.44, sem regredi-la. Waifus continuam NPCs, apresentação inalterada. Sem mudança de mecânica, save, economia, dados ou i18n (1483 chaves por idioma, paridade nos 3); nenhuma arte nova (`LOG_images.txt` segue 419 espaços, 359 entregues, 60 pendentes). Testes: 640/640 passando (6 novos de regressão em `src/core/intervencao-hp-zero.test.ts`, incluindo a Mina dando o golpe final no `simulate()`); `npm run build` OK. O teste ao vivo do Pablo valida: vencer uma luta com a intervenção da Waifu dando o golpe final (destaque sai sozinho e a vitória aparece), rolar durante a intervenção continua sem travar (rev. 0.6.45 no rodapé/topbar; cache do PWA pode atrasar).
- **Documentação:** GDD 0.6.45 (cabeçalho, histórico e seção nova), CHANGELOG, GDD_GAPS, `LOG_images.txt` sem mudança de espaços (419 espaços, 359 entregues, 60 pendentes — nenhuma arte nesta frente) e este log.
- **Status:** branch `fix/intervencao-hp-zero` — push + PR para o Pablo revisar; merge só com autorização dele, depois do teste ao vivo (rev. 0.6.45 no rodapé/topbar; cache do PWA pode atrasar a atualização).

## Sessão 13/12/2026 — Trabalho em telas (GDD 0.6.46)

- **Contexto:** print do Pablo no celular (19:56, rev. 0.6.45, "Trabalhando: Flores"): tela confusa e eventos pouco explicados. Ele enviou a proposta detalhada dele, julgou o protótipo v1, pediu a v2 fiel ao documento, achou ainda confuso e pediu mais telas separando conteúdos; aprovou a v3 ("pode implementar no jogo ao vivo") e esclareceu que o XP do trabalho vai para o nível global do personagem. Pablo aprovou continuar no clone `brave-isekai-tela-trabalho`.
- **Implementação:** Trabalho em telas (13/12/2026, print do celular do Pablo na rev. 0.6.45 + proposta dele `proposta_melhoria_tela_trabalho_brave_isekai.md`; protótipo v3 aprovado por ele no mesmo dia), na branch `feature/tela-trabalho-telas`, a partir da main `a7c8b14e` (correção do travamento da intervenção, GDD 0.6.45). **Problema:** a tela de Trabalho parecia confusa e os eventos eram pouco explicados — cronômetro duplicado, grade que misturava ganho acumulado com saldo atual de HP/Mana/XP, "Eventos: nenhum" contradizendo o mini evento logo abaixo, consequências das escolhas soltas abaixo dos botões com "-0% HP" inexplicado e a pílula flutuante "Coletando Ervas" sobre o rodapé. **Redesign (uma coisa por tela, mesma direção da Caçar em telas 0.6.33):** (1) **Trabalho** principal enxuta — atividade + cidade, descrição curta, um relógio só, progresso do ciclo (barra + ciclo x de 24 + próximo ciclo), ganhos garantidos numa linha, HP/Mana em barras e ações Detalhes/Encerrar; (2) **Evento** em tela cheia de decisão — selo de categoria (negativo/positivo), narrativa temática dos 15 mini eventos, consequência potencial, "Como deseja reagir?" e cada opção como bloco próprio com significado no mundo, consequências em **valores reais** (HP/Mana em pontos com saldo ao fim do ciclo já incluindo o custo do ciclo, XP do ciclo perdido/ganho/bônus, itens mantidos/extras) e resumo de uma linha; (3) **Evento resolvido** confirmando a decisão e o que foi aplicado antes de Continuar; (4) **Detalhes** — produção por ciclo e acumulada garantida, condição do personagem, condições do trabalho (postura explicada) e histórico de eventos; (5) **Encerrar** com confirmação e prévia exata (só ciclos completos pagam; ciclo em andamento, evento pendente e ciclos restantes ficam para trás). O balão flutuante do trabalho some na tela de Trabalho (a tela já mostra tudo; o da luta contínua do Clone continua visível nas outras telas). **Regra do Pablo (13/12/2026):** o nível do personagem é global e único — o XP do trabalho vai para o nível do herói, o mesmo que destrava cartas e tudo que pede nível; não há nível de profissão, então as telas rotulam **"XP do herói"** (ganhos, detalhes, consequências, prévia de encerramento, painel do IFA e relatório). Valores reais vêm da mesma conta do relatório final (`eventChoices`/`endWorkPreview` sobre `previewWork`, com `xpFloat` para a diferença exata dos pisos — ex.: Arriscar no Pólen em Verena mostra +18 de XP do herói, 15 × 1,25 = 18,75 no acumulado). Sem mudança de mecânica, balanceamento, tempos, recompensas ou save. i18n: 1483 → **1558 chaves por idioma** (80 novas: 15 narrativas `data.event.*.narrative` + 65 `ui.work.*`; 5 removidas das descrições antigas), paridade pt-BR/EN/ES. Nenhuma arte nova (`LOG_images.txt` segue 419 espaços, 359 entregues, 60 pendentes; ilustrações temáticas de evento ficam como prioridade futura da proposta). Testes: **646/646** passando (6 novos em `src/core/tela-trabalho-telas.test.ts`); `npm run build` OK. Conferência de render por HTML nos 3 idiomas sem chave vazada; **sem navegador no ambiente para screenshot** — o visual (celular/desktop, 3 temas) fica para o teste ao vivo do Pablo: trabalhar e ver a principal limpa, cair num mini evento e decidir com valores reais, conferir o resolvido, Detalhes, encerrar com prévia e o balão fora da tela de Trabalho (rev. 0.6.46 no rodapé/topbar; cache do PWA pode atrasar).
- **Documentação:** GDD 0.6.46 (cabeçalho, histórico e seção nova), CHANGELOG, GDD_GAPS, `LOG_images.txt` sem mudança de espaços (419 espaços, 359 entregues, 60 pendentes — nenhuma arte nesta frente; ilustrações de evento são prioridade futura da proposta) e este log.
- **Status:** branch `feature/tela-trabalho-telas` — push + PR para o Pablo revisar; merge só com autorização dele, depois do teste ao vivo (rev. 0.6.46 no rodapé/topbar; cache do PWA pode atrasar a atualização).
