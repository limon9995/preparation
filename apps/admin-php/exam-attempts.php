<?php
// Read-only report of every student's attempt at one exam — lets an admin monitor exam-taking
// without touching a student's own attempt flow (which only happens through the mobile app).
require_once __DIR__ . '/config.php';
require_once __DIR__ . '/includes/helpers.php';
$admin = require_admin();
require_once __DIR__ . '/includes/db.php';

$examId = $_GET['id'] ?? null;
if (!$examId) {
    flash('error', 'Open attempts from the Exams list.');
    redirect('exams.php');
}

$stmt = db()->prepare('SELECT * FROM exams WHERE id = ?');
$stmt->execute([$examId]);
$exam = $stmt->fetch();
if (!$exam) {
    flash('error', 'Exam not found.');
    redirect('exams.php');
}

$stmt = db()->prepare('SELECT a.*, u.name AS userName, u.email AS userEmail
    FROM exam_attempts a JOIN users u ON u.id = a.userId
    WHERE a.examId = ? ORDER BY a.startedAt DESC');
$stmt->execute([$examId]);
$attempts = $stmt->fetchAll();

$page_title = 'Attempts — ' . $exam['title'];
$page_action = '<a href="exam-detail.php?id=' . h($examId) . '" class="btn btn-secondary">&larr; Back to Question Set</a>';
require __DIR__ . '/includes/layout_top.php';
?>

<div class="card">
  <?php if (empty($attempts)): ?>
    <div class="empty-state"><div class="emoji">📊</div><p>No one has attempted this exam yet.</p></div>
  <?php else: ?>
  <table>
    <thead>
      <tr><th>Student</th><th>Status</th><th>Score</th><th>Correct/Wrong/Skipped</th><th>Started</th><th>Submitted</th></tr>
    </thead>
    <tbody>
      <?php foreach ($attempts as $a): ?>
        <tr>
          <td><?= h($a['userName']) ?><br><span style="color:var(--text-muted); font-size:12px;"><?= h($a['userEmail']) ?></span></td>
          <td><span class="badge <?= $a['status'] === 'SUBMITTED' ? 'badge-success' : 'badge-brand' ?>"><?= h($a['status']) ?></span></td>
          <td><?= $a['score'] !== null ? h((string) $a['score']) . ' / ' . h((string) $a['totalMarks']) : '—' ?></td>
          <td><?= $a['correctCount'] !== null ? h($a['correctCount']) . ' / ' . h($a['wrongCount']) . ' / ' . h($a['skippedCount']) : '—' ?></td>
          <td><?= h($a['startedAt']) ?></td>
          <td><?= h($a['submittedAt'] ?? '—') ?></td>
        </tr>
      <?php endforeach; ?>
    </tbody>
  </table>
  <?php endif; ?>
</div>

<?php require __DIR__ . '/includes/layout_bottom.php'; ?>
