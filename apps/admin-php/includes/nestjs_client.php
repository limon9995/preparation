<?php
// For the small number of actions that must go through the real NestJS API rather than
// writing to the shared MySQL DB directly (currently: starting a Live Quiz session, since
// that also arms an in-memory timer and Socket.IO broadcast that only NestJS's own process
// can do) — mints a short-lived JWT using the same JWT_ACCESS_SECRET as apps/api, matching
// the payload shape NestJS's JwtStrategy expects ({sub, email, role}), then calls the API.

function base64url_encode(string $data): string
{
    return rtrim(strtr(base64_encode($data), '+/', '-_'), '=');
}

function mint_admin_jwt(array $admin, int $expiresInSeconds = 60): string
{
    $header = base64url_encode(json_encode(['alg' => 'HS256', 'typ' => 'JWT']));
    $payload = base64url_encode(json_encode([
        'sub' => $admin['id'],
        'email' => $admin['email'],
        'role' => $admin['role'],
        'iat' => time(),
        'exp' => time() + $expiresInSeconds,
    ]));
    $signature = base64url_encode(hash_hmac('sha256', "$header.$payload", JWT_ACCESS_SECRET, true));
    return "$header.$payload.$signature";
}

// Calls a NestJS API endpoint as the given admin. Returns [success(bool), statusCode(int), body(array|null)].
function call_nestjs_api(array $admin, string $method, string $path, array $body = []): array
{
    $token = mint_admin_jwt($admin);
    $ch = curl_init(rtrim(NESTJS_API_URL, '/') . $path);
    curl_setopt_array($ch, [
        CURLOPT_RETURNTRANSFER => true,
        CURLOPT_CUSTOMREQUEST => $method,
        CURLOPT_HTTPHEADER => ['Authorization: Bearer ' . $token, 'Content-Type: application/json'],
        CURLOPT_TIMEOUT => 15,
    ]);
    if (!empty($body)) {
        curl_setopt($ch, CURLOPT_POSTFIELDS, json_encode($body));
    }
    $response = curl_exec($ch);
    $status = curl_getinfo($ch, CURLINFO_HTTP_CODE);
    $error = curl_error($ch);
    curl_close($ch);

    if ($response === false) {
        return [false, 0, ['message' => 'Could not reach the API: ' . $error]];
    }
    $decoded = json_decode($response, true);
    return [$status >= 200 && $status < 300, $status, $decoded];
}
