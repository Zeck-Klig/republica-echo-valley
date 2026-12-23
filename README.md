# Republica de Echo Valley

Portal Oficial do Governo de Echo Valley, site interativo criado para dar realismo as sessoes de RPG de mesa Whogere. Echo Valley e uma cidade ficticia com governo, servicos, radio, mapa, trabalhos, banco, segredos e uma area restrita de agentes.

Site: https://republicaechovalley.site.je

Acesso demo, sem controle total: login `visitante`, senha `echo-valley-demo`

## Tudo que o site faz

### Paginas publicas
- Inicio, noticias, servicos publicos e area do cidadao
- Downloads publicos
- Blog e caderno
- Mapa da cidade com 74 locais, casas dos cidadaos com plantas

### Radio
- Radio Voz da Cidade 101,7 FM
- Radios reais funcionais dentro do portal
- Radio do sistema com programacao e falas que mudam de acordo com a hora do acesso

### Trabalhos e jogos
- Trabalhos interativos que pagam no Banco do Vale
- Fliperama Pixel Vale: Quebra-Blocos do Vale, Bate no Topo, Tiro ao Alvo da Feira, Esquadrao Eco, Corrida da Estrada Velha, Confeitaria Doce Vale
- Mini jogos, recordes pessoais, mercado, pets e criaturas desenhadas

### Conta, login e fichas
- Cadastro e login de moradores e jogadores
- Sign-up, esqueci a senha e sessao persistente
- Fichas editaveis e persistentes por classe, com atributos, PV, CA, iniciativa e movimento
- Area do mestre separada

### Banco do Vale
- Conta por morador/jogador com saldo inicial
- Boleto que debita, inventario, casa, cozinha e pets
- Compras que aparecem no inventario e na casa
- Assinaturas cursivas

### Segredos espalhados
- O olho que aparece e os pequenos olhos pelo site
- Downloads ocultos por palavra-chave
- Enigmas e saga com decodificador
- Entrada escondida da area de login secreto

### Area secreta dos agentes
- Central de agentes com niveis de clearance
- Arquivos secretos e relatorios
- Area pessoal, adicionar agente, registros estranhos
- Modelos operacionais, enviar relatorio, relatorios da equipe e organograma
- Arquivo Whogere com a lore, criaturas e ressuscitados
- Mapa da sede com andares e zonas de acesso
- Olho Carmesim e enigmas internos

### Banco de dados
Cada instalacao usa o seu proprio MySQL. Baixe `banco-de-dados.sql`, crie um banco seu, importe o SQL, copie `config.exemplo.php` para `config.php` e preencha com os dados do seu banco. Nao edite nem use o banco pessoal do autor. Senhas nao ficam neste repositorio.

## Pastas deste repositorio
- `Trabalhos/` trabalhos do portal
- `Jogos/` jogos e fliperama
- `Banco/` sistema bancario
- `Login/` login, sign-up e esqueci a senha
- `Radio/` radios reais e radio do sistema por horario
- `Segredos/` arquivos e segredos espalhados
- `Area-Secreta/` area dos agentes
- `Acesso-Demo/` perfil visitante
- `js/` e `css/` codigo do portal

## Tecnologias
HTML, CSS, JavaScript, PHP e MySQL.

## Autor
Zeck Kliglinton Duarte, Blarck, criacao de RPG.
