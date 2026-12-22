<?php
require_once __DIR__ . '/includes/header.php';
requireLogin();

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    redirect('events.php');
}

if (!isset($_POST['csrf_token']) || !verifyCsrfToken($_POST['csrf_token'])) {
    setFlash('danger', 'Invalid request.');
    redirect('events.php');
}

$eventId = isset($_POST['event_id']) ? (int) $_POST['event_id'] : 0;
$participantId = isset($_POST['participant_id']) ? (int) $_POST['participant_id'] : 0;

if ($eventId <= 0 || $participantId <= 0 || !userOwnsEvent($eventId, $_SESSION['user_id'])) {
    setFlash('danger', 'You do not have access to this participant.');
    redirect('events.php');
}

try {
    $stmt = $pdo->prepare('SELECT id FROM participants WHERE id = :participant_id AND event_id = :event_id LIMIT 1');
    $stmt->execute(['participant_id' => $participantId, 'event_id' => $eventId]);
    if (!$stmt->fetch()) {
        setFlash('danger', 'Participant not found.');
        redirect('participants.php?event_id=' . $eventId);
    }

    $expenseCheck = $pdo->prepare('SELECT id FROM expenses WHERE event_id = :event_id AND (payer_participant_id = :participant_id OR id IN (SELECT expense_id FROM expense_splits WHERE participant_id = :participant_id2)) LIMIT 1');
    $expenseCheck->execute([
        'event_id' => $eventId,
        'participant_id' => $participantId,
        'participant_id2' => $participantId,
    ]);

    if ($expenseCheck->fetch()) {
        setFlash('danger', 'This participant cannot be removed because they are already associated with an expense.');
        redirect('participants.php?event_id=' . $eventId);
    }

    $deleteStmt = $pdo->prepare('DELETE FROM participants WHERE id = :participant_id AND event_id = :event_id');
    $deleteStmt->execute(['participant_id' => $participantId, 'event_id' => $eventId]);
    addActivity($_SESSION['user_id'], $eventId, 'participant_removed', 'Participant removed');
    setFlash('success', 'Participant removed successfully.');
    redirect('participants.php?event_id=' . $eventId);
} catch (PDOException $e) {
    setFlash('danger', 'Something went wrong while removing the participant.');
    redirect('participants.php?event_id=' . $eventId);
}
