<?php
require_once __DIR__ . '/includes/header.php';
requireLogin();

$expenseId = isset($_GET['id']) ? (int) $_GET['id'] : 0;
if ($expenseId <= 0) {
    setFlash('danger', 'Expense not found.');
    redirect('events.php');
}

$expenseStmt = $pdo->prepare('SELECT * FROM expenses WHERE id = :id LIMIT 1');
$expenseStmt->execute(['id' => $expenseId]);
$expense = $expenseStmt->fetch();
if (!$expense || !userOwnsEvent($expense['event_id'], $_SESSION['user_id'])) {
    setFlash('danger', 'You do not have access to this expense.');
    redirect('events.php');
}

$eventId = (int) $expense['event_id'];
$participants = getEventParticipants($eventId);
$pageTitle = 'Edit Expense';

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    if (!isset($_POST['csrf_token']) || !verifyCsrfToken($_POST['csrf_token'])) {
        setFlash('danger', 'Invalid request.');
        redirect('edit_expense.php?id=' . $expenseId);
    }

    $title = trim($_POST['title'] ?? '');
    $description = trim($_POST['description'] ?? '');
    $amount = (float) ($_POST['amount'] ?? 0);
    $expenseDate = trim($_POST['expense_date'] ?? '');
    $payerId = isset($_POST['payer_participant_id']) ? (int) $_POST['payer_participant_id'] : 0;
    $splitType = $_POST['split_type'] ?? 'equal';
    $selectedParticipants = $_POST['participant_ids'] ?? [];

    if ($title === '' || $expenseDate === '' || $payerId <= 0 || $amount <= 0) {
        setFlash('danger', 'Expense title, date, payer and amount are required.');
        redirect('edit_expense.php?id=' . $expenseId);
    }

    if (empty($selectedParticipants)) {
        setFlash('danger', 'Select at least one participant for the expense.');
        redirect('edit_expense.php?id=' . $expenseId);
    }

    $validSelected = [];
    foreach ($selectedParticipants as $selected) {
        $selectedId = (int) $selected;
        foreach ($participants as $participant) {
            if ((int) $participant['id'] === $selectedId) {
                $validSelected[] = $selectedId;
                break;
            }
        }
    }

    $validSelected = array_values(array_unique($validSelected));
    if (empty($validSelected)) {
        setFlash('danger', 'Please select valid participants.');
        redirect('edit_expense.php?id=' . $expenseId);
    }

    $calc = [];
    if ($splitType === 'equal') {
        $count = count($validSelected);
        $share = $amount / $count;
        foreach ($validSelected as $participantId) {
            $calc[$participantId] = $share;
        }
    } else {
        $sum = 0.0;
        foreach ($validSelected as $participantId) {
            $value = isset($_POST['share_' . $participantId]) ? (float) $_POST['share_' . $participantId] : 0;
            if ($value < 0) {
                setFlash('danger', 'Individual share values cannot be negative.');
                redirect('edit_expense.php?id=' . $expenseId);
            }
            $calc[$participantId] = $value;
            $sum += $value;
        }
        if (abs($sum - $amount) > 0.01) {
            setFlash('danger', 'Individual split total must equal the expense amount.');
            redirect('edit_expense.php?id=' . $expenseId);
        }
    }

    try {
        $pdo->beginTransaction();
        $updateStmt = $pdo->prepare('UPDATE expenses SET title = :title, description = :description, amount = :amount, payer_participant_id = :payer_participant_id, split_type = :split_type, expense_date = :expense_date WHERE id = :id AND event_id = :event_id');
        $updateStmt->execute([
            'title' => $title,
            'description' => $description,
            'amount' => $amount,
            'payer_participant_id' => $payerId,
            'split_type' => $splitType,
            'expense_date' => $expenseDate,
            'id' => $expenseId,
            'event_id' => $eventId,
        ]);

        $deleteSplits = $pdo->prepare('DELETE FROM expense_splits WHERE expense_id = :expense_id');
        $deleteSplits->execute(['expense_id' => $expenseId]);

        foreach ($calc as $participantId => $shareAmount) {
            $insertSplit = $pdo->prepare('INSERT INTO expense_splits (expense_id, participant_id, share_amount) VALUES (:expense_id, :participant_id, :share_amount)');
            $insertSplit->execute([
                'expense_id' => $expenseId,
                'participant_id' => $participantId,
                'share_amount' => round($shareAmount, 2),
            ]);
        }

        addActivity($_SESSION['user_id'], $eventId, 'expense_updated', 'Expense ' . $title . ' updated');
        $pdo->commit();
        setFlash('success', 'Expense updated successfully.');
        redirect('expense_details.php?id=' . $expenseId);
    } catch (PDOException $e) {
        $pdo->rollBack();
        setFlash('danger', 'Something went wrong while updating the expense.');
        redirect('edit_expense.php?id=' . $expenseId);
    }
}

$existingSplits = $pdo->prepare('SELECT participant_id, share_amount FROM expense_splits WHERE expense_id = :expense_id');
$existingSplits->execute(['expense_id' => $expenseId]);
$splitMap = [];
foreach ($existingSplits->fetchAll() as $split) {
    $splitMap[(int) $split['participant_id']] = (float) $split['share_amount'];
}
?>
<?php require_once __DIR__ . '/includes/navbar.php'; ?>
<div class="app-shell d-flex">
    <?php require_once __DIR__ . '/includes/sidebar.php'; ?>
    <main class="main-content flex-grow-1">
        <div class="page-header">
            <p class="text-muted mb-1">Edit Expense</p>
            <h2 class="mb-0"><?php echo sanitizeOutput($expense['title']); ?></h2>
        </div>

        <?php require __DIR__ . '/includes/flash_messages.php'; ?>

        <div class="card-box p-4 mx-auto" style="max-width: 900px;">
            <form method="POST" action="edit_expense.php?id=<?php echo $expenseId; ?>" id="expenseForm">
                <input type="hidden" name="csrf_token" value="<?php echo sanitizeOutput(generateCsrfToken()); ?>">
                <div class="row g-3">
                    <div class="col-md-6">
                        <label class="form-label">Expense Title</label>
                        <input type="text" class="form-control" name="title" value="<?php echo sanitizeOutput($expense['title']); ?>" required>
                    </div>
                    <div class="col-md-6">
                        <label class="form-label">Expense Date</label>
                        <input type="date" class="form-control" name="expense_date" value="<?php echo sanitizeOutput($expense['expense_date']); ?>" required>
                    </div>
                    <div class="col-12">
                        <label class="form-label">Description</label>
                        <textarea class="form-control" name="description" rows="3"><?php echo sanitizeOutput($expense['description']); ?></textarea>
                    </div>
                    <div class="col-md-6">
                        <label class="form-label">Amount</label>
                        <input type="number" class="form-control" id="amount" name="amount" min="0.01" step="0.01" value="<?php echo (float) $expense['amount']; ?>" required>
                    </div>
                    <div class="col-md-6">
                        <label class="form-label">Payer</label>
                        <select class="form-select" name="payer_participant_id" required>
                            <option value="">Select payer</option>
                            <?php foreach ($participants as $participant): ?>
                                <option value="<?php echo (int) $participant['id']; ?>" <?php echo ((int) $participant['id'] === (int) $expense['payer_participant_id']) ? 'selected' : ''; ?>><?php echo sanitizeOutput($participant['name']); ?></option>
                            <?php endforeach; ?>
                        </select>
                    </div>
                    <div class="col-12">
                        <label class="form-label">Split Type</label>
                        <select class="form-select" id="splitType" name="split_type">
                            <option value="equal" <?php echo ($expense['split_type'] === 'equal') ? 'selected' : ''; ?>>Equal Split</option>
                            <option value="individual" <?php echo ($expense['split_type'] === 'individual') ? 'selected' : ''; ?>>Individual Split</option>
                        </select>
                    </div>

                    <div class="col-12 equal-split-box" <?php echo ($expense['split_type'] === 'individual') ? 'style="display:none;"' : ''; ?>>
                        <div class="border rounded p-3 bg-light">
                            <h5 class="mb-3">Who participated?</h5>
                            <?php foreach ($participants as $participant): ?>
                                <div class="form-check mb-2">
                                    <input class="form-check-input participant-checkbox" type="checkbox" name="participant_ids[]" value="<?php echo (int) $participant['id']; ?>" id="participant_<?php echo (int) $participant['id']; ?>" <?php echo isset($splitMap[(int)$participant['id']]) ? 'checked' : ''; ?>>
                                    <label class="form-check-label" for="participant_<?php echo (int) $participant['id']; ?>"><?php echo sanitizeOutput($participant['name']); ?></label>
                                </div>
                            <?php endforeach; ?>
                            <div id="equalSplitSummary" class="mt-3 text-muted"></div>
                        </div>
                    </div>

                    <div class="col-12 individual-split-box" <?php echo ($expense['split_type'] === 'equal') ? 'style="display:none;"' : ''; ?>>
                        <div class="border rounded p-3 bg-light">
                            <h5 class="mb-3">Individual Share Allocation</h5>
                            <?php foreach ($participants as $participant): ?>
                                <div class="row g-2 individual-row align-items-center mb-2">
                                    <div class="col-md-7">
                                        <div class="form-check">
                                            <input class="form-check-input participant-checkbox" type="checkbox" name="participant_ids[]" value="<?php echo (int) $participant['id']; ?>" id="ind_participant_<?php echo (int) $participant['id']; ?>" <?php echo isset($splitMap[(int)$participant['id']]) ? 'checked' : ''; ?>>
                                            <label class="form-check-label" for="ind_participant_<?php echo (int) $participant['id']; ?>"><?php echo sanitizeOutput($participant['name']); ?></label>
                                        </div>
                                    </div>
                                    <div class="col-md-5">
                                        <input type="number" class="form-control participant-share" name="share_<?php echo (int) $participant['id']; ?>" min="0" step="0.01" value="<?php echo isset($splitMap[(int)$participant['id']]) ? (float) $splitMap[(int)$participant['id']] : 0; ?>" placeholder="₹0.00" <?php echo isset($splitMap[(int)$participant['id']]) ? '' : 'disabled'; ?>>
                                    </div>
                                </div>
                            <?php endforeach; ?>
                            <div class="mt-3">
                                <p class="mb-1"><strong>Entered Total:</strong> <span id="individualTotal">₹0.00</span></p>
                                <p class="mb-1"><strong>Expense Amount:</strong> <span id="expenseAmountDisplay">₹0.00</span></p>
                                <p class="mb-0"><strong>Remaining Amount:</strong> <span id="remainingAmount">₹0.00</span></p>
                            </div>
                        </div>
                    </div>
                </div>

                <div class="d-flex gap-2 mt-4">
                    <button type="submit" class="btn btn-primary">Update Expense</button>
                    <a href="expense_details.php?id=<?php echo $expenseId; ?>" class="btn btn-outline-secondary">Cancel</a>
                </div>
            </form>
        </div>
    </main>
</div>
<?php require_once __DIR__ . '/includes/footer.php'; ?>
