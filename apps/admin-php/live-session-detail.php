<?php
// State-machine-gated live session detail. While SCHEDULED: full edit form + Start (calls the
// real NestJS API so the Socket.IO gateway actually arms its timer/broadcasts — not just a DB
// flag flip) + Delete. Once LIVE or ENDED: read-only summary only, matching the original app's
// rule that a started session can no longer be edited/deleted from the admin panel.
require_once __DIR__ . '/config.php';
require_once __DIR__ . '/includes/helpers.php';
$admin = require_admin();
require_once __DIR__ . '/includes/db.php';
require_once __DIR__ . '/includes/nestjs_client.php';

$id = $_GET['id'] ?? $_POST['id'] ?? null;
if (!$id) {
    flash('error', 'Open a session from the Live Sessions list.');
    redirect('live-sessions.php');
}

$stmt = db()->prepare('SELECT ls.*, e.title AS examTitle FROM live_sessions ls JOIN exams e ON e.id = ls.examId WHERE ls.id = ?');
$stmt->execute([$id]);
$session = $stmt->fetch();
if (!$session) {
    flash('error', 'Live session not found.');
    redirect('live-sessions.php');
}

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    verify_csrf();
    $action = $_POST['action'] ?? '';

    if ($session['status'] !== 'SCHEDULED') {
        flash('error', 'This session has already started/ended and can no longer be changed here.');
        redirect('live-session-detail.php?id=' . urlencode($id));
    }

    if ($action === 'save') {
        $title = post_str('title');
        $scheduledAt = post_str('scheduledAt');
        if (!$title) {
            flash('error', 'Title is required.');
        } else {
            $stmt = db()->prepare('UPDATE live_sessions SET title = ?, questionDurationSeconds = ?, scheduledAt = ? WHERE id = ?');
            $stmt->execute([
                $title, post_int('questionDurationSeconds') ?? 20,
                $scheduledAt ? str_replace('T', ' ', $scheduledAt) : $session['scheduledAt'],
                $id,
            ]);
            flash('success', 'Session updated.');
        }
    } elseif ($action === 'start') {
        [$ok, $status, $body] = call_nestjs_api($admin, 'POST', "/live-sessions/$id/start");
        if ($ok) {
            flash('success', 'Session started — it is now live for joined students.');
        } else {
            flash('error', 'Could not start the session (API said: ' . h($body['message'] ?? "HTTP $status") . ').');
        }
    } elseif ($action === 'delete') {
        db()->prepare('DELETE FROM live_sessions WHERE id = ?')->execute([$id]);
        flash('success', 'Live session deleted.');
        redirect('live-sessions.php');
    }
    redirect('live-session-detail.php?id=' . urlencode($id));
}

$statusBadge = ['SCHEDULED' => 'badge-brand', 'LIVE' => 'badge-success', 'ENDED' => 'badge-neutral'];
$page_title = 'Live Session — ' . $session['title'];
$page_action = '<a href="live-sessions.php" class="btn btn-secondary">&larr; Back to Live Sessions</a>';
require __DIR__ . '/includes/layout_top.php';
?>

<div class="card">
  <p><strong>Exam:</strong> <?= h($session['examTitle']) ?> &nbsp; <strong>Status:</strong> <span class="badge <?= $statusBadge[$session['status']] ?? 'badge-neutral' ?>"><?= h($session['status']) ?></span></p>

  <?php if ($session['status'] === 'SCHEDULED'): ?>
    <form method="post" action="live-session-detail.php">
      <?= csrf_field() ?>
      <input type="hidden" name="action" value="save">
      <input type="hidden" name="id" value="<?= h($id) ?>">
      <div class="field">
        <label>Title</label>
        <input type="text" name="title" value="<?= h($session['title']) ?>" required>
      </div>
      <div class="field" style="max-width:180px;">
        <label>Seconds per Question</label>
        <input type="number" name="questionDurationSeconds" value="<?= h((string) $session['questionDurationSeconds']) ?>" min="5">
      </div>
      <div class="field" style="max-width:220px;">
        <label>Scheduled At</label>
        <input type="datetime-local" name="scheduledAt" value="<?= h(str_replace(' ', 'T', substr($session['scheduledAt'], 0, 16))) ?>">
      </div>
      <button type="submit" class="btn btn-primary">Save</button>
    </form>

    <hr style="margin:20px 0; border:none; border-top:1px solid var(--border);">

    <form method="post" action="live-session-detail.php" style="display:inline" onsubmit="return confirm('Start this session now? It will go live immediately for any joined students.');">
      <?= csrf_field() ?>
      <input type="hidden" name="action" value="start">
      <input type="hidden" name="id" value="<?= h($id) ?>">
      <button type="submit" class="btn btn-primary">▶ Start Session</button>
    </form>
    <form method="post" action="live-session-detail.php" style="display:inline" onsubmit="return confirm('Delete this scheduled session?');">
      <?= csrf_field() ?>
      <input type="hidden" name="action" value="delete">
      <input type="hidden" name="id" value="<?= h($id) ?>">
      <button type="submit" class="btn btn-danger">Delete</button>
    </form>
  <?php else: ?>
    <dl>
      <dt style="font-weight:600;">Started At</dt><dd><?= h($session['startedAt'] ?? '—') ?></dd>
      <dt style="font-weight:600; margin-top:8px;">Ended At</dt><dd><?= h($session['endedAt'] ?? '—') ?></dd>
      <dt style="font-weight:600; margin-top:8px;">Current Question Index</dt><dd><?= h((string) $session['currentQuestionIndex']) ?></dd>
    </dl>
    <p style="color:var(--text-muted); font-size:13px;">This session has already <?= $session['status'] === 'LIVE' ? 'started' : 'ended' ?> and can no longer be edited or deleted here.</p>
  <?php endif; ?>
</div>

<?php require __DIR__ . '/includes/layout_bottom.php'; ?>
