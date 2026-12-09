/*
  ACERVO DO MUSEU DA ECI — mural das turmas (Sala 6 · A Salinha)
  ------------------------------------------------------------------
  Na salinha de verdade, as fotos das turmas ficam num mural na parede.
  No museu, o visitante chega perto do mural, aperta E e vê as fotos.

  Para acrescentar uma foto:
    1. Coloque o arquivo na pasta acervo/fotos/ (de preferência .jpg,
       com até uns 1600 px de largura para carregar rápido no celular).
    2. Acrescente uma linha na lista abaixo, no formato:
         { src: "acervo/fotos/turma-2023.jpg", legenda: "Turma de 2023" },
       "legenda" é opcional, mas ajuda quem não conhece a turma.
  As fotos aparecem na ordem da lista. Lista vazia = mural "em montagem".
  Antes de publicar, confirme que as pessoas da foto concordam.
  ------------------------------------------------------------------
*/
window.ACERVO = window.ACERVO || {};
window.ACERVO.mural = [
];
