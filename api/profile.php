<?php

require_once __DIR__ . '/_bootstrap.php';

$userId = requireApiLogin();
$method = $_SERVER['REQUEST_METHOD'] ?? 'GET';
$user = getUserById($userId);

if (!$user) {
    jsonError('User not found.', 404);
}

if ($method === 'GET') {
    jsonResponse(['user' => sanitizeUserRecord($user)]);
}

if ($method === 'PUT') {
    $input = readJsonInput();
    $name = trim((string) ($input['name'] ?? ''));
    $phone = trim((string) ($input['phone'] ?? ''));
    $currentPassword = (string) ($input['current_password'] ?? '');
    $newPassword = (string) ($input['new_password'] ?? '');
    $confirmPassword = (string) ($input['confirm_password'] ?? '');

    if ($name === '') {
        jsonError('Name is required.', 422);
    }

    if ($newPassword !== '') {
        if (strlen($newPassword) < 6) {
            jsonError('New password must be at least 6 characters long.', 422);
        }

        if ($newPassword !== $confirmPassword) {
            jsonError('New passwords do not match.', 422);
        }

        if ($currentPassword === '' || !password_verify($currentPassword, $user['password'])) {
            jsonError('Current password is incorrect.', 422);
        }
    }

    $updateFields = 'name = :name, phone = :phone';
    $params = ['name' => $name, 'phone' => $phone, 'id' => $userId];

    if ($newPassword !== '') {
        $updateFields .= ', password = :password';
        $params['password'] = password_hash($newPassword, PASSWORD_DEFAULT);
    }

    $stmt = $pdo->prepare('UPDATE users SET ' . $updateFields . ' WHERE id = :id');
    $stmt->execute($params);

    $updatedUser = getUserById($userId);

    jsonResponse([
        'message' => 'Profile updated successfully.',
        'user' => sanitizeUserRecord($updatedUser),
    ]);
}

jsonError('Method not allowed.', 405);
