<?php
require_once __DIR__ . '/includes/header.php';
requireLogin();

$eventId = isset($_GET['event_id']) ? (int) $_GET['event_id'] : 0;
if ($eventId <= 0 || !userOwnsEvent($eventId, $_SESSION['user_id'])) {
    setFlash('danger', 'You do not have access to this event.');
    redirect('events.php');
}

$pageTitle = 'Add Participant';

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    if (!isset($_POST['csrf_token']) || !verifyCsrfToken($_POST['csrf_token'])) {
        setFlash('danger', 'Invalid request.');
        redirect('participants.php?event_id=' . $eventId);
    }

    $name = trim($_POST['name'] ?? '');
    $email = trim($_POST['email'] ?? '');
    $phone = trim($_POST['phone'] ?? '');

    if ($name === '') {
        setFlash('danger', 'Participant name is required.');
        redirect('add_participant.php?event_id=' . $eventId);
    }

    if ($email !== '') {
        try {
            $stmt = $pdo->prepare('SELECT id FROM participants WHERE event_id = :event_id AND email = :email LIMIT 1');
            $stmt->execute(['event_id' => $eventId, 'email' => $email]);
            if ($stmt->fetch()) {
                setFlash('danger', 'This participant email already exists for this event.');
                redirect('add_participant.php?event_id=' . $eventId);
            }
        } catch (PDOException $e) {
            setFlash('danger', 'Something went wrong. Please try again.');
            redirect('add_participant.php?event_id=' . $eventId);
        }
    }

    try {
        $stmt = $pdo->prepare('INSERT INTO participants (event_id, name, email, phone) VALUES (:event_id, :name, :email, :phone)');
        $stmt->execute([
            'event_id' => $eventId,
            'name' => $name,
            'email' => $email,
            'phone' => $phone,
        ]);
        addActivity($_SESSION['user_id'], $eventId, 'participant_added', 'Participant ' . $name . ' added');
        setFlash('success', 'Participant added successfully.');
        redirect('participants.php?event_id=' . $eventId);
    } catch (PDOException $e) {
        setFlash('danger', 'Something went wrong while adding the participant.');
        redirect('add_participant.php?event_id=' . $eventId);
    }
}
?>
<?php require_once __DIR__ . '/includes/navbar.php'; ?>
<div class="app-shell d-flex">
    <?php require_once __DIR__ . '/includes/sidebar.php'; ?>
    <main class="main-content flex-grow-1">
        <div class="page-header">
            <p class="text-muted mb-1">Add Participant</p>
            <h2 class="mb-0">Add Person to Event</h2>
        </div>

        <?php require __DIR__ . '/includes/flash_messages.php'; ?>

        <div class="card-box p-4 mx-auto" style="max-width: 700px;">
            <form method="POST" action="add_participant.php?event_id=<?php echo htmlspecialchars((string) $eventId, ENT_QUOTES, 'UTF-8'); ?>">
                <input type="hidden" name="csrf_token" value="<?php echo sanitizeOutput(generateCsrfToken()); ?>">
                <div class="mb-3">
                    <label class="form-label">Name</label>
                    <input type="text" class="form-control" name="name" required>
                </div>
                <div class="mb-3">
                    <label class="form-label">Email</label>
                    <input type="email" class="form-control" name="email">
                </div>
                <div class="mb-3">
                    <label class="form-label">Phone</label>
                    <input type="text" class="form-control" name="phone">
                </div>
                <div class="d-flex gap-2">
                    <button type="submit" class="btn btn-primary">Add Participant</button>
                    <a href="participants.php?event_id=<?php echo $eventId; ?>" class="btn btn-outline-secondary">Back</a>
                </div>
            </form>
        </div>
    </main>
</div>
<?php require_once __DIR__ . '/includes/footer.php'; ?>
