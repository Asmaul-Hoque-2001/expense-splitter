<?php
require_once __DIR__ . '/includes/header.php';

if (isLoggedIn()) {
    redirect('dashboard.php');
}

$pageTitle = 'GroupExpense';
?>

<?php require_once __DIR__ . '/includes/navbar.php'; ?>

<main class="container py-5">
    <div class="hero-card">
        <div class="row align-items-center">
            <div class="col-lg-7">
                <p class="text-primary fw-semibold text-uppercase mb-2">Shared Expense Splitter</p>
                <h1 class="display-5 fw-bold mb-3">Split Group Expenses Without the Confusion</h1>
                <p class="lead text-secondary">Manage events, track expenses, calculate individual shares and know exactly who owes whom.</p>
                <div class="d-flex gap-3 flex-wrap mt-4">
                    <a href="login.php" class="btn btn-primary btn-lg">Login</a>
                    <a href="register.php" class="btn btn-outline-primary btn-lg">Create Account</a>
                </div>
            </div>
            <div class="col-lg-5 text-center">
                <div class="card-box p-4">
                    <div class="display-1">₹</div>
                    <h4 class="mt-3">Smart Group Billing</h4>
                    <p class="text-secondary mb-0">Track spending, settle balances and keep groups informed.</p>
                </div>
            </div>
        </div>
    </div>

    <div class="row mt-5 g-4">
        <div class="col-md-4">
            <div class="feature-card">
                <div class="fs-2 mb-3">🎉</div>
                <h4>Create Events</h4>
                <p class="text-secondary mb-0">Create event-based groups for trips, parties, and shared activities.</p>
            </div>
        </div>
        <div class="col-md-4">
            <div class="feature-card">
                <div class="fs-2 mb-3">💸</div>
                <h4>Track Expenses</h4>
                <p class="text-secondary mb-0">Add expenses, set payers and keep every contribution organized.</p>
            </div>
        </div>
        <div class="col-md-4">
            <div class="feature-card">
                <div class="fs-2 mb-3">✅</div>
                <h4>Easy Settlement</h4>
                <p class="text-secondary mb-0">See who owes whom and get a quick settlement plan in one view.</p>
            </div>
        </div>
    </div>
</main>

<?php require_once __DIR__ . '/includes/footer.php'; ?>
