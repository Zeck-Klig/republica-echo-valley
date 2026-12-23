<?php
/* Echo Valley — instalador do banco compartilhado.
   Abra esta página uma vez no navegador depois de enviar os
   arquivos e preencher o config.php. Ela cria a tabela
   ev_store (se ainda não existir) e testa a conexão.
   Depois que funcionar, APAGUE este arquivo (instalar.php)
   do servidor. Rodar de novo não apaga nenhum dado. */

header('Content-Type: text/html; charset=utf-8');

function ev_page($title, $body) {
    echo '<!doctype html><html lang="pt-BR"><head><meta charset="utf-8">';
    echo '<meta name="viewport" content="width=device-width, initial-scale=1">';
    echo '<title>' . htmlspecialchars($title) . ' — Echo Valley</title>';
    echo '<style>body{font-family:Georgia,serif;background:#f2efe7;color:#21261f;';
    echo 'max-width:640px;margin:40px auto;padding:0 20px;line-height:1.6}';
    echo 'h1{color:#12291e}.ok{background:#e2efdf;border:1px solid #7ba05b;';
    echo 'padding:14px 18px;border-radius:10px}.err{background:#f6e3e0;';
    echo 'border:1px solid #b96a5e;padding:14px 18px;border-radius:10px}';
    echo 'code{background:#eae6d8;padding:1px 6px;border-radius:4px}</style></head><body>';
    echo $body;
    echo '</body></html>';
    exit;
}

$configFile = __DIR__ . '/config.php';
if (!file_exists($configFile)) {
    ev_page('Falta o config.php',
        '<h1>Quase lá: falta o config.php</h1>' .
        '<div class="err"><p>Não encontrei o arquivo <code>config.php</code> ' .
        'nesta pasta.</p><p>Copie o <code>config.exemplo.php</code> com o nome ' .
        '<code>config.php</code>, preencha com os dados do banco MySQL do painel ' .
        'da hospedagem PHP com MySQL e recarregue esta página.</p></div>');
}

$config = require $configFile;
if (!is_array($config) || empty($config['host']) || empty($config['banco'])) {
    ev_page('config.php incompleto',
        '<h1>config.php incompleto</h1><div class="err">' .
        '<p>Confira se host, banco, usuário, senha e segredo estão preenchidos.</p></div>');
}

try {
    $dsn = 'mysql:host=' . $config['host'] .
           ';dbname=' . $config['banco'] .
           ';charset=utf8mb4';
    $pdo = new PDO($dsn, $config['usuario'], $config['senha'], array(
        PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
        PDO::ATTR_TIMEOUT => 8,
    ));
    $pdo->exec(
        "CREATE TABLE IF NOT EXISTS ev_store (" .
        "chave VARCHAR(190) NOT NULL PRIMARY KEY, " .
        "valor MEDIUMTEXT NULL, " .
        "atualizado_em TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP " .
        "ON UPDATE CURRENT_TIMESTAMP" .
        ") ENGINE=InnoDB DEFAULT CHARSET=utf8mb4"
    );
    $count = $pdo->query('SELECT COUNT(*) FROM ev_store')->fetchColumn();
} catch (Exception $e) {
    ev_page('Não conectou no banco',
        '<h1>Não consegui conectar no banco</h1><div class="err">' .
        '<p>Confira no painel da hospedagem PHP com MySQL (MySQL Databases) se o host, ' .
        'o nome do banco, o usuário e a senha do <code>config.php</code> ' .
        'estão copiados exatamente como aparecem lá, sem espaços sobrando.</p>' .
        '<p>Detalhe técnico: ' . htmlspecialchars($e->getMessage()) . '</p></div>');
}

ev_page('Banco pronto',
    '<h1>Banco compartilhado pronto</h1>' .
    '<div class="ok"><p>A tabela <code>ev_store</code> existe e a conexão ' .
    'funcionou. Registros guardados agora: <strong>' . (int)$count . '</strong>.</p>' .
    '<p>Agora abra o portal, entre com a sua conta de mestre e faça uma ' .
    'pequena alteração (ex.: publicar uma notícia). Depois abra o site em ' .
    'outro navegador ou no celular: a alteração tem que aparecer lá também.</p></div>' .
    '<p><strong>Importante:</strong> depois de testar, apague o arquivo ' .
    '<code>instalar.php</code> do servidor.</p>' .
    '<p><a href="index.html">Abrir o Portal Echo Valley</a></p>');
