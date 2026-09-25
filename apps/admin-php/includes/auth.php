<?php
require_once __DIR__ . '/db.php';

// Attempts an admin login. Returns null on success (session is set), or an error message string
// to show the user. Mirrors the NestJS API's login checks (generic error for both missing-user
// and wrong-password, so a login form can't be used to enumerate which emails exist).
function attempt_login(string $email, string $password): ?string
{
    $stmt = db()->prepare('SELECT id, email, passwordHash, name, role, accountStatus FROM users WHERE email = ?');
    $stmt->execute([$email]);
    $user = $stmt->fetch();

    if (!$user || !password_verify($password, $user['passwordHash'])) {
        return 'Invalid email or password.';
    }
    if ($user['role'] !== 'ADMIN') {
        return 'Invalid email or password.';
    }
    if ($user['accountStatus'] === 'BANNED') {
        return 'This account has been suspended.';
    }

    session_regenerate_id(true);
    $_SESSION['admin_user_id'] = $user['id'];
    return null;
}

function logout(): void
{
    $_SESSION = [];
    session_destroy();
}

// Re-fetches the user from the DB on every protected page load (not just trusting the session
// id blindly) so a ban or role change taking effect elsewhere is caught on the very next page
// view here too — same reasoning as the NestJS JwtStrategy's per-request re-fetch.
function current_admin_or_redirect(): array
{
    $userId = $_SESSION['admin_user_id'] ?? null;
    if (!$userId) {
        redirect('login.php');
    }

    $stmt = db()->prepare('SELECT id, email, name, role, accountStatus FROM users WHERE id = ?');
    $stmt->execute([$userId]);
    $user = $stmt->fetch();

    if (!$user || $user['role'] !== 'ADMIN' || $user['accountStatus'] === 'BANNED') {
        logout();
        redirect('login.php');
    }

    return $user;
}
