<?php
require_once __DIR__ . '/includes/header.php';

redirectIfLoggedIn();

$pageTitle = 'Login';

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    if (!isset($_POST['csrf_token']) || !verifyCsrfToken($_POST['csrf_token'])) {
        setFlash('danger', 'Invalid request. Please try again.');
        redirect('login.php');
    }

    $email = trim($_POST['email'] ?? '');
    $password = $_POST['password'] ?? '';

    if ($email === '' || $password === '') {
        setFlash('danger', 'Email and password are required.');
        redirect('login.php');
    }

    try {
        $stmt = $pdo->prepare('SELECT * FROM users WHERE email = :email LIMIT 1');
        $stmt->execute(['email' => $email]);
        $user = $stmt->fetch();

        if ($user && password_verify($password, $user['password'])) {
            $_SESSION['user_id'] = $user['id'];
            setFlash('success', 'Login successful.');
            redirect('dashboard.php');
        }

        setFlash('danger', 'Invalid login credentials.');
        redirect('login.php');
    } catch (PDOException $e) {
        setFlash('danger', 'Something went wrong. Please try again.');
        redirect('login.php');
    }
}
?>
<?php require_once __DIR__ . '/includes/navbar.php'; ?>

<main class="container py-5">
    <div class="row justify-content-center">
        <div class="col-md-6">
            <div class="card-box p-4">
                <h2 class="mb-3">Login</h2>
                <?php require __DIR__ . '/includes/flash_messages.php'; ?>
                <form method="POST" action="login.php" novalidate>
                    <input type="hidden" name="csrf_token" value="<?php echo sanitizeOutput(generateCsrfToken()); ?>">
                    <div class="mb-3">
                        <label for="email" class="form-label">Email</label>
                        <input type="email" class="form-control" id="email" name="email" required>
                    </div>
                    <div class="mb-3">
                        <label for="password" class="form-label">Password</label>
                        <input type="password" class="form-control" id="password" name="password" required>
                    </div>
                    <button type="submit" class="btn btn-primary w-100">Login</button>
                </form>
                <p class="mt-3 text-center mb-0">
                    Need an account? <a href="register.php">Create one</a>
                </p>
            </div>
        </div>
    </div>
</main>

<?php require_once __DIR__ . '/includes/footer.php'; ?>
