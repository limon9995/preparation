<?php
// Exam list (title/type/scope/duration). Question-set building happens on a separate,
// not-yet-built detail page — this file only manages the exam row itself.
require_once __DIR__ . '/config.php';
require_once __DIR__ . '/includes/helpers.php';
$admin = require_admin();
require_once __DIR__ . '/includes/db.php';

$examTypes = ['MCQ_PRACTICE', 'MODEL_TEST', 'FULL_EXAM', 'ADMISSION_MCQ', 'ADMISSION_WRITTEN'];

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    verify_csrf();
    $action = $_POST['action'] ?? '';

    if ($action === 'create') {
        $title = post_str('title');
        $type = in_array($_POST['type'] ?? '', $examTypes, true) ? $_POST['type'] : null;
        $durationMinutes = post_int('durationMinutes');
        if (!$title || !$type || !$durationMinutes) {
            flash('error', 'Title, type, and duration are required.');
        } else {
            $stmt = db()->prepare('INSERT INTO exams (id, title, type, subjectId, chapterId, institutionUnitId, examDate, durationMinutes, isPremium, createdAt)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, NOW())');
            $stmt->execute([
                new_id(), $title, $type,
                post_str('subjectId'), post_str('chapterId'), post_str('institutionUnitId'),
                post_str('examDate'), $durationMinutes, post_bool('isPremium') ? 1 : 0,
            ]);
            flash('success', 'Exam added.');
        }
    } elseif ($action === 'update') {
        $id = $_POST['id'] ?? '';
        $title = post_str('title');
        $type = in_array($_POST['type'] ?? '', $examTypes, true) ? $_POST['type'] : null;
        $durationMinutes = post_int('durationMinutes');
        if (!$id || !$title || !$type || !$durationMinutes) {
            flash('error', 'Title, type, and duration are required.');
        } else {
            $stmt = db()->prepare('UPDATE exams SET title = ?, type = ?, subjectId = ?, chapterId = ?, institutionUnitId = ?, examDate = ?, durationMinutes = ?, isPremium = ? WHERE id = ?');
            $stmt->execute([
                $title, $type,
                post_str('subjectId'), post_str('chapterId'), post_str('institutionUnitId'),
                post_str('examDate'), $durationMinutes, post_bool('isPremium') ? 1 : 0,
                $id,
            ]);
            flash('success', 'Exam updated.');
        }
    } elseif ($action === 'delete') {
        $id = $_POST['id'] ?? '';
        if ($id) {
            db()->prepare('DELETE FROM exams WHERE id = ?')->execute([$id]);
            flash('success', 'Exam deleted.');
        }
    }
    redirect('exams.php');
}

$exams = db()->query('SELECT * FROM exams ORDER BY createdAt DESC')->fetchAll();
$subjects = db()->query('SELECT id, name FROM subjects ORDER BY name')->fetchAll();
$chapters = db()->query('SELECT c.id, c.name, s.name AS subjectName FROM chapters c JOIN subjects s ON s.id = c.subjectId ORDER BY s.name, c.name')->fetchAll();
$units = db()->query('SELECT u.id, u.name, i.name AS institutionName FROM institution_units u JOIN institutions i ON i.id = u.institutionId ORDER BY i.name, u.name')->fetchAll();
$editId = $_GET['edit'] ?? null;

function find_label(array $rows, ?string $id, callable $labelExpr): string
{
    if (!$id) return '—';
    foreach ($rows as $r) {
        if ($r['id'] === $id) return $labelExpr($r);
    }
    return '—';
}

$page_title = 'Exams';
$page_description = 'Timed exams (MCQ practice, model tests, admission papers). Question sets are managed separately.';
require __DIR__ . '/includes/layout_top.php';

function render_scope_selects(array $subjects, array $chapters, array $units, ?array $exam = null): void
{
    ?>
    <div class="field">
      <label>Subject (optional)</label>
      <select name="subjectId">
        <option value="">— none —</option>
        <?php foreach ($subjects as $s): ?>
          <option value="<?= h($s['id']) ?>" <?= ($exam && $exam['subjectId'] === $s['id']) ? 'selected' : '' ?>><?= h($s['name']) ?></option>
        <?php endforeach; ?>
      </select>
    </div>
    <div class="field">
      <label>Chapter (optional)</label>
      <select name="chapterId">
        <option value="">— none —</option>
        <?php foreach ($chapters as $c): ?>
          <option value="<?= h($c['id']) ?>" <?= ($exam && $exam['chapterId'] === $c['id']) ? 'selected' : '' ?>><?= h($c['subjectName'] . ' — ' . $c['name']) ?></option>
        <?php endforeach; ?>
      </select>
    </div>
    <div class="field">
      <label>Institution Unit (optional)</label>
      <select name="institutionUnitId">
        <option value="">— none —</option>
        <?php foreach ($units as $u): ?>
          <option value="<?= h($u['id']) ?>" <?= ($exam && $exam['institutionUnitId'] === $u['id']) ? 'selected' : '' ?>><?= h($u['institutionName'] . ' — ' . $u['name']) ?></option>
        <?php endforeach; ?>
      </select>
    </div>
    <?php
}
?>

<div class="card">
  <form method="post" action="exams.php" class="inline-form">
    <?= csrf_field() ?>
    <input type="hidden" name="action" value="create">
    <div class="field">
      <label for="title">Title</label>
      <input type="text" id="title" name="title" required>
    </div>
    <div class="field" style="max-width:180px;">
      <label for="type">Type</label>
      <select id="type" name="type" required>
        <?php foreach ($examTypes as $t): ?>
          <option value="<?= h($t) ?>"><?= h($t) ?></option>
        <?php endforeach; ?>
      </select>
    </div>
    <?php render_scope_selects($subjects, $chapters, $units); ?>
    <div class="field" style="max-width:130px;">
      <label for="examDate">Exam Date</label>
      <input type="date" id="examDate" name="examDate">
    </div>
    <div class="field" style="max-width:100px;">
      <label for="durationMinutes">Duration (min)</label>
      <input type="number" id="durationMinutes" name="durationMinutes" required min="1">
    </div>
    <div class="field" style="max-width:120px;">
      <label for="isPremium">Premium</label>
      <select id="isPremium" name="isPremium">
        <option value="0">No</option>
        <option value="1">Yes</option>
      </select>
    </div>
    <button type="submit" class="btn btn-primary">+ Add</button>
  </form>
  <p class="hint" style="margin-top:8px;">Normally only one of Subject / Chapter / Institution Unit should be set, depending on the exam type — this isn't enforced automatically, so pick the one that matches.</p>
</div>

<div class="card">
  <?php if (empty($exams)): ?>
    <div class="empty-state"><div class="emoji">📝</div><p>No exams yet. Add one above.</p></div>
  <?php else: ?>
  <table>
    <thead>
      <tr><th>Title</th><th>Type</th><th>Scope</th><th>Duration</th><th>Premium</th><th>Actions</th></tr>
    </thead>
    <tbody>
      <?php foreach ($exams as $e): ?>
        <?php if ($editId === $e['id']): ?>
          <tr>
            <td colspan="6">
              <form method="post" action="exams.php" class="inline-form">
                <?= csrf_field() ?>
                <input type="hidden" name="action" value="update">
                <input type="hidden" name="id" value="<?= h($e['id']) ?>">
                <div class="field">
                  <label>Title</label>
                  <input type="text" name="title" value="<?= h($e['title']) ?>" required>
                </div>
                <div class="field" style="max-width:180px;">
                  <label>Type</label>
                  <select name="type" required>
                    <?php foreach ($examTypes as $t): ?>
                      <option value="<?= h($t) ?>" <?= $e['type'] === $t ? 'selected' : '' ?>><?= h($t) ?></option>
                    <?php endforeach; ?>
                  </select>
                </div>
                <?php render_scope_selects($subjects, $chapters, $units, $e); ?>
                <div class="field" style="max-width:130px;">
                  <label>Exam Date</label>
                  <input type="date" name="examDate" value="<?= h($e['examDate'] ? substr($e['examDate'], 0, 10) : '') ?>">
                </div>
                <div class="field" style="max-width:100px;">
                  <label>Duration (min)</label>
                  <input type="number" name="durationMinutes" value="<?= h((string) $e['durationMinutes']) ?>" required min="1">
                </div>
                <div class="field" style="max-width:120px;">
                  <label>Premium</label>
                  <select name="isPremium">
                    <option value="0" <?= !$e['isPremium'] ? 'selected' : '' ?>>No</option>
                    <option value="1" <?= $e['isPremium'] ? 'selected' : '' ?>>Yes</option>
                  </select>
                </div>
                <button type="submit" class="btn btn-primary">Save</button>
                <a href="exams.php" class="btn btn-secondary">Cancel</a>
              </form>
            </td>
          </tr>
        <?php else: ?>
          <tr>
            <td><?= h($e['title']) ?></td>
            <td><span class="badge badge-brand"><?= h($e['type']) ?></span></td>
            <td><?php
              if ($e['subjectId']) echo h(find_label($subjects, $e['subjectId'], fn($r) => $r['name']));
              elseif ($e['chapterId']) echo h(find_label($chapters, $e['chapterId'], fn($r) => $r['subjectName'] . ' — ' . $r['name']));
              elseif ($e['institutionUnitId']) echo h(find_label($units, $e['institutionUnitId'], fn($r) => $r['institutionName'] . ' — ' . $r['name']));
              else echo '—';
            ?></td>
            <td><?= h((string) $e['durationMinutes']) ?> min</td>
            <td><span class="badge <?= $e['isPremium'] ? 'badge-brand' : 'badge-neutral' ?>"><?= $e['isPremium'] ? 'Premium' : 'Free' ?></span></td>
            <td class="actions-cell">
              <a href="exam-detail.php?id=<?= h($e['id']) ?>" class="btn btn-secondary">Question Set</a>
              <a href="exams.php?edit=<?= h($e['id']) ?>" class="btn btn-secondary">Edit</a>
              <form method="post" action="exams.php" style="display:inline" onsubmit="return confirm('Delete this exam? This also removes its question set and attempts.');">
                <?= csrf_field() ?>
                <input type="hidden" name="action" value="delete">
                <input type="hidden" name="id" value="<?= h($e['id']) ?>">
                <button type="submit" class="btn btn-danger">Delete</button>
              </form>
            </td>
          </tr>
        <?php endif; ?>
      <?php endforeach; ?>
    </tbody>
  </table>
  <?php endif; ?>
</div>

<?php require __DIR__ . '/includes/layout_bottom.php'; ?>
