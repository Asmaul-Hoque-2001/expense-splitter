<?php

require_once __DIR__ . '/_bootstrap.php';

$userId = requireApiLogin();
$method = $_SERVER['REQUEST_METHOD'] ?? 'GET';
$eventId = isset($_GET['id']) ? (int) $_GET['id'] : 0;

if ($method === 'GET') {
    if ($eventId > 0) {
        if (!userOwnsEvent($eventId, $userId)) {
            jsonError('You do not have access to this event.', 403);
        }

        $event = getEventById($eventId);
        $participants = getEventParticipants($eventId);
        $expenses = getEventExpenses($eventId);
        $totalExpense = getTotalEventExpense($eventId);
        $settlement = calculateSettlement($eventId);

        $participantMap = [];
        foreach ($participants as $participant) {
            $participantMap[(int) $participant['id']] = $participant['name'];
        }

        $enrichedExpenses = array_map(static function ($expense) use ($participantMap) {
            return [
                'id' => (int) $expense['id'],
                'event_id' => (int) $expense['event_id'],
                'title' => $expense['title'],
                'description' => $expense['description'] ?? '',
                'amount' => (float) $expense['amount'],
                'payer_participant_id' => (int) $expense['payer_participant_id'],
                'payer_name' => $participantMap[(int) $expense['payer_participant_id']] ?? 'Unknown',
                'split_type' => $expense['split_type'],
                'expense_date' => $expense['expense_date'],
                'created_at' => $expense['created_at'],
            ];
        }, $expenses);

        $amountPaid = array_sum(array_map(static fn($item) => (float) $item['amount'], $expenses));
        $amountOwed = array_sum(array_map(static fn($item) => (float) $item['total_share'], $settlement['balances']));

        jsonResponse([
            'event' => [
                'id' => (int) $event['id'],
                'user_id' => (int) $event['user_id'],
                'event_name' => $event['event_name'],
                'description' => $event['description'] ?? '',
                'event_date' => $event['event_date'],
                'location' => $event['location'] ?? '',
                'created_at' => $event['created_at'],
            ],
            'participants_count' => count($participants),
            'expenses_count' => count($expenses),
            'total_expense' => $totalExpense,
            'amount_paid' => $amountPaid,
            'amount_owed' => $amountOwed,
            'balances' => $settlement['balances'],
            'transactions' => $settlement['transactions'],
            'expenses' => $enrichedExpenses,
        ]);
    }

    $events = getUserEvents($userId);
    $result = [];
    foreach ($events as $event) {
        $id = (int) $event['id'];
        $result[] = [
            'id' => $id,
            'user_id' => (int) $event['user_id'],
            'event_name' => $event['event_name'],
            'description' => $event['description'] ?? '',
            'event_date' => $event['event_date'],
            'location' => $event['location'] ?? '',
            'created_at' => $event['created_at'],
            'participants_count' => count(getEventParticipants($id)),
            'total_expense' => getTotalEventExpense($id),
        ];
    }

    jsonResponse(['events' => $result]);
}

$input = readJsonInput();

if ($method === 'POST') {
    $eventName = trim((string) ($input['event_name'] ?? ''));
    $description = trim((string) ($input['description'] ?? ''));
    $eventDate = trim((string) ($input['event_date'] ?? ''));
    $location = trim((string) ($input['location'] ?? ''));

    if ($eventName === '' || $eventDate === '') {
        jsonError('Event name and event date are required.', 422);
    }

    $stmt = $pdo->prepare('INSERT INTO events (user_id, event_name, description, event_date, location) VALUES (:user_id, :event_name, :description, :event_date, :location)');
    $stmt->execute([
        'user_id' => $userId,
        'event_name' => $eventName,
        'description' => $description,
        'event_date' => $eventDate,
        'location' => $location,
    ]);

    $newId = (int) $pdo->lastInsertId();
    addActivity($userId, $newId, 'event_created', 'Event ' . $eventName . ' created');

    jsonResponse([
        'message' => 'Event created successfully.',
        'event' => getEventById($newId),
    ], 201);
}

if ($method === 'PUT') {
    if ($eventId <= 0 || !userOwnsEvent($eventId, $userId)) {
        jsonError('You do not have access to this event.', 403);
    }

    $eventName = trim((string) ($input['event_name'] ?? ''));
    $description = trim((string) ($input['description'] ?? ''));
    $eventDate = trim((string) ($input['event_date'] ?? ''));
    $location = trim((string) ($input['location'] ?? ''));

    if ($eventName === '' || $eventDate === '') {
        jsonError('Event name and event date are required.', 422);
    }

    $stmt = $pdo->prepare('UPDATE events SET event_name = :event_name, description = :description, event_date = :event_date, location = :location WHERE id = :id AND user_id = :user_id');
    $stmt->execute([
        'event_name' => $eventName,
        'description' => $description,
        'event_date' => $eventDate,
        'location' => $location,
        'id' => $eventId,
        'user_id' => $userId,
    ]);

    jsonResponse([
        'message' => 'Event updated successfully.',
        'event' => getEventById($eventId),
    ]);
}

if ($method === 'DELETE') {
    if ($eventId <= 0 || !userOwnsEvent($eventId, $userId)) {
        jsonError('You do not have access to this event.', 403);
    }

    $stmt = $pdo->prepare('DELETE FROM events WHERE id = :id AND user_id = :user_id');
    $stmt->execute(['id' => $eventId, 'user_id' => $userId]);

    jsonResponse(['message' => 'Event deleted successfully.']);
}

jsonError('Method not allowed.', 405);
