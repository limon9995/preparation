<?php
// "Our Team" card — mentor/founder profile shown on the About/Team screen.
require_once __DIR__ . '/config.php';
require_once __DIR__ . '/includes/helpers.php';
$admin = require_admin();
require_once __DIR__ . '/includes/db.php';

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    verify_csrf();
    $action = $_POST['action'] ?? '';

    if ($action === 'create') {
        $name = post_str('name');
        $roleTag = post_str('roleTag');
        $bio = post_str('bio');
        $photoUrl = post_str('photoUrl');
        if (!$name || !$roleTag) {
            flash('error', 'Name and role are required.');
        } else {
            $stmt = db()->prepare('INSERT INTO team_members (id, name, roleTag, bio, photoUrl, `order`, isActive) VALUES (?, ?, ?, ?, ?, ?, 1)');
            $stmt->execute([new_id(), $name, $roleTag, $bio, $photoUrl, post_int('order') ?? 0]);
            flash('success', 'Team member added.');
        }
    } elseif ($action === 'update') {
        $id = $_POST['id'] ?? '';
        $name = post_str('name');
        $roleTag = post_str('roleTag');
        $bio = post_str('bio');
        $photoUrl = post_str('photoUrl');
        if (!$id || !$name || !$roleTag) {
            flash('error', 'Name and role are required.');
        } else {
            $stmt = db()->prepare('UPDATE team_members SET name = ?, roleTag = ?, bio = ?, photoUrl = ?, `order` = ?, isActive = ? WHERE id = ?');
            $stmt->execute([$name, $roleTag, $bio, $photoUrl, post_int('order') ?? 0, post_bool('isActive') ? 1 : 0, $id]);
            flash('success', 'Team member updated.');
        }
    } elseif ($action === 'delete') {
        $id = $_POST['id'] ?? '';
        if ($id) {
            db()->prepare('DELETE FROM team_members WHERE id = ?')->execute([$id]);
            flash('success', 'Team member deleted.');
        }
    }
    redirect('team.php');
}

$members = db()->query('SELECT * FROM team_members ORDER BY `order` ASC, name ASC')->fetchAll();
$editId = $_GET['edit'] ?? null;

$page_title = 'Team';
$page_description = 'Mentor/founder profiles shown on the About/Team screen.';
require __DIR__ . '/includes/layout_top.php';
?>

<div class="card">
  <form method="post" action="team.php" class="inline-form">
    <?= csrf_field() ?>
    <input type="hidden" name="action" value="create">
    <div class="field">
      <label for="name">Name</label>
      <input type="text" id="name" name="name" required>
    </div>
    <div class="field">
      <label for="roleTag">Role</label>
      <input type="text" id="roleTag" name="roleTag" required placeholder="e.g. Biology Mentor">
    </div>
    <div class="field">
      <label for="bio">Bio</label>
      <textarea id="bio" name="bio" rows="2"></textarea>
    </div>
    <div class="field">
      <label for="photoUrl">Photo URL</label>
      <input type="text" id="photoUrl" name="photoUrl" placeholder="https://...">
    </div>
    <div class="field" style="max-width:100px;">
      <label for="order">Order</label>
      <input type="number" id="order" name="order" value="0">
    </div>
    <button type="submit" class="btn btn-primary">+ Add</button>
  </form>
</div>

<div class="card">
  <?php if (empty($members)): ?>
    <div class="empty-state">
      <div class="emoji">🧑‍🏫</div>
      <p>No team members yet. Add one above.</p>
    </div>
  <?php else: ?>
  <table>
    <thead>
      <tr><th>Photo</th><th>Name</th><th>Role</th><th>Order</th><th>Status</th><th>Actions</th></tr>
    </thead>
    <tbody>
      <?php foreach ($members as $m): ?>
        <?php if ($editId === $m['id']): ?>
          <tr>
            <td colspan="6">
              <form method="post" action="team.php" class="inline-form">
                <?= csrf_field() ?>
                <input type="hidden" name="action" value="update">
                <input type="hidden" name="id" value="<?= h($m['id']) ?>">
                <div class="field">
                  <label>Name</label>
                  <input type="text" name="name" value="<?= h($m['name']) ?>" required>
                </div>
                <div class="field">
                  <label>Role</label>
                  <input type="text" name="roleTag" value="<?= h($m['roleTag']) ?>" required>
                </div>
                <div class="field">
                  <label>Bio</label>
                  <textarea name="bio" rows="2"><?= h($m['bio']) ?></textarea>
                </div>
                <div class="field">
                  <label>Photo URL</label>
                  <input type="text" name="photoUrl" value="<?= h($m['photoUrl']) ?>">
                </div>
                <div class="field" style="max-width:100px;">
                  <label>Order</label>
                  <input type="number" name="order" value="<?= h((string) $m['order']) ?>">
                </div>
                <div class="field" style="max-width:120px;">
                  <label>Active</label>
                  <select name="isActive">
                    <option value="1" <?= $m['isActive'] ? 'selected' : '' ?>>Active</option>
                    <option value="0" <?= !$m['isActive'] ? 'selected' : '' ?>>Inactive</option>
                  </select>
                </div>
                <button type="submit" class="btn btn-primary">Save</button>
                <a href="team.php" class="btn btn-secondary">Cancel</a>
              </form>
            </td>
          </tr>
        <?php else: ?>
          <tr>
            <td><?php if (!empty($m['photoUrl'])): ?><img class="thumb" src="<?= h($m['photoUrl']) ?>" alt=""><?php endif; ?></td>
            <td><?= h($m['name']) ?></td>
            <td><?= h($m['roleTag']) ?></td>
            <td><?= h((string) $m['order']) ?></td>
            <td><span class="badge <?= $m['isActive'] ? 'badge-success' : 'badge-neutral' ?>"><?= $m['isActive'] ? 'Active' : 'Inactive' ?></span></td>
            <td class="actions-cell">
              <a href="team.php?edit=<?= h($m['id']) ?>" class="btn btn-secondary">Edit</a>
              <form method="post" action="team.php" style="display:inline" onsubmit="return confirm('Delete this team member?');">
                <?= csrf_field() ?>
                <input type="hidden" name="action" value="delete">
                <input type="hidden" name="id" value="<?= h($m['id']) ?>">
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
