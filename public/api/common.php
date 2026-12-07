<?php
declare(strict_types=1);

ini_set('display_errors', '0');
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');
header('X-Content-Type-Options: nosniff');

function respond(int $status, array $data): never {
    http_response_code($status);
    echo json_encode($data, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    exit;
}
function fail(int $status, string $message): never {
    respond($status, ['error' => $message]);
}
set_exception_handler(function (Throwable $error): void {
    error_log('Seven media API: ' . get_class($error));
    fail(500, 'Não foi possível processar a imagem.');
});

const FIREBASE_PROJECT = "gen-lang-client-0643317588";
const FIREBASE_API_KEY = "AIzaSyB75WI-3fma6oHYbgnDYMaN7Zk79f7po5k";
const ADMIN_UIDS = ["KIdKlLAmMCSsDjrMRdGbVlcymRZ2","D1AQB8Hjmzf3ZUVxtdvwSueVhKf1"];
const MEDIA_ROOT = __DIR__ . '/../uploads';

function requireAdmin(): void {
    if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') {
        header('Allow: POST');
        fail(405, 'Método não permitido.');
    }
    $authorization = $_SERVER['HTTP_AUTHORIZATION'] ?? $_SERVER['REDIRECT_HTTP_AUTHORIZATION'] ?? '';
    if (!preg_match('/^Bearer ([A-Za-z0-9._-]{1,8192})$/iD', $authorization, $matches)) {
        fail(401, 'Autenticação necessária.');
    }
    $token = $matches[1];
    // Google validates the Firebase ID token and returns the corresponding account.
    $curl = curl_init('https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=' . rawurlencode(FIREBASE_API_KEY));
    if ($curl === false) fail(503, 'Serviço de autenticação indisponível.');
    curl_setopt_array($curl, [
        CURLOPT_POST => true,
        CURLOPT_POSTFIELDS => json_encode(['idToken' => $token]),
        CURLOPT_HTTPHEADER => ['Content-Type: application/json'],
        CURLOPT_RETURNTRANSFER => true,
        CURLOPT_CONNECTTIMEOUT => 5,
        CURLOPT_TIMEOUT => 12,
        CURLOPT_FOLLOWLOCATION => false,
        CURLOPT_SSL_VERIFYPEER => true,
        CURLOPT_SSL_VERIFYHOST => 2,
    ]);
    $body = curl_exec($curl);
    $status = curl_getinfo($curl, CURLINFO_RESPONSE_CODE);
    curl_close($curl);
    if ($body === false || $status === 429 || $status >= 500) fail(503, 'Serviço de autenticação indisponível.');
    if ($status !== 200) fail(401, 'Sessão inválida ou expirada.');
    $account = json_decode($body, true)['users'][0] ?? null;
    if (!is_array($account) || !empty($account['disabled'])) fail(401, 'Sessão inválida.');
    // Inspect claims only after successful remote token validation.
    $parts = explode('.', $token);
    if (count($parts) !== 3) fail(401, 'Token inválido.');
    $claims = json_decode(base64_decode(strtr($parts[1], '-_', '+/'), true) ?: '', true);
    $uid = $account['localId'] ?? '';
    if (!is_array($claims) || ($claims['aud'] ?? '') !== FIREBASE_PROJECT ||
        ($claims['iss'] ?? '') !== 'https://securetoken.google.com/' . FIREBASE_PROJECT ||
        ($claims['sub'] ?? '') !== $uid || ($claims['exp'] ?? 0) <= time() ||
        ($claims['iat'] ?? PHP_INT_MAX) > time() + 60 ||
        ($claims['auth_time'] ?? 0) < (int)($account['validSince'] ?? 0)) {
        fail(401, 'Sessão inválida ou expirada.');
    }
    if (!in_array($uid, ADMIN_UIDS, true)) fail(403, 'Acesso não autorizado.');
}

function mediaDirectory(string $kind): string {
    if (!in_array($kind, ['news', 'partners'], true)) fail(400, 'Categoria inválida.');
    $dir = MEDIA_ROOT . '/' . $kind;
    if (is_link(MEDIA_ROOT) || is_link($dir)) fail(500, 'Armazenamento indisponível.');
    if (!is_dir($dir) && !mkdir($dir, 0755, true) && !is_dir($dir)) fail(500, 'Armazenamento indisponível.');
    return $dir;
}
