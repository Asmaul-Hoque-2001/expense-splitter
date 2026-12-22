<?php

require_once __DIR__ . '/_bootstrap.php';

$userId = requireApiLogin();
$method = $_SERVER['REQUEST_METHOD'] ?? 'GET';
$expenseId = isset($_GET['id']) ? (int) $_GET['id'] : 0;
$eventId = isset($_GET['event_id']) ? (int) $_GET['event_id'] : 0;

function validateAndComputeSplits(int $eventId, array $input): array
{
    $participants = getEventParticipants($eventId);
    $participantIds = array_map(static fn($p) => (int) $p['id'], $participants);

    $title = trim((string) ($input['title'] ?? ''));
    $description = trim((string) ($input['description'] ?? ''));
    $amount = (float) ($input['amount'] ?? 0);
    $expenseDate = trim((string) ($input['expense_date'] ?? ''));
    $payerId = (int) ($input['payer_participant_id'] ?? 0);
    $splitType = ($input['split_type'] ?? 'equal') === 'individual' ? 'individual' : 'equal';

    if ($title === '' || $expenseDate === '' || $payerId <= 0 || $amount <= 0) {
        jsonError('Expense title, date, payer and amount are required.', 422);
    }

    if (!in_array($payerId, $participantIds, true)) {
        jsonError('Invalid payer selected.', 422);
    }

    $amounts = [];
    if ($splitType === 'equal') {
        $rawSelected = $input['participant_ids'] ?? [];
        $validSelected = array_values(array_unique(array_filter(
            array_map('intval', is_array($rawSelected) ? $rawSelected : []),
            static fn($id) => in_array($id, $participantIds, true)
        )));

        if (empty($validSelected)) {
            jsonError('Select at least one participant for the expense.', 422);
        }

        $share = $amount / count($validSelected);
        foreach ($validSelected as $pid) {
            $amounts[$pid] = $share;
        }
    } else {
        $splitsInput = $input['splits'] ?? [];
        if (!is_array($splitsInput) || empty($splitsInput)) {
            jsonError('Select at least one participant for the expense.', 422);
        }

        $sum = 0.0;
        foreach ($splitsInput as $row) {
            $pid = (int) ($row['participant_id'] ?? 0);
            $shareValue = (float) ($row['share_amount'] ?? 0);
            if (!in_array($pid, $participantIds, true)) {
                jsonError('Please select valid participants.', 422);
            }
            if ($shareValue < 0) {
                jsonError('Individual share values cannot be negative.', 422);
            }
            $amounts[$pid] = $shareValue;
            $sum += $shareValue;
        }

        if (empty($amounts)) {
            jsonError('Select at least one participant for the expense.', 422);
        }

        if (abs($sum - $amount) > 0.01) {
            jsonError('Individual split total must equal the expense amount.', 422);
        }
    }

    return [
        'title' => $title,
        'description' => $description,
        'amount' => $amount,
        'expense_date' => $expenseDate,
        'payer_participant_id' => $payerId,
        'split_type' => $splitType,
        'amounts' => $amounts,
    ];
}

if ($method === 'GET') {
    if ($expenseId > 0) {
        $stmt = $pdo->prepare('SELECT e.*, p.name AS payer_name FROM expenses e INNER JOIN participants p ON p.id = e.payer_participant_id WHERE e.id = :id LIMIT 1');
        $stmt->execute(['id' => $expenseId]);
        $expense = $stmt->fetch();

        if (!$expense || !userOwnsEvent((int) $expense['event_id'], $userId)) {
            jsonError('You do not have access to this expense.', 403);
        }

        $event = getEventById((int) $expense['event_id']);
        $participants = getEventParticipants((int) $expense['event_id']);

        $splitStmt = $pdo->prepare('SELECT es.*, p.name FROM expense_splits es INNER JOIN participants p ON p.id = es.participant_id WHERE es.expense_id = :expense_id ORDER BY p.name');
        $splitStmt->execute(['expense_id' => $expenseId]);
        $splits = $splitStmt->fetchAll();

        jsonResponse([
            'expense' => [
                'id' => (int) $expense['id'],
                'event_id' => (int) $expense['event_id'],
                'event_name' => $event['event_name'],
                'title' => $expense['title'],
                'description' => $expense['description'] ?? '',
                'amount' => (float) $expense['amount'],
                'payer_participant_id' => (int) $expense['payer_participant_id'],
                'payer_name' => $expense['payer_name'],
                'split_type' => $expense['split_type'],
                'expense_date' => $expense['expense_date'],
                'created_at' => $expense['created_at'],
            ],
            'splits' => array_map(static fn($s) => [
                'id' => (int) $s['id'],
                'participant_id' => (int) $s['participant_id'],
                'name' => $s['name'],
                'share_amount' => (float) $s['share_amount'],
            ], $splits),
            'participants' => $participants,
        ]);
    }

    if ($eventId <= 0 || !userOwnsEvent($eventId, $userId)) {
        jsonError('You do not have access to this event.', 403);
    }

    $event = getEventById($eventId);
    $participants = getEventParticipants($eventId);
    $expenses = getEventExpenses($eventId);
    $totalExpense = getTotalEventExpense($eventId);

    $participantMap = [];
    foreach ($participants as $participant) {
        $participantMap[(int) $participant['id']] = $participant['name'];
    }

    $enriched = array_map(static fn($e) => [
        'id' => (int) $e['id'],
        'event_id' => (int) $e['event_id'],
        'title' => $e['title'],
        'description' => $e['description'] ?? '',
        'amount' => (float) $e['amount'],
        'payer_participant_id' => (int) $e['payer_participant_id'],
        'payer_name' => $participantMap[(int) $e['payer_participant_id']] ?? 'Unknown',
        'split_type' => $e['split_type'],
        'expense_date' => $e['expense_date'],
        'created_at' => $e['created_at'],
    ], $expenses);

    jsonResponse([
        'event' => $event,
        'total_expense' => $totalExpense,
        'participants' => $participants,
        'expenses' => $enriched,
    ]);
}

$input = readJsonInput();

if ($method === 'POST') {
    if ($eventId <= 0 || !userOwnsEvent($eventId, $userId)) {
        jsonError('You do not have access to this event.', 403);
    }

    $data = validateAndComputeSplits($eventId, $input);

    try {
        $pdo->beginTransaction();

        $expenseStmt = $pdo->prepare('INSERT INTO expenses (event_id, title, description, amount, payer_participant_id, split_type, expense_date) VALUES (:event_id, :title, :description, :amount, :payer_participant_id, :split_type, :expense_date)');
        $expenseStmt->execute([
            'event_id' => $eventId,
            'title' => $data['title'],
            'description' => $data['description'],
            'amount' => $data['amount'],
            'payer_participant_id' => $data['payer_participant_id'],
            'split_type' => $data['split_type'],
            'expense_date' => $data['expense_date'],
        ]);
        $newExpenseId = (int) $pdo->lastInsertId();

        $splitStmt = $pdo->prepare('INSERT INTO expense_splits (expense_id, participant_id, share_amount) VALUES (:expense_id, :participant_id, :share_amount)');
        foreach ($data['amounts'] as $pid => $shareAmount) {
            $splitStmt->execute([
                'expense_id' => $newExpenseId,
                'participant_id' => $pid,
                'share_amount' => round($shareAmount, 2),
            ]);
        }

        addActivity($userId, $eventId, 'expense_added', 'Expense ' . $data['title'] . ' added');
        $pdo->commit();

        jsonResponse([
            'message' => 'Expense added successfully.',
            'id' => $newExpenseId,
        ], 201);
    } catch (PDOException $e) {
        $pdo->rollBack();
        jsonError('Something went wrong while saving the expense.', 500);
    }
}

if ($method === 'PUT') {
    if ($expenseId <= 0) {
        jsonError('Expense not found.', 404);
    }

    $stmt = $pdo->prepare('SELECT * FROM expenses WHERE id = :id LIMIT 1');
    $stmt->execute(['id' => $expenseId]);
    $existing = $stmt->fetch();

    if (!$existing || !userOwnsEvent((int) $existing['event_id'], $userId)) {
        jsonError('You do not have access to this expense.', 403);
    }

    $ownerEventId = (int) $existing['event_id'];
    $data = validateAndComputeSplits($ownerEventId, $input);

    try {
        $pdo->beginTransaction();

        $updateStmt = $pdo->prepare('UPDATE expenses SET title = :title, description = :description, amount = :amount, payer_participant_id = :payer_participant_id, split_type = :split_type, expense_date = :expense_date WHERE id = :id AND event_id = :event_id');
        $updateStmt->execute([
            'title' => $data['title'],
            'description' => $data['description'],
            'amount' => $data['amount'],
            'payer_participant_id' => $data['payer_participant_id'],
            'split_type' => $data['split_type'],
            'expense_date' => $data['expense_date'],
            'id' => $expenseId,
            'event_id' => $ownerEventId,
        ]);

        $deleteSplits = $pdo->prepare('DELETE FROM expense_splits WHERE expense_id = :expense_id');
        $deleteSplits->execute(['expense_id' => $expenseId]);

        $insertSplit = $pdo->prepare('INSERT INTO expense_splits (expense_id, participant_id, share_amount) VALUES (:expense_id, :participant_id, :share_amount)');
        foreach ($data['amounts'] as $pid => $shareAmount) {
            $insertSplit->execute([
                'expense_id' => $expenseId,
                'participant_id' => $pid,
                'share_amount' => round($shareAmount, 2),
            ]);
        }

        addActivity($userId, $ownerEventId, 'expense_updated', 'Expense ' . $data['title'] . ' updated');
        $pdo->commit();

        jsonResponse(['message' => 'Expense updated successfully.']);
    } catch (PDOException $e) {
        $pdo->rollBack();
        jsonError('Something went wrong while updating the expense.', 500);
    }
}

if ($method === 'DELETE') {
    if ($expenseId <= 0) {
        jsonError('Expense not found.', 404);
    }

    $stmt = $pdo->prepare('SELECT event_id FROM expenses WHERE id = :id LIMIT 1');
    $stmt->execute(['id' => $expenseId]);
    $existing = $stmt->fetch();

    if (!$existing || !userOwnsEvent((int) $existing['event_id'], $userId)) {
        jsonError('You do not have access to this expense.', 403);
    }

    $ownerEventId = (int) $existing['event_id'];
    $deleteStmt = $pdo->prepare('DELETE FROM expenses WHERE id = :id');
    $deleteStmt->execute(['id' => $expenseId]);
    addActivity($userId, $ownerEventId, 'expense_deleted', 'Expense deleted');

    jsonResponse([
        'message' => 'Expense deleted successfully.',
        'event_id' => $ownerEventId,
    ]);
}

jsonError('Method not allowed.', 405);
