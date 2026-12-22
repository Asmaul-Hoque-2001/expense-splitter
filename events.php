<?php
require_once __DIR__ . '/includes/header.php';
requireLogin();

$pageTitle = 'Events';

$events = getUserEvents($_SESSION['user_id']);

if ($_SERVER['REQUEST_METHOD'] === 'POST' && isset($_POST['action']) && $_POST['action'] === 'create') {
    if (!isset($_POST['csrf_token']) || !verifyCsrfToken($_POST['csrf_token'])) {
        setFlash('danger', 'Invalid request.');
        redirect('events.php');
    }

    $eventName = trim($_POST['event_name'] ?? '');
    $description = trim($_POST['description'] ?? '');
    $eventDate = trim($_POST['event_date'] ?? '');
    $location = trim($_POST['location'] ?? '');

    if ($eventName === '' || $eventDate === '') {
        setFlash('danger', 'Event name and date are required.');
        redirect('events.php');
    }

    try {
        $stmt = $pdo->prepare('INSERT INTO events (user_id, event_name, description, event_date, location) VALUES (:user_id, :event_name, :description, :event_date, :location)');
        $stmt->execute([
            'user_id' => $_SESSION['user_id'],
            'event_name' => $eventName,
            'description' => $description,
            'event_date' => $eventDate,
            'location' => $location,
        ]);

        $eventId = $pdo->lastInsertId();
        addActivity($_SESSION['user_id'], $eventId, 'event_created', 'New event ' . $eventName . ' created');
        setFlash('success', 'Event created successfully.');
        redirect('event_details.php?id=' . $eventId);
    } catch (PDOException $e) {
        setFlash('danger', 'Something went wrong while creating the event.');
        redirect('events.php');
    }
}
?>
<?php require_once __DIR__ . '/includes/navbar.php'; ?>
<div class="app-shell d-flex">
    <?php require_once __DIR__ . '/includes/sidebar.php'; ?>
    <main class="main-content flex-grow-1">
        <div class="page-header d-flex justify-content-between align-items-center flex-wrap gap-3">
            <div>
                <p class="text-muted mb-1">Manage Events</p>
                <h2 class="mb-0">My Events</h2>
            </div>
            <a href="create_event.php" class="btn btn-primary">+ Create Event</a>
        </div>

        <?php require __DIR__ . '/includes/flash_messages.php'; ?>

        <?php if (empty($events)): ?>
            <div class="empty-state">
                <p class="mb-1">No events yet.</p>
                <small>Create your first group event to start splitting expenses.</small>
            </div>
        <?php else: ?>
            <div class="table-responsive card-box p-3">
                <table class="table table-hover align-middle mb-0">
                    <thead>
                        <tr>
                            <th>Event Name</th>
                            <th>Date</th>
                            <th>Location</th>
                            <th>Participants</th>
                            <th>Total Expense</th>
                            <th>Created At</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        <?php foreach ($events as $event): ?>
                            <?php $participantsCount = count(getEventParticipants($event['id'])); ?>
                            <?php $totalExpense = getTotalEventExpense($event['id']); ?>
                            <tr>
                                <td><?php echo sanitizeOutput($event['event_name']); ?></td>
                                <td><?php echo date('d M Y', strtotime($event['event_date'])); ?></td>
                                <td><?php echo sanitizeOutput($event['location'] ?: '—'); ?></td>
                                <td><?php echo $participantsCount; ?></td>
                                <td><?php echo formatCurrency($totalExpense); ?></td>
                                <td><?php echo date('d M Y', strtotime($event['created_at'])); ?></td>
                                <td>
                                    <div class="btn-group btn-group-sm">
                                        <a href="event_details.php?id=<?php echo $event['id']; ?>" class="btn btn-outline-primary">View</a>
                                        <a href="edit_event.php?id=<?php echo $event['id']; ?>" class="btn btn-outline-secondary">Edit</a>
                                        <form method="POST" action="delete_event.php" data-confirm-delete="Are you sure you want to delete this event?" class="d-inline">
                                            <input type="hidden" name="csrf_token" value="<?php echo sanitizeOutput(generateCsrfToken()); ?>">
                                            <input type="hidden" name="event_id" value="<?php echo (int) $event['id']; ?>">
                                            <button type="submit" class="btn btn-outline-danger">Delete</button>
                                        </form>
                                    </div>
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
