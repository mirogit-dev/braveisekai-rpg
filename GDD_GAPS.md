# Pendências e lacunas do GDD v0.1 identificadas durante a fundação

1. **Cartas da Classe Mágica:** o documento recebido descreve a classe, mas não apresenta a tabela das 45 cartas mágicas. Não foram inventadas cartas.
2. **Avatar:** o documento define galeria de avatares, mas não fornece as imagens finais. A interface usa opções provisórias e `LOG_images.txt` lista os primeiros assets.
3. **Fórmulas de progressão por classe:** HP/Mana máximos e crescimento por nível precisam ser consolidados em tabela/configuração antes de implementar balanceamento.
4. **Curva de XP:** o objetivo temporal (4–8 meses até nível 100) está definido, mas a fórmula/curva numérica deve ser detalhada e simulada.
5. **Combate:** as regras de batalha e efeitos das cartas precisam ser traduzidas para um motor determinístico com testes antes de habilitar combate jogável.
6. **Persistência:** a base inicial usa localStorage; os requisitos de múltiplos slots, backup e notificações devem ser concluídos no módulo de save.
