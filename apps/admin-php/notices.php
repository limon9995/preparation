<?php
// Flat announcement feed for the home screen's "Notice" Quick Resources tile.
require_once __DIR__ . '/config.php';
require_once __DIR__ . '/includes/helpers.php';
$admin = require_admin();
require_once __DIR__ . '/includes/db.php';

$categories = ['GENERAL', 'SSC', 'HSC', 'ADMISSION'];

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    verify_csrf();
    $action = $_POST['action'] ?? '';

    if ($action === 'create') {
        $title = post_str('title');
        $body = post_str('body');
        $fileUrl = post_str('fileUrl');
        $category = in_array($_POST['category'] ?? '', $categories, true) ? $_POST['category'] : 'GENERAL';
        if (!$title) {
            flash('error', 'Title is required.');
        } else {
            $stmt = db()->prepare('INSERT INTO notices (id, title, body, fileUrl, category, `order`, isActive, publishedAt) VALUES (?, ?, ?, ?, ?, ?, 1, NOW())');
            $stmt->execute([new_id(), $title, $body, $fileUrl, $category, post_int('order') ?? 0]);
            flash('success', 'Notice added.');
        }
    } elseif ($action === 'update') {
        $id = $_POST['id'] ?? '';
        $title = post_str('title');
        $body = post_str('body');
        $fileUrl = post_str('fileUrl');
        $category = in_array($_POST['category'] ?? '', $categories, true) ? $_POST['category'] : 'GENERAL';
        if (!$id || !$title) {
            flash('error', 'Title is required.');
        } else {
            $stmt = db()->prepare('UPDATE notices SET title = ?, body = ?, fileUrl = ?, category = ?, `order` = ?, isActive = ? WHERE id = ?');
            $stmt->execute([$title, $body, $fileUrl, $category, post_int('order') ?? 0, post_bool('isActive') ? 1 : 0, $id]);
            flash('success', 'Notice updated.');
        }
    } elseif ($action === 'delete') {
        $id = $_POST['id'] ?? '';
        if ($id) {
            db()->prepare('DELETE FROM notices WHERE id = ?')->execute([$id]);
            flash('success', 'Notice deleted.');
        }
    }
    redirect('notices.php');
}

$notices = db()->query('SELECT * FROM notices ORDER BY `order` ASC, publishedAt DESC')->fetchAll();
$editId = $_GET['edit'] ?? null;

$page_title = 'Notices';
$page_description = 'Announcement feed for the home screen "Notice" tile.';
require __DIR__ . '/includes/layout_top.php';
?>

<div class="card">
  <form method="post" action="notices.php" class="inline-form">
    <?= csrf_field() ?>
    <input type="hidden" name="action" value="create">
    <div class="field">
      <label for="title">Title</label>
      <input type="text" id="title" name="title" required>
    </div>
    <div class="field">
      <label for="body">Body</label>
      <textarea id="body" name="body" rows="2"></textarea>
    </div>
    <div class="field">
      <label for="fileUrl">File URL</label>
      <input type="text" id="fileUrl" name="fileUrl" placeholder="https://...">
    </div>
    <div class="field" style="max-width:160px;">
      <label for="category">Category</label>
      <select id="category" name="category">
        <?php foreach ($categories as $cat): ?>
          <option value="<?= h($cat) ?>" <?= $cat === 'GENERAL' ? 'selected' : '' ?>><?= h($cat) ?></option>
        <?php endforeach; ?>
      </select>
    </div>
    <div class="field" style="max-width:100px;">
      <label for="order">Order</label>
      <input type="number" id="order" name="order" value="0">
    </div>
    <button type="submit" class="btn btn-primary">+ Add</button>
  </form>
</div>

<div class="card">
  <?php if (empty($notices)): ?>
    <div class="empty-state">
      <div class="emoji">📢</div>
      <p>No notices yet. Add one above.</p>
    </div>
  <?php else: ?>
  <table>
    <thead>
      <tr><th>Title</th><th>Category</th><th>File</th><th>Order</th><th>Status</th><th>Actions</th></tr>
    </thead>
    <tbody>
      <?php foreach ($notices as $n): ?>
        <?php if ($editId === $n['id']): ?>
          <tr>
            <td colspan="6">
              <form method="post" action="notices.php" class="inline-form">
                <?= csrf_field() ?>
                <input type="hidden" name="action" value="update">
                <input type="hidden" name="id" value="<?= h($n['id']) ?>">
                <div class="field">
                  <label>Title</label>
                  <input type="text" name="title" value="<?= h($n['title']) ?>" required>
                </div>
                <div class="field">
                  <label>Body</label>
                  <textarea name="body" rows="2"><?= h($n['body']) ?></textarea>
                </div>
                <div class="field">
                  <label>File URL</label>
                  <input type="text" name="fileUrl" value="<?= h($n['fileUrl']) ?>">
                </div>
                <div class="field" style="max-width:160px;">
                  <label>Category</label>
                  <select name="category">
                    <?php foreach ($categories as $cat): ?>
                      <option value="<?= h($cat) ?>" <?= $n['category'] === $cat ? 'selected' : '' ?>><?= h($cat) ?></option>
                    <?php endforeach; ?>
                  </select>
                </div>
                <div class="field" style="max-width:100px;">
                  <label>Order</label>
                  <input type="number" name="order" value="<?= h((string) $n['order']) ?>">
                </div>
                <div class="field" style="max-width:120px;">
                  <label>Active</label>
                  <select name="isActive">
                    <option value="1" <?= $n['isActive'] ? 'selected' : '' ?>>Active</option>
                    <option value="0" <?= !$n['isActive'] ? 'selected' : '' ?>>Inactive</option>
                  </select>
                </div>
                <button type="submit" class="btn btn-primary">Save</button>
                <a href="notices.php" class="btn btn-secondary">Cancel</a>
              </form>
            </td>
          </tr>
        <?php else: ?>
          <tr>
            <td><?= h($n['title']) ?></td>
            <td><?= h($n['category']) ?></td>
            <td><?php if (!empty($n['fileUrl'])): ?><a href="<?= h($n['fileUrl']) ?>" target="_blank" rel="noopener">File</a><?php else: ?>—<?php endif; ?></td>
            <td><?= h((string) $n['order']) ?></td>
            <td><span class="badge <?= $n['isActive'] ? 'badge-success' : 'badge-neutral' ?>"><?= $n['isActive'] ? 'Active' : 'Inactive' ?></span></td>
            <td class="actions-cell">
              <a href="notices.php?edit=<?= h($n['id']) ?>" class="btn btn-secondary">Edit</a>
              <form method="post" action="notices.php" style="display:inline" onsubmit="return confirm('Delete this notice?');">
                <?= csrf_field() ?>
                <input type="hidden" name="action" value="delete">
                <input type="hidden" name="id" value="<?= h($n['id']) ?>">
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
