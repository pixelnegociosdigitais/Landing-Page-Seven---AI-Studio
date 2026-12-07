<?php
declare(strict_types=1);
require __DIR__ . '/common.php';
requireAdmin();

$kind = $_POST['kind'] ?? '';
if (!is_string($kind) || !in_array($kind, ['news', 'partners'], true)) fail(400, 'Categoria inválida.');
$limit = ($kind === 'news' ? 10 : 5) * 1024 * 1024;
$maxWidth = $kind === 'news' ? 1600 : 600;
$file = $_FILES['image'] ?? null;
if (!is_array($file) || !isset($file['error'], $file['tmp_name']) || !is_int($file['error']) ||
    !is_string($file['tmp_name'])) fail(400, 'Envie uma imagem.');
if (in_array($file['error'], [UPLOAD_ERR_INI_SIZE, UPLOAD_ERR_FORM_SIZE], true)) fail(413, 'Imagem acima do limite.');
if ($file['error'] !== UPLOAD_ERR_OK || !is_uploaded_file($file['tmp_name'])) fail(400, 'Upload inválido.');
$tmp = $file['tmp_name'];
$size = filesize($tmp);
if ($size === false || $size < 1 || $size > $limit) fail(413, 'Imagem acima do limite permitido.');
$mime = (new finfo(FILEINFO_MIME_TYPE))->file($tmp);
if (!in_array($mime, ['image/jpeg', 'image/png', 'image/webp'], true)) fail(415, 'Use JPG, PNG ou WebP.');
$info = @getimagesize($tmp);
if (!$info || ($info['mime'] ?? '') !== $mime) fail(415, 'Imagem inválida.');
[$width, $height] = $info;
if ($width < 1 || $height < 1 || $width > 12000 || $height > 12000 || $width * $height > 24000000) {
    fail(413, 'Dimensões da imagem acima do limite.');
}
if (!function_exists('imagewebp') || !(imagetypes() & IMG_WEBP)) fail(503, 'Conversão WebP indisponível.');
$source = match ($mime) {
    'image/jpeg' => @imagecreatefromjpeg($tmp),
    'image/png' => @imagecreatefrompng($tmp),
    'image/webp' => @imagecreatefromwebp($tmp),
};
if (!$source) fail(415, 'Não foi possível decodificar a imagem.');
if ($mime === 'image/jpeg' && function_exists('exif_read_data')) {
    $orientation = (int)(@exif_read_data($tmp)['Orientation'] ?? 1);
    if (in_array($orientation, [2, 5, 7], true)) imageflip($source, IMG_FLIP_HORIZONTAL);
    if ($orientation === 4) imageflip($source, IMG_FLIP_VERTICAL);
    $angle = match ($orientation) { 3 => 180, 5, 8 => 90, 6, 7 => -90, default => 0 };
    if ($angle !== 0) {
        $rotated = imagerotate($source, $angle, 0);
        if (!$rotated) fail(500, 'Falha ao orientar imagem.');
        $source = $rotated;
    }
}
$width = imagesx($source);
$height = imagesy($source);
$scale = min(1, $maxWidth / $width, ($kind === 'news' ? 2400 : 900) / $height);
$w = max(1, (int)round($width * $scale));
$h = max(1, (int)round($height * $scale));
$output = imagecreatetruecolor($w, $h);
if (!$output) fail(500, 'Falha ao processar imagem.');
imagealphablending($output, false);
imagesavealpha($output, true);
imagefill($output, 0, 0, imagecolorallocatealpha($output, 0, 0, 0, 127));
if (!imagecopyresampled($output, $source, 0, 0, 0, 0, $w, $h, $width, $height)) fail(500, 'Falha ao redimensionar imagem.');
$dir = mediaDirectory($kind);
$name = bin2hex(random_bytes(16)) . '.webp';
$path = $dir . '/' . $name;
$handle = fopen($path, 'xb');
if (!$handle) fail(500, 'Falha ao armazenar imagem.');
fclose($handle);
try {
    if (!imagewebp($output, $path, $kind === 'news' ? 85 : 92)) throw new RuntimeException('encode');
    clearstatcache(true, $path);
    if (filesize($path) === 0 || (new finfo(FILEINFO_MIME_TYPE))->file($path) !== 'image/webp') throw new RuntimeException('output');
    chmod($path, 0644);
} catch (Throwable $error) {
    @unlink($path);
    fail(500, 'Falha ao armazenar imagem.');
}
respond(201, ['url' => '/uploads/' . $kind . '/' . $name, 'width' => $w, 'height' => $h, 'bytes' => filesize($path)]);
