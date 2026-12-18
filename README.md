# Xadrezim • Brazilian Core

Xadrez brasileiro em Three.js. Use Node 24. No Windows, abra Iniciar-DEV.cmd. Na primeira execução, o npm baixa as dependências.

- Execute `npm install --ignore-scripts` e `npm run dev` para abrir a prévia local.
- Edite src. O servidor recompila e recarrega a página após os testes. Uma partida online pode ser interrompida no recarregamento.
- Use `npm test` para montar dist/index.html e verificar as regras, as articulações, 324 cenários e 14 demonstrações com renderizador simulado.
- O arquivo estático oferece modos solo e local. Para as salas online, publique o Worker dist/server/index.js com D1 na variável DB e a migração de drizzle. A versão hospedada usa o mesmo motor de regras nos dois lados. Para testar a API localmente, execute `npm test` e `node server/test.mjs --serve` e abra http://127.0.0.1:8043/. As salas desse servidor de teste ficam em memória.
- O build incorpora Three.js r159, Fraunces e Nunito Sans com suas licenças. O HTML local roda com WebGL. Salas remotas precisam de internet e de uma origem HTTPS acessível aos dois jogadores.

Use dev para trabalho em andamento. Promova versões revisadas para main. O servidor local acompanha edições no disco. Para receber mudanças do GitHub, use git pull --ff-only na branch desejada. A versão online com salas é publicada separadamente.

## Atualização ao vivo

Com o Git e Node 24 instalados, clone a branch dev e abra Iniciar-Live.cmd. Mantenha a janela aberta. A cada 30 segundos o servidor consulta origin/dev. Só aplica avanços diretos em src e Markdown quando a árvore está limpa. Mudanças de infraestrutura exigem revisão manual. Iniciar-DEV.cmd mantém somente a recarga local. O endereço local é http://127.0.0.1:5173/. O teste em Node usa um renderizador simulado. A publicação online é separada.

## Web 0.4.0

Veja as [cenas atuais e propostas de interação](ROTEIROS.md).

O aplicativo principal usa Three.js. A pasta Unity contém um protótipo independente, com cenas e código C# próprios. As versões web não atualizam o projeto Unity.

- Em **Jogar com amigos**, o jogador 1 cria uma sala e dita o código de seis dígitos. O jogador 2 entra pelo mesmo site com o código ou pelo convite preenchido. O código muda a cada cinco minutos até a segunda vaga ser ocupada. Depois de duas horas sem lances, a sala expira. Para voltar, use a mesma aba e o código. Fechar a aba pode perder a vaga. Compartilhe o código apenas com quem vai jogar.
- **Treino** inclui seis exercícios, dicas e progresso local. **Revisar** percorre uma cópia da partida e explica o que aconteceu, sem avaliar a qualidade dos lances.
- O time azul tem coleiras, capacetes e cerâmica azuis, onças de pelagem clara e cães mais escuros. Na coleção, alterne o time. Os atalhos do estúdio incluem `#duelo`, `#racha`, `#folhas`, `#bote`, `#fontes` e `#pintas`.


- **Jogar solo** oferece quatro níveis, escolha de lado e relógio. Em **Jogar com amigos** escolha **Dois neste aparelho** para alternar os turnos na mesma tela. A última partida local ou solo fica no armazenamento do navegador. Em salas por convite, mantenha as abas abertas. A revanche começa quando os dois aceitam.
- Toque numa peça para ler a orientação e ver as casas legais. Toque no destino para jogar. Para ver os personagens de perto, use **Coleção**. Durante um lance, **Cinema** aproxima a câmera. **Rever lance** repete o último movimento sem jogar de novo.
- **Estúdio 3D** abre o laboratório. Acrescente `#entrega` ao endereço do jogo para abrir o motoboy com os cães. As setas alternam entre 14 cenas. Use `#petisco`, `#bolinha`, `#encomenda` e `#perseguicao` para as quatro capturas da dupla. Em **Personalizar cena** ficam origem, destino, variante e velocidade. A preferência por movimento reduzido desliga a repetição automática. Para voltar ao xadrez tradicional use **Clássico** no menu inicial.
- Veja [o histórico de versões web](CHANGELOG.md) para resultados e limites dos testes.

## Coleção 3D

Os arquivos em `src/` são derivados para o jogo. O peão é o caramelo (p), o cavalo é o motoboy (n), o bispo é a espada-de-são-jorge (b), a torre é o filtro (r), a rainha é a onça (q) e o rei é a arara (k). Em cada JSON, três cadeias Base64 guardam posições Int16 divididas por 24000, índices Uint16 e cores sRGB Uint8. A arara conserva a amostragem da textura do modelo original e usa uma deformação nas asas. O build confere os intervalos de vértices de `src/parts.json` antes de montar as outras cinco hierarquias. As poses e superfícies estão em `src/director.js`. As reações dos cães, a estrada e a coreografia das capturas usam `src/entrega.js`. Iluminação, câmera e tabuleiro ficam em `src/board3d.js`.

### Regerar cinco derivados locais

O repositório já inclui as versões leves. Para refazê-las, execute os comandos abaixo na raiz com Blender e Python com NumPy. Use um diretório intermediário vazio, fora do repositório. O Blender lê o GLB por partes de cada pasta e grava os dados de oclusão e geometria em NPZ. O segundo comando substitui os derivados e os intervalos em src. Revise as seis figuras e os dois times na coleção quando mudar de revisão dos GLBs. Mantenha os originais de fabricação, texturas originais e NPZ fora do Git.

```sh
blender -b -t 5 -noaudio -P art/bake.py -- "<pasta modelos-3d>" "<pasta temporária existente>"
python art/paint.py "<pasta temporária existente>"
npm test
```

O compartilhamento usa os recursos do navegador. Compartilhar uma URL de acesso restrito preserva a restrição do site.
