<?php
require_once __DIR__ . '/includes/header.php';
requireLogin();

$eventId = isset($_GET['event_id']) ? (int) $_GET['event_id'] : 0;
if ($eventId <= 0 || !userOwnsEvent($eventId, $_SESSION['user_id'])) {
    setFlash('danger', 'You do not have access to this event.');
    redirect('events.php');
}

$pageTitle = 'Add Expense';
$participants = getEventParticipants($eventId);

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    if (!isset($_POST['csrf_token']) || !verifyCsrfToken($_POST['csrf_token'])) {
        setFlash('danger', 'Invalid request.');
        redirect('add_expense.php?event_id=' . $eventId);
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
        redirect('add_expense.php?event_id=' . $eventId);
    }

    if (empty($selectedParticipants)) {
        setFlash('danger', 'Select at least one participant for the expense.');
        redirect('add_expense.php?event_id=' . $eventId);
    }

    $validPayer = false;
    foreach ($participants as $participant) {
        if ((int) $participant['id'] === $payerId) {
            $validPayer = true;
            break;
        }
    }
    if (!$validPayer) {
        setFlash('danger', 'Invalid payer selected.');
        redirect('add_expense.php?event_id=' . $eventId);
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

    if (empty($validSelected)) {
        setFlash('danger', 'Please select valid participants.');
        redirect('add_expense.php?event_id=' . $eventId);
    }

    $amounts = [];
    if ($splitType === 'equal') {
        $selectedCount = count(array_unique($validSelected));
        $share = $amount / $selectedCount;
        foreach (array_unique($validSelected) as $participantId) {
            $amounts[$participantId] = $share;
        }
    } else {
        $sum = 0.0;
        foreach ($validSelected as $participantId) {
            $shareValue = isset($_POST['share_' . $participantId]) ? (float) $_POST['share_' . $participantId] : 0;
            if ($shareValue < 0) {
                setFlash('danger', 'Individual share values cannot be negative.');
                redirect('add_expense.php?event_id=' . $eventId);
            }
            $amounts[$participantId] = $shareValue;
            $sum += $shareValue;
        }

        if (abs($sum - $amount) > 0.01) {
            setFlash('danger', 'Individual split total must equal the expense amount.');
            redirect('add_expense.php?event_id=' . $eventId);
        }
    }

    try {
        $pdo->beginTransaction();

        $expenseStmt = $pdo->prepare('INSERT INTO expenses (event_id, title, description, amount, payer_participant_id, split_type, expense_date) VALUES (:event_id, :title, :description, :amount, :payer_participant_id, :split_type, :expense_date)');
        $expenseStmt->execute([
            'event_id' => $eventId,
            'title' => $title,
            'description' => $description,
            'amount' => $amount,
            'payer_participant_id' => $payerId,
            'split_type' => $splitType,
            'expense_date' => $expenseDate,
        ]);

        $expenseId = $pdo->lastInsertId();

        foreach ($amounts as $participantId => $shareAmount) {
            $splitStmt = $pdo->prepare('INSERT INTO expense_splits (expense_id, participant_id, share_amount) VALUES (:expense_id, :participant_id, :share_amount)');
            $splitStmt->execute([
                'expense_id' => $expenseId,
                'participant_id' => $participantId,
                'share_amount' => round($shareAmount, 2),
            ]);
        }

        addActivity($_SESSION['user_id'], $eventId, 'expense_added', 'Expense ' . $title . ' added');
        $pdo->commit();
        setFlash('success', 'Expense added successfully.');
        redirect('expenses.php?event_id=' . $eventId);
    } catch (PDOException $e) {
        $pdo->rollBack();
        setFlash('danger', 'Something went wrong while saving the expense.');
        redirect('add_expense.php?event_id=' . $eventId);
    }
}
?>
<?php require_once __DIR__ . '/includes/navbar.php'; ?>
<div class="app-shell d-flex">
    <?php require_once __DIR__ . '/includes/sidebar.php'; ?>
    <main class="main-content flex-grow-1">
        <div class="page-header">
            <p class="text-muted mb-1">New Expense</p>
            <h2 class="mb-0">Add Expense</h2>
        </div>

        <?php require __DIR__ . '/includes/flash_messages.php'; ?>

        <div class="card-box p-4 mx-auto" style="max-width: 900px;">
            <form method="POST" action="add_expense.php?event_id=<?php echo $eventId; ?>" id="expenseForm">
                <input type="hidden" name="csrf_token" value="<?php echo sanitizeOutput(generateCsrfToken()); ?>">
                <div class="row g-3">
                    <div class="col-md-6">
                        <label class="form-label">Expense Title</label>
                        <input type="text" class="form-control" name="title" required>
                    </div>
                    <div class="col-md-6">
                        <label class="form-label">Expense Date</label>
                        <input type="date" class="form-control" name="expense_date" required>
                    </div>
                    <div class="col-12">
                        <label class="form-label">Description</label>
                        <textarea class="form-control" name="description" rows="3"></textarea>
                    </div>
                    <div class="col-md-6">
                        <label class="form-label">Amount</label>
                        <input type="number" class="form-control" id="amount" name="amount" min="0.01" step="0.01" required>
                    </div>
                    <div class="col-md-6">
                        <label class="form-label">Payer</label>
                        <select class="form-select" name="payer_participant_id" required>
                            <option value="">Select payer</option>
                            <?php foreach ($participants as $participant): ?>
                                <option value="<?php echo (int) $participant['id']; ?>"><?php echo sanitizeOutput($participant['name']); ?></option>
                            <?php endforeach; ?>
                        </select>
                    </div>
                    <div class="col-12">
                        <label class="form-label">Split Type</label>
                        <select class="form-select" id="splitType" name="split_type">
                            <option value="equal">Equal Split</option>
                            <option value="individual">Individual Split</option>
                        </select>
                    </div>

                    <div class="col-12 equal-split-box">
                        <div class="border rounded p-3 bg-light">
                            <h5 class="mb-3">Who participated?</h5>
                            <?php foreach ($participants as $participant): ?>
                                <div class="form-check mb-2">
                                    <input class="form-check-input participant-checkbox" type="checkbox" name="participant_ids[]" value="<?php echo (int) $participant['id']; ?>" id="participant_<?php echo (int) $participant['id']; ?>">
                                    <label class="form-check-label" for="participant_<?php echo (int) $participant['id']; ?>"><?php echo sanitizeOutput($participant['name']); ?></label>
                                </div>
                            <?php endforeach; ?>
                            <div id="equalSplitSummary" class="mt-3 text-muted"></div>
                        </div>
                    </div>

                    <div class="col-12 individual-split-box" style="display:none;">
                        <div class="border rounded p-3 bg-light">
                            <h5 class="mb-3">Individual Share Allocation</h5>
                            <?php foreach ($participants as $participant): ?>
                                <div class="row g-2 individual-row align-items-center mb-2">
                                    <div class="col-md-7">
                                        <div class="form-check">
                                            <input class="form-check-input participant-checkbox" type="checkbox" name="participant_ids[]" value="<?php echo (int) $participant['id']; ?>" id="ind_participant_<?php echo (int) $participant['id']; ?>">
                                            <label class="form-check-label" for="ind_participant_<?php echo (int) $participant['id']; ?>"><?php echo sanitizeOutput($participant['name']); ?></label>
                                        </div>
                                    </div>
                                    <div class="col-md-5">
                                        <input type="number" class="form-control participant-share" name="share_<?php echo (int) $participant['id']; ?>" min="0" step="0.01" value="0.00" placeholder="₹0.00" disabled>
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
                    <button type="submit" class="btn btn-primary">Save Expense</button>
                    <a href="expenses.php?event_id=<?php echo $eventId; ?>" class="btn btn-outline-secondary">Cancel</a>
                </div>
            </form>
        </div>
    </main>
</div>
<?php require_once __DIR__ . '/includes/footer.php'; ?>
