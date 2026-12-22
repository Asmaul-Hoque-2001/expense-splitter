<nav class="navbar navbar-expand-lg navbar-light bg-white border-bottom shadow-sm sticky-top">
    <div class="container-fluid px-3">
        <button class="btn btn-outline-secondary d-lg-none me-2" id="sidebarToggle" type="button" aria-label="Toggle menu">
            ☰
        </button>
        <a class="navbar-brand fw-bold text-primary" href="dashboard.php">GroupExpense</a>

        <div class="ms-auto d-flex align-items-center gap-3">
            <?php if ($currentUser): ?>
                <span class="text-muted d-none d-md-inline">Welcome, <?php echo sanitizeOutput($currentUser['name']); ?></span>
                <a href="profile.php" class="btn btn-outline-primary btn-sm">Profile</a>
                <a href="logout.php" class="btn btn-outline-danger btn-sm">Logout</a>
            <?php else: ?>
                <a href="login.php" class="btn btn-primary btn-sm">Login</a>
                <a href="register.php" class="btn btn-outline-primary btn-sm">Create Account</a>
            <?php endif; ?>
        </div>
    </div>
</nav>
