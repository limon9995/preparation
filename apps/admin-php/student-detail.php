<?php
// Student account detail: ban/unban control, a profile-correction form (only shown once the
// student has actually onboarded, i.e. has a student_profiles row), read-only performance
// stats, and read-only attempt history. Ban/unban is a plain DB write to accountStatus —
// NestJS's own JwtStrategy re-checks this on every request from the student's own app, so it
// takes effect on their very next API call without any extra bridging needed.
//
// Performance stats here are a *simplified* approximation, not a port of NestJS's actual
// PerformanceService (that source wasn't available when this was written) — average score
// and total attempts are straightforward aggregates, but "current streak" (consecutive days
// with a submitted attempt, counting back from today) and "rank" (by total score among all
// students) are reasonable but independently-designed stand-ins, not guaranteed to match
// whatever the mobile app shows a student for their own stats.
require_once __DIR__ . '/config.php';
require_once __DIR__ . '/includes/helpers.php';
$admin = require_admin();
require_once __DIR__ . '/includes/db.php';

$studentId = $_GET['id'] ?? $_POST['id'] ?? null;
if (!$studentId) {
    redirect('students.php');
}

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    verify_csrf();
    $action = $_POST['action'] ?? '';

    if ($action === 'ban') {
        db()->prepare("UPDATE users SET accountStatus = 'BANNED' WHERE id = ? AND role = 'STUDENT'")->execute([$studentId]);
        flash('success', 'Student banned — they will be signed out on their next request.');
    } elseif ($action === 'unban') {
        db()->prepare("UPDATE users SET accountStatus = 'ACTIVE' WHERE id = ? AND role = 'STUDENT'")->execute([$studentId]);
        flash('success', 'Student unbanned.');
    } elseif ($action === 'update_profile') {
        $stmt = db()->prepare('UPDATE student_profiles SET classTier = ?, `group` = ?, classYear = ?, medium = ? WHERE userId = ?');
        $stmt->execute([
            $_POST['classTier'] ?? null,
            post_str('group'),
            post_int('classYear'),
            $_POST['medium'] ?? 'BANGLA',
            $studentId,
        ]);
        flash('success', 'Profile corrected.');
    }
    redirect('student-detail.php?id=' . urlencode($studentId));
}

$stmt = db()->prepare('SELECT * FROM users WHERE id = ? AND role = \'STUDENT\'');
$stmt->execute([$studentId]);
$student = $stmt->fetch();
if (!$student) {
    flash('error', 'Student not found.');
    redirect('students.php');
}

$stmt = db()->prepare('SELECT * FROM student_profiles WHERE userId = ?');
$stmt->execute([$studentId]);
$profile = $stmt->fetch();

$stmt = db()->prepare("SELECT COUNT(*) AS total,
    AVG(CASE WHEN totalMarks > 0 THEN score / totalMarks * 100 END) AS avgPct,
    SUM(score) AS totalScore
    FROM exam_attempts WHERE userId = ? AND status = 'SUBMITTED'");
$stmt->execute([$studentId]);
$perf = $stmt->fetch();

// Current streak: walk back from today counting consecutive calendar days that have at
// least one SUBMITTED attempt, stopping at the first gap.
$stmt = db()->prepare("SELECT DISTINCT DATE(submittedAt) AS d FROM exam_attempts WHERE userId = ? AND status = 'SUBMITTED' ORDER BY d DESC");
$stmt->execute([$studentId]);
$activeDays = array_column($stmt->fetchAll(), 'd');
$streak = 0;
$cursor = new DateTime('today');
foreach ($activeDays as $day) {
    if ($day === $cursor->format('Y-m-d')) {
        $streak++;
        $cursor->modify('-1 day');
    } elseif ($streak === 0 && $day === (clone $cursor)->modify('-1 day')->format('Y-m-d')) {
        // Allow the streak to start "yesterday" if nothing was submitted yet today.
        $cursor->modify('-1 day');
        $streak++;
        $cursor->modify('-1 day');
    } else {
        break;
    }
}

$rankStmt = db()->query("
    SELECT userId, RANK() OVER (ORDER BY SUM(score) DESC) AS rnk
    FROM exam_attempts WHERE status = 'SUBMITTED'
    GROUP BY userId
");
$rank = null;
$totalRanked = 0;
foreach ($rankStmt->fetchAll() as $r) {
    $totalRanked++;
    if ($r['userId'] === $studentId) $rank = (int) $r['rnk'];
}

$stmt = db()->prepare("SELECT a.*, e.title AS examTitle FROM exam_attempts a JOIN exams e ON e.id = a.examId WHERE a.userId = ? ORDER BY a.startedAt DESC LIMIT 50");
$stmt->execute([$studentId]);
$attempts = $stmt->fetchAll();

$page_title = $student['name'];
$page_description = $student['email'];
$page_action = '<a href="students.php" class="btn btn-secondary">&larr; Back to Students</a>';
require __DIR__ . '/includes/layout_top.php';
?>

<div class="card">
  <div style="display:flex; justify-content:space-between; align-items:center;">
    <div>
      <span class="badge <?= $student['accountStatus'] === 'ACTIVE' ? 'badge-success' : 'badge-danger' ?>"><?= h($student['accountStatus']) ?></span>
      <span style="margin-left:10px; color:var(--text-muted); font-size:13px;">Joined <?= h(substr($student['createdAt'], 0, 10)) ?></span>
    </div>
    <div>
      <?php if ($student['accountStatus'] === 'ACTIVE'): ?>
        <form method="post" action="student-detail.php" style="display:inline" onsubmit="return confirm('Ban this student? They will be signed out immediately on their next request.');">
          <?= csrf_field() ?>
          <input type="hidden" name="action" value="ban">
          <input type="hidden" name="id" value="<?= h($studentId) ?>">
          <button type="submit" class="btn btn-danger">Ban</button>
        </form>
      <?php else: ?>
        <form method="post" action="student-detail.php" style="display:inline">
          <?= csrf_field() ?>
          <input type="hidden" name="action" value="unban">
          <input type="hidden" name="id" value="<?= h($studentId) ?>">
          <button type="submit" class="btn btn-primary">Unban</button>
        </form>
      <?php endif; ?>
    </div>
  </div>
</div>

<?php if ($profile): ?>
<div class="card">
  <h3 style="margin-top:0;">Profile (self-reported — correct here if needed)</h3>
  <form method="post" action="student-detail.php" class="inline-form">
    <?= csrf_field() ?>
    <input type="hidden" name="action" value="update_profile">
    <input type="hidden" name="id" value="<?= h($studentId) ?>">
    <div class="field" style="max-width:160px;">
      <label>Class Tier</label>
      <select name="classTier">
        <?php foreach (['CLASS_6_TO_8', 'SSC', 'HSC'] as $ct): ?>
          <option value="<?= h($ct) ?>" <?= $profile['classTier'] === $ct ? 'selected' : '' ?>><?= h($ct) ?></option>
        <?php endforeach; ?>
      </select>
    </div>
    <div class="field" style="max-width:160px;">
      <label>Group</label>
      <select name="group">
        <option value="">— none —</option>
        <?php foreach (['SCIENCE', 'ARTS', 'COMMERCE'] as $g): ?>
          <option value="<?= h($g) ?>" <?= $profile['group'] === $g ? 'selected' : '' ?>><?= h($g) ?></option>
        <?php endforeach; ?>
      </select>
    </div>
    <div class="field" style="max-width:120px;">
      <label>Class Year</label>
      <input type="number" name="classYear" value="<?= h((string) $profile['classYear']) ?>">
    </div>
    <div class="field" style="max-width:140px;">
      <label>Medium</label>
      <select name="medium">
        <?php foreach (['BANGLA', 'ENGLISH'] as $m): ?>
          <option value="<?= h($m) ?>" <?= $profile['medium'] === $m ? 'selected' : '' ?>><?= h($m) ?></option>
        <?php endforeach; ?>
      </select>
    </div>
    <button type="submit" class="btn btn-primary">Save</button>
  </form>
</div>
<?php else: ?>
<div class="card"><p style="color:var(--text-muted);">This student hasn't completed onboarding yet (no profile set).</p></div>
<?php endif; ?>

<div class="card">
  <h3 style="margin-top:0;">Performance</h3>
  <div style="display:flex; gap:24px; flex-wrap:wrap;">
    <div><div style="font-size:22px; font-weight:700;"><?= h((string) $perf['total']) ?></div><div style="color:var(--text-muted); font-size:13px;">Total Attempts</div></div>
    <div><div style="font-size:22px; font-weight:700;"><?= $perf['avgPct'] !== null ? number_format((float) $perf['avgPct'], 1) . '%' : '—' ?></div><div style="color:var(--text-muted); font-size:13px;">Average Score</div></div>
    <div><div style="font-size:22px; font-weight:700;"><?= h((string) $streak) ?></div><div style="color:var(--text-muted); font-size:13px;">Current Streak (days)</div></div>
    <div><div style="font-size:22px; font-weight:700;"><?= $rank !== null ? '#' . h((string) $rank) . ' / ' . h((string) $totalRanked) : '—' ?></div><div style="color:var(--text-muted); font-size:13px;">Overall Rank</div></div>
  </div>
</div>

<div class="card">
  <h3 style="margin-top:0;">Attempt History</h3>
  <?php if (empty($attempts)): ?>
    <p style="color:var(--text-muted);">No exam attempts yet.</p>
  <?php else: ?>
  <table>
    <thead><tr><th>Exam</th><th>Status</th><th>Score</th><th>Started</th><th>Submitted</th></tr></thead>
    <tbody>
      <?php foreach ($attempts as $a): ?>
        <tr>
          <td><?= h($a['examTitle']) ?></td>
          <td><span class="badge <?= $a['status'] === 'SUBMITTED' ? 'badge-success' : 'badge-brand' ?>"><?= h($a['status']) ?></span></td>
          <td><?= $a['score'] !== null ? h((string) $a['score']) . ' / ' . h((string) $a['totalMarks']) : '—' ?></td>
          <td><?= h($a['startedAt']) ?></td>
          <td><?= h($a['submittedAt'] ?? '—') ?></td>
        </tr>
      <?php endforeach; ?>
    </tbody>
  </table>
  <?php endif; ?>
</div>

<?php require __DIR__ . '/includes/layout_bottom.php'; ?>
