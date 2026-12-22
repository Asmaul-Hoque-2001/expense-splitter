<?php
require_once __DIR__ . '/includes/header.php';
requireLogin();

$eventId = isset($_GET['id']) ? (int) $_GET['id'] : 0;
if ($eventId <= 0 || !userOwnsEvent($eventId, $_SESSION['user_id'])) {
    setFlash('danger', 'You do not have access to this event.');
    redirect('events.php');
}

$pageTitle = 'Edit Event';
$event = getEventById($eventId);

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    if (!isset($_POST['csrf_token']) || !verifyCsrfToken($_POST['csrf_token'])) {
        setFlash('danger', 'Invalid request.');
        redirect('edit_event.php?id=' . $eventId);
    }

    $eventName = trim($_POST['event_name'] ?? '');
    $description = trim($_POST['description'] ?? '');
    $eventDate = trim($_POST['event_date'] ?? '');
    $location = trim($_POST['location'] ?? '');

    if ($eventName === '' || $eventDate === '') {
        setFlash('danger', 'Event name and date are required.');
        redirect('edit_event.php?id=' . $eventId);
    }

    try {
        $stmt = $pdo->prepare('UPDATE events SET event_name = :event_name, description = :description, event_date = :event_date, location = :location WHERE id = :id AND user_id = :user_id');
        $stmt->execute([
            'event_name' => $eventName,
            'description' => $description,
            'event_date' => $eventDate,
            'location' => $location,
            'id' => $eventId,
            'user_id' => $_SESSION['user_id'],
        ]);
        setFlash('success', 'Event updated successfully.');
        redirect('event_details.php?id=' . $eventId);
    } catch (PDOException $e) {
        setFlash('danger', 'Something went wrong while updating the event.');
        redirect('edit_event.php?id=' . $eventId);
    }
}
?>
<?php require_once __DIR__ . '/includes/navbar.php'; ?>
<div class="app-shell d-flex">
    <?php require_once __DIR__ . '/includes/sidebar.php'; ?>
    <main class="main-content flex-grow-1">
        <div class="page-header">
            <p class="text-muted mb-1">Edit Event</p>
            <h2 class="mb-0"><?php echo sanitizeOutput($event['event_name']); ?></h2>
        </div>

        <?php require __DIR__ . '/includes/flash_messages.php'; ?>

        <div class="card-box p-4 mx-auto" style="max-width: 700px;">
            <form method="POST" action="edit_event.php?id=<?php echo $eventId; ?>">
                <input type="hidden" name="csrf_token" value="<?php echo sanitizeOutput(generateCsrfToken()); ?>">
                <div class="mb-3">
                    <label class="form-label">Event Name</label>
                    <input type="text" class="form-control" name="event_name" value="<?php echo sanitizeOutput($event['event_name']); ?>" required>
                </div>
                <div class="mb-3">
                    <label class="form-label">Description</label>
                    <textarea class="form-control" name="description" rows="3"><?php echo sanitizeOutput($event['description']); ?></textarea>
                </div>
                <div class="row">
                    <div class="col-md-6 mb-3">
                        <label class="form-label">Event Date</label>
                        <input type="date" class="form-control" name="event_date" value="<?php echo sanitizeOutput($event['event_date']); ?>" required>
                    </div>
                    <div class="col-md-6 mb-3">
                        <label class="form-label">Location</label>
                        <input type="text" class="form-control" name="location" value="<?php echo sanitizeOutput($event['location']); ?>">
                    </div>
                </div>
                <div class="d-flex gap-2">
                    <button type="submit" class="btn btn-primary">Update Event</button>
                    <a href="event_details.php?id=<?php echo $eventId; ?>" class="btn btn-outline-secondary">Back</a>
                </div>
            </form>
        </div>
    </main>
</div>
<?php require_once __DIR__ . '/includes/footer.php'; ?>
