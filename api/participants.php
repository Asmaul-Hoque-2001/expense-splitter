<?php

require_once __DIR__ . '/_bootstrap.php';

$userId = requireApiLogin();
$method = $_SERVER['REQUEST_METHOD'] ?? 'GET';
$eventId = isset($_GET['event_id']) ? (int) $_GET['event_id'] : 0;

if ($eventId <= 0 || !userOwnsEvent($eventId, $userId)) {
    jsonError('You do not have access to this event.', 403);
}

$event = getEventById($eventId);

if ($method === 'GET') {
    $balances = calculateParticipantBalances($eventId);
    jsonResponse([
        'event' => $event,
        'participants' => $balances,
    ]);
}

if ($method === 'POST') {
    $input = readJsonInput();
    $name = trim((string) ($input['name'] ?? ''));
    $email = trim((string) ($input['email'] ?? ''));
    $phone = trim((string) ($input['phone'] ?? ''));

    if ($name === '') {
        jsonError('Participant name is required.', 422);
    }

    if ($email !== '') {
        $check = $pdo->prepare('SELECT id FROM participants WHERE event_id = :event_id AND email = :email LIMIT 1');
        $check->execute(['event_id' => $eventId, 'email' => $email]);
        if ($check->fetch()) {
            jsonError('This participant email already exists for this event.', 409);
        }
    }

    $stmt = $pdo->prepare('INSERT INTO participants (event_id, name, email, phone) VALUES (:event_id, :name, :email, :phone)');
    $stmt->execute([
        'event_id' => $eventId,
        'name' => $name,
        'email' => $email,
        'phone' => $phone,
    ]);
    $participantId = (int) $pdo->lastInsertId();

    addActivity($userId, $eventId, 'participant_added', 'Participant ' . $name . ' added');

    $rowStmt = $pdo->prepare('SELECT * FROM participants WHERE id = :id LIMIT 1');
    $rowStmt->execute(['id' => $participantId]);

    jsonResponse([
        'message' => 'Participant added successfully.',
        'participant' => $rowStmt->fetch(),
    ], 201);
}

if ($method === 'DELETE') {
    $participantId = isset($_GET['id']) ? (int) $_GET['id'] : 0;
    if ($participantId <= 0) {
        jsonError('Participant not found.', 404);
    }

    $stmt = $pdo->prepare('SELECT id FROM participants WHERE id = :participant_id AND event_id = :event_id LIMIT 1');
    $stmt->execute(['participant_id' => $participantId, 'event_id' => $eventId]);
    if (!$stmt->fetch()) {
        jsonError('Participant not found.', 404);
    }

    $expenseCheck = $pdo->prepare('SELECT id FROM expenses WHERE event_id = :event_id AND (payer_participant_id = :participant_id OR id IN (SELECT expense_id FROM expense_splits WHERE participant_id = :participant_id2)) LIMIT 1');
    $expenseCheck->execute([
        'event_id' => $eventId,
        'participant_id' => $participantId,
        'participant_id2' => $participantId,
    ]);
    if ($expenseCheck->fetch()) {
        jsonError('This participant cannot be removed because they are already associated with an expense.', 409);
    }

    $deleteStmt = $pdo->prepare('DELETE FROM participants WHERE id = :participant_id AND event_id = :event_id');
    $deleteStmt->execute(['participant_id' => $participantId, 'event_id' => $eventId]);
    addActivity($userId, $eventId, 'participant_removed', 'Participant removed');

    jsonResponse(['message' => 'Participant removed successfully.']);
}

jsonError('Method not allowed.', 405);
