# Brazilian Core

Xadrez brasileiro em Three.js. Use Node 22.12+ ou Node 24. No Windows, abra Iniciar-DEV.cmd. Na primeira execução, o npm baixa as dependências.

- Execute `npm install --ignore-scripts` e `npm run dev` para abrir a prévia local.
- Edite src. O servidor recompila e recarrega a página após os testes. Uma partida online pode ser interrompida no recarregamento.
- Use `npm test` para montar dist/index.html e verificar as regras e os 324 cenários com renderizador simulado.
- Para uma publicação estática, use `npm test` como comando e dist como diretório de saída.
- A biblioteca Three.js r159 vem do npm. O modo online carrega PeerJS por CDN.

Use dev para trabalho em andamento. Promova versões revisadas para main. O servidor local acompanha edições no disco. Para receber mudanças do GitHub, use git pull --ff-only na branch desejada. O site de testes privado é publicado separadamente.

## Atualização ao vivo

Com o Git e Node 24 instalados, clone a branch dev e abra Iniciar-Live.cmd. Mantenha a janela aberta. A cada 30 segundos o servidor consulta origin/dev. Só aplica avanços diretos em src e Markdown quando a árvore está limpa. Mudanças de infraestrutura exigem revisão manual. Iniciar-DEV.cmd mantém somente a recarga local. O endereço local é http://127.0.0.1:5173/. O teste em Node usa um renderizador simulado. A publicação privada para celular é separada.
