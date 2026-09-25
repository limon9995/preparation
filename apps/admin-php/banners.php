<?php
// Home screen top banner carousel slides. Follows the free-resources.php CRUD pattern.
require_once __DIR__ . '/config.php';
require_once __DIR__ . '/includes/helpers.php';
$admin = require_admin();
require_once __DIR__ . '/includes/db.php';
require_once __DIR__ . '/includes/upload.php';

$linkTypes = ['SUBJECT', 'CATEGORY', 'EXTERNAL_URL', 'NONE'];

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    verify_csrf();
    $action = $_POST['action'] ?? '';

    if ($action === 'create') {
        [$uploadedUrl, $uploadError] = handle_file_upload('imageFile', 'image');
        if ($uploadError) {
            flash('error', $uploadError);
            redirect('banners.php');
        }
        // An uploaded file wins over a manually typed URL; the text field is a fallback for
        // when the admin already has the image hosted somewhere else.
        $imageUrl = $uploadedUrl ?? post_str('imageUrl');
        $title = post_str('title');
        $subtitle = post_str('subtitle');
        $linkType = in_array($_POST['linkType'] ?? '', $linkTypes, true) ? $_POST['linkType'] : 'NONE';
        $linkTarget = post_str('linkTarget');
        $stmt = db()->prepare('INSERT INTO banners (id, imageUrl, title, subtitle, `order`, linkType, linkTarget, isActive, createdAt) VALUES (?, ?, ?, ?, ?, ?, ?, 1, NOW())');
        $stmt->execute([new_id(), $imageUrl, $title, $subtitle, post_int('order') ?? 0, $linkType, $linkTarget]);
        flash('success', 'Banner added.');
    } elseif ($action === 'update') {
        $id = $_POST['id'] ?? '';
        if (!$id) {
            flash('error', 'Missing banner id.');
        } else {
            [$uploadedUrl, $uploadError] = handle_file_upload('imageFile', 'image');
            if ($uploadError) {
                flash('error', $uploadError);
                redirect('banners.php');
            }
            $imageUrl = $uploadedUrl ?? post_str('imageUrl');
            $title = post_str('title');
            $subtitle = post_str('subtitle');
            $linkType = in_array($_POST['linkType'] ?? '', $linkTypes, true) ? $_POST['linkType'] : 'NONE';
            $linkTarget = post_str('linkTarget');
            $stmt = db()->prepare('UPDATE banners SET imageUrl = ?, title = ?, subtitle = ?, `order` = ?, linkType = ?, linkTarget = ?, isActive = ? WHERE id = ?');
            $stmt->execute([$imageUrl, $title, $subtitle, post_int('order') ?? 0, $linkType, $linkTarget, post_bool('isActive') ? 1 : 0, $id]);
            flash('success', 'Banner updated.');
        }
    } elseif ($action === 'delete') {
        $id = $_POST['id'] ?? '';
        if ($id) {
            db()->prepare('DELETE FROM banners WHERE id = ?')->execute([$id]);
            flash('success', 'Banner deleted.');
        }
    }
    redirect('banners.php');
}

$banners = db()->query('SELECT * FROM banners ORDER BY `order` ASC, createdAt DESC')->fetchAll();
$editId = $_GET['edit'] ?? null;

$page_title = 'Banners';
$page_description = 'Home screen top banner carousel slides.';
require __DIR__ . '/includes/layout_top.php';
?>

<div class="card">
  <form method="post" action="banners.php" class="inline-form" enctype="multipart/form-data">
    <?= csrf_field() ?>
    <input type="hidden" name="action" value="create">
    <div class="field">
      <label for="imageFile">Image (upload)</label>
      <input type="file" id="imageFile" name="imageFile" accept="image/jpeg,image/png,image/webp,image/gif">
    </div>
    <div class="field">
      <label for="imageUrl">...or Image URL</label>
      <input type="text" id="imageUrl" name="imageUrl" placeholder="https://...">
      <div class="hint">An uploaded file takes priority over this URL.</div>
    </div>
    <div class="field">
      <label for="title">Title</label>
      <input type="text" id="title" name="title">
    </div>
    <div class="field">
      <label for="subtitle">Subtitle</label>
      <input type="text" id="subtitle" name="subtitle">
    </div>
    <div class="field" style="max-width:160px;">
      <label for="linkType">Link Type</label>
      <select id="linkType" name="linkType">
        <?php foreach ($linkTypes as $lt): ?>
          <option value="<?= h($lt) ?>" <?= $lt === 'NONE' ? 'selected' : '' ?>><?= h($lt) ?></option>
        <?php endforeach; ?>
      </select>
    </div>
    <div class="field">
      <label for="linkTarget">Link Target</label>
      <input type="text" id="linkTarget" name="linkTarget" placeholder="URL or id">
    </div>
    <div class="field" style="max-width:100px;">
      <label for="order">Order</label>
      <input type="number" id="order" name="order" value="0">
    </div>
    <button type="submit" class="btn btn-primary">+ Add</button>
  </form>
</div>

<div class="card">
  <?php if (empty($banners)): ?>
    <div class="empty-state">
      <div class="emoji">🖼️</div>
      <p>No banners yet. Add one above.</p>
    </div>
  <?php else: ?>
  <table>
    <thead>
      <tr><th>Image</th><th>Title</th><th>Subtitle</th><th>Link</th><th>Order</th><th>Status</th><th>Actions</th></tr>
    </thead>
    <tbody>
      <?php foreach ($banners as $b): ?>
        <?php if ($editId === $b['id']): ?>
          <tr>
            <td colspan="7">
              <form method="post" action="banners.php" class="inline-form" enctype="multipart/form-data">
                <?= csrf_field() ?>
                <input type="hidden" name="action" value="update">
                <input type="hidden" name="id" value="<?= h($b['id']) ?>">
                <?php if (!empty($b['imageUrl'])): ?>
                  <div class="field" style="max-width:80px;">
                    <label>Current</label>
                    <img class="thumb" src="<?= h($b['imageUrl']) ?>" alt="">
                  </div>
                <?php endif; ?>
                <div class="field">
                  <label>Replace (upload)</label>
                  <input type="file" name="imageFile" accept="image/jpeg,image/png,image/webp,image/gif">
                </div>
                <div class="field">
                  <label>...or Image URL</label>
                  <input type="text" name="imageUrl" value="<?= h($b['imageUrl']) ?>">
                </div>
                <div class="field">
                  <label>Title</label>
                  <input type="text" name="title" value="<?= h($b['title']) ?>">
                </div>
                <div class="field">
                  <label>Subtitle</label>
                  <input type="text" name="subtitle" value="<?= h($b['subtitle']) ?>">
                </div>
                <div class="field" style="max-width:160px;">
                  <label>Link Type</label>
                  <select name="linkType">
                    <?php foreach ($linkTypes as $lt): ?>
                      <option value="<?= h($lt) ?>" <?= $b['linkType'] === $lt ? 'selected' : '' ?>><?= h($lt) ?></option>
                    <?php endforeach; ?>
                  </select>
                </div>
                <div class="field">
                  <label>Link Target</label>
                  <input type="text" name="linkTarget" value="<?= h($b['linkTarget']) ?>">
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
                <a href="banners.php" class="btn btn-secondary">Cancel</a>
              </form>
            </td>
          </tr>
        <?php else: ?>
          <tr>
            <td><?php if (!empty($b['imageUrl'])): ?><img class="thumb" src="<?= h($b['imageUrl']) ?>" alt=""><?php endif; ?></td>
            <td><?= h($b['title']) ?></td>
            <td><?= h($b['subtitle']) ?></td>
            <td><?= h($b['linkType']) ?><?php if (!empty($b['linkTarget'])): ?> &rarr; <?= h($b['linkTarget']) ?><?php endif; ?></td>
            <td><?= h((string) $b['order']) ?></td>
            <td><span class="badge <?= $b['isActive'] ? 'badge-success' : 'badge-neutral' ?>"><?= $b['isActive'] ? 'Active' : 'Inactive' ?></span></td>
            <td class="actions-cell">
              <a href="banners.php?edit=<?= h($b['id']) ?>" class="btn btn-secondary">Edit</a>
              <form method="post" action="banners.php" style="display:inline" onsubmit="return confirm('Delete this banner?');">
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
