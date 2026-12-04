# Pendências e decisões de design — GDD 0.2

1. **Curva de XP:** o GDD informa meta de 4–8 meses até nível 100, mas não define fórmula, XP por atividade ou ritmo diário. A curva atual é provisória.
2. **HP/Mana por classe:** existem limites máximos de 10.000 e orientação qualitativa por classe, mas não uma tabela completa de valores iniciais e crescimento por nível. Valores iniciais/crescimento atuais são provisórios.
3. **Motor de cartas:** a Beta interpreta texto de efeito de forma heurística. Implementar efeitos tipados (dano, escudo, cura, DoT, debuff, stun, fuga, multi-hit, penetração, reflexão, roubo de mana) e IA de monstros.
4. **Monstros:** tabelas completas de atributos, decks, níveis e drops por criatura ainda precisam ser estruturadas em dados.
5. **Trabalho Idle:** falta implementar exatamente o consumo gradual de Mana, interrupção quando Mana chega a zero, acidentes/eventos aleatórios por Sorte e tabelas completas de Tier 1–3.
6. **Guilda:** contratos atuais são demonstrações resgatáveis; faltam objetivos rastreados por combate/coleta, limite de contratos ativos, rotação de 6h, exames e progressão completa F–S.
7. **Economia:** valores de refeição, hospedagem, viagem, oficina e venda são provisórios quando não especificados de forma inequívoca.
8. **Idade e linhagem:** falta relógio semanal, alertas de idade, morte por velhice, criação de sucessor, herança e legado de Rank.
9. **Notificações/i18n:** a estrutura salva chaves e parâmetros, mas o catálogo completo de mensagens traduzidas e ações rápidas ainda precisa ser finalizado.
10. **Persistência online:** save atual é local ao navegador. Persistência entre dispositivos exige backend, autenticação e política de sincronização/backup.
11. **PWA:** atualizar service worker, detectar nova versão e oferecer ação explícita de atualização sem perda de save.
12. **Balanceamento:** validar as escalas e limites de dano/defesa, críticos, fuga, drops e economia em simulações automatizadas.
