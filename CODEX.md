# Xadrezim • Bora jogar um Xadrezim?

Abra esta pasta no Codex. Leia AGENTS.md e README.md. A base de trabalho é dev. Use npm ci, npm test e npm run dev. A versão web está em src, a integração experimental fica em Unity. Preserve os modelos de fabricação fora do Git. As malhas leves estão em src/*.json.

## Prioridade atual — Web 0.5.0

Em 18/12/2026 a prioridade do criador é a versão web. A implementação Unity é independente e fica preservada, sem migração automática. Comece por README.md, CHANGELOG.md e ROTEIROS.md. O site foi liberado para qualquer pessoa com o link a pedido do proprietário. Nunca publique este app como HTML estático se quiser preservar o multiplayer. A implantação requer o Worker e a base D1 com as migrações de drizzle. O envio para dev é independente da publicação.

Para validar, use Node 24 e npm test. Confira uma partida solo e local, a troca de time na coleção e os atalhos #duelo, #racha, #bote, #petisco e #perseguicao. Nas salas, confira os dois lados, reentrada na mesma aba e confirmação de revanche. A versão 0.4.0 foi validada em dois contextos independentes de navegador no mesmo computador. O próximo teste é em aparelhos físicos e redes diferentes. A chave de cada vaga fica no sessionStorage. O placar do treino e a partida solo ou local ficam no localStorage. Não publique códigos de salas ativas.

A rainha usa uma malha derivada diretamente do OBJ RAINHA - ONÇA.obj, indicada pelo criador. O motoboy tem duas buzinas na chegada, com a fala removida. A Unity foi pausada a pedido do criador. Faltam a revisão artística, medição em aparelho físico e teste com usuários em redes diferentes.

## Histórico das prioridades anteriores
1. Testar no Safari do iPhone em retrato. Conferir o som da entrega, as reações dos cães e o modo clássico.
2. Validar duas contas e reconexão antes de abrir salas ao público.
3. Revisar a onça com um novo arquivo de geometria e aprovar a voz do motoboy.
4. Medir desempenho e integrar o motor de regras ao cliente Unity antes de preparar TestFlight.
5. Promover para main somente após revisão.

A cena jogável é Unity/Assets/Partida.unity. Consultar Unity/UNITY_SETUP.md.
