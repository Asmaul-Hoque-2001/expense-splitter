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

$expenseId = isset($_POST['expense_id']) ? (int) $_POST['expense_id'] : 0;
if ($expenseId <= 0) {
    setFlash('danger', 'Expense not found.');
    redirect('events.php');
}

try {
    $expenseStmt = $pdo->prepare('SELECT event_id FROM expenses WHERE id = :id LIMIT 1');
    $expenseStmt->execute(['id' => $expenseId]);
    $expense = $expenseStmt->fetch();

    if (!$expense || !userOwnsEvent($expense['event_id'], $_SESSION['user_id'])) {
        setFlash('danger', 'You do not have access to this expense.');
        redirect('events.php');
    }

    $eventId = (int) $expense['event_id'];
    $deleteStmt = $pdo->prepare('DELETE FROM expenses WHERE id = :id');
    $deleteStmt->execute(['id' => $expenseId]);
    addActivity($_SESSION['user_id'], $eventId, 'expense_deleted', 'Expense deleted');
    setFlash('success', 'Expense deleted successfully.');
    redirect('expenses.php?event_id=' . $eventId);
} catch (PDOException $e) {
    setFlash('danger', 'Something went wrong while deleting the expense.');
    redirect('events.php');
}
