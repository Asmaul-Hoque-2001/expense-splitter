<?php
require_once __DIR__ . '/includes/header.php';
requireLogin();

$expenseId = isset($_GET['id']) ? (int) $_GET['id'] : 0;
if ($expenseId <= 0) {
    setFlash('danger', 'Expense not found.');
    redirect('events.php');
}

try {
    $stmt = $pdo->prepare('SELECT e.*, p.name AS payer_name FROM expenses e INNER JOIN participants p ON p.id = e.payer_participant_id WHERE e.id = :id LIMIT 1');
    $stmt->execute(['id' => $expenseId]);
    $expense = $stmt->fetch();
    if (!$expense) {
        setFlash('danger', 'Expense not found.');
        redirect('events.php');
    }

    if (!userOwnsEvent($expense['event_id'], $_SESSION['user_id'])) {
        setFlash('danger', 'You do not have access to this expense.');
        redirect('events.php');
    }

    $splits = $pdo->prepare('SELECT es.*, p.name FROM expense_splits es INNER JOIN participants p ON p.id = es.participant_id WHERE es.expense_id = :expense_id ORDER BY p.name');
    $splits->execute(['expense_id' => $expenseId]);
    $splitRows = $splits->fetchAll();
} catch (PDOException $e) {
    setFlash('danger', 'Something went wrong while loading the expense.');
    redirect('events.php');
}

$pageTitle = 'Expense Details';
?>
<?php require_once __DIR__ . '/includes/navbar.php'; ?>
<div class="app-shell d-flex">
    <?php require_once __DIR__ . '/includes/sidebar.php'; ?>
    <main class="main-content flex-grow-1">
        <div class="page-header d-flex justify-content-between align-items-center flex-wrap gap-3">
            <div>
                <p class="text-muted mb-1">Expense Details</p>
                <h2 class="mb-0"><?php echo sanitizeOutput($expense['title']); ?></h2>
            </div>
            <div class="d-flex gap-2 flex-wrap">
                <a href="edit_expense.php?id=<?php echo $expense['id']; ?>" class="btn btn-primary">Edit Expense</a>
                <form method="POST" action="delete_expense.php" data-confirm-delete="Are you sure you want to delete this expense?" class="d-inline">
                    <input type="hidden" name="csrf_token" value="<?php echo sanitizeOutput(generateCsrfToken()); ?>">
                    <input type="hidden" name="expense_id" value="<?php echo (int) $expense['id']; ?>">
                    <button type="submit" class="btn btn-outline-danger">Delete Expense</button>
                </form>
                <a href="expenses.php?event_id=<?php echo $expense['event_id']; ?>" class="btn btn-outline-secondary">Back to Expenses</a>
            </div>
        </div>

        <?php require __DIR__ . '/includes/flash_messages.php'; ?>

        <div class="card-box p-4 mb-4">
            <div class="row">
                <div class="col-md-6">
                    <p><strong>Description:</strong> <?php echo sanitizeOutput($expense['description'] ?: 'No description provided.'); ?></p>
                    <p><strong>Total:</strong> <?php echo formatCurrency($expense['amount']); ?></p>
                    <p><strong>Date:</strong> <?php echo date('d M Y', strtotime($expense['expense_date'])); ?></p>
                </div>
                <div class="col-md-6">
                    <p><strong>Payer:</strong> <?php echo sanitizeOutput($expense['payer_name']); ?></p>
                    <p><strong>Split Type:</strong> <?php echo sanitizeOutput(ucfirst($expense['split_type'])); ?></p>
                    <p><strong>Event:</strong> <?php echo sanitizeOutput(getEventById($expense['event_id'])['event_name']); ?></p>
                </div>
            </div>
        </div>

        <div class="card-box p-3">
            <h4 class="mb-3">Participant Breakdown</h4>
            <div class="table-responsive">
                <table class="table table-hover align-middle mb-0">
                    <thead>
                        <tr>
                            <th>Participant</th>
                            <th>Share</th>
                        </tr>
                    </thead>
                    <tbody>
                        <?php if (empty($splitRows)): ?>
                            <tr>
                                <td colspan="2" class="text-center text-muted">No split records available.</td>
                            </tr>
                        <?php else: ?>
                            <?php foreach ($splitRows as $row): ?>
                                <tr>
                                    <td><?php echo sanitizeOutput($row['name']); ?></td>
                                    <td><?php echo formatCurrency($row['share_amount']); ?></td>
                                </tr>
                            <?php endforeach; ?>
                        <?php endif; ?>
                    </tbody>
                </table>
            </div>
        </div>
    </main>
</div>
<?php require_once __DIR__ . '/includes/footer.php'; ?>
