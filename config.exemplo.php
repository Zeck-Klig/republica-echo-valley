<?php
/* ============================================================
   Echo Valley — configuração do banco (EXEMPLO)
   ------------------------------------------------------------
   1. Copie este arquivo com o nome config.php
      (na mesma pasta do api.php, dentro de htdocs).
   2. Preencha com os dados do banco MySQL que a hospedagem PHP com MySQL
      mostra no painel (MySQL Databases):
        host    -> geralmente algo como sql123.hospedagem-php-mysql.com
        banco   -> nome do banco, ex.: if0_12345678_echovalley
        usuario -> ex.: if0_12345678
        senha   -> a senha do banco (ou da conta de hospedagem)
   3. Troque o 'segredo' por uma frase sua e coloque a MESMA
      frase em js/ev-chave.js.
   Ao atualizar o site, NÃO apague nem sobrescreva o config.php.
   ============================================================ */

return array(
    'host'    => 'sqlXXX.hospedagem-php-mysql.com',
    'banco'   => 'if0_XXXXXXXX_echovalley',
    'usuario' => 'if0_XXXXXXXX',
    'senha'   => 'COLOQUE-A-SENHA-DO-BANCO-AQUI',
    'segredo' => 'echo-valley-troque-esta-chave',
);
