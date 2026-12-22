<?php
require_once __DIR__ . '/includes/header.php';
requireLogin();

$pageTitle = 'Create Event';

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    if (!isset($_POST['csrf_token']) || !verifyCsrfToken($_POST['csrf_token'])) {
        setFlash('danger', 'Invalid request.');
        redirect('events.php');
    }

    $eventName = trim($_POST['event_name'] ?? '');
    $description = trim($_POST['description'] ?? '');
    $eventDate = trim($_POST['event_date'] ?? '');
    $location = trim($_POST['location'] ?? '');

    if ($eventName === '' || $eventDate === '') {
        setFlash('danger', 'Event name and event date are required.');
        redirect('create_event.php');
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
        addActivity($_SESSION['user_id'], $eventId, 'event_created', 'Event ' . $eventName . ' created');
        setFlash('success', 'Event created successfully.');
        redirect('event_details.php?id=' . $eventId);
    } catch (PDOException $e) {
        setFlash('danger', 'Something went wrong while creating the event.');
        redirect('create_event.php');
    }
}
?>
<?php require_once __DIR__ . '/includes/navbar.php'; ?>
<div class="app-shell d-flex">
    <?php require_once __DIR__ . '/includes/sidebar.php'; ?>
    <main class="main-content flex-grow-1">
        <div class="page-header">
            <p class="text-muted mb-1">New Event</p>
            <h2 class="mb-0">Create a Group Event</h2>
        </div>

        <?php require __DIR__ . '/includes/flash_messages.php'; ?>

        <div class="card-box p-4 mx-auto" style="max-width: 700px;">
            <form method="POST" action="create_event.php">
                <input type="hidden" name="csrf_token" value="<?php echo sanitizeOutput(generateCsrfToken()); ?>">
                <div class="mb-3">
                    <label for="event_name" class="form-label">Event Name</label>
                    <input type="text" class="form-control" id="event_name" name="event_name" required>
                </div>
                <div class="mb-3">
                    <label for="description" class="form-label">Description</label>
                    <textarea class="form-control" id="description" name="description" rows="3"></textarea>
                </div>
                <div class="row">
                    <div class="col-md-6 mb-3">
                        <label for="event_date" class="form-label">Event Date</label>
                        <input type="date" class="form-control" id="event_date" name="event_date" required>
                    </div>
                    <div class="col-md-6 mb-3">
                        <label for="location" class="form-label">Location</label>
                        <input type="text" class="form-control" id="location" name="location">
                    </div>
                </div>
                <div class="d-flex gap-2">
                    <button type="submit" class="btn btn-primary">Create Event</button>
                    <a href="events.php" class="btn btn-outline-secondary">Cancel</a>
                </div>
            </form>
        </div>
    </main>
</div>
<?php require_once __DIR__ . '/includes/footer.php'; ?>
