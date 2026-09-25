<?php
// Loads .env (KEY=VALUE lines) into getenv()/$_ENV without requiring a Composer package,
// since this app targets plain shared hosting with no dependency manager guaranteed.
function load_env(string $path): void
{
    if (!is_file($path)) {
        return;
    }
    foreach (file($path, FILE_IGNORE_NEW_LINES | FILE_SKIP_EMPTY_LINES) as $line) {
        $line = trim($line);
        if ($line === '' || str_starts_with($line, '#') || !str_contains($line, '=')) {
            continue;
        }
        [$key, $value] = explode('=', $line, 2);
        $key = trim($key);
        $value = trim($value);
        if (!getenv($key)) {
            putenv("$key=$value");
            $_ENV[$key] = $value;
        }
    }
}

load_env(__DIR__ . '/.env');

function env(string $key, ?string $default = null): ?string
{
    $value = getenv($key);
    return $value !== false ? $value : $default;
}

define('DB_HOST', env('DB_HOST', 'localhost'));
define('DB_PORT', env('DB_PORT', '3306'));
define('DB_NAME', env('DB_NAME', ''));
define('DB_USER', env('DB_USER', ''));
define('DB_PASS', env('DB_PASS', ''));
define('APP_URL', env('APP_URL', ''));
define('UPLOAD_MAX_IMAGE_BYTES', (int) env('UPLOAD_MAX_IMAGE_MB', '5') * 1024 * 1024);
define('UPLOAD_MAX_DOCUMENT_BYTES', (int) env('UPLOAD_MAX_DOCUMENT_MB', '20') * 1024 * 1024);
define('UPLOAD_DIR', __DIR__ . '/uploads');
define('NESTJS_API_URL', env('NESTJS_API_URL', ''));
define('JWT_ACCESS_SECRET', env('JWT_ACCESS_SECRET', ''));

date_default_timezone_set('Asia/Dhaka');

session_start([
    'cookie_httponly' => true,
    'cookie_samesite' => 'Lax',
]);
