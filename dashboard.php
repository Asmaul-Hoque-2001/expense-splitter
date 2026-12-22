<?php
require_once __DIR__ . '/includes/header.php';
requireLogin();

$pageTitle = 'Dashboard';

$user = getUserById($_SESSION['user_id']);
$stats = getDashboardStats($_SESSION['user_id']);
$events = getUserEvents($_SESSION['user_id']);
$recentActivities = [];
try {
    $activityStmt = $pdo->prepare('SELECT a.*, e.event_name FROM activities a LEFT JOIN events e ON e.id = a.event_id WHERE a.user_id = :user_id ORDER BY a.created_at DESC LIMIT 10');
    $activityStmt->execute(['user_id' => $_SESSION['user_id']]);
    $recentActivities = $activityStmt->fetchAll();
} catch (PDOException $e) {
    $recentActivities = [];
}
?>
<?php require_once __DIR__ . '/includes/navbar.php'; ?>
<div class="app-shell d-flex">
    <?php require_once __DIR__ . '/includes/sidebar.php'; ?>
    <main class="main-content flex-grow-1">
        <div class="page-header d-flex justify-content-between align-items-center flex-wrap gap-3">
            <div>
                <p class="text-muted mb-1">Overview</p>
                <h2 class="mb-0">Welcome, <?php echo sanitizeOutput($user['name']); ?></h2>
            </div>
            <a href="events.php" class="btn btn-primary">+ Create Event</a>
        </div>

        <?php require __DIR__ . '/includes/flash_messages.php'; ?>

        <div class="row g-4 mb-4">
            <div class="col-md-6 col-xl-3">
                <div class="stat-card">
                    <div class="d-flex align-items-center justify-content-between mb-3">
                        <div class="stat-icon">📅</div>
                        <span class="badge bg-light text-dark"><?php echo $stats['total_events']; ?></span>
                    </div>
                    <h3 class="mb-1"><?php echo $stats['total_events']; ?></h3>
                    <p class="text-muted mb-0">Total Events</p>
                </div>
            </div>
            <div class="col-md-6 col-xl-3">
                <div class="stat-card">
                    <div class="d-flex align-items-center justify-content-between mb-3">
                        <div class="stat-icon">👥</div>
                        <span class="badge bg-light text-dark"><?php echo $stats['total_participants']; ?></span>
                    </div>
                    <h3 class="mb-1"><?php echo $stats['total_participants']; ?></h3>
                    <p class="text-muted mb-0">Total Participants</p>
                </div>
            </div>
            <div class="col-md-6 col-xl-3">
                <div class="stat-card">
                    <div class="d-flex align-items-center justify-content-between mb-3">
                        <div class="stat-icon">💵</div>
                        <span class="badge bg-light text-dark"><?php echo $stats['total_expenses']; ?></span>
                    </div>
                    <h3 class="mb-1"><?php echo $stats['total_expenses']; ?></h3>
                    <p class="text-muted mb-0">Total Expenses</p>
                </div>
            </div>
            <div class="col-md-6 col-xl-3">
                <div class="stat-card">
                    <div class="d-flex align-items-center justify-content-between mb-3">
                        <div class="stat-icon">⏳</div>
                        <span class="badge bg-light text-dark"><?php echo formatCurrency($stats['pending_amount']); ?></span>
                    </div>
                    <h3 class="mb-1"><?php echo formatCurrency($stats['pending_amount']); ?></h3>
                    <p class="text-muted mb-0">Pending Amount</p>
                </div>
            </div>
        </div>

        <div class="row g-4">
            <div class="col-xl-8">
                <div class="card-box p-3">
                    <div class="d-flex justify-content-between align-items-center mb-3">
                        <h4 class="mb-0">Recent Events</h4>
                        <a href="events.php" class="btn btn-sm btn-outline-primary">View all</a>
                    </div>
                    <?php if (empty($events)): ?>
                        <div class="empty-state">
                            <p class="mb-1">No events yet.</p>
                            <small>Create your first group event to start splitting expenses.</small>
                        </div>
                    <?php else: ?>
                        <div class="table-responsive">
                            <table class="table table-hover align-middle">
                                <thead>
                                    <tr>
                                        <th>Event Name</th>
                                        <th>Date</th>
                                        <th>Location</th>
                                        <th>Participants</th>
                                        <th>Total Expense</th>
                                        <th>Action</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    <?php foreach (array_slice($events, 0, 5) as $event): ?>
                                        <?php $eventParticipants = getEventParticipants($event['id']); ?>
                                        <?php $eventTotal = getTotalEventExpense($event['id']); ?>
                                        <tr>
                                            <td><?php echo sanitizeOutput($event['event_name']); ?></td>
                                            <td><?php echo date('d M Y', strtotime($event['event_date'])); ?></td>
                                            <td><?php echo sanitizeOutput($event['location'] ?: '—'); ?></td>
                                            <td><?php echo count($eventParticipants); ?></td>
                                            <td><?php echo formatCurrency($eventTotal); ?></td>
                                            <td><a href="event_details.php?id=<?php echo $event['id']; ?>" class="btn btn-sm btn-primary">View</a></td>
                                        </tr>
                                    <?php endforeach; ?>
                                </tbody>
                            </table>
                        </div>
                    <?php endif; ?>
                </div>
            </div>

            <div class="col-xl-4">
                <div class="card-box p-3">
                    <div class="d-flex justify-content-between align-items-center mb-3">
                        <h4 class="mb-0">Recent Activities</h4>
                    </div>
                    <?php if (empty($recentActivities)): ?>
                        <div class="empty-state">
                            <p class="mb-0">No recent activity.</p>
                        </div>
                    <?php else: ?>
                        <div class="list-group list-group-flush">
                            <?php foreach ($recentActivities as $activity): ?>
                                <div class="list-group-item px-0">
                                    <small class="text-uppercase text-primary"><?php echo sanitizeOutput($activity['activity_type']); ?></small>
                                    <p class="mb-1"><?php echo sanitizeOutput($activity['description']); ?></p>
                                    <small class="text-muted"><?php echo date('d M Y, h:i A', strtotime($activity['created_at'])); ?></small>
                                </div>
                            <?php endforeach; ?>
                        </div>
                    <?php endif; ?>
                </div>
            </div>
        </div>
    </main>
</div>
<?php require_once __DIR__ . '/includes/footer.php'; ?>
