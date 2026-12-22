<?php

require_once __DIR__ . '/_bootstrap.php';

if (($_SERVER['REQUEST_METHOD'] ?? 'GET') !== 'GET') {
    jsonError('Method not allowed.', 405);
}

$userId = requireApiLogin();
$events = getUserEvents($userId);

$totalParticipants = 0;
$totalExpenses = 0;
$pendingAmount = 0.0;
$enrichedEvents = [];

foreach ($events as $event) {
    $eventId = (int) $event['id'];
    $participants = getEventParticipants($eventId);
    $expenses = getEventExpenses($eventId);
    $totalExpense = getTotalEventExpense($eventId);
    $balances = calculateParticipantBalances($eventId);

    $totalParticipants += count($participants);
    $totalExpenses += count($expenses);
    foreach ($balances as $entry) {
        if ($entry['balance'] > 0) {
            $pendingAmount += (float) $entry['balance'];
        }
    }

    $enrichedEvents[] = [
        'id' => $eventId,
        'user_id' => (int) $event['user_id'],
        'event_name' => $event['event_name'],
        'description' => $event['description'] ?? '',
        'event_date' => $event['event_date'],
        'location' => $event['location'] ?? '',
        'created_at' => $event['created_at'],
        'participants_count' => count($participants),
        'expenses_count' => count($expenses),
        'total_expense' => $totalExpense,
    ];
}

$activityStmt = $pdo->prepare('SELECT a.*, e.event_name FROM activities a LEFT JOIN events e ON e.id = a.event_id WHERE a.user_id = :user_id ORDER BY a.created_at DESC LIMIT 10');
$activityStmt->execute(['user_id' => $userId]);
$recentActivities = $activityStmt->fetchAll();

jsonResponse([
    'stats' => [
        'total_events' => count($events),
        'total_participants' => $totalParticipants,
        'total_expenses' => $totalExpenses,
        'pending_amount' => round($pendingAmount, 2),
    ],
    'recent_events' => array_slice($enrichedEvents, 0, 5),
    'recent_activities' => $recentActivities,
]);
