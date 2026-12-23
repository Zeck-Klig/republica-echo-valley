# Portal Echo Valley na hospedagem PHP com MySQL, com banco compartilhado

Este pacote faz o portal funcionar **para você e para os players ao mesmo
tempo**, de graça, na sua hospedagem hospedagem PHP com MySQL
(`republicaechovalley.site.je`).

Antes, cada navegador guardava os dados sozinho: o player se cadastrava no
celular dele e você não via nada. Agora contas, fichas, boletos, saldo,
notícias, inventário, pets, casa, relatórios e blogs ficam guardados num
banco MySQL no servidor, e todo mundo vê os mesmos dados.

O site foi dividido em vários arquivos pequenos (HTML, CSS e JS separados),
porque a hospedagem PHP com MySQL apaga arquivos HTML/PHP/JS maiores que 1 MB. Nenhum
arquivo deste pacote passa de 150 KB.

---

## Passo 1 — Criar o banco MySQL na hospedagem PHP com MySQL

1. Entre na sua conta da hospedagem PHP com MySQL e abra a conta do site
   `republicaechovalley.site.je`.
2. Clique em **Control Panel** (isso também libera o FTP/File Manager).
3. Procure **MySQL Databases** e crie um banco novo, por exemplo com o nome
   `echovalley`. O nome final fica algo como `if0_12345678_echovalley`.
4. Anote os dados que o painel mostra:
   - **MySQL Host Name** (ex.: `sql123.hospedagem-php-mysql.com`)
   - **Database Name** (ex.: `if0_12345678_echovalley`)
   - **MySQL User Name** (ex.: `if0_12345678`)
   - **MySQL Password** (a senha do banco; em algumas contas é a mesma senha
     da hospedagem — o painel mostra qual é)

## Passo 2 — Preencher o config.php

1. Neste pacote, copie o arquivo `config.exemplo.php` com o nome
   **`config.php`** (na mesma pasta).
2. Abra o `config.php` num editor de texto e troque os valores de exemplo
   pelos dados que você anotou no Passo 1.
3. Troque também o `'segredo'` por uma frase sua, por exemplo
   `'vale-do-eco-2026-segredo-do-grupo'`.
4. Abra o arquivo `js/ev-chave.js` e coloque **a mesma frase** entre as
   aspas. Os dois têm que ser iguais, senão o site não conversa com o banco.

> A chave do grupo fica visível no código da página. Ela serve para barrar
> robôs e estranhos, não é segurança de verdade contra quem abrir o site.
> As senhas fictícias dos agentes continuam no código, como já conversamos.
> Use este site só com o seu grupo fechado, não divulgue o endereço
> publicamente.

## Passo 3 — Enviar os arquivos para htdocs

1. No painel da hospedagem PHP com MySQL, abra o **File Manager** e entre na pasta
   **`htdocs`**.
2. Apague os arquivos padrão que estiverem lá dentro (ex.: `index2.html`),
   se existirem. **Não apague** um `config.php` que você já tenha enviado
   numa instalação anterior.
3. Envie **todo o conteúdo desta pasta** para dentro de `htdocs`, mantendo as
   pastas `css/` e `js/` do jeito que estão:
   - `index.html`
   - `api.php`, `instalar.php`, `config.php` (o que você preencheu)
   - `config.exemplo.php` (pode enviar, não atrapalha)
   - as pastas `css/` e `js/` inteiras

   Dica: se o File Manager deixar enviar um ZIP e extrair lá dentro, envie o
   `echo-valley-hospedagem-php-mysql-mysql.zip` para `htdocs` e extraia. Depois
   confira se o `index.html` ficou direto em `htdocs`, e não dentro de uma
   subpasta.

## Passo 4 — Instalar o banco

1. Abra no navegador: `https://republicaechovalley.site.je/instalar.php`
2. Tem que aparecer **"Banco compartilhado pronto"**.
   - Se aparecer "falta o config.php", o arquivo não foi enviado ou ficou
     com outro nome.
   - Se aparecer "não consegui conectar", confira host/banco/usuário/senha
     no `config.php`, copiados exatamente como no painel, sem espaços.
3. Depois de funcionar, **apague o `instalar.php`** do servidor.

## Passo 5 — Testar com duas contas/navegadores

1. **Primeiro abra o site no seu navegador de sempre**, onde o seu mundo já
   existe, e entre como mestre. Na primeira abertura, os dados que só
   existiam no seu navegador sobem para o banco e viram o mundo oficial.
   Faça isso **antes** de mandar o link para os players.
2. Faça uma alteração fácil de reconhecer: publique uma notícia de teste ou
   mande um valor pequeno para um morador.
3. Abra o site em **outro navegador** (ou janela anônima, ou no celular),
   entre com outra conta e confira se a alteração aparece lá.
4. Cadastre um player de teste nesse segundo navegador, recarregue o
   primeiro e confira se o player aparece para o mestre em
   "Moradores & Fichas".
5. Se algo não aparecer: recarregue a página. Quando outro jogador muda
   algo com a sua página aberta, aparece um aviso embaixo pedindo para
   recarregar.

## Como atualizar o site depois

Você pode reenviar o site inteiro quando quiser:

1. Envie os arquivos novos para `htdocs`, substituindo os antigos.
2. **Não apague nem sobrescreva o `config.php`** — é ele que guarda os dados
   do banco. O banco em si não é tocado pela atualização, então contas,
   fichas e dinheiro dos players sobrevivem.
3. Se você trocou a chave do grupo, **não reenvie o `js/ev-chave.js`** (ou
   troque a frase de novo depois de enviar).
4. Não precisa rodar o `instalar.php` de novo.

## Limitações honestas

- **Conflito:** se duas pessoas salvam a mesma coisa ao mesmo tempo, vale o
  último salvamento. Para uma mesa pequena de RPG, isso raramente aparece;
  evitem editar a mesma ficha/boleto ao mesmo tempo.
- **Atualização ao vivo:** a página não muda sozinha na tela de quem já
  está dentro; aparece um aviso para recarregar quando outro jogador salva
  algo.
- **Login continua por aparelho:** cada pessoa entra com a conta dela em
  cada navegador/celular. A sessão não é compartilhada (de propósito).
- **Sem banco configurado, o site não quebra:** ele volta a funcionar como
  antes, só com os dados daquele navegador.
- **Fotos de perfil enviadas** ficam guardadas no banco junto com os dados.
  Fotos muito grandes podem deixar o salvamento lento; prefira imagens
  pequenas. A galeria de avatares pré-definidos pode não carregar nesta
  cópia (os avatares desenhados e as fotos enviadas funcionam).
- **Conta gratuita:** a hospedagem PHP com MySQL pode suspender contas com quase
  nenhuma visita por muito tempo, e tem limite diário de acessos bem alto
  para um grupo pequeno. Abrir o site de vez em quando mantém a conta viva.
- **Backup:** de tempos em tempos, no painel (phpMyAdmin), exporte a tabela
  `ev_store`. É nela que mora o mundo inteiro da campanha.
