## Como executar o Unicraft

Para executar o Unicraft, é necessário ter o Node.js e o npm instalados na máquina. Em seguida, abra o terminal na pasta do projeto e execute os seguintes comandos, nesta ordem:
- npm install — instala as dependências necessárias para o funcionamento do projeto.
- npm run dev — inicia o servidor de desenvolvimento do Unicraft.
Após executar esses comandos, o jogo estará disponível no endereço http://127.0.0.1:5173/, desde que essa porta esteja disponível.

## Estrutura do projeto
O projeto está organizado nas seguintes pastas:
- src — código do jogo, com o main.js (ponto de entrada) e o style.css.
- src/world — geração do mundo, chunks, blocos e dados salvos.
- src/player — jogador, física e carregamento da picareta.
- src/entities — Steve, Villager e animais.
- src/ui — menu Controls.
- public — fonte, modelo da picareta e texturas, separadas em blocks, animals, characters e items.

## Controles do Jogo
Durante a execução do Unicraft, é possível modificar características do mundo e do personagem por meio do menu Controls, além de utilizar os seguintes comandos:

W, A, S, D: movimentar o personagem pelo cenário.
Shift: correr.
Espaço: pular.
Mouse: controlar a direção da câmera.
Clique esquerdo do mouse: quebrar ou posicionar blocos, dependendo do item selecionado.
Teclas 1 a 8: selecionar os diferentes tipos de blocos disponíveis na barra de ferramentas.
Tecla 0: selecionar a picareta para remover blocos do cenário.
Tecla F10: alternar entre a câmera do jogador e a câmera de debug.
Tecla U: exibir ou ocultar o menu de configurações (Controls).
Tecla L: ativar ou desativar a luz direcional.
Tecla K: ativar ou desativar a luz ambiente.
Tecla R: executar um superpulo de recuperação, permitindo que o personagem retorne à superfície caso fique preso no terreno.
Tecla Esc: abrir o menu do jogo.
Tecla I: salvar o progresso e as modificações realizadas no mundo.
Tecla O: carregar o mundo salvo anteriormente.

Esses comandos permitem explorar o ambiente tridimensional, construir e modificar estruturas, controlar a iluminação e salvar o progresso realizado durante a jogabilidade.

## Créditos

Boa parte do código deste projeto é igual à do repositório [dgreenheck/minecraft-threejs-clone](https://github.com/dgreenheck/minecraft-threejs-clone), de Daniel Greenheck. Vêm de lá, entre outras coisas, a geração do mundo em chunks, os biomas, a física, o jogador, a barra de ferramentas, a tela inicial, o save/load e o super pulo, além de parte das texturas, da fonte e do modelo da picareta.

Não encontramos nesse repositório: Steve, Villager, vacas e galinhas, folhas nevadas, recoloração da picareta de diamante e os atalhos L e K de iluminação.

## Melhorias em relação à Entrega 4
Em relação à Entrega 4, o Unicraft recebeu diversas melhorias de jogabilidade, mundo e visuais, segue a lista:
- Implementação de novos biomas: expansão da geração procedural do mundo, incluindo regiões de neve (Tundra), floresta temperada, selva e deserto, com características e elementos naturais próprios.
- Aprimoramento da vegetação: adição de diferentes tipos de árvores, cactos e vegetação específica para os biomas, incluindo árvores com folhas cobertas de neve na Tundra.
- Adição de animais: implementação de vacas e galinhas com modelos tridimensionais compostos por diferentes partes geométricas, animações e movimentação autônoma pelo cenário.
- Texturização dos animais: aplicação de texturas específicas para a pele, pelagem e demais características das vacas e galinhas, mantendo a estética pixelada do Minecraft.
- Implementação da picareta: adição de uma ferramenta tridimensional utilizada pelo jogador para quebrar blocos, com aparência de picareta de diamante.
- Nova barra de ferramentas: implementação de uma toolbar na parte inferior da tela, permitindo visualizar os blocos disponíveis, identificar o item selecionado e alternar entre os diferentes materiais pelas teclas '1' a '8'.
- Aprimoramento da interface: implementação de uma tela inicial com o nome do jogo e os principais comandos, além de melhorias na organização do menu Controls.
- Novas configurações do mundo: ampliação das opções do menu Controls, permitindo modificar características dos biomas, geração de árvores, terreno e outros elementos do cenário.
- Controle das fontes de iluminação pelo menu: adição de opções para ativar ou desativar individualmente a luz direcional e a luz ambiente diretamente pelo menu Controls, mantendo os atalhos 'L' e 'K'.
- Aprimoramento das texturas do cenário: atualização das texturas dos cactos e criação de texturas específicas para as folhas nevadas, proporcionando maior variedade visual aos biomas.
- Sistema de Save e Load: implementação de funcionalidades para salvar e carregar as modificações realizadas no mundo, utilizando as teclas 'I' e 'O', respectivamente.
- Comando de recuperação do jogador: implementação de um superpulo pela tecla 'R', permitindo que o personagem retorne à superfície caso fique preso no terreno.
- Melhorias na interface de depuração: configuração do menu Controls para iniciar oculto e remoção do contador de FPS, proporcionando uma visualização mais limpa do jogo.
- Preservação das funcionalidades anteriores: manutenção dos personagens Steve e Villager, suas texturas e animações, alternância entre câmeras, iluminação e interação com blocos implementadas nas entregas anteriores.