<?php

require_once __DIR__ . '/_bootstrap.php';

$method = $_SERVER['REQUEST_METHOD'] ?? 'GET';
$action = $_GET['action'] ?? '';

if ($method === 'GET' && $action === 'me') {
    $user = null;
    if (isLoggedIn()) {
        $row = getUserById($_SESSION['user_id']);
        if ($row) {
            $user = sanitizeUserRecord($row);
        } else {
            $_SESSION = [];
        }
    }

    jsonResponse([
        'user' => $user,
        'csrf_token' => generateCsrfToken(),
    ]);
}

if ($method !== 'POST') {
    jsonError('Method not allowed.', 405);
}

$input = readJsonInput();

if ($action === 'login') {
    $email = trim((string) ($input['email'] ?? ''));
    $password = (string) ($input['password'] ?? '');

    if ($email === '' || $password === '') {
        jsonError('Email and password are required.', 422);
    }

    $stmt = $pdo->prepare('SELECT * FROM users WHERE email = :email LIMIT 1');
    $stmt->execute(['email' => $email]);
    $user = $stmt->fetch();

    if (!$user || !password_verify($password, $user['password'])) {
        jsonError('Invalid login credentials.', 401);
    }

    $_SESSION['user_id'] = (int) $user['id'];

    jsonResponse([
        'message' => 'Login successful.',
        'user' => sanitizeUserRecord($user),
        'csrf_token' => generateCsrfToken(),
    ]);
}

if ($action === 'register') {
    $name = trim((string) ($input['name'] ?? ''));
    $email = trim((string) ($input['email'] ?? ''));
    $phone = trim((string) ($input['phone'] ?? ''));
    $password = (string) ($input['password'] ?? '');
    $confirmPassword = (string) ($input['confirm_password'] ?? '');

    if ($name === '' || $email === '' || $password === '' || $confirmPassword === '') {
        jsonError('All required fields must be filled.', 422);
    }

    if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
        jsonError('Please enter a valid email address.', 422);
    }

    if (strlen($password) < 6) {
        jsonError('Password must be at least 6 characters long.', 422);
    }

    if ($password !== $confirmPassword) {
        jsonError('Passwords do not match.', 422);
    }

    $check = $pdo->prepare('SELECT id FROM users WHERE email = :email LIMIT 1');
    $check->execute(['email' => $email]);
    if ($check->fetch()) {
        jsonError('This email is already registered.', 409);
    }

    $hash = password_hash($password, PASSWORD_DEFAULT);
    $stmt = $pdo->prepare('INSERT INTO users (name, email, phone, password) VALUES (:name, :email, :phone, :password)');
    $stmt->execute([
        'name' => $name,
        'email' => $email,
        'phone' => $phone,
        'password' => $hash,
    ]);

    jsonResponse([
        'message' => 'Registration successful. Please login.',
    ], 201);
}

if ($action === 'logout') {
    $_SESSION = [];
    if (ini_get('session.use_cookies')) {
        $params = session_get_cookie_params();
        setcookie(session_name(), '', time() - 42000, $params['path'], $params['domain'], $params['secure'], $params['httponly']);
    }
    session_destroy();

    jsonResponse(['message' => 'Logged out successfully.']);
}

jsonError('Unknown auth action.', 400);
