<?php
$currentPage = basename($_SERVER['PHP_SELF']);
$eventPage = in_array($currentPage, ['event_details.php', 'participants.php', 'expenses.php', 'settlement.php']);
$eventId = isset($_GET['event_id']) ? (int) $_GET['event_id'] : (isset($_GET['id']) ? (int) $_GET['id'] : 0);
?>
<div class="sidebar bg-dark text-white p-3 <?php echo isset($sidebarCollapsed) && $sidebarCollapsed ? 'collapsed' : ''; ?>" id="sidebar">
    <div class="brand mb-4">
        <h4 class="fw-bold mb-0">GroupExpense</h4>
    </div>

    <nav class="nav flex-column gap-2">
        <a class="nav-link <?php echo $currentPage === 'dashboard.php' ? 'active' : ''; ?>" href="dashboard.php">Dashboard</a>
        <a class="nav-link <?php echo $currentPage === 'events.php' ? 'active' : ''; ?>" href="events.php">Events</a>
        <a class="nav-link <?php echo $currentPage === 'expenses.php' ? 'active' : ''; ?>" href="expenses.php<?php echo $eventId ? '?event_id=' . $eventId : ''; ?>">Expenses</a>
        <a class="nav-link <?php echo $currentPage === 'settlement.php' ? 'active' : ''; ?>" href="settlement.php<?php echo $eventId ? '?event_id=' . $eventId : ''; ?>">Settlement</a>
        <a class="nav-link <?php echo $currentPage === 'profile.php' ? 'active' : ''; ?>" href="profile.php">Profile</a>
        <a class="nav-link" href="logout.php">Logout</a>
    </nav>

    <?php if ($eventPage && $eventId): ?>
        <hr class="my-4 border-secondary">
        <div class="small text-uppercase text-secondary mb-2">Event Menu</div>
        <nav class="nav flex-column gap-2">
            <a class="nav-link <?php echo $currentPage === 'event_details.php' ? 'active' : ''; ?>" href="event_details.php?id=<?php echo $eventId; ?>">Event Overview</a>
            <a class="nav-link <?php echo $currentPage === 'participants.php' ? 'active' : ''; ?>" href="participants.php?event_id=<?php echo $eventId; ?>">Participants</a>
            <a class="nav-link <?php echo $currentPage === 'expenses.php' ? 'active' : ''; ?>" href="expenses.php?event_id=<?php echo $eventId; ?>">Expenses</a>
            <a class="nav-link <?php echo $currentPage === 'settlement.php' ? 'active' : ''; ?>" href="settlement.php?event_id=<?php echo $eventId; ?>">Settlement</a>
        </nav>
    <?php endif; ?>
</div>
