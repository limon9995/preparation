<?php
// Single shared PDO connection for the request, using prepared statements everywhere
// (no raw string interpolation into SQL) to avoid injection.
function db(): PDO
{
    static $pdo = null;
    if ($pdo === null) {
        $dsn = sprintf('mysql:host=%s;port=%s;dbname=%s;charset=utf8mb4', DB_HOST, DB_PORT, DB_NAME);
        $pdo = new PDO($dsn, DB_USER, DB_PASS, [
            PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
            PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
            PDO::ATTR_EMULATE_PREPARES => false,
        ]);
    }
    return $pdo;
}

// Generates a Prisma-cuid-compatible-enough unique id for new rows. Doesn't need to match
// cuid's exact algorithm — existing rows keep their cuids, new PHP-inserted rows just need to
// be unique opaque strings, which both NestJS/Prisma and PHP treat as plain VARCHAR primary keys.
function new_id(): string
{
    return 'php_' . bin2hex(random_bytes(12));
}
