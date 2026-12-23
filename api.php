<?php
/* ============================================================
   Echo Valley — API do banco compartilhado (hospedagem PHP com MySQL)
   Guarda as chaves "evp_*" do portal numa tabela MySQL
   (ev_store), para o mestre e os players verem os mesmos
   dados: contas, fichas, boletos, saldo, notícias, pets etc.

   Segurança proporcional a um RPG fechado: toda chamada
   precisa da chave do grupo (config.php), enviada pelo
   portal no cabeçalho X-EV-Secret. Essa chave também fica
   visível no código da página (js/ev-chave.js), então ela
   barra robôs e estranhos, mas NÃO é segurança de verdade
   contra quem abrir o site. Use só com o seu grupo.
   ============================================================ */

header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store, no-cache, must-revalidate');
header('X-Content-Type-Options: nosniff');

function ev_fail($code, $msg) {
    http_response_code($code);
    echo json_encode(array('ok' => false, 'error' => $msg));
    exit;
}

$configFile = __DIR__ . '/config.php';
if (!file_exists($configFile)) {
    ev_fail(503, 'config_missing');
}
$config = require $configFile;
if (!is_array($config) || empty($config['segredo'])) {
    ev_fail(503, 'config_invalid');
}

/* Corpo da requisição (para o save) */
$raw = file_get_contents('php://input');
$body = null;
if ($raw !== false && $raw !== '') {
    $decoded = json_decode($raw, true);
    if (is_array($decoded)) {
        $body = $decoded;
    }
}

/* Chave do grupo: cabeçalho X-EV-Secret ou campo _secret do JSON */
$secret = '';
if (isset($_SERVER['HTTP_X_EV_SECRET'])) {
    $secret = $_SERVER['HTTP_X_EV_SECRET'];
} elseif ($body !== null && isset($body['_secret'])) {
    $secret = $body['_secret'];
}
if (!is_string($secret) || !hash_equals((string)$config['segredo'], $secret)) {
    ev_fail(401, 'unauthorized');
}

/* Conexão MySQL */
try {
    $dsn = 'mysql:host=' . $config['host'] .
           ';dbname=' . $config['banco'] .
           ';charset=utf8mb4';
    $pdo = new PDO($dsn, $config['usuario'], $config['senha'], array(
        PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
        PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
        PDO::ATTR_TIMEOUT => 8,
    ));
} catch (Exception $e) {
    ev_fail(503, 'db_unavailable');
}

/* Tabela chave-valor (criada sozinha na primeira chamada) */
try {
    $pdo->exec(
        "CREATE TABLE IF NOT EXISTS ev_store (" .
        "chave VARCHAR(190) NOT NULL PRIMARY KEY, " .
        "valor MEDIUMTEXT NULL, " .
        "atualizado_em TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP " .
        "ON UPDATE CURRENT_TIMESTAMP" .
        ") ENGINE=InnoDB DEFAULT CHARSET=utf8mb4"
    );
} catch (Exception $e) {
    ev_fail(503, 'db_unavailable');
}

$action = isset($_GET['action']) ? $_GET['action'] : '';

if ($action === 'ping') {
    echo json_encode(array('ok' => true, 'pong' => true));
    exit;
}

if ($action === 'load') {
    try {
        $rows = $pdo->query('SELECT chave, valor FROM ev_store')->fetchAll();
    } catch (Exception $e) {
        ev_fail(503, 'db_unavailable');
    }
    $data = array();
    foreach ($rows as $row) {
        $data[$row['chave']] = $row['valor'];
    }
    echo json_encode(array('ok' => true, 'data' => $data));
    exit;
}

if ($action === 'save') {
    if ($body === null || !isset($body['items']) || !is_array($body['items'])) {
        ev_fail(400, 'bad_request');
    }
    $items = $body['items'];
    if (count($items) > 100) {
        ev_fail(400, 'too_many_items');
    }
    $upsert = $pdo->prepare(
        'INSERT INTO ev_store (chave, valor) VALUES (:chave, :valor) ' .
        'ON DUPLICATE KEY UPDATE valor = VALUES(valor)'
    );
    $delete = $pdo->prepare('DELETE FROM ev_store WHERE chave = :chave');
    $saved = 0;
    try {
        $pdo->beginTransaction();
        foreach ($items as $key => $value) {
            /* Só chaves do portal; a sessão de login nunca sobe. */
            if (!is_string($key) ||
                !preg_match('/^evp_[A-Za-z0-9_]+$/', $key) ||
                $key === 'evp_session_v38') {
                continue;
            }
            if ($value === null) {
                $delete->execute(array(':chave' => $key));
                $saved++;
            } elseif (is_string($value) && strlen($value) <= 4194304) {
                $upsert->execute(array(':chave' => $key, ':valor' => $value));
                $saved++;
            }
        }
        $pdo->commit();
    } catch (Exception $e) {
        if ($pdo->inTransaction()) {
            $pdo->rollBack();
        }
        ev_fail(503, 'db_unavailable');
    }
    echo json_encode(array('ok' => true, 'saved' => $saved));
    exit;
}

ev_fail(400, 'unknown_action');
