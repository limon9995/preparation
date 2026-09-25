<?php
// SSC/HSC subject reference table. Follows the free-resources.php CRUD pattern.
require_once __DIR__ . '/config.php';
require_once __DIR__ . '/includes/helpers.php';
$admin = require_admin();
require_once __DIR__ . '/includes/db.php';

$classTiers = ['CLASS_6_TO_8', 'SSC', 'HSC'];
$groups = ['SCIENCE', 'ARTS', 'COMMERCE'];

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    verify_csrf();
    $action = $_POST['action'] ?? '';

    if ($action === 'create') {
        $name = post_str('name');
        $classTier = in_array($_POST['classTier'] ?? '', $classTiers, true) ? $_POST['classTier'] : null;
        $group = in_array($_POST['group'] ?? '', $groups, true) ? $_POST['group'] : null;
        $categoryId = post_str('categoryId');
        if (!$name || !$classTier) {
            flash('error', 'Name and class tier are required.');
        } else {
            $stmt = db()->prepare('INSERT INTO subjects (id, name, classTier, `group`, categoryId, `order`, isActive) VALUES (?, ?, ?, ?, ?, ?, 1)');
            $stmt->execute([new_id(), $name, $classTier, $group, $categoryId, post_int('order') ?? 0]);
            flash('success', 'Subject added.');
        }
    } elseif ($action === 'update') {
        $id = $_POST['id'] ?? '';
        $name = post_str('name');
        $classTier = in_array($_POST['classTier'] ?? '', $classTiers, true) ? $_POST['classTier'] : null;
        $group = in_array($_POST['group'] ?? '', $groups, true) ? $_POST['group'] : null;
        $categoryId = post_str('categoryId');
        if (!$id || !$name || !$classTier) {
            flash('error', 'Name and class tier are required.');
        } else {
            $stmt = db()->prepare('UPDATE subjects SET name = ?, classTier = ?, `group` = ?, categoryId = ?, `order` = ?, isActive = ? WHERE id = ?');
            $stmt->execute([$name, $classTier, $group, $categoryId, post_int('order') ?? 0, post_bool('isActive') ? 1 : 0, $id]);
            flash('success', 'Subject updated.');
        }
    } elseif ($action === 'delete') {
        $id = $_POST['id'] ?? '';
        if ($id) {
            db()->prepare('DELETE FROM subjects WHERE id = ?')->execute([$id]);
            flash('success', 'Subject deleted.');
        }
    }
    redirect('subjects.php');
}

$subjects = db()->query('SELECT * FROM subjects ORDER BY `order` ASC, name ASC')->fetchAll();
$categories = db()->query('SELECT id, name FROM categories ORDER BY name')->fetchAll();
$editId = $_GET['edit'] ?? null;

$page_title = 'Subjects';
$page_description = 'SSC/HSC subject reference data (e.g. "Physics 1st Paper").';
require __DIR__ . '/includes/layout_top.php';
?>

<div class="card">
  <form method="post" action="subjects.php" class="inline-form">
    <?= csrf_field() ?>
    <input type="hidden" name="action" value="create">
    <div class="field">
      <label for="name">Name</label>
      <input type="text" id="name" name="name" required>
    </div>
    <div class="field" style="max-width:160px;">
      <label for="classTier">Class Tier</label>
      <select id="classTier" name="classTier" required>
        <?php foreach ($classTiers as $ct): ?>
          <option value="<?= h($ct) ?>"><?= h($ct) ?></option>
        <?php endforeach; ?>
      </select>
    </div>
    <div class="field" style="max-width:160px;">
      <label for="group">Group</label>
      <select id="group" name="group">
        <option value="">— none —</option>
        <?php foreach ($groups as $g): ?>
          <option value="<?= h($g) ?>"><?= h($g) ?></option>
        <?php endforeach; ?>
      </select>
    </div>
    <div class="field">
      <label for="categoryId">Category</label>
      <select id="categoryId" name="categoryId">
        <option value="">— none —</option>
        <?php foreach ($categories as $c): ?>
          <option value="<?= h($c['id']) ?>"><?= h($c['name']) ?></option>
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
  <?php if (empty($subjects)): ?>
    <div class="empty-state">
      <div class="emoji">📚</div>
      <p>No subjects yet. Add one above.</p>
    </div>
  <?php else: ?>
  <table>
    <thead>
      <tr><th>Name</th><th>Class Tier</th><th>Group</th><th>Category</th><th>Order</th><th>Status</th><th>Actions</th></tr>
    </thead>
    <tbody>
      <?php foreach ($subjects as $s): ?>
        <?php if ($editId === $s['id']): ?>
          <tr>
            <td colspan="7">
              <form method="post" action="subjects.php" class="inline-form">
                <?= csrf_field() ?>
                <input type="hidden" name="action" value="update">
                <input type="hidden" name="id" value="<?= h($s['id']) ?>">
                <div class="field">
                  <label>Name</label>
                  <input type="text" name="name" value="<?= h($s['name']) ?>" required>
                </div>
                <div class="field" style="max-width:160px;">
                  <label>Class Tier</label>
                  <select name="classTier" required>
                    <?php foreach ($classTiers as $ct): ?>
                      <option value="<?= h($ct) ?>" <?= $s['classTier'] === $ct ? 'selected' : '' ?>><?= h($ct) ?></option>
                    <?php endforeach; ?>
                  </select>
                </div>
                <div class="field" style="max-width:160px;">
                  <label>Group</label>
                  <select name="group">
                    <option value="" <?= empty($s['group']) ? 'selected' : '' ?>>— none —</option>
                    <?php foreach ($groups as $g): ?>
                      <option value="<?= h($g) ?>" <?= $s['group'] === $g ? 'selected' : '' ?>><?= h($g) ?></option>
                    <?php endforeach; ?>
                  </select>
                </div>
                <div class="field">
                  <label>Category</label>
                  <select name="categoryId">
                    <option value="" <?= empty($s['categoryId']) ? 'selected' : '' ?>>— none —</option>
                    <?php foreach ($categories as $c): ?>
                      <option value="<?= h($c['id']) ?>" <?= $s['categoryId'] === $c['id'] ? 'selected' : '' ?>><?= h($c['name']) ?></option>
                    <?php endforeach; ?>
                  </select>
                </div>
                <div class="field" style="max-width:100px;">
                  <label>Order</label>
                  <input type="number" name="order" value="<?= h((string) $s['order']) ?>">
                </div>
                <div class="field" style="max-width:120px;">
                  <label>Active</label>
                  <select name="isActive">
                    <option value="1" <?= $s['isActive'] ? 'selected' : '' ?>>Active</option>
                    <option value="0" <?= !$s['isActive'] ? 'selected' : '' ?>>Inactive</option>
                  </select>
                </div>
                <button type="submit" class="btn btn-primary">Save</button>
                <a href="subjects.php" class="btn btn-secondary">Cancel</a>
              </form>
            </td>
          </tr>
        <?php else: ?>
          <tr>
            <td><?= h($s['name']) ?></td>
            <td><?= h($s['classTier']) ?></td>
            <td><?= h($s['group'] ?? '—') ?></td>
            <td><?php
              $catName = '—';
              if (!empty($s['categoryId'])) {
                  foreach ($categories as $c) {
                      if ($c['id'] === $s['categoryId']) { $catName = $c['name']; break; }
                  }
              }
              echo h($catName);
            ?></td>
            <td><?= h((string) $s['order']) ?></td>
            <td><span class="badge <?= $s['isActive'] ? 'badge-success' : 'badge-neutral' ?>"><?= $s['isActive'] ? 'Active' : 'Inactive' ?></span></td>
            <td class="actions-cell">
              <a href="subjects.php?edit=<?= h($s['id']) ?>" class="btn btn-secondary">Edit</a>
              <form method="post" action="subjects.php" style="display:inline" onsubmit="return confirm('Delete this subject?');">
                <?= csrf_field() ?>
                <input type="hidden" name="action" value="delete">
                <input type="hidden" name="id" value="<?= h($s['id']) ?>">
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
