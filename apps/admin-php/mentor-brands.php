<?php
// A mentor's own brand ("Himel" / Biology, ...) with its full social-link set, shown on the
// "Join with us" section. Follows the free-resources.php CRUD pattern (more fields than usual).
require_once __DIR__ . '/config.php';
require_once __DIR__ . '/includes/helpers.php';
$admin = require_admin();
require_once __DIR__ . '/includes/db.php';

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    verify_csrf();
    $action = $_POST['action'] ?? '';

    if ($action === 'create') {
        $name = post_str('name');
        $subjectTag = post_str('subjectTag');
        $logoUrl = post_str('logoUrl');
        $fbPageUrl = post_str('fbPageUrl');
        $fbGroupUrl = post_str('fbGroupUrl');
        $youtubeUrl = post_str('youtubeUrl');
        $telegramUrl = post_str('telegramUrl');
        $whatsappUrl = post_str('whatsappUrl');
        if (!$name) {
            flash('error', 'Name is required.');
        } else {
            $stmt = db()->prepare('INSERT INTO mentor_brands (id, name, subjectTag, logoUrl, fbPageUrl, fbGroupUrl, youtubeUrl, telegramUrl, whatsappUrl, `order`, isActive) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1)');
            $stmt->execute([new_id(), $name, $subjectTag, $logoUrl, $fbPageUrl, $fbGroupUrl, $youtubeUrl, $telegramUrl, $whatsappUrl, post_int('order') ?? 0]);
            flash('success', 'Mentor brand added.');
        }
    } elseif ($action === 'update') {
        $id = $_POST['id'] ?? '';
        $name = post_str('name');
        $subjectTag = post_str('subjectTag');
        $logoUrl = post_str('logoUrl');
        $fbPageUrl = post_str('fbPageUrl');
        $fbGroupUrl = post_str('fbGroupUrl');
        $youtubeUrl = post_str('youtubeUrl');
        $telegramUrl = post_str('telegramUrl');
        $whatsappUrl = post_str('whatsappUrl');
        if (!$id || !$name) {
            flash('error', 'Name is required.');
        } else {
            $stmt = db()->prepare('UPDATE mentor_brands SET name = ?, subjectTag = ?, logoUrl = ?, fbPageUrl = ?, fbGroupUrl = ?, youtubeUrl = ?, telegramUrl = ?, whatsappUrl = ?, `order` = ?, isActive = ? WHERE id = ?');
            $stmt->execute([$name, $subjectTag, $logoUrl, $fbPageUrl, $fbGroupUrl, $youtubeUrl, $telegramUrl, $whatsappUrl, post_int('order') ?? 0, post_bool('isActive') ? 1 : 0, $id]);
            flash('success', 'Mentor brand updated.');
        }
    } elseif ($action === 'delete') {
        $id = $_POST['id'] ?? '';
        if ($id) {
            db()->prepare('DELETE FROM mentor_brands WHERE id = ?')->execute([$id]);
            flash('success', 'Mentor brand deleted.');
        }
    }
    redirect('mentor-brands.php');
}

$brands = db()->query('SELECT * FROM mentor_brands ORDER BY `order` ASC, name ASC')->fetchAll();
$editId = $_GET['edit'] ?? null;

$page_title = 'Mentor Brands';
$page_description = 'Mentor brands with their social-link set, shown on the "Join with us" section.';
require __DIR__ . '/includes/layout_top.php';
?>

<div class="card">
  <form method="post" action="mentor-brands.php" class="inline-form">
    <?= csrf_field() ?>
    <input type="hidden" name="action" value="create">
    <div class="field">
      <label for="name">Name</label>
      <input type="text" id="name" name="name" required>
    </div>
    <div class="field">
      <label for="subjectTag">Subject Tag</label>
      <input type="text" id="subjectTag" name="subjectTag">
    </div>
    <div class="field">
      <label for="logoUrl">Logo URL</label>
      <input type="text" id="logoUrl" name="logoUrl" placeholder="https://...">
    </div>
    <div class="field">
      <label for="fbPageUrl">Facebook Page URL</label>
      <input type="text" id="fbPageUrl" name="fbPageUrl">
    </div>
    <div class="field">
      <label for="fbGroupUrl">Facebook Group URL</label>
      <input type="text" id="fbGroupUrl" name="fbGroupUrl">
    </div>
    <div class="field">
      <label for="youtubeUrl">YouTube URL</label>
      <input type="text" id="youtubeUrl" name="youtubeUrl">
    </div>
    <div class="field">
      <label for="telegramUrl">Telegram URL</label>
      <input type="text" id="telegramUrl" name="telegramUrl">
    </div>
    <div class="field">
      <label for="whatsappUrl">WhatsApp URL</label>
      <input type="text" id="whatsappUrl" name="whatsappUrl">
    </div>
    <div class="field" style="max-width:100px;">
      <label for="order">Order</label>
      <input type="number" id="order" name="order" value="0">
    </div>
    <button type="submit" class="btn btn-primary">+ Add</button>
  </form>
</div>

<div class="card">
  <?php if (empty($brands)): ?>
    <div class="empty-state">
      <div class="emoji">🤝</div>
      <p>No mentor brands yet. Add one above.</p>
    </div>
  <?php else: ?>
  <table>
    <thead>
      <tr><th>Logo</th><th>Name</th><th>Subject Tag</th><th>Links</th><th>Order</th><th>Status</th><th>Actions</th></tr>
    </thead>
    <tbody>
      <?php foreach ($brands as $b): ?>
        <?php if ($editId === $b['id']): ?>
          <tr>
            <td colspan="7">
              <form method="post" action="mentor-brands.php" class="inline-form">
                <?= csrf_field() ?>
                <input type="hidden" name="action" value="update">
                <input type="hidden" name="id" value="<?= h($b['id']) ?>">
                <div class="field">
                  <label>Name</label>
                  <input type="text" name="name" value="<?= h($b['name']) ?>" required>
                </div>
                <div class="field">
                  <label>Subject Tag</label>
                  <input type="text" name="subjectTag" value="<?= h($b['subjectTag']) ?>">
                </div>
                <div class="field">
                  <label>Logo URL</label>
                  <input type="text" name="logoUrl" value="<?= h($b['logoUrl']) ?>">
                </div>
                <div class="field">
                  <label>Facebook Page URL</label>
                  <input type="text" name="fbPageUrl" value="<?= h($b['fbPageUrl']) ?>">
                </div>
                <div class="field">
                  <label>Facebook Group URL</label>
                  <input type="text" name="fbGroupUrl" value="<?= h($b['fbGroupUrl']) ?>">
                </div>
                <div class="field">
                  <label>YouTube URL</label>
                  <input type="text" name="youtubeUrl" value="<?= h($b['youtubeUrl']) ?>">
                </div>
                <div class="field">
                  <label>Telegram URL</label>
                  <input type="text" name="telegramUrl" value="<?= h($b['telegramUrl']) ?>">
                </div>
                <div class="field">
                  <label>WhatsApp URL</label>
                  <input type="text" name="whatsappUrl" value="<?= h($b['whatsappUrl']) ?>">
                </div>
                <div class="field" style="max-width:100px;">
                  <label>Order</label>
                  <input type="number" name="order" value="<?= h((string) $b['order']) ?>">
                </div>
                <div class="field" style="max-width:120px;">
                  <label>Active</label>
                  <select name="isActive">
                    <option value="1" <?= $b['isActive'] ? 'selected' : '' ?>>Active</option>
                    <option value="0" <?= !$b['isActive'] ? 'selected' : '' ?>>Inactive</option>
                  </select>
                </div>
                <button type="submit" class="btn btn-primary">Save</button>
                <a href="mentor-brands.php" class="btn btn-secondary">Cancel</a>
              </form>
            </td>
          </tr>
        <?php else: ?>
          <tr>
            <td><?php if (!empty($b['logoUrl'])): ?><img class="thumb" src="<?= h($b['logoUrl']) ?>" alt=""><?php endif; ?></td>
            <td><?= h($b['name']) ?></td>
            <td><?= h($b['subjectTag']) ?></td>
            <td>
              <?php
                $links = [
                    'FB Page' => $b['fbPageUrl'],
                    'FB Group' => $b['fbGroupUrl'],
                    'YouTube' => $b['youtubeUrl'],
                    'Telegram' => $b['telegramUrl'],
                    'WhatsApp' => $b['whatsappUrl'],
                ];
                $shown = [];
                foreach ($links as $label => $url) {
                    if (!empty($url)) {
                        $shown[] = '<a href="' . h($url) . '" target="_blank" rel="noopener">' . h($label) . '</a>';
                    }
                }
                echo $shown ? implode(', ', $shown) : '—';
              ?>
            </td>
            <td><?= h((string) $b['order']) ?></td>
            <td><span class="badge <?= $b['isActive'] ? 'badge-success' : 'badge-neutral' ?>"><?= $b['isActive'] ? 'Active' : 'Inactive' ?></span></td>
            <td class="actions-cell">
              <a href="mentor-brands.php?edit=<?= h($b['id']) ?>" class="btn btn-secondary">Edit</a>
              <form method="post" action="mentor-brands.php" style="display:inline" onsubmit="return confirm('Delete this mentor brand?');">
                <?= csrf_field() ?>
                <input type="hidden" name="action" value="delete">
                <input type="hidden" name="id" value="<?= h($b['id']) ?>">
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
