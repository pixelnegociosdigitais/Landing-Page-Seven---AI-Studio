<?php
declare(strict_types=1);
require __DIR__ . '/common.php';
requireAdmin();

$raw = file_get_contents('php://input', false, null, 0, 4097);
if ($raw === false || strlen($raw) > 4096) fail(400, 'Solicitação inválida.');
$data = json_decode($raw, true);
$url = $data['url'] ?? '';
if (!is_string($url) || !preg_match('~^/uploads/(news|partners)/([a-f0-9]{32}\\.webp)$~D', $url, $match)) {
    fail(400, 'Endereço de imagem inválido.');
}
$path = mediaDirectory($match[1]) . '/' . $match[2];
if (is_link($path)) fail(400, 'Arquivo inválido.');
if (is_file($path) && !unlink($path)) fail(500, 'Falha ao excluir imagem.');
respond(200, ['success' => true]);
