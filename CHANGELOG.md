# Xadrezim Web

## 0.2.0 · 18/12/2026

O objetivo desta versão é melhorar a apresentação dos personagens, o movimento e a partida no navegador. A base anterior foi 472ac77 em dev. O projeto Unity tem histórico próprio em Unity/CHANGELOG.md.

### O que mudou

- A abertura exibe as esculturas do jogo no cenário da coleção. A galeria permite alternar as equipes, girar e observar a peça em ação. A interface destaca o jogador da vez, as casas legais e o guia do personagem selecionado.
- A arte partiu dos arquivos locais por partes do caramelo, motoboy, espada-de-são-jorge, filtro e onça. Os originais de impressão ficaram preservados. A arara mantém o derivado colorido anterior. Blender, Python e NumPy geram as malhas leves e a oclusão de contato. A pintura dos detalhes combina cores nos vértices e shader.
- Os desenhos das rosetas, o acabamento do tabuleiro e as cores das bases ajudam a reconhecer peças e equipes. As poses atuam nas orelhas, patas, cauda, rodas, folhas, tampa, asas e outros elementos. As peças em repouso usam geometria agrupada. Na cena inicial com 32 peças, as chamadas de desenho passaram de 634 para 170 na medição local. Essa contagem não determina a taxa de quadros do celular.
- Os botões Cinema e Rever lance ficam na partida. O estúdio oferece cinco demonstrações e o atalho #entrega. O modo Clássico tem ícones e nomes próprios.
- O modo solo ganhou um quarto nível. Dois jogadores podem alternar no mesmo aparelho e continuar a partida depois de recarregar.
- A sala conserva a posição do anfitrião quando o visitante volta. Ao receber a jogada, o cliente verifica o turno, o histórico e a legalidade antes de modificar o tabuleiro. A revanche só começa quando os dois concordam. Corrigido o reinício que antes ocorria em um único tabuleiro.
- A compilação incorpora as dependências de execução, as fontes e suas licenças no HTML. O jogo e o estúdio podem ser abertos localmente sem baixar código de uma CDN.

### Verificação

- `npm test` exercitou 8.902 posições no perft de profundidade três, roques, en passant, promoção, mate, relógio, quatro níveis de IA, validação das partidas em rede, revanche, os dois times e os seis personagens, 324 combinações de cenas e cinco demonstrações. A suíte Node usa um renderizador simulado. Ela emite avisos da distribuição legada de Three.js r159 e da criação de duas instâncias no teste do modo clássico.
- Em Chrome com WebGL, foram verificadas as telas 1280 × 800, 390 × 844 e 375 × 667. Houve partida solo, desfazer, partida local até o mate, recarga, retomada, replay e troca para o clássico.
- Em dois perfis isolados do Chrome, a sinalização de teste e a troca de candidatos ficaram locais. O canal de dados WebRTC real sincronizou f3, e5, a reentrada do convidado pelo link, g4 e Dh4#. Os dois aceitaram a revanche e receberam e4.

### Limites e próxima revisão

- Verificar em aparelho físico Safari, áudio, latência de toque, consumo e taxa de quadros. A fala usa síntese do navegador. Animações específicas adicionais ainda constam no roteiro em ANIMACOES.md.
- Testar o serviço de sinalização externo, redes diferentes e dois acessos autorizados. Uma sala entre pares depende do anfitrião. Não há árbitro em servidor para partidas ranqueadas. O convite não muda a permissão de acesso ao site privado.
- Preservar os originais de fabricação e a branch main. A validação da versão web é independente do protótipo Unity.
