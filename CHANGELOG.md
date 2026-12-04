# Changelog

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
