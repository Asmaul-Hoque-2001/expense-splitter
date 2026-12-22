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
if ($eventId <= 0 || !userOwnsEvent($eventId, $_SESSION['user_id'])) {
    setFlash('danger', 'You do not have access to this event.');
    redirect('events.php');
}

try {
    $stmt = $pdo->prepare('DELETE FROM events WHERE id = :id AND user_id = :user_id');
    $stmt->execute(['id' => $eventId, 'user_id' => $_SESSION['user_id']]);
    setFlash('success', 'Event deleted successfully.');
    redirect('events.php');
} catch (PDOException $e) {
    setFlash('danger', 'Something went wrong while deleting the event.');
    redirect('events.php');
}
