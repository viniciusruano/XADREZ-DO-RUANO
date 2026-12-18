# 0.1.0 • desenvolvimento

Adicionados motor C#, cliente local, seis prefabs, tabuleiros azul e clássico, movimentos de conjunto, estúdio e rotinas de build. A prévia antiga de quatro malhas continua no menu.

## 0.1.1
- Ajustes de orientação, luz, bases, coordenadas e seleção por silhueta. Indicação de xeque, captura, destinos e último lance.
- Giro das rodas, inclinação em curva, movimento do capacete, asas e reação do cão. Captura com redução de escala. A partida preserva os objetos das casas inalteradas.
- Empate solicitado pela posição atual após três ocorrências ou 100 meios-lances sem peão nem captura. Encerramento após cinco ocorrências ou 150 meios-lances, com prioridade ao mate.
- Para testar no Windows, use Production.Player em batchmode e execute Xadrezim.exe -demoTest com janela visível. O teste salva capturas em Xadrezim_Data e escreve DEMO, CAPTURE e REPEAT no log.
