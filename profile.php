<?php
require_once __DIR__ . '/includes/header.php';
requireLogin();

$pageTitle = 'Profile';
$user = getUserById($_SESSION['user_id']);

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    if (!isset($_POST['csrf_token']) || !verifyCsrfToken($_POST['csrf_token'])) {
        setFlash('danger', 'Invalid request.');
        redirect('profile.php');
    }

    $name = trim($_POST['name'] ?? '');
    $phone = trim($_POST['phone'] ?? '');
    $currentPassword = $_POST['current_password'] ?? '';
    $newPassword = $_POST['new_password'] ?? '';
    $confirmPassword = $_POST['confirm_password'] ?? '';

    if ($name === '') {
        setFlash('danger', 'Name is required.');
        redirect('profile.php');
    }

    if ($newPassword !== '') {
        if (strlen($newPassword) < 6) {
            setFlash('danger', 'New password must be at least 6 characters long.');
            redirect('profile.php');
        }

        if ($newPassword !== $confirmPassword) {
            setFlash('danger', 'New passwords do not match.');
            redirect('profile.php');
        }

        if ($currentPassword === '' || !password_verify($currentPassword, $user['password'])) {
            setFlash('danger', 'Current password is incorrect.');
            redirect('profile.php');
        }
    }

    try {
        $updateFields = 'name = :name, phone = :phone';
        $params = ['name' => $name, 'phone' => $phone, 'id' => $_SESSION['user_id']];

        if ($newPassword !== '') {
            $updateFields .= ', password = :password';
            $params['password'] = password_hash($newPassword, PASSWORD_DEFAULT);
        }

        $sql = 'UPDATE users SET ' . $updateFields . ' WHERE id = :id';
        $stmt = $pdo->prepare($sql);
        $stmt->execute($params);

        setFlash('success', 'Profile updated successfully.');
        redirect('profile.php');
    } catch (PDOException $e) {
        setFlash('danger', 'Something went wrong while updating the profile.');
        redirect('profile.php');
    }
}
?>
<?php require_once __DIR__ . '/includes/navbar.php'; ?>
<div class="app-shell d-flex">
    <?php require_once __DIR__ . '/includes/sidebar.php'; ?>
    <main class="main-content flex-grow-1">
        <div class="page-header">
            <p class="text-muted mb-1">Profile</p>
            <h2 class="mb-0">Manage Account</h2>
        </div>

        <?php require __DIR__ . '/includes/flash_messages.php'; ?>

        <div class="card-box p-4 mx-auto" style="max-width: 800px;">
            <form method="POST" action="profile.php">
                <input type="hidden" name="csrf_token" value="<?php echo sanitizeOutput(generateCsrfToken()); ?>">
                <div class="row g-3">
                    <div class="col-md-6">
                        <label class="form-label">Name</label>
                        <input type="text" class="form-control" name="name" value="<?php echo sanitizeOutput($user['name']); ?>" required>
                    </div>
                    <div class="col-md-6">
                        <label class="form-label">Email</label>
                        <input type="email" class="form-control" value="<?php echo sanitizeOutput($user['email']); ?>" readonly>
                    </div>
                    <div class="col-md-6">
                        <label class="form-label">Phone</label>
                        <input type="text" class="form-control" name="phone" value="<?php echo sanitizeOutput($user['phone'] ?? ''); ?>">
                    </div>
                    <div class="col-12">
                        <hr>
                    </div>
                    <div class="col-md-4">
                        <label class="form-label">Current Password</label>
                        <input type="password" class="form-control" name="current_password">
                    </div>
                    <div class="col-md-4">
                        <label class="form-label">New Password</label>
                        <input type="password" class="form-control" name="new_password">
                    </div>
                    <div class="col-md-4">
                        <label class="form-label">Confirm Password</label>
                        <input type="password" class="form-control" name="confirm_password">
                    </div>
                </div>
                <button type="submit" class="btn btn-primary mt-4">Update Profile</button>
            </form>
        </div>
    </main>
</div>
<?php require_once __DIR__ . '/includes/footer.php'; ?>
