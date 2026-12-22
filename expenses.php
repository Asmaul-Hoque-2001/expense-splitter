<?php
require_once __DIR__ . '/includes/header.php';
requireLogin();

$eventId = isset($_GET['event_id']) ? (int) $_GET['event_id'] : 0;
if ($eventId <= 0 || !userOwnsEvent($eventId, $_SESSION['user_id'])) {
    setFlash('danger', 'You do not have access to this event.');
    redirect('events.php');
}

$pageTitle = 'Expenses';
$event = getEventById($eventId);
$expenses = getEventExpenses($eventId);
$totalExpense = getTotalEventExpense($eventId);
?>
<?php require_once __DIR__ . '/includes/navbar.php'; ?>
<div class="app-shell d-flex">
    <?php require_once __DIR__ . '/includes/sidebar.php'; ?>
    <main class="main-content flex-grow-1">
        <div class="page-header d-flex justify-content-between align-items-center flex-wrap gap-3">
            <div>
                <p class="text-muted mb-1">Event Expenses</p>
                <h2 class="mb-0"><?php echo sanitizeOutput($event['event_name']); ?></h2>
            </div>
            <a href="add_expense.php?event_id=<?php echo $eventId; ?>" class="btn btn-primary">Add Expense</a>
        </div>

        <?php require __DIR__ . '/includes/flash_messages.php'; ?>

        <div class="card-box p-3 mb-4">
            <h5 class="mb-0">Total Expense: <strong><?php echo formatCurrency($totalExpense); ?></strong></h5>
        </div>

        <?php if (empty($expenses)): ?>
            <div class="empty-state">
                <p class="mb-1">No expenses recorded yet.</p>
            </div>
        <?php else: ?>
            <div class="table-responsive card-box p-3">
                <table class="table table-hover align-middle mb-0">
                    <thead>
                        <tr>
                            <th>Expense</th>
                            <th>Date</th>
                            <th>Payer</th>
                            <th>Amount</th>
                            <th>Split Type</th>
                            <th>Action</th>
                        </tr>
                    </thead>
                    <tbody>
                        <?php foreach ($expenses as $expense): ?>
                            <?php $payer = $pdo->prepare('SELECT name FROM participants WHERE id = :id LIMIT 1'); $payer->execute(['id' => $expense['payer_participant_id']]); $payerName = $payer->fetch(); ?>
                            <tr>
                                <td><?php echo sanitizeOutput($expense['title']); ?></td>
                                <td><?php echo date('d M Y', strtotime($expense['expense_date'])); ?></td>
                                <td><?php echo sanitizeOutput($payerName['name'] ?? 'Unknown'); ?></td>
                                <td><?php echo formatCurrency($expense['amount']); ?></td>
                                <td><?php echo sanitizeOutput(ucfirst($expense['split_type'])); ?></td>
                                <td>
                                    <a href="expense_details.php?id=<?php echo $expense['id']; ?>" class="btn btn-sm btn-outline-primary">View</a>
                                </td>
                            </tr>
                        <?php endforeach; ?>
                    </tbody>
                </table>
            </div>
        <?php endif; ?>
    </main>
</div>
<?php require_once __DIR__ . '/includes/footer.php'; ?>
