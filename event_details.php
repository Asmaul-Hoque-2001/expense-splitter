<?php
require_once __DIR__ . '/includes/header.php';
requireLogin();

$pageTitle = 'Event Details';

$eventId = isset($_GET['id']) ? (int) $_GET['id'] : 0;
if ($eventId <= 0 || !userOwnsEvent($eventId, $_SESSION['user_id'])) {
    setFlash('danger', 'You do not have access to this event.');
    redirect('events.php');
}

$event = getEventById($eventId);
$participants = getEventParticipants($eventId);
$expenses = getEventExpenses($eventId);
$totalExpense = getTotalEventExpense($eventId);
$balances = calculateParticipantBalances($eventId);
$amountPaid = 0;
foreach ($expenses as $expense) {
    $amountPaid += (float) $expense['amount'];
}
$amountOwed = array_sum(array_map(fn($item) => $item['total_share'], $balances));
?>
<?php require_once __DIR__ . '/includes/navbar.php'; ?>
<div class="app-shell d-flex">
    <?php require_once __DIR__ . '/includes/sidebar.php'; ?>
    <main class="main-content flex-grow-1">
        <div class="page-header d-flex justify-content-between align-items-center flex-wrap gap-3">
            <div>
                <p class="text-muted mb-1">Event Overview</p>
                <h2 class="mb-0"><?php echo sanitizeOutput($event['event_name']); ?></h2>
            </div>
            <div class="d-flex gap-2 flex-wrap">
                <a href="participants.php?event_id=<?php echo $eventId; ?>" class="btn btn-primary">Add Participant</a>
                <a href="add_expense.php?event_id=<?php echo $eventId; ?>" class="btn btn-outline-primary">Add Expense</a>
                <a href="settlement.php?event_id=<?php echo $eventId; ?>" class="btn btn-outline-secondary">Settlement Report</a>
            </div>
        </div>

        <?php require __DIR__ . '/includes/flash_messages.php'; ?>

        <div class="row g-4 mb-4">
            <div class="col-md-6 col-lg-3">
                <div class="stat-card">
                    <div class="stat-icon mb-3">👥</div>
                    <h3><?php echo count($participants); ?></h3>
                    <p class="text-muted mb-0">Participants</p>
                </div>
            </div>
            <div class="col-md-6 col-lg-3">
                <div class="stat-card">
                    <div class="stat-icon mb-3">🧾</div>
                    <h3><?php echo count($expenses); ?></h3>
                    <p class="text-muted mb-0">Total Expenses</p>
                </div>
            </div>
            <div class="col-md-6 col-lg-3">
                <div class="stat-card">
                    <div class="stat-icon mb-3">💰</div>
                    <h3><?php echo formatCurrency($amountPaid); ?></h3>
                    <p class="text-muted mb-0">Amount Paid</p>
                </div>
            </div>
            <div class="col-md-6 col-lg-3">
                <div class="stat-card">
                    <div class="stat-icon mb-3">⏳</div>
                    <h3><?php echo formatCurrency($amountOwed); ?></h3>
                    <p class="text-muted mb-0">Amount Pending</p>
                </div>
            </div>
        </div>

        <div class="card-box p-4 mb-4">
            <div class="row">
                <div class="col-md-6">
                    <p><strong>Description:</strong> <?php echo sanitizeOutput($event['description'] ?: 'No description provided.'); ?></p>
                    <p><strong>Date:</strong> <?php echo date('d M Y', strtotime($event['event_date'])); ?></p>
                </div>
                <div class="col-md-6">
                    <p><strong>Location:</strong> <?php echo sanitizeOutput($event['location'] ?: '—'); ?></p>
                    <p><strong>Total Expense:</strong> <?php echo formatCurrency($totalExpense); ?></p>
                </div>
            </div>
        </div>

        <div class="row g-4">
            <div class="col-xl-8">
                <div class="card-box p-3">
                    <h4 class="mb-3">Participants</h4>
                    <?php if (empty($participants)): ?>
                        <div class="empty-state">
                            <p class="mb-0">No participants added yet.</p>
                        </div>
                    <?php else: ?>
                        <div class="table-responsive">
                            <table class="table table-hover align-middle mb-0">
                                <thead>
                                    <tr>
                                        <th>Name</th>
                                        <th>Paid</th>
                                        <th>Share</th>
                                        <th>Balance</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    <?php foreach ($balances as $balance): ?>
                                        <tr>
                                            <td><?php echo sanitizeOutput($balance['name']); ?></td>
                                            <td><?php echo formatCurrency($balance['total_paid']); ?></td>
                                            <td><?php echo formatCurrency($balance['total_share']); ?></td>
                                            <td class="<?php echo $balance['balance'] > 0 ? 'balance-positive' : ($balance['balance'] < 0 ? 'balance-negative' : 'balance-zero'); ?>"><?php echo formatCurrency($balance['balance']); ?></td>
                                        </tr>
                                    <?php endforeach; ?>
                                </tbody>
                            </table>
                        </div>
                    <?php endif; ?>
                </div>
            </div>

            <div class="col-xl-4">
                <div class="card-box p-3">
                    <h4 class="mb-3">Settlement Summary</h4>
                    <?php $settlement = calculateSettlement($eventId); ?>
                    <?php if (empty($settlement['transactions'])): ?>
                        <div class="alert alert-success mb-0">Everyone is settled.</div>
                    <?php else: ?>
                        <ul class="list-group list-group-flush">
                            <?php foreach ($settlement['transactions'] as $transaction): ?>
                                <li class="list-group-item px-0">
                                    <?php echo sanitizeOutput($transaction['from']); ?> → <?php echo sanitizeOutput($transaction['to']); ?>: <?php echo formatCurrency($transaction['amount']); ?>
                                </li>
                            <?php endforeach; ?>
                        </ul>
                    <?php endif; ?>
                </div>
            </div>
        </div>
    </main>
</div>
<?php require_once __DIR__ . '/includes/footer.php'; ?>
