<?php
// Shortcut for escaping output — every piece of DB/user data printed into HTML goes through
// this, since the app builds pages with plain PHP templates rather than an auto-escaping engine.
function h(?string $value): string
{
    return htmlspecialchars($value ?? '', ENT_QUOTES, 'UTF-8');
}

function redirect(string $path): never
{
    header('Location: ' . $path);
    exit;
}

function flash(string $type, string $message): void
{
    $_SESSION['flash'][] = ['type' => $type, 'message' => $message];
}

function get_flashes(): array
{
    $flashes = $_SESSION['flash'] ?? [];
    unset($_SESSION['flash']);
    return $flashes;
}

function csrf_token(): string
{
    if (empty($_SESSION['csrf_token'])) {
        $_SESSION['csrf_token'] = bin2hex(random_bytes(32));
    }
    return $_SESSION['csrf_token'];
}

function csrf_field(): string
{
    return '<input type="hidden" name="csrf_token" value="' . h(csrf_token()) . '">';
}

// Every state-changing (POST) handler calls this first — a mismatched/missing token means the
// request didn't originate from our own form, so it's rejected before touching the database.
function verify_csrf(): void
{
    $submitted = $_POST['csrf_token'] ?? '';
    if (!$submitted || !hash_equals($_SESSION['csrf_token'] ?? '', $submitted)) {
        http_response_code(403);
        die('Invalid or expired form submission (CSRF check failed). Go back and try again.');
    }
}

// Reads a POST field, trims it, and returns null for an empty string — matches Prisma's
// optional-string-field convention so PHP-written rows behave the same as Node-written ones.
function post_str(string $key): ?string
{
    $value = trim($_POST[$key] ?? '');
    return $value === '' ? null : $value;
}

function post_int(string $key): ?int
{
    $value = trim($_POST[$key] ?? '');
    return $value === '' ? null : (int) $value;
}

function post_bool(string $key): bool
{
    return isset($_POST[$key]) && $_POST[$key] === '1';
}

function require_admin(): array
{
    require_once __DIR__ . '/auth.php';
    return current_admin_or_redirect();
}
