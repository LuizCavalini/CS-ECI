/*
  ACERVO DO MUSEU DA ECI — peças
  ------------------------------------------------------------------
  Para acrescentar ou corrigir uma peça, edite este arquivo. Não é
  preciso mexer no código do jogo.

  Cada peça tem:
    id     identificador único (ex.: "f8")
    k      tipo: "ped" (vitrine), "frame" (quadro na parede),
           "lamp" (lanterna da sala do Grêmio) ou "npc" (pessoa)
    x, y   posição no mapa, em casas (veja o mapa do jogo com a tecla M).
           Quadros ficam na parede de cima da sala (y da parede).
    room   sala: hall, fund, casas, gremio, alunos, vozes, salinha
    icon   desenho da vitrine/quadro: doc, seal, person, wave, graph,
           bulb, math, chip, screen, db, split, book, sign, cone, quote,
           git, board, mail, tray, key, mug, list, shield
    year   (opcional) data mostrada abaixo do título
    tag    (opcional) aviso em destaque, como "a confirmar"
    title  título da peça
    body   parágrafos do texto. Em peças com "quote": true, os
           parágrafos entre aspas “...” aparecem como citação.
    src    fonte da informação (sempre preencha)
    on     (só lanternas) true = acesa
    c      (só pessoas) cores [camiseta, calça, cabelo]
  ------------------------------------------------------------------
*/
window.ACERVO = window.ACERVO || {};
window.ACERVO.pecas = [
{
  "id": "h1",
  "k": "ped",
  "x": 21,
  "y": 26,
  "icon": "sign",
  "room": "hall",
  "title": "Bem-vindo ao Museu da ECI",
  "body": [
    "Este museu foi montado por alunos da disciplina Computadores e Sociedade, em 2026, com o Grêmio de ECI.",
    "O projeto pedagógico original do curso só existia em papel. O resto da história estava na memória de professores e ex-alunos. Cada peça diz de onde veio a informação.",
    "Siga para a esquerda para a Fundação, para a direita para as Três Casas, e para o norte para o Grêmio. Leia todas as peças para ganhar o certificado de visita."
  ],
  "src": "Projeto de extensão · Computadores e Sociedade, 2026/2"
},
{
  "id": "h2",
  "k": "ped",
  "x": 27,
  "y": 24,
  "icon": "cone",
  "room": "hall",
  "title": "Ala em obras",
  "tag": "a confirmar",
  "body": [
    "Algumas salas ainda não podem ser montadas porque faltam peças. Perguntas que continuamos investigando:",
    "Por que o curso foi criado? O projeto fala em demanda do mercado. Um relato oral liga a criação à Gratificação de Estímulo à Docência, de 1998. Falta documento.",
    "Quantos alunos entraram na primeira turma, em 2004? Quem coordenou o curso de 2014 a 2019? Por que as datas de coordenação do Prof. Rezende e do Prof. Henrique se sobrepõem? Como era a primeira wiki do curso, que sumiu com o servidor?",
    "Próximas entrevistas: Edilberto Strauss, primeiro coordenador, e o Prof. Rezende, que conduziu a reforma de 2012."
  ],
  "src": "Seção “Pistas em aberto” do projeto"
},
{
  "id": "h3",
  "k": "ped",
  "x": 26,
  "y": 28,
  "icon": "book",
  "room": "hall",
  "title": "Livro de visitas",
  "body": [
    "Tem uma história, uma foto ou um documento da ECI? Este museu mora num repositório do Grêmio no GitHub.",
    "Cada turma pode acrescentar a sua sala, do mesmo jeito que se contribui com código: git commit -m \"historia: turma 20XX\"."
  ],
  "src": "github.com/gremio-eci"
},
{
  "id": "f1",
  "k": "frame",
  "x": 3,
  "y": 20,
  "icon": "doc",
  "room": "fund",
  "year": "1998",
  "title": "A lei da GED",
  "tag": "hipótese",
  "body": [
    "A Lei 9.678 cria a Gratificação de Estímulo à Docência, que passa a compor o salário de professores federais conforme a atividade de ensino.",
    "Uma versão que circula entre professores liga a GED ao surgimento de novas graduações perto da COPPE. Por enquanto, é relato oral, sem documento."
  ],
  "src": "Lei nº 9.678/1998 · Entrevista com Henrique Cukierman"
},
{
  "id": "f2",
  "k": "frame",
  "x": 6,
  "y": 20,
  "icon": "seal",
  "room": "fund",
  "year": "10 de julho de 2003",
  "title": "O Conselho Universitário aprova a ECI",
  "body": [
    "O CONSUNI aprova o curso, concebido pela Escola Politécnica com unidades da Poli e da COPPE no Centro de Tecnologia.",
    "O projeto fala em formar profissionais para a “Tecnologia da Informação Digital”, juntando computação, hardware e software, com gestão da informação. Daí o “e Informação” no nome."
  ],
  "src": "Projeto Pedagógico do Curso (PPC)"
},
{
  "id": "f3",
  "k": "ped",
  "x": 5,
  "y": 27,
  "icon": "doc",
  "room": "fund",
  "title": "O projeto que só existia em papel",
  "body": [
    "O Projeto Pedagógico original da ECI ficou arquivado em papel. Na pandemia, com a universidade fechada, foi digitalizado às pressas a partir da cópia impressa.",
    "É a prova de como a memória de um curso pode se perder, e o motivo deste museu existir."
  ],
  "src": "Nota no próprio PPC"
},
{
  "id": "f4",
  "k": "frame",
  "x": 9,
  "y": 20,
  "icon": "person",
  "room": "fund",
  "year": "2004 a 2009",
  "title": "O primeiro coordenador",
  "body": [
    "Edilberto Strauss, engenheiro mecânico de formação e doutor em Computação pelo Imperial College de Londres, coordena o curso durante a implantação.",
    "A primeira turma entra em 2004/1, pelo vestibular daquele ano, junto com outras engenharias novas da UFRJ: Petróleo, Controle e Automação, Ambiental, Alimentos e Bioprocessos."
  ],
  "src": "Perfil do professor na Poli · Jornal Conexão UFRJ, fevereiro de 2004 · SIGA"
},
{
  "id": "f5",
  "k": "ped",
  "x": 10,
  "y": 27,
  "icon": "wave",
  "room": "fund",
  "title": "Quem coordenou a ECI",
  "body": [
    "2004 a 2009: Edilberto Strauss, segundo o perfil oficial do professor na Poli.",
    "2008 a 2013: José Ferreira de Rezende, segundo o currículo Lattes dele. Ele conduziu a reforma da grade aprovada em 2012.",
    "2012 a 2014: Henrique Cukierman, segundo a entrevista. Essas datas se sobrepõem às do Prof. Rezende, e a divergência ainda precisa ser esclarecida.",
    "2014 a 2019: ainda estamos mapeando.",
    "Pelo menos desde 2019 até hoje: Luidi Gelabert Simonetti, com Diego Cadette Dutra como vice."
  ],
  "src": "Perfil na Poli · currículo Lattes · entrevista com Henrique Cukierman · páginas da Poli e do PESC",
  "tag": "fontes divergem"
},
{
  "id": "f6",
  "k": "frame",
  "x": 12,
  "y": 20,
  "icon": "graph",
  "room": "fund",
  "year": "2012",
  "title": "A grade que vale até hoje",
  "body": [
    "Depois de anos de trabalho, a reforma curricular é aprovada. O processo foi aberto em 2009 e aprovado em 14 de dezembro de 2011. Mexer em disciplina obrigatória na UFRJ é lento, e cada mudança passa por várias instâncias.",
    "O currículo original valeu para quem entrou de 2004/1 a 2011/2. Desde 2012/1 vale a versão atual: 46 disciplinas obrigatórias em 10 períodos."
  ],
  "src": "Entrevista com Henrique Cukierman · Boletim de Orientação Acadêmica e Ementário (SIGA) · SIGA"
},
{
  "id": "f7",
  "k": "ped",
  "x": 3,
  "y": 23,
  "icon": "bulb",
  "room": "fund",
  "year": "2008 a 2010",
  "title": "A onda das startups",
  "body": [
    "Muitos alunos fundam empresas ainda durante o curso. A INOA nasce de uma iniciação científica com um professor da Engenharia de Produção e vira guarda-chuva para projetos de outros alunos.",
    "Um coordenador da época trazia ex-alunos empreendedores para falar com auditórios de mais de cem estudantes."
  ],
  "src": "Entrevista com Henrique Cukierman · Entrevista com Pedro Cruz"
},
{
  "id": "f8",
  "k": "ped",
  "x": 7,
  "y": 24,
  "icon": "list",
  "room": "fund",
  "year": "2004",
  "title": "A grade de 2004",
  "body": [
    "No primeiro período, o calouro de 2004 cursava Algoritmos e Programação, Introdução à Engenharia de Computação e Informação, Circuitos Lógicos, Física I, Física Experimental I e Cálculo I.",
    "Computadores e Sociedade (COS471), a disciplina em que este museu foi feito, já estava no 4º período. Gestão de Conhecimento, Empreendedorismo e Novos Modelos de Negócio mostravam o lado \"Informação\" do nome.",
    "Hoje o curso oferece 35 vagas por ano. A Portaria nº 111, publicada no Diário Oficial da União em fevereiro de 2021, registra o reconhecimento do curso."
  ],
  "src": "SIGA, currículo para ingressantes de 2004/1 a 2011/2 · Edital SiSU 2024 da UFRJ"
},
{
  "id": "t1",
  "k": "frame",
  "x": 36,
  "y": 20,
  "icon": "math",
  "room": "casas",
  "title": "Primeira casa: os institutos",
  "body": [
    "MAC e MAE são do Instituto de Matemática. FIT, FIS, FIM e FIN, do Instituto de Física. IQG, do Instituto de Química.",
    "É o ciclo básico, o mesmo de todas as engenharias. Cálculo I, Física I e companhia. Antes de ser computação, a ECI é engenharia."
  ],
  "src": "Boletim de Orientação Acadêmica e Ementário (SIGA)"
},
{
  "id": "t2",
  "k": "frame",
  "x": 40,
  "y": 20,
  "icon": "chip",
  "room": "casas",
  "title": "Segunda casa: o DEL",
  "body": [
    "Disciplinas EEL são do Departamento de Eletrônica da Escola Politécnica, ao qual a ECI é vinculada. A ECI não tem departamento próprio.",
    "Circuitos Lógicos, Sistemas Digitais, Arquitetura de Computadores: a série que vai da porta lógica ao processador."
  ],
  "src": "Boletim de Orientação Acadêmica e Ementário (SIGA) · Wiki do Grêmio de ECI"
},
{
  "id": "t3",
  "k": "frame",
  "x": 44,
  "y": 20,
  "icon": "screen",
  "room": "casas",
  "title": "Terceira casa: a COPPE",
  "body": [
    "COS é do PESC, o Programa de Engenharia de Sistemas e Computação. COE, da Engenharia Elétrica. COC, da Engenharia Civil. COP, da Engenharia de Produção.",
    "Algoritmos, grafos, estruturas de dados, otimização, gestão. Só o PESC oferece cerca de um quarto das disciplinas do curso."
  ],
  "src": "Boletim de Orientação Acadêmica e Ementário (SIGA) · Entrevista com Henrique Cukierman"
},
{
  "id": "t4",
  "k": "ped",
  "x": 37,
  "y": 28,
  "icon": "db",
  "room": "casas",
  "title": "Criar, não usar",
  "body": [
    "“Vocês têm que saber criar um banco de dados, não usar um.”",
    "A frase de um professor, guardada pela wiki dos alunos, resume a diferença entre a ECI e um curso focado em ferramentas."
  ],
  "src": "Wiki do Grêmio de ECI",
  "quote": true
},
{
  "id": "t5",
  "k": "ped",
  "x": 42,
  "y": 28,
  "icon": "split",
  "room": "casas",
  "title": "ECI ou Eletrônica?",
  "body": [
    "Os dois cursos dividem muitas aulas, mas a ECI troca boa parte da eletrônica por computação, dados e sistemas.",
    "Como a ECI tem poucas vagas, há quem entre por Engenharia Eletrônica e de Computação e depois se transfira."
  ],
  "src": "Wiki do Grêmio de ECI"
},
{
  "id": "t6",
  "k": "ped",
  "x": 43,
  "y": 23,
  "icon": "book",
  "room": "casas",
  "title": "COS814 · História da Informática",
  "body": [
    "Entre as optativas da ECI existe uma disciplina chamada História da Informática, oferecida pelo PESC.",
    "Este museu é uma pequena contribuição ao mesmo assunto."
  ],
  "src": "Boletim de Orientação Acadêmica e Ementário (SIGA)"
},
{
  "id": "g1",
  "k": "lamp",
  "x": 17,
  "y": 11,
  "on": true,
  "icon": "lamp",
  "room": "gremio",
  "year": "2012 · aceso",
  "title": "O grêmio nasce",
  "body": [
    "Curso novo, entrada uma vez por ano, poucas eletivas e nenhuma rede no Bloco H. A turma mal se conhecia.",
    "Alunos escrevem o primeiro estatuto. Com verba da coordenação, 30 a 40 alunos vão juntos ao Congresso da Sociedade Brasileira de Computação, em Curitiba, e conseguem contas de rede e Wi-Fi com o PESC."
  ],
  "src": "Entrevista com Pedro Cruz · Entrevista com Henrique Cukierman"
},
{
  "id": "g2",
  "k": "lamp",
  "x": 19,
  "y": 14,
  "on": false,
  "icon": "lamp",
  "room": "gremio",
  "year": "2014 a 2019 · apagado",
  "title": "O grêmio se apaga",
  "body": [
    "Os fundadores saem para intercâmbio pelo Ciência sem Fronteiras e se formam. Os problemas que motivaram o grêmio estavam resolvidos, e ninguém assume."
  ],
  "src": "Entrevista com Pedro Cruz · Entrevista com Pedro Xavier"
},
{
  "id": "g3",
  "k": "lamp",
  "x": 21,
  "y": 11,
  "on": true,
  "icon": "lamp",
  "room": "gremio",
  "year": "2019 · aceso",
  "title": "A primeira refundação",
  "body": [
    "Alunos releem o estatuto antigo, fazem eleição por formulário com o DRE de cada um e marcam reuniões com a coordenação.",
    "As pautas: reformular a grade, flexibilizar eletivas e reconhecer o aluno que trabalha. A gestão também recebe os calouros e cria a Wiki de ECI."
  ],
  "src": "Entrevista com Pedro Xavier · Wiki do Grêmio de ECI"
},
{
  "id": "g4",
  "k": "lamp",
  "x": 27,
  "y": 14,
  "on": false,
  "icon": "lamp",
  "room": "gremio",
  "year": "2020 a 2023 · apagado",
  "title": "A pandemia",
  "body": [
    "Sem campus, sem grêmio. As aulas viram remotas e a organização estudantil para."
  ],
  "src": "Entrevista com Pedro Xavier"
},
{
  "id": "g5",
  "k": "lamp",
  "x": 29,
  "y": 11,
  "on": true,
  "icon": "lamp",
  "room": "gremio",
  "year": "2023 · aceso até hoje",
  "title": "A segunda refundação",
  "body": [
    "O PESC cede uma sala aos alunos da graduação. Para cuidar da chave, dos horários e das regras, os alunos refundam o grêmio com um novo estatuto.",
    "Desta vez a aposta é na convivência: salinha, jogos, vôlei, pelada da ECI e uma caneca. Uma cultura em comum para manter a luz acesa sem precisar de crise."
  ],
  "src": "Entrevista com Pedro Siqueira · Entrevista com Leonardo Nunes"
},
{
  "id": "g6",
  "k": "frame",
  "x": 20,
  "y": 8,
  "icon": "quote",
  "room": "gremio",
  "title": "O vaga-lume",
  "quote": true,
  "body": [
    "“O grêmio teve uma existência cíclica. Ele era meio vaga-lume: ligava, desligava, ligava, desligava.”",
    "Três entrevistados, de épocas diferentes, contaram a mesma história sem combinar."
  ],
  "src": "Entrevista com Henrique Cukierman, coordenador 2012–2014"
},
{
  "id": "g7",
  "k": "frame",
  "x": 27,
  "y": 8,
  "icon": "quote",
  "room": "gremio",
  "title": "Por que ele volta",
  "quote": true,
  "body": [
    "“Se não tem ninguém para tocar o grêmio, é porque ele não faz sentido. Se alguém volta a tocar, é porque houve necessidade de novo.”",
    "O grêmio é uma entidade informal. Quem representa a ECI oficialmente é o CAENG, centro acadêmico de quase todas as engenharias da Poli. O grêmio cuida do que o CAENG não alcança: os problemas de um curso pequeno e a integração da turma."
  ],
  "src": "Um dos fundadores de 2012, lembrado por Pedro Cruz · Wiki do Grêmio de ECI"
},
{
  "id": "a1",
  "k": "ped",
  "x": 4,
  "y": 8,
  "icon": "graph",
  "room": "alunos",
  "year": "2017",
  "title": "O Fluxograma da Grade",
  "body": [
    "Um aluno da ECI, Carlos Eduardo Marciano, cria um fluxograma interativo para cada um acompanhar sua trajetória na grade, com os pré-requisitos de cada disciplina.",
    "O projeto passou de turma em turma e continua no ar em gremio-eci.github.io/grade."
  ],
  "src": "Repositório gremio-eci/grade"
},
{
  "id": "a2",
  "k": "frame",
  "x": 4,
  "y": 3,
  "icon": "screen",
  "room": "alunos",
  "year": "janeiro de 2020",
  "title": "A Wiki de ECI",
  "body": [
    "O grêmio de 2019 lança um site colaborativo com matérias, professores, tutoriais e dicas de sobrevivência no Fundão.",
    "O curso já tinha tido uma wiki antes. Ela sumiu quando o servidor que a hospedava foi desligado. Por isso a nova foi feita no GitHub, sem depender de ninguém manter um servidor ligado."
  ],
  "src": "Wiki do Grêmio de ECI (README)"
},
{
  "id": "a3",
  "k": "frame",
  "x": 8,
  "y": 3,
  "icon": "git",
  "room": "alunos",
  "year": "24 a 26 de abril de 2020",
  "title": "A Editatona",
  "body": [
    "Em plena quarentena, alunos escrevem a wiki juntos pela internet, depois de uma aula de git ao vivo.",
    "O prêmio para quem mais contribuísse: adesivos e uma tampa de câmera."
  ],
  "src": "Wiki do Grêmio de ECI, página “Editatona Wiki 2020”"
},
{
  "id": "a4",
  "k": "ped",
  "x": 8,
  "y": 8,
  "icon": "board",
  "room": "alunos",
  "title": "A protoboard herdada",
  "body": [
    "Circuitos Lógicos, no primeiro período, é uma das poucas matérias que exigem material comprado: uma protoboard grande e vários circuitos integrados.",
    "A tradição é pegar emprestado de quem já cursou e, no fim, passar adiante. A wiki ensina até a montar uma protoboard grande juntando três pequenas, que sai mais barato."
  ],
  "src": "Wiki do Grêmio de ECI"
},
{
  "id": "a5",
  "k": "ped",
  "x": 4,
  "y": 12,
  "icon": "mail",
  "room": "alunos",
  "title": "A lenda do SAIR",
  "body": [
    "Uma longa discussão na lista de e-mails de todos os alunos da Poli terminou com alguém escrevendo “para sair dessa lista envie SAIR”.",
    "Centenas de alunos responderam “SAIR” para todo mundo. Ninguém saiu. Desde então, o envio para a lista inteira foi limitado. De vez em quando, alguém ainda tenta."
  ],
  "src": "Wiki do Grêmio de ECI"
},
{
  "id": "a6",
  "k": "ped",
  "x": 8,
  "y": 12,
  "icon": "tray",
  "room": "alunos",
  "title": "A fila do bandejão",
  "tag": "em investigação",
  "body": [
    "Diz a lenda que, depois da primeira prova de Cálculo I, a fila do bandejão cai pela metade.",
    "Ninguém mediu ainda. Há um formando querendo testar a hipótese."
  ],
  "src": "Entrevista com Leonardo Nunes"
},
{
  "id": "v1",
  "k": "npc",
  "x": 38,
  "y": 6,
  "c": [
    "#C9784A",
    "#3A3A48",
    "#2B1E16"
  ],
  "room": "vozes",
  "title": "Henrique Cukierman",
  "year": "professor de Computadores e Sociedade desde 2006 · coordenador 2012–2014",
  "quote": true,
  "body": [
    "“Jogo é um tripé: o pessoal da computação faz a máquina, o de Belas Artes faz o design, o de Letras faz o roteiro. Eu queria os três na mesma sala.”",
    "“Vocês têm que ter uma capacidade política de proposição, de contestação, de negociação.”"
  ],
  "src": "Entrevista com Henrique Cukierman, 09/10/2026"
},
{
  "id": "v2",
  "k": "npc",
  "x": 43,
  "y": 6,
  "c": [
    "#4A7BC9",
    "#2A2F3E",
    "#1A1A1A"
  ],
  "room": "vozes",
  "title": "Pedro Cruz",
  "year": "aluno desde 2010 · doutor pelo GTA/COPPE · hoje professor do curso",
  "quote": true,
  "body": [
    "“A ECI é feita para você produzir software de qualidade. Não dá para fazer isso sem entender como ele vai ser executado. E o software existe para atender seres humanos.”",
    "“O professor tem que ser um sedutor. Tem que entender o anseio de quem quer aprender e seduzir essa pessoa a aprender.”"
  ],
  "src": "Entrevista com Pedro Cruz, 06/11/2026"
},
{
  "id": "v3",
  "k": "npc",
  "x": 38,
  "y": 10,
  "c": [
    "#5BB38A",
    "#33384A",
    "#3B2A1E"
  ],
  "room": "vozes",
  "title": "Pedro Xavier",
  "year": "ingresso 2018 · formado 2023 · refundou o grêmio em 2019",
  "quote": true,
  "body": [
    "“Faculdade serve para isso: criar comunidade. Até hoje a galera que estudou junto se indica e trabalha junto.”",
    "O conselho dele para calouros: as melhores iniciações científicas começam quando você procura o professor e diz “quero entender mais disso”."
  ],
  "src": "Entrevista com Pedro Xavier, 04/11/2026"
},
{
  "id": "v4",
  "k": "npc",
  "x": 43,
  "y": 10,
  "c": [
    "#D9B44A",
    "#2E3342",
    "#1E1A16"
  ],
  "room": "vozes",
  "title": "Pedro Siqueira",
  "year": "ingresso 2019 · formado 2025 · presidente do grêmio 2023–24",
  "quote": true,
  "body": [
    "“Hoje o código ficou fácil de gerar e virou commodity. O diferencial é saber depurar, construir e arquitetar um sistema complexo de verdade, e isso a gente aprende muito bem na ECI.”",
    "“Você vai aprender todas as bases da computação e um pouco de cada área.”"
  ],
  "src": "Entrevista com Pedro Siqueira"
},
{
  "id": "v5",
  "k": "npc",
  "x": 40,
  "y": 14,
  "c": [
    "#B05BC9",
    "#2B3040",
    "#2A1D14"
  ],
  "room": "vozes",
  "title": "Leonardo Nunes",
  "year": "ingresso 2022 · formando · ajudou a escrever o estatuto de 2023",
  "quote": true,
  "body": [
    "“É um curso modernoso num lugar jurássico. Ensina computação raiz, e cada um constrói a sua própria carreira.”",
    "“Antes de ser computação e informação, é um curso de engenharia.”"
  ],
  "src": "Entrevista com Leonardo Nunes, 27/10/2026"
},
{
  "id": "s1",
  "k": "frame",
  "x": 18,
  "y": 1,
  "icon": "key",
  "room": "salinha",
  "year": "2023",
  "title": "Uma sala para os alunos",
  "body": [
    "O PESC cede uma sala ociosa para os alunos da graduação. Antes de se firmar, ela quase foi parar no Bloco I.",
    "Gerir a chave, os horários e as regras da salinha foi o motivo da refundação do grêmio em 2023."
  ],
  "src": "Entrevista com Pedro Siqueira · Entrevista com Leonardo Nunes"
},
{
  "id": "s2",
  "k": "ped",
  "x": 29,
  "y": 4,
  "icon": "mug",
  "room": "salinha",
  "title": "A caneca da ECI",
  "body": [
    "Junto com a salinha vieram os símbolos: caneca, vôlei, pelada da ECI.",
    "Pode parecer pouco, mas é a aposta da geração de 2023: identidade em comum mantém o grêmio vivo mesmo quando não há crise."
  ],
  "src": "Entrevista com Pedro Siqueira · Entrevista com Leonardo Nunes"
},
{
  "id": "s3",
  "k": "ped",
  "x": 17,
  "y": 5,
  "icon": "list",
  "room": "salinha",
  "title": "O que os veteranos queriam ter sabido",
  "body": [
    "Vá atrás do professor para fazer iniciação científica. Sua turma é sua rede: estágios vêm de indicação. A base de computação vale mais na era da IA.",
    "Saia do Bloco H, coma no bandejão central. Herde a protoboard. Use o Fluxograma, a Wiki e o Polimail. Muitas matérias só abrem uma vez por ano: planeje a grade."
  ],
  "src": "Entrevistas e Wiki do Grêmio de ECI"
},
{
  "id": "s4",
  "k": "frame",
  "x": 30,
  "y": 1,
  "icon": "shield",
  "room": "salinha",
  "title": "A lacuna que os alunos apontam",
  "body": [
    "Alunos e egressos citam a ausência de uma disciplina de segurança da informação como a maior falta da grade atual.",
    "É uma das pautas possíveis para a próxima reforma curricular."
  ],
  "src": "Entrevista com Pedro Siqueira · Entrevista com Leonardo Nunes"
}
];
