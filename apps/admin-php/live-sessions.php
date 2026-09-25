<?php
// Live Quiz sessions — list + create only here. Editing/hosting a session happens on its own
// detail page (not built yet); once a session leaves SCHEDULED it can no longer be deleted
// from here either, matching the original app's rule.
require_once __DIR__ . '/config.php';
require_once __DIR__ . '/includes/helpers.php';
$admin = require_admin();
require_once __DIR__ . '/includes/db.php';

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    verify_csrf();
    $action = $_POST['action'] ?? '';

    if ($action === 'create') {
        $examId = post_str('examId');
        $title = post_str('title');
        if (!$examId || !$title) {
            flash('error', 'Exam and title are required.');
        } else {
            $scheduledAt = post_str('scheduledAt');
            $stmt = db()->prepare("INSERT INTO live_sessions (id, examId, title, status, questionDurationSeconds, currentQuestionIndex, hostUserId, scheduledAt, createdAt)
                VALUES (?, ?, ?, 'SCHEDULED', ?, -1, ?, ?, NOW())");
            $stmt->execute([
                new_id(), $examId, $title,
                post_int('questionDurationSeconds') ?? 20,
                $admin['id'],
                $scheduledAt ? str_replace('T', ' ', $scheduledAt) : date('Y-m-d H:i:s'),
            ]);
            flash('success', 'Live session created.');
        }
    } elseif ($action === 'delete') {
        $id = $_POST['id'] ?? '';
        if ($id) {
            $stmt = db()->prepare("DELETE FROM live_sessions WHERE id = ? AND status = 'SCHEDULED'");
            $stmt->execute([$id]);
            flash($stmt->rowCount() > 0 ? 'success' : 'error', $stmt->rowCount() > 0 ? 'Live session deleted.' : 'Only sessions still in SCHEDULED status can be deleted.');
        }
    }
    redirect('live-sessions.php');
}

$sessions = db()->query('SELECT ls.*, e.title AS examTitle FROM live_sessions ls JOIN exams e ON e.id = ls.examId ORDER BY ls.scheduledAt DESC')->fetchAll();
$exams = db()->query('SELECT id, title FROM exams ORDER BY title')->fetchAll();

$statusBadge = ['SCHEDULED' => 'badge-brand', 'LIVE' => 'badge-success', 'ENDED' => 'badge-neutral'];

$page_title = 'Live Sessions';
$page_description = 'Host-controlled real-time quiz sessions. Editing/starting a session happens elsewhere — this page only creates and lists them.';
require __DIR__ . '/includes/layout_top.php';
?>

<div class="card">
  <form method="post" action="live-sessions.php" class="inline-form">
    <?= csrf_field() ?>
    <input type="hidden" name="action" value="create">
    <div class="field">
      <label for="examId">Exam</label>
      <select id="examId" name="examId" required>
        <option value="">— select an exam —</option>
        <?php foreach ($exams as $ex): ?>
          <option value="<?= h($ex['id']) ?>"><?= h($ex['title']) ?></option>
        <?php endforeach; ?>
      </select>
    </div>
    <div class="field">
      <label for="title">Session Title</label>
      <input type="text" id="title" name="title" required>
    </div>
    <div class="field" style="max-width:140px;">
      <label for="questionDurationSeconds">Seconds/Question</label>
      <input type="number" id="questionDurationSeconds" name="questionDurationSeconds" value="20" min="5">
    </div>
    <div class="field" style="max-width:200px;">
      <label for="scheduledAt">Scheduled At</label>
      <input type="datetime-local" id="scheduledAt" name="scheduledAt">
    </div>
    <button type="submit" class="btn btn-primary">+ Create</button>
  </form>
  <p class="hint" style="margin-top:8px;">The exam must already have questions attached before you can start this session.</p>
</div>

<div class="card">
  <?php if (empty($sessions)): ?>
    <div class="empty-state"><div class="emoji">🎮</div><p>No live sessions yet. Create one above.</p></div>
  <?php else: ?>
  <table>
    <thead>
      <tr><th>Title</th><th>Exam</th><th>Status</th><th>Scheduled</th><th>Actions</th></tr>
    </thead>
    <tbody>
      <?php foreach ($sessions as $s): ?>
        <tr>
          <td><?= h($s['title']) ?></td>
          <td><?= h($s['examTitle']) ?></td>
          <td><span class="badge <?= $statusBadge[$s['status']] ?? 'badge-neutral' ?>"><?= h($s['status']) ?></span></td>
          <td><?= h($s['scheduledAt']) ?></td>
          <td class="actions-cell">
            <a href="live-session-detail.php?id=<?= h($s['id']) ?>" class="btn btn-secondary"><?= $s['status'] === 'SCHEDULED' ? 'Manage' : 'View' ?></a>
          </td>
        </tr>
      <?php endforeach; ?>
    </tbody>
  </table>
  <?php endif; ?>
</div>

<?php require __DIR__ . '/includes/layout_bottom.php'; ?>
