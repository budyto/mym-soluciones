<?php
// Recibe el formulario de contacto y lo manda por correo al estudio.
// La casilla de destino NO va acá: el repo es público. Está en un archivo aparte, fuera de la carpeta
// pública: <carpeta del dominio>/julian-torres-correo.php, que dice: <?php return 'casilla@ejemplo.com';
declare(strict_types=1);

const REMITENTE = 'no-responder@mymsoluciones.online';
const TELEFONO = '11 3165-8223';

function responder(int $codigo, string $texto): never {
    http_response_code($codigo);
    header('Cache-Control: no-store');
    header('X-Robots-Tag: noindex');
    if (str_contains($_SERVER['HTTP_ACCEPT'] ?? '', 'application/json')) {
        header('Content-Type: application/json; charset=utf-8');
        echo json_encode(['ok' => $codigo === 200, 'texto' => $texto], JSON_UNESCAPED_UNICODE);
    } else {
        header('Content-Type: text/html; charset=utf-8');
        echo '<!doctype html><html lang="es-AR"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Contacto · Julián Torres</title><link rel="stylesheet" href="estilo.css?v=2"><section><div class="ancho"><h1 class="raya">Contacto</h1><p>' . htmlspecialchars($texto) . '</p><p><a class="ir" href="contacto/">Volver</a></p></div></section></html>';
    }
    exit;
}

function dato(string $clave, int $max, bool $renglones = false): string {
    $v = $_POST[$clave] ?? '';
    if (!is_string($v) || !mb_check_encoding($v, 'UTF-8')) return '';
    // Sin saltos de línea en los datos cortos: nadie puede agregar destinatarios al correo
    $v = preg_replace($renglones ? '/[^\P{C}\n]/u' : '/\p{C}+/u', $renglones ? '' : ' ', str_replace("\r\n", "\n", $v));
    return mb_substr(trim((string) $v), 0, $max);
}

// Cuenta los envíos de la última hora sin guardar la dirección de nadie
function supera(string $quien, int $tope): bool {
    $f = @fopen(sys_get_temp_dir() . '/jt-' . hash('sha256', __FILE__ . $quien), 'c+');
    if (!$f) return false;
    flock($f, LOCK_EX);
    $horas = array_filter(explode(',', (string) stream_get_contents($f)), fn($t) => (int) $t > time() - 3600);
    $lleno = count($horas) >= $tope;
    if (!$lleno) $horas[] = time();
    ftruncate($f, 0); rewind($f); fwrite($f, implode(',', $horas)); fclose($f);
    return $lleno;
}

if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') { header('Allow: POST'); responder(405, 'Para escribir al estudio, usá el formulario de contacto.'); }

$noSalio = 'No se pudo enviar el mensaje. Se puede llamar o escribir por WhatsApp al ' . TELEFONO . '.';

// Filtro de spam
$origen = $_SERVER['HTTP_ORIGIN'] ?? '';
if ($origen !== '' && parse_url($origen, PHP_URL_HOST) !== parse_url('http://' . ($_SERVER['HTTP_HOST'] ?? ''), PHP_URL_HOST)) responder(403, $noSalio);
if (dato('dejar_vacio', 50) !== '') responder(422, $noSalio);           // campo oculto: sólo lo completan los programas
$demora = dato('demora', 12);
if ($demora !== '' && (int) $demora < 3000) responder(422, 'El envío fue demasiado rápido. Se puede volver a intentar en unos segundos.');

$nombre = dato('nombre', 100);
$telefono = dato('telefono', 40);
$correo = dato('correo', 150);
$mensaje = dato('mensaje', 5000, true);
if ($nombre === '' || $mensaje === '') responder(422, 'Falta completar el nombre o el mensaje.');
if (!filter_var($correo, FILTER_VALIDATE_EMAIL)) responder(422, 'El correo electrónico no parece completo.');
$links = preg_match_all('~https?://|www\.|\[url|<a\s~i', $nombre . ' ' . $mensaje);
if ($links > ($demora === '' ? 0 : 2)) responder(422, 'El mensaje tiene demasiados enlaces. Se puede enviar sin ellos.');

$archivo = dirname((string) $_SERVER['DOCUMENT_ROOT']) . '/julian-torres-correo.php';
$destino = is_file($archivo) ? include $archivo : '';
if (!is_string($destino) || !filter_var($destino, FILTER_VALIDATE_EMAIL)) responder(503, $noSalio);

$ip = ($_SERVER['REMOTE_ADDR'] ?? '') . ($_SERVER['HTTP_X_FORWARDED_FOR'] ?? '');
if (supera($ip, 5) || supera('todos', 40)) responder(429, 'Se enviaron varios mensajes seguidos. Se puede llamar al ' . TELEFONO . '.');

$asunto = '=?UTF-8?B?' . base64_encode('Consulta desde la web: ' . mb_substr($nombre, 0, 25)) . '?=';
$cuerpo = "Nombre: $nombre\nTeléfono: " . ($telefono ?: 'no lo dejó') . "\nCorreo: $correo\n\n$mensaje\n\n--\nEnviado desde el formulario de la web. Al responder este correo, la respuesta le llega a quien escribió.";
$ok = mail($destino, $asunto, chunk_split(base64_encode($cuerpo)), [
    'From' => '=?UTF-8?B?' . base64_encode('Web Julián Torres') . '?= <' . REMITENTE . '>',
    'Reply-To' => $correo,
    'MIME-Version' => '1.0',
    'Content-Type' => 'text/plain; charset=UTF-8',
    'Content-Transfer-Encoding' => 'base64',
], '-f' . REMITENTE);
if (!$ok) responder(502, $noSalio);
responder(200, 'Mensaje enviado. El estudio responderá a la brevedad.');
