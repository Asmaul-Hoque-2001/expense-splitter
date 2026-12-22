<?php
require_once __DIR__ . '/includes/header.php';
requireLogin();

$eventId = isset($_GET['event_id']) ? (int) $_GET['event_id'] : 0;
if ($eventId <= 0 || !userOwnsEvent($eventId, $_SESSION['user_id'])) {
    setFlash('danger', 'You do not have access to this event.');
    redirect('events.php');
}

$pageTitle = 'Settlement';
$event = getEventById($eventId);
$balances = calculateParticipantBalances($eventId);
$settlement = calculateSettlement($eventId);
$totalExpense = getTotalEventExpense($eventId);
?>
<?php require_once __DIR__ . '/includes/navbar.php'; ?>
<div class="app-shell d-flex">
    <?php require_once __DIR__ . '/includes/sidebar.php'; ?>
    <main class="main-content flex-grow-1">
        <div class="page-header">
            <p class="text-muted mb-1">Settlement Report</p>
            <h2 class="mb-0"><?php echo sanitizeOutput($event['event_name']); ?></h2>
        </div>

        <?php require __DIR__ . '/includes/flash_messages.php'; ?>

        <div class="card-box p-3 mb-4">
            <h5 class="mb-0">Event Total: <strong><?php echo formatCurrency($totalExpense); ?></strong></h5>
        </div>

        <div class="card-box p-3 mb-4">
            <h4 class="mb-3">Participant Summary</h4>
            <div class="table-responsive">
                <table class="table table-hover align-middle mb-0">
                    <thead>
                        <tr>
                            <th>Participant</th>
                            <th>Paid</th>
                            <th>Share</th>
                            <th>Balance</th>
                            <th>Status</th>
                        </tr>
                    </thead>
                    <tbody>
                        <?php foreach ($balances as $balance): ?>
                            <tr>
                                <td><?php echo sanitizeOutput($balance['name']); ?></td>
                                <td><?php echo formatCurrency($balance['total_paid']); ?></td>
                                <td><?php echo formatCurrency($balance['total_share']); ?></td>
                                <td class="<?php echo $balance['balance'] > 0 ? 'balance-positive' : ($balance['balance'] < 0 ? 'balance-negative' : 'balance-zero'); ?>"><?php echo formatCurrency($balance['balance']); ?></td>
                                <td>
                                    <?php if ($balance['balance'] > 0): ?>
                                        <span class="badge bg-success">Receive</span>
                                    <?php elseif ($balance['balance'] < 0): ?>
                                        <span class="badge bg-danger">Owes</span>
                                    <?php else: ?>
                                        <span class="badge bg-secondary">Settled</span>
                                    <?php endif; ?>
                                </td>
                            </tr>
                        <?php endforeach; ?>
                    </tbody>
                </table>
            </div>
        </div>

        <div class="card-box p-3">
            <h4 class="mb-3">Settlement</h4>
            <?php if (empty($settlement['transactions'])): ?>
                <div class="alert alert-success mb-0">Everyone is settled and no transfers are needed.</div>
            <?php else: ?>
                <ul class="list-group list-group-flush">
                    <?php foreach ($settlement['transactions'] as $transaction): ?>
                        <li class="list-group-item px-0">
                            <?php echo sanitizeOutput($transaction['from']); ?> → <?php echo sanitizeOutput($transaction['to']); ?> : <?php echo formatCurrency($transaction['amount']); ?>
                        </li>
                    <?php endforeach; ?>
                </ul>
            <?php endif; ?>
        </div>
    </main>
</div>
<?php require_once __DIR__ . '/includes/footer.php'; ?>
