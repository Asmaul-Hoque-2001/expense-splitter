<?php
require_once __DIR__ . '/includes/header.php';
requireLogin();

$eventId = isset($_GET['event_id']) ? (int) $_GET['event_id'] : 0;
if ($eventId <= 0 || !userOwnsEvent($eventId, $_SESSION['user_id'])) {
    setFlash('danger', 'You do not have access to this event.');
    redirect('events.php');
}

$pageTitle = 'Participants';
$participants = getEventParticipants($eventId);
$event = getEventById($eventId);
?>
<?php require_once __DIR__ . '/includes/navbar.php'; ?>
<div class="app-shell d-flex">
    <?php require_once __DIR__ . '/includes/sidebar.php'; ?>
    <main class="main-content flex-grow-1">
        <div class="page-header d-flex justify-content-between align-items-center flex-wrap gap-3">
            <div>
                <p class="text-muted mb-1">Event Participants</p>
                <h2 class="mb-0"><?php echo sanitizeOutput($event['event_name']); ?></h2>
            </div>
            <a href="add_participant.php?event_id=<?php echo $eventId; ?>" class="btn btn-primary">Add Participant</a>
        </div>

        <?php require __DIR__ . '/includes/flash_messages.php'; ?>

        <?php if (empty($participants)): ?>
            <div class="empty-state">
                <p class="mb-1">No participants added yet.</p>
            </div>
        <?php else: ?>
            <div class="table-responsive card-box p-3">
                <table class="table table-hover align-middle mb-0">
                    <thead>
                        <tr>
                            <th>Name</th>
                            <th>Email</th>
                            <th>Phone</th>
                            <th>Total Paid</th>
                            <th>Total Share</th>
                            <th>Balance</th>
                            <th>Action</th>
                        </tr>
                    </thead>
                    <tbody>
                        <?php foreach ($participants as $participant): ?>
                            <?php $paid = getParticipantPaidAmount($eventId, $participant['id']); ?>
                            <?php $share = getParticipantShareAmount($eventId, $participant['id']); ?>
                            <?php $balance = $paid - $share; ?>
                            <tr>
                                <td><?php echo sanitizeOutput($participant['name']); ?></td>
                                <td><?php echo sanitizeOutput($participant['email'] ?: '—'); ?></td>
                                <td><?php echo sanitizeOutput($participant['phone'] ?: '—'); ?></td>
                                <td><?php echo formatCurrency($paid); ?></td>
                                <td><?php echo formatCurrency($share); ?></td>
                                <td class="<?php echo $balance > 0 ? 'balance-positive' : ($balance < 0 ? 'balance-negative' : 'balance-zero'); ?>"><?php echo formatCurrency($balance); ?></td>
                                <td>
                                    <form method="POST" action="remove_participant.php" data-confirm-delete="Are you sure you want to remove this participant?">
                                        <input type="hidden" name="csrf_token" value="<?php echo sanitizeOutput(generateCsrfToken()); ?>">
                                        <input type="hidden" name="event_id" value="<?php echo (int) $eventId; ?>">
                                        <input type="hidden" name="participant_id" value="<?php echo (int) $participant['id']; ?>">
                                        <button type="submit" class="btn btn-sm btn-outline-danger">Remove</button>
                                    </form>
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
