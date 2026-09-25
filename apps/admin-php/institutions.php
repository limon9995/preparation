<?php
// Universities (DU, BUP, JU, ...) whose past admission papers are archived in the app.
// Flat CRUD only — InstitutionUnit management is a separate future page.
require_once __DIR__ . '/config.php';
require_once __DIR__ . '/includes/helpers.php';
$admin = require_admin();
require_once __DIR__ . '/includes/db.php';

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    verify_csrf();
    $action = $_POST['action'] ?? '';

    if ($action === 'create') {
        $name = post_str('name');
        $logoUrl = post_str('logoUrl');
        if (!$name) {
            flash('error', 'Name is required.');
        } else {
            $stmt = db()->prepare('INSERT INTO institutions (id, name, logoUrl, `order`, isActive) VALUES (?, ?, ?, ?, 1)');
            $stmt->execute([new_id(), $name, $logoUrl, post_int('order') ?? 0]);
            flash('success', 'Institution added.');
        }
    } elseif ($action === 'update') {
        $id = $_POST['id'] ?? '';
        $name = post_str('name');
        $logoUrl = post_str('logoUrl');
        if (!$id || !$name) {
            flash('error', 'Name is required.');
        } else {
            $stmt = db()->prepare('UPDATE institutions SET name = ?, logoUrl = ?, `order` = ?, isActive = ? WHERE id = ?');
            $stmt->execute([$name, $logoUrl, post_int('order') ?? 0, post_bool('isActive') ? 1 : 0, $id]);
            flash('success', 'Institution updated.');
        }
    } elseif ($action === 'delete') {
        $id = $_POST['id'] ?? '';
        if ($id) {
            db()->prepare('DELETE FROM institutions WHERE id = ?')->execute([$id]);
            flash('success', 'Institution deleted.');
        }
    }
    redirect('institutions.php');
}

$institutions = db()->query('SELECT * FROM institutions ORDER BY `order` ASC, name ASC')->fetchAll();
$editId = $_GET['edit'] ?? null;

$page_title = 'Institutions';
$page_description = 'Universities whose past admission papers are archived in the app.';
require __DIR__ . '/includes/layout_top.php';
?>

<div class="card">
  <form method="post" action="institutions.php" class="inline-form">
    <?= csrf_field() ?>
    <input type="hidden" name="action" value="create">
    <div class="field">
      <label for="name">Name</label>
      <input type="text" id="name" name="name" required>
    </div>
    <div class="field">
      <label for="logoUrl">Logo URL</label>
      <input type="text" id="logoUrl" name="logoUrl" placeholder="https://...">
    </div>
    <div class="field" style="max-width:100px;">
      <label for="order">Order</label>
      <input type="number" id="order" name="order" value="0">
    </div>
    <button type="submit" class="btn btn-primary">+ Add</button>
  </form>
</div>

<div class="card">
  <?php if (empty($institutions)): ?>
    <div class="empty-state">
      <div class="emoji">🏛️</div>
      <p>No institutions yet. Add one above.</p>
    </div>
  <?php else: ?>
  <table>
    <thead>
      <tr><th>Logo</th><th>Name</th><th>Order</th><th>Status</th><th>Actions</th></tr>
    </thead>
    <tbody>
      <?php foreach ($institutions as $i): ?>
        <?php if ($editId === $i['id']): ?>
          <tr>
            <td colspan="5">
              <form method="post" action="institutions.php" class="inline-form">
                <?= csrf_field() ?>
                <input type="hidden" name="action" value="update">
                <input type="hidden" name="id" value="<?= h($i['id']) ?>">
                <div class="field">
                  <label>Name</label>
                  <input type="text" name="name" value="<?= h($i['name']) ?>" required>
                </div>
                <div class="field">
                  <label>Logo URL</label>
                  <input type="text" name="logoUrl" value="<?= h($i['logoUrl']) ?>">
                </div>
                <div class="field" style="max-width:100px;">
                  <label>Order</label>
                  <input type="number" name="order" value="<?= h((string) $i['order']) ?>">
                </div>
                <div class="field" style="max-width:120px;">
                  <label>Active</label>
                  <select name="isActive">
                    <option value="1" <?= $i['isActive'] ? 'selected' : '' ?>>Active</option>
                    <option value="0" <?= !$i['isActive'] ? 'selected' : '' ?>>Inactive</option>
                  </select>
                </div>
                <button type="submit" class="btn btn-primary">Save</button>
                <a href="institutions.php" class="btn btn-secondary">Cancel</a>
              </form>
            </td>
          </tr>
        <?php else: ?>
          <tr>
            <td><?php if (!empty($i['logoUrl'])): ?><img class="thumb" src="<?= h($i['logoUrl']) ?>" alt=""><?php endif; ?></td>
            <td><?= h($i['name']) ?></td>
            <td><?= h((string) $i['order']) ?></td>
            <td><span class="badge <?= $i['isActive'] ? 'badge-success' : 'badge-neutral' ?>"><?= $i['isActive'] ? 'Active' : 'Inactive' ?></span></td>
            <td class="actions-cell">
              <a href="institutions.php?edit=<?= h($i['id']) ?>" class="btn btn-secondary">Edit</a>
              <form method="post" action="institutions.php" style="display:inline" onsubmit="return confirm('Delete this institution?');">
                <?= csrf_field() ?>
                <input type="hidden" name="action" value="delete">
                <input type="hidden" name="id" value="<?= h($i['id']) ?>">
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
