<?php
require_once __DIR__ . '/includes/header.php';

redirectIfLoggedIn();

$pageTitle = 'Register';

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    if (!isset($_POST['csrf_token']) || !verifyCsrfToken($_POST['csrf_token'])) {
        setFlash('danger', 'Invalid request. Please try again.');
        redirect('register.php');
    }

    $name = trim($_POST['name'] ?? '');
    $email = trim($_POST['email'] ?? '');
    $phone = trim($_POST['phone'] ?? '');
    $password = $_POST['password'] ?? '';
    $confirmPassword = $_POST['confirm_password'] ?? '';

    if ($name === '' || $email === '' || $password === '' || $confirmPassword === '') {
        setFlash('danger', 'All required fields must be filled.');
        redirect('register.php');
    }

    if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
        setFlash('danger', 'Please enter a valid email address.');
        redirect('register.php');
    }

    if (strlen($password) < 6) {
        setFlash('danger', 'Password must be at least 6 characters long.');
        redirect('register.php');
    }

    if ($password !== $confirmPassword) {
        setFlash('danger', 'Passwords do not match.');
        redirect('register.php');
    }

    try {
        $check = $pdo->prepare('SELECT id FROM users WHERE email = :email LIMIT 1');
        $check->execute(['email' => $email]);
        if ($check->fetch()) {
            setFlash('danger', 'This email is already registered.');
            redirect('register.php');
        }

        $hash = password_hash($password, PASSWORD_DEFAULT);
        $stmt = $pdo->prepare('INSERT INTO users (name, email, phone, password) VALUES (:name, :email, :phone, :password)');
        $stmt->execute([
            'name' => $name,
            'email' => $email,
            'phone' => $phone,
            'password' => $hash,
        ]);

        setFlash('success', 'Registration successful. Please login.');
        redirect('login.php');
    } catch (PDOException $e) {
        setFlash('danger', 'Something went wrong. Please try again.');
        redirect('register.php');
    }
}
?>
<?php require_once __DIR__ . '/includes/navbar.php'; ?>

<main class="container py-5">
    <div class="row justify-content-center">
        <div class="col-md-7">
            <div class="card-box p-4">
                <h2 class="mb-3">Create Account</h2>
                <?php require __DIR__ . '/includes/flash_messages.php'; ?>
                <form method="POST" action="register.php" id="registerForm" novalidate>
                    <input type="hidden" name="csrf_token" value="<?php echo sanitizeOutput(generateCsrfToken()); ?>">
                    <div class="row g-3">
                        <div class="col-md-6">
                            <label for="name" class="form-label">Full Name</label>
                            <input type="text" class="form-control" id="name" name="name" required>
                        </div>
                        <div class="col-md-6">
                            <label for="email" class="form-label">Email</label>
                            <input type="email" class="form-control" id="email" name="email" required>
                        </div>
                        <div class="col-md-6">
                            <label for="phone" class="form-label">Phone</label>
                            <input type="text" class="form-control" id="phone" name="phone">
                        </div>
                        <div class="col-md-6">
                            <label for="password" class="form-label">Password</label>
                            <input type="password" class="form-control" id="password" name="password" required>
                        </div>
                        <div class="col-12">
                            <label for="confirm_password" class="form-label">Confirm Password</label>
                            <input type="password" class="form-control" id="confirm_password" name="confirm_password" required>
                        </div>
                    </div>
                    <button type="submit" class="btn btn-primary mt-4 w-100">Register</button>
                </form>
                <p class="mt-3 text-center mb-0">
                    Already registered? <a href="login.php">Login here</a>
                </p>
            </div>
        </div>
    </div>
</main>

<?php require_once __DIR__ . '/includes/footer.php'; ?>
