# Xadrezim Web

## Olhar natural da onça

- Pupilas centradas no mesmo eixo óptico, córnea suavizada, pálpebra superior mais fechada, íris maiores em âmbar-oliva com limbo e reflexos discretos. Preservado o rosto e o restante da escultura.

## Olhos da rainha

- Olhos reconstruídos em superfícies tridimensionais curvas seguindo o rosto, alinhados pela inclinação da cabeça, com íris âmbar, pupilas redondas e pálpebras. Verificados 324 cenários e os dois times no Chromium.

## Pelagem de onça com referências fotográficas

- Rosetas com até três pontos centrais, variação de escala e padrão por região do corpo. Superfícies originais reintegradas para fechar lacunas e manter o material contínuo. Focinho claro, olhos âmbar, bigodes curvos e pelos finos. Arara preservada.
- Referências de fotografia: [Panthera — Jaguars of the Pantanal](https://panthera.org/sites/default/files/Panthera_JaguarsofthePantanal_DigitalAD.pdf), [IFAW — retrato](https://www.ifaw.org/international/press-releases/new-protection-jaguar), [Chasing Wildlife](https://chasingwildlife.com/animal/jaguar-panthera-onca/).
- Validados 324 cenários e visual frontal, lateral, time azul e Estúdio no Chromium.

## Revisão de pelagem e poleiro

- Rainha: padrão de pelagem contínuo com rosetas irregulares, pontos centrais, manchas faciais e acabamento fosco.
- Rei: galhos laterais originais restaurados; apenas galho traseiro removido.

## Revisão visual posterior à 0.5.0

- Rainha: rosetas procedurais complementares, pelagem fosca e gradação de cor.
- Rei: removido o galho traseiro isolado e reduzida a altura do poleiro.
- Validados 324 cenários e coleção em Chromium.

## 0.5.0 · 18/12/2026

- A rainha é derivada diretamente do arquivo indicado pelo criador, RAINHA - ONÇA.obj. A versão web possui 22.490 vértices e 33.979 triângulos. Mantém o relevo das manchas, coroa, esculturas e cores por equipe. O script art/queen_obj.py reproduz a conversão por Blender.
- Retirada a fala sintetizada do motoboy. Duas buzinas de 180 ms separadas por 75 ms de silêncio são disparadas na conclusão do trajeto.
- Caramelos se encaram, cercam, reagem às investidas e finalizam com o vencedor tomando a casa. O modo casual e cinematográfico dão mais tempo às disputas.
- Novas reações para confrontos entre tipos diferentes e quatro demonstrações (tigela, graveto, encomenda da onça e banho). A poeira do duelo voltou à escala da cena.
- npm test passou com 324 cenários e 18 demonstrações. Coleção e duelo conferidos em Chromium. Pendência de avaliação de fluidez e qualidade de áudio em aparelho físico.

## 0.4.0 · 18/12/2026

- A sala com dois assentos substitui o PeerJS. D1 armazena a posição, histórico e revisão. O servidor verifica a identidade da vaga, o turno e as regras. Conflitos de revisão levam à sincronização. O código de seis dígitos não contém a chave de nenhum dos participantes.
- O Estúdio tem 14 demonstrações. Foram acrescentadas cinco disputas entre peças de mesmo tipo e uma fuga da arara no xeque da onça. A coleção alterna os times amarelo e azul.
- Seis exercícios de tática com dicas e revisão da partida lance a lance. O histórico original fica intacto.
- Validação da versão hospedada com dois contextos de navegador sem login, e4 e e5, recarga e reentrada. Teste da API com mate em quatro meios-lances e revanche após dois aceites.

## 0.3.0 · 18/12/2026

- O motoboy inclina a moto na curva, freia com a suspensão e atravessa os obstáculos no caminho do cavalo. A pista tem faixas e usa uma única malha reaproveitada. A saída e a frenagem levantam poeira.
- Os caramelos acompanham a moto por distância e direção, mexem as orelhas, a cauda e as patas e reagem ao salto. O cão capturado salta em direção a um osso, bola ou encomenda. Na captura inversa, o motoboy olha para trás, perde o equilíbrio e o caramelo comemora.
- O estúdio tem oito cenas, navegação por setas e controles de personalização. O replay conserva a variante na memória da partida. Os modos competitivo e de movimento reduzido evitam as coreografias longas.
- Luz de recorte, visor com reflexo, pintura do ladrilho, resolução adaptada entre os lances e câmera com rotação baseada no tempo decorrido. Ajustada a altura das rodas em relação ao chão.
- Verificados 324 casos e oito demonstrações com npm test, salto b1–c3 com peças no caminho, posição final dos cães, remoção dos efeitos e identidade da variante no replay. A prévia WebGL com tempo controlado não serve como medição de FPS em aparelho físico. A voz usa síntese do navegador.
- A versão anterior foi preservada em 8481d3f. O site continua separado da publicação da branch dev.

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
