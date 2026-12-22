<?php

require_once __DIR__ . '/_bootstrap.php';

if (($_SERVER['REQUEST_METHOD'] ?? 'GET') !== 'GET') {
    jsonError('Method not allowed.', 405);
}

$userId = requireApiLogin();
$eventId = isset($_GET['event_id']) ? (int) $_GET['event_id'] : 0;

if ($eventId <= 0 || !userOwnsEvent($eventId, $userId)) {
    jsonError('You do not have access to this event.', 403);
}

$event = getEventById($eventId);
$settlement = calculateSettlement($eventId);
$totalExpense = getTotalEventExpense($eventId);

jsonResponse([
    'event' => $event,
    'total_expense' => $totalExpense,
    'balances' => $settlement['balances'],
    'transactions' => $settlement['transactions'],
]);
