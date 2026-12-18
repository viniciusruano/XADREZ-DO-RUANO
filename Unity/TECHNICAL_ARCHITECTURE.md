# Motor e apresentação

Chess.cs usa a1 = 0, h8 = 63 e maiúsculas para marfim. Legal simula o lance e descarta exposição do rei. Apply pressupõe lance validado. TableGame mantém snapshots para desfazer e aguarda o fim da animação antes de substituir a posição. A integração usa métodos estáticos de Production.cs pelo Editor em batchmode.
