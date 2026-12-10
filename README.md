# Museu da ECI

Museu virtual em 3D sobre a história da **Engenharia de Computação e Informação (ECI) da UFRJ**, feito como projeto prático da disciplina Computadores e Sociedade (2026/2).

- **Jogar:** https://luizcavalini.github.io/CS-ECI/
- **Modo leitura** (sem jogo, com linha do tempo, decodificador de disciplinas e quiz): https://luizcavalini.github.io/CS-ECI/leitura/
- **Relatório do projeto** (PDF, normas ABNT): [`docs/relatorio-museu-eci.pdf`](docs/relatorio-museu-eci.pdf)

## Como funciona

Site estático, sem servidor: HTML, CSS e JavaScript puro, com [Three.js](https://threejs.org) r128 (cópia local em `vendor/`, licença MIT) para o 3D. Ande com as setas/WASD (ou os botões na tela do celular), aproxime-se das vitrines, quadros e pessoas e aperte **E** para ler cada peça. Em celulares simples o jogo liga sozinho os **gráficos leves**, que tiram as sombras e os brilhos. O botão GRÁFICOS no topo alterna entre os modos.

```
index.html              museu 3D (página principal)
leitura/index.html      modo leitura
acervo/pecas.js         conteúdo das peças do museu (texto, fonte, posição)
acervo/disciplinas.js   catálogo de disciplinas e ementas do modo leitura
acervo/mural.js         lista de fotos do mural das turmas (fotos em acervo/fotos/)
jogos/                  xadrez e fliperama da Salinha
vendor/                 three.min.js (r128)
wiki/                   rascunhos de páginas para a Wiki de ECI
docs/                   relatório do projeto prático (PDF)
```

## Salinha

A Sala 6 imita a salinha de verdade: dá para sentar no sofá, pegar um café, jogar xadrez (contra um bot ou entre duas pessoas no mesmo aparelho), jogar o fliperama *Torneio Neon* (luta entre quatro personagens originais) e ver o mural com as fotos das turmas. Para pôr uma foto no mural, coloque o arquivo em `acervo/fotos/` e registre-o em `acervo/mural.js`.

**Para corrigir ou acrescentar conteúdo, edite só os arquivos em `acervo/`.** O cabeçalho de cada arquivo explica os campos. Não é preciso mexer no código do jogo.

O Three.js fica fixo na r128 de propósito. Versões a partir da r152 mudaram o tratamento de cor e, na r155, as unidades de luz. Atualizar exigiria reajustar toda a iluminação e os materiais, sem ganho para o museu.

Para rodar localmente, basta abrir `index.html` no navegador.

## Fontes

Projeto Pedagógico do Curso (PPC), currículo de 2004 no SIGA, jornal Conexão UFRJ (fev. 2004), páginas da Poli e do PESC, Boletim de Orientação Acadêmica e Ementário (SIGA), [Wiki de ECI](https://gremio-eci.github.io/wiki/), [Fluxograma da Grade](https://github.com/gremio-eci/grade) e entrevistas com professores e egressos do curso, gravadas com autorização. Informações ainda não confirmadas estão marcadas como *a confirmar* ou *fontes divergem* dentro do museu.

## Contribua

Tem uma história, foto ou documento sobre a ECI? Abra uma *issue* ou um *pull request*.
