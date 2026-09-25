<?php
// Chapters, scoped to one subject via ?subjectId=<id> (matching the original app's
// /subjects/[id]/chapters/ pattern). With no subjectId given, shows a subject picker instead.
require_once __DIR__ . '/config.php';
require_once __DIR__ . '/includes/helpers.php';
$admin = require_admin();
require_once __DIR__ . '/includes/db.php';

$subjectId = $_GET['subjectId'] ?? $_POST['subjectId'] ?? null;

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    verify_csrf();
    $action = $_POST['action'] ?? '';

    if ($action === 'create') {
        $name = post_str('name');
        if (!$name || !$subjectId) {
            flash('error', 'Chapter name is required.');
        } else {
            $stmt = db()->prepare('INSERT INTO chapters (id, subjectId, name, `order`, isActive) VALUES (?, ?, ?, ?, 1)');
            $stmt->execute([new_id(), $subjectId, $name, post_int('order') ?? 0]);
            flash('success', 'Chapter added.');
        }
    } elseif ($action === 'update') {
        $id = $_POST['id'] ?? '';
        $name = post_str('name');
        if (!$id || !$name) {
            flash('error', 'Chapter name is required.');
        } else {
            $stmt = db()->prepare('UPDATE chapters SET name = ?, `order` = ?, isActive = ? WHERE id = ?');
            $stmt->execute([$name, post_int('order') ?? 0, post_bool('isActive') ? 1 : 0, $id]);
            flash('success', 'Chapter updated.');
        }
    } elseif ($action === 'delete') {
        $id = $_POST['id'] ?? '';
        if ($id) {
            db()->prepare('DELETE FROM chapters WHERE id = ?')->execute([$id]);
            flash('success', 'Chapter deleted.');
        }
    }
    redirect('chapters.php?subjectId=' . urlencode($subjectId));
}

if (!$subjectId) {
    $subjects = db()->query('SELECT id, name, classTier FROM subjects ORDER BY name')->fetchAll();
    $page_title = 'Chapters';
    $page_description = 'Pick a subject to manage its chapters.';
    require __DIR__ . '/includes/layout_top.php';
    ?>
    <div class="card">
      <table>
        <thead><tr><th>Subject</th><th>Class Tier</th><th></th></tr></thead>
        <tbody>
          <?php foreach ($subjects as $s): ?>
            <tr>
              <td><?= h($s['name']) ?></td>
              <td><?= h($s['classTier']) ?></td>
              <td><a href="chapters.php?subjectId=<?= h($s['id']) ?>" class="btn btn-secondary">Manage Chapters</a></td>
            </tr>
          <?php endforeach; ?>
        </tbody>
      </table>
    </div>
    <?php
    require __DIR__ . '/includes/layout_bottom.php';
    exit;
}

$stmt = db()->prepare('SELECT * FROM subjects WHERE id = ?');
$stmt->execute([$subjectId]);
$subject = $stmt->fetch();
if (!$subject) {
    flash('error', 'Subject not found.');
    redirect('chapters.php');
}

$stmt = db()->prepare('SELECT * FROM chapters WHERE subjectId = ? ORDER BY `order` ASC, name ASC');
$stmt->execute([$subjectId]);
$chapters = $stmt->fetchAll();
$editId = $_GET['edit'] ?? null;

$page_title = 'Chapters — ' . $subject['name'];
$page_description = 'Study materials/video classes are managed separately (not yet built). Use Questions/CQ Questions links to manage each chapter\'s content.';
$page_action = '<a href="subjects.php" class="btn btn-secondary">&larr; Back to Subjects</a>';
require __DIR__ . '/includes/layout_top.php';
?>

<div class="card">
  <form method="post" action="chapters.php" class="inline-form">
    <?= csrf_field() ?>
    <input type="hidden" name="action" value="create">
    <input type="hidden" name="subjectId" value="<?= h($subjectId) ?>">
    <div class="field">
      <label for="name">Chapter Name</label>
      <input type="text" id="name" name="name" required>
    </div>
    <div class="field" style="max-width:100px;">
      <label for="order">Order</label>
      <input type="number" id="order" name="order" value="0">
    </div>
    <button type="submit" class="btn btn-primary">+ Add</button>
  </form>
</div>

<div class="card">
  <?php if (empty($chapters)): ?>
    <div class="empty-state"><div class="emoji">📖</div><p>No chapters yet. Add one above.</p></div>
  <?php else: ?>
  <table>
    <thead><tr><th>Name</th><th>Order</th><th>Status</th><th>Content</th><th>Actions</th></tr></thead>
    <tbody>
      <?php foreach ($chapters as $c): ?>
        <?php if ($editId === $c['id']): ?>
          <tr>
            <td colspan="5">
              <form method="post" action="chapters.php" class="inline-form">
                <?= csrf_field() ?>
                <input type="hidden" name="action" value="update">
                <input type="hidden" name="id" value="<?= h($c['id']) ?>">
                <input type="hidden" name="subjectId" value="<?= h($subjectId) ?>">
                <div class="field">
                  <label>Name</label>
                  <input type="text" name="name" value="<?= h($c['name']) ?>" required>
                </div>
                <div class="field" style="max-width:100px;">
                  <label>Order</label>
                  <input type="number" name="order" value="<?= h((string) $c['order']) ?>">
                </div>
                <div class="field" style="max-width:120px;">
                  <label>Active</label>
                  <select name="isActive">
                    <option value="1" <?= $c['isActive'] ? 'selected' : '' ?>>Active</option>
                    <option value="0" <?= !$c['isActive'] ? 'selected' : '' ?>>Inactive</option>
                  </select>
                </div>
                <button type="submit" class="btn btn-primary">Save</button>
                <a href="chapters.php?subjectId=<?= h($subjectId) ?>" class="btn btn-secondary">Cancel</a>
              </form>
            </td>
          </tr>
        <?php else: ?>
          <tr>
            <td><?= h($c['name']) ?></td>
            <td><?= h((string) $c['order']) ?></td>
            <td><span class="badge <?= $c['isActive'] ? 'badge-success' : 'badge-neutral' ?>"><?= $c['isActive'] ? 'Active' : 'Inactive' ?></span></td>
            <td>
              <a href="questions.php?chapterId=<?= h($c['id']) ?>">MCQ</a> ·
              <a href="cq-questions.php?chapterId=<?= h($c['id']) ?>">CQ</a>
            </td>
            <td class="actions-cell">
              <a href="chapters.php?subjectId=<?= h($subjectId) ?>&edit=<?= h($c['id']) ?>" class="btn btn-secondary">Edit</a>
              <form method="post" action="chapters.php" style="display:inline" onsubmit="return confirm('Delete this chapter and all its questions/materials?');">
                <?= csrf_field() ?>
                <input type="hidden" name="action" value="delete">
                <input type="hidden" name="id" value="<?= h($c['id']) ?>">
                <input type="hidden" name="subjectId" value="<?= h($subjectId) ?>">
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
