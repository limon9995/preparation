<?php
// Reference implementation of the "simple CRUD" pattern — list + inline add form + toggle-to-edit
// rows + delete, no JS framework needed (edit mode toggles via a ?edit=<id> query param, delete
// confirms via a plain onsubmit="return confirm(...)"). Copy this file's shape for every other
// simple resource (banners, subjects, notices, mentor-brands, team, ...): same structure, just
// different table/columns. Mirrors the original Next.js admin's documented CRUD pattern.
require_once __DIR__ . '/config.php';
require_once __DIR__ . '/includes/helpers.php';
$admin = require_admin();
require_once __DIR__ . '/includes/db.php';

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    verify_csrf();
    $action = $_POST['action'] ?? '';

    if ($action === 'create') {
        $title = post_str('title');
        $url = post_str('url');
        if (!$title || !$url) {
            flash('error', 'Title and URL are required.');
        } else {
            $stmt = db()->prepare('INSERT INTO free_resources (id, title, url, `order`, isActive, createdAt) VALUES (?, ?, ?, ?, 1, NOW())');
            $stmt->execute([new_id(), $title, $url, post_int('order') ?? 0]);
            flash('success', 'Free resource added.');
        }
    } elseif ($action === 'update') {
        $id = $_POST['id'] ?? '';
        $title = post_str('title');
        $url = post_str('url');
        if (!$id || !$title || !$url) {
            flash('error', 'Title and URL are required.');
        } else {
            $stmt = db()->prepare('UPDATE free_resources SET title = ?, url = ?, `order` = ?, isActive = ? WHERE id = ?');
            $stmt->execute([$title, $url, post_int('order') ?? 0, post_bool('isActive') ? 1 : 0, $id]);
            flash('success', 'Free resource updated.');
        }
    } elseif ($action === 'delete') {
        $id = $_POST['id'] ?? '';
        if ($id) {
            db()->prepare('DELETE FROM free_resources WHERE id = ?')->execute([$id]);
            flash('success', 'Free resource deleted.');
        }
    }
    redirect('free-resources.php');
}

$resources = db()->query('SELECT * FROM free_resources ORDER BY `order` ASC, createdAt DESC')->fetchAll();
$editId = $_GET['edit'] ?? null;

$page_title = 'Free Resources';
$page_description = 'External links shown to students (e.g. useful PDFs, sites).';
require __DIR__ . '/includes/layout_top.php';
?>

<div class="card">
  <form method="post" action="free-resources.php" class="inline-form">
    <?= csrf_field() ?>
    <input type="hidden" name="action" value="create">
    <div class="field">
      <label for="title">Title</label>
      <input type="text" id="title" name="title" required>
    </div>
    <div class="field">
      <label for="url">URL</label>
      <input type="url" id="url" name="url" required placeholder="https://...">
    </div>
    <div class="field" style="max-width:100px;">
      <label for="order">Order</label>
      <input type="number" id="order" name="order" value="0">
    </div>
    <button type="submit" class="btn btn-primary">+ Add</button>
  </form>
</div>

<div class="card">
  <?php if (empty($resources)): ?>
    <div class="empty-state">
      <div class="emoji">📄</div>
      <p>No free resources yet. Add one above.</p>
    </div>
  <?php else: ?>
  <table>
    <thead>
      <tr><th>Title</th><th>URL</th><th>Order</th><th>Status</th><th>Actions</th></tr>
    </thead>
    <tbody>
      <?php foreach ($resources as $r): ?>
        <?php if ($editId === $r['id']): ?>
          <tr>
            <td colspan="5">
              <form method="post" action="free-resources.php" class="inline-form">
                <?= csrf_field() ?>
                <input type="hidden" name="action" value="update">
                <input type="hidden" name="id" value="<?= h($r['id']) ?>">
                <div class="field">
                  <label>Title</label>
                  <input type="text" name="title" value="<?= h($r['title']) ?>" required>
                </div>
                <div class="field">
                  <label>URL</label>
                  <input type="url" name="url" value="<?= h($r['url']) ?>" required>
                </div>
                <div class="field" style="max-width:100px;">
                  <label>Order</label>
                  <input type="number" name="order" value="<?= h((string) $r['order']) ?>">
                </div>
                <div class="field" style="max-width:120px;">
                  <label>Active</label>
                  <select name="isActive">
                    <option value="1" <?= $r['isActive'] ? 'selected' : '' ?>>Active</option>
                    <option value="0" <?= !$r['isActive'] ? 'selected' : '' ?>>Inactive</option>
                  </select>
                </div>
                <button type="submit" class="btn btn-primary">Save</button>
                <a href="free-resources.php" class="btn btn-secondary">Cancel</a>
              </form>
            </td>
          </tr>
        <?php else: ?>
          <tr>
            <td><?= h($r['title']) ?></td>
            <td><a href="<?= h($r['url']) ?>" target="_blank" rel="noopener"><?= h($r['url']) ?></a></td>
            <td><?= h((string) $r['order']) ?></td>
            <td><span class="badge <?= $r['isActive'] ? 'badge-success' : 'badge-neutral' ?>"><?= $r['isActive'] ? 'Active' : 'Inactive' ?></span></td>
            <td class="actions-cell">
              <a href="free-resources.php?edit=<?= h($r['id']) ?>" class="btn btn-secondary">Edit</a>
              <form method="post" action="free-resources.php" style="display:inline" onsubmit="return confirm('Delete this free resource?');">
                <?= csrf_field() ?>
                <input type="hidden" name="action" value="delete">
                <input type="hidden" name="id" value="<?= h($r['id']) ?>">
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
