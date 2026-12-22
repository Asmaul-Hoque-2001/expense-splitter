<?php

function sanitizeOutput($value): string
{
    return htmlspecialchars((string) $value, ENT_QUOTES, 'UTF-8');
}

function formatCurrency($amount): string
{
    return '₹' . number_format((float) $amount, 2, '.', ',');
}

function redirect(string $url): void
{
    header('Location: ' . $url);
    exit;
}

function setFlash(string $type, string $message): void
{
    $_SESSION['flash'][] = [
        'type' => $type,
        'message' => $message,
    ];
}

function generateCsrfToken(): string
{
    if (empty($_SESSION['csrf_token'])) {
        $_SESSION['csrf_token'] = bin2hex(random_bytes(32));
    }

    return $_SESSION['csrf_token'];
}

function verifyCsrfToken(string $token): bool
{
    if (empty($_SESSION['csrf_token'])) {
        return false;
    }

    return hash_equals($_SESSION['csrf_token'], $token);
}

function getUserById($userId)
{
    global $pdo;
    $stmt = $pdo->prepare('SELECT * FROM users WHERE id = :id LIMIT 1');
    $stmt->execute(['id' => $userId]);
    return $stmt->fetch();
}

function getEventById($eventId)
{
    global $pdo;
    $stmt = $pdo->prepare('SELECT * FROM events WHERE id = :id LIMIT 1');
    $stmt->execute(['id' => $eventId]);
    return $stmt->fetch();
}

function userOwnsEvent($eventId, $userId): bool
{
    global $pdo;
    $stmt = $pdo->prepare('SELECT id FROM events WHERE id = :event_id AND user_id = :user_id LIMIT 1');
    $stmt->execute([
        'event_id' => $eventId,
        'user_id' => $userId,
    ]);
    return (bool) $stmt->fetch();
}

function getEventParticipants($eventId, $userId = null)
{
    global $pdo;
    $sql = 'SELECT p.* FROM participants p INNER JOIN events e ON e.id = p.event_id WHERE p.event_id = :event_id';
    $params = ['event_id' => $eventId];

    if ($userId !== null) {
        $sql .= ' AND e.user_id = :user_id';
        $params['user_id'] = $userId;
    }

    $sql .= ' ORDER BY p.created_at ASC';
    $stmt = $pdo->prepare($sql);
    $stmt->execute($params);
    return $stmt->fetchAll();
}

function getEventExpenses($eventId, $userId = null)
{
    global $pdo;
    $sql = 'SELECT e.* FROM expenses e INNER JOIN events ev ON ev.id = e.event_id WHERE e.event_id = :event_id';
    $params = ['event_id' => $eventId];

    if ($userId !== null) {
        $sql .= ' AND ev.user_id = :user_id';
        $params['user_id'] = $userId;
    }

    $sql .= ' ORDER BY e.expense_date DESC, e.created_at DESC';
    $stmt = $pdo->prepare($sql);
    $stmt->execute($params);
    return $stmt->fetchAll();
}

function getTotalEventExpense($eventId, $userId = null): float
{
    global $pdo;
    $sql = 'SELECT SUM(amount) AS total FROM expenses e INNER JOIN events ev ON ev.id = e.event_id WHERE e.event_id = :event_id';
    $params = ['event_id' => $eventId];

    if ($userId !== null) {
        $sql .= ' AND ev.user_id = :user_id';
        $params['user_id'] = $userId;
    }

    $stmt = $pdo->prepare($sql);
    $stmt->execute($params);
    $row = $stmt->fetch();
    return (float) ($row['total'] ?? 0);
}

function getParticipantPaidAmount($eventId, $participantId): float
{
    global $pdo;
    $stmt = $pdo->prepare('SELECT SUM(amount) AS total_paid FROM expenses WHERE event_id = :event_id AND payer_participant_id = :participant_id');
    $stmt->execute([
        'event_id' => $eventId,
        'participant_id' => $participantId,
    ]);
    $row = $stmt->fetch();
    return (float) ($row['total_paid'] ?? 0);
}

function getParticipantShareAmount($eventId, $participantId): float
{
    global $pdo;
    $stmt = $pdo->prepare(
        'SELECT SUM(es.share_amount) AS total_share
         FROM expense_splits es
         INNER JOIN expenses e ON e.id = es.expense_id
         WHERE e.event_id = :event_id AND es.participant_id = :participant_id'
    );
    $stmt->execute([
        'event_id' => $eventId,
        'participant_id' => $participantId,
    ]);
    $row = $stmt->fetch();
    return (float) ($row['total_share'] ?? 0);
}

function calculateParticipantBalances($eventId): array
{
    $participants = getEventParticipants($eventId);
    $result = [];

    foreach ($participants as $participant) {
        $paid = getParticipantPaidAmount($eventId, $participant['id']);
        $share = getParticipantShareAmount($eventId, $participant['id']);
        $result[] = [
            'id' => $participant['id'],
            'name' => $participant['name'],
            'email' => $participant['email'],
            'phone' => $participant['phone'],
            'total_paid' => $paid,
            'total_share' => $share,
            'balance' => $paid - $share,
        ];
    }

    return $result;
}

function calculateSettlement($eventId): array
{
    $balances = calculateParticipantBalances($eventId);
    $debtors = [];
    $creditors = [];

    foreach ($balances as $entry) {
        if ($entry['balance'] < 0) {
            $debtors[] = [
                'participant_id' => $entry['id'],
                'name' => $entry['name'],
                'amount' => abs($entry['balance']),
            ];
        } elseif ($entry['balance'] > 0) {
            $creditors[] = [
                'participant_id' => $entry['id'],
                'name' => $entry['name'],
                'amount' => $entry['balance'],
            ];
        }
    }

    $transactions = [];
    $i = 0;
    $j = 0;

    while ($i < count($debtors) && $j < count($creditors)) {
        $debtor = $debtors[$i];
        $creditor = $creditors[$j];
        $amount = min($debtor['amount'], $creditor['amount']);

        if ($amount > 0) {
            $transactions[] = [
                'from' => $debtor['name'],
                'to' => $creditor['name'],
                'amount' => $amount,
            ];
        }

        $debtor['amount'] -= $amount;
        $creditor['amount'] -= $amount;

        if ($debtor['amount'] <= 0.0001) {
            $i++;
        } else {
            $debtors[$i] = $debtor;
        }

        if ($creditor['amount'] <= 0.0001) {
            $j++;
        } else {
            $creditors[$j] = $creditor;
        }
    }

    return [
        'balances' => $balances,
        'transactions' => $transactions,
    ];
}

function addActivity($userId, $eventId, $activityType, $description): void
{
    global $pdo;
    $stmt = $pdo->prepare('INSERT INTO activities (user_id, event_id, activity_type, description) VALUES (:user_id, :event_id, :activity_type, :description)');
    $stmt->execute([
        'user_id' => $userId,
        'event_id' => $eventId,
        'activity_type' => $activityType,
        'description' => $description,
    ]);
}

function getUserEvents($userId)
{
    global $pdo;
    $stmt = $pdo->prepare('SELECT * FROM events WHERE user_id = :user_id ORDER BY event_date DESC, created_at DESC');
    $stmt->execute(['user_id' => $userId]);
    return $stmt->fetchAll();
}

function getDashboardStats($userId): array
{
    global $pdo;

    $eventStmt = $pdo->prepare('SELECT COUNT(*) AS total FROM events WHERE user_id = :user_id');
    $eventStmt->execute(['user_id' => $userId]);
    $eventTotal = (int) $eventStmt->fetch()['total'];

    $participantStmt = $pdo->prepare(
        'SELECT COUNT(*) AS total FROM participants p INNER JOIN events e ON e.id = p.event_id WHERE e.user_id = :user_id'
    );
    $participantStmt->execute(['user_id' => $userId]);
    $participantTotal = (int) $participantStmt->fetch()['total'];

    $expenseStmt = $pdo->prepare(
        'SELECT COUNT(*) AS total FROM expenses e INNER JOIN events ev ON ev.id = e.event_id WHERE ev.user_id = :user_id'
    );
    $expenseStmt->execute(['user_id' => $userId]);
    $expenseTotal = (int) $expenseStmt->fetch()['total'];

    $pendingStmt = $pdo->prepare(
        'SELECT SUM(ABS(balance)) AS pending
         FROM (
             SELECT (SUM(CASE WHEN e.payer_participant_id = p.id THEN e.amount ELSE 0 END) - SUM(es.share_amount)) AS balance
             FROM participants p
             INNER JOIN events ev ON ev.id = p.event_id
             LEFT JOIN expenses e ON e.event_id = ev.id AND e.payer_participant_id = p.id
             LEFT JOIN expense_splits es ON es.participant_id = p.id AND es.expense_id = e.id
             WHERE ev.user_id = :user_id
             GROUP BY p.id
         ) t'
    );
    $pendingStmt->execute(['user_id' => $userId]);
    $pendingTotal = (float) ($pendingStmt->fetch()['pending'] ?? 0);

    return [
        'total_events' => $eventTotal,
        'total_participants' => $participantTotal,
        'total_expenses' => $expenseTotal,
        'pending_amount' => $pendingTotal,
    ];
}

function getEventParticipantsWithBalances($eventId): array
{
    $participants = getEventParticipants($eventId);
    $balances = [];

    foreach ($participants as $participant) {
        $paid = getParticipantPaidAmount($eventId, $participant['id']);
        $share = getParticipantShareAmount($eventId, $participant['id']);
        $balances[] = [
            'id' => $participant['id'],
            'name' => $participant['name'],
            'email' => $participant['email'],
            'phone' => $participant['phone'],
            'total_paid' => $paid,
            'total_share' => $share,
            'balance' => $paid - $share,
        ];
    }

    return $balances;
}
