<?php
// Premium courses (thin bundle over Subjects via CourseSubject). List-level CRUD only —
// subject-linking ("builder") is a separate future page.
require_once __DIR__ . '/config.php';
require_once __DIR__ . '/includes/helpers.php';
$admin = require_admin();
require_once __DIR__ . '/includes/db.php';

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    verify_csrf();
    $action = $_POST['action'] ?? '';

    if ($action === 'create') {
        $title = post_str('title');
        if (!$title) {
            flash('error', 'Title is required.');
        } else {
            $description = post_str('description');
            $imageUrl = post_str('imageUrl');
            $stmt = db()->prepare('INSERT INTO courses (id, title, description, imageUrl, isPremium, isFeatured, price, `order`, isActive, createdAt) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 1, NOW())');
            $stmt->execute([
                new_id(),
                $title,
                $description,
                $imageUrl,
                post_bool('isPremium') ? 1 : 0,
                post_bool('isFeatured') ? 1 : 0,
                post_int('price'),
                post_int('order') ?? 0,
            ]);
            flash('success', 'Course added.');
        }
    } elseif ($action === 'update') {
        $id = $_POST['id'] ?? '';
        $title = post_str('title');
        if (!$id || !$title) {
            flash('error', 'Title is required.');
        } else {
            $description = post_str('description');
            $imageUrl = post_str('imageUrl');
            $stmt = db()->prepare('UPDATE courses SET title = ?, description = ?, imageUrl = ?, isPremium = ?, isFeatured = ?, price = ?, `order` = ?, isActive = ? WHERE id = ?');
            $stmt->execute([
                $title,
                $description,
                $imageUrl,
                post_bool('isPremium') ? 1 : 0,
                post_bool('isFeatured') ? 1 : 0,
                post_int('price'),
                post_int('order') ?? 0,
                post_bool('isActive') ? 1 : 0,
                $id,
            ]);
            flash('success', 'Course updated.');
        }
    } elseif ($action === 'delete') {
        $id = $_POST['id'] ?? '';
        if ($id) {
            db()->prepare('DELETE FROM courses WHERE id = ?')->execute([$id]);
            flash('success', 'Course deleted.');
        }
    }
    redirect('courses.php');
}

$courses = db()->query('SELECT * FROM courses ORDER BY `order` ASC, createdAt DESC')->fetchAll();
$editId = $_GET['edit'] ?? null;

$page_title = 'Courses';
$page_description = 'Premium courses as thin bundles over existing subjects.';
require __DIR__ . '/includes/layout_top.php';
?>

<div class="card">
  <form method="post" action="courses.php" class="inline-form">
    <?= csrf_field() ?>
    <input type="hidden" name="action" value="create">
    <div class="field">
      <label for="title">Title</label>
      <input type="text" id="title" name="title" required>
    </div>
    <div class="field">
      <label for="description">Description</label>
      <textarea id="description" name="description" rows="2"></textarea>
    </div>
    <div class="field">
      <label for="imageUrl">Image URL</label>
      <input type="text" id="imageUrl" name="imageUrl" placeholder="https://...">
    </div>
    <div class="field" style="max-width:160px;">
      <label for="price">Price (BDT)</label>
      <input type="number" id="price" name="price">
      <div class="hint">Leave blank for free / contact for price</div>
    </div>
    <div class="field" style="max-width:100px;">
      <label for="order">Order</label>
      <input type="number" id="order" name="order" value="0">
    </div>
    <div class="field" style="max-width:120px;">
      <label for="isPremium">Premium</label>
      <select id="isPremium" name="isPremium">
        <option value="1" selected>Yes</option>
        <option value="0">No</option>
      </select>
    </div>
    <div class="field" style="max-width:120px;">
      <label for="isFeatured">Featured</label>
      <select id="isFeatured" name="isFeatured">
        <option value="0" selected>No</option>
        <option value="1">Yes</option>
      </select>
    </div>
    <button type="submit" class="btn btn-primary">+ Add</button>
  </form>
</div>

<div class="card">
  <?php if (empty($courses)): ?>
    <div class="empty-state">
      <div class="emoji">🎓</div>
      <p>No courses yet. Add one above.</p>
    </div>
  <?php else: ?>
  <table>
    <thead>
      <tr><th>Image</th><th>Title</th><th>Price</th><th>Premium</th><th>Featured</th><th>Order</th><th>Status</th><th>Actions</th></tr>
    </thead>
    <tbody>
      <?php foreach ($courses as $c): ?>
        <?php if ($editId === $c['id']): ?>
          <tr>
            <td colspan="8">
              <form method="post" action="courses.php" class="inline-form">
                <?= csrf_field() ?>
                <input type="hidden" name="action" value="update">
                <input type="hidden" name="id" value="<?= h($c['id']) ?>">
                <div class="field">
                  <label>Title</label>
                  <input type="text" name="title" value="<?= h($c['title']) ?>" required>
                </div>
                <div class="field">
                  <label>Description</label>
                  <textarea name="description" rows="2"><?= h($c['description']) ?></textarea>
                </div>
                <div class="field">
                  <label>Image URL</label>
                  <input type="text" name="imageUrl" value="<?= h($c['imageUrl']) ?>">
                </div>
                <div class="field" style="max-width:160px;">
                  <label>Price (BDT)</label>
                  <input type="number" name="price" value="<?= h($c['price'] !== null ? (string) $c['price'] : '') ?>">
                  <div class="hint">Leave blank for free / contact for price</div>
                </div>
                <div class="field" style="max-width:100px;">
                  <label>Order</label>
                  <input type="number" name="order" value="<?= h((string) $c['order']) ?>">
                </div>
                <div class="field" style="max-width:120px;">
                  <label>Premium</label>
                  <select name="isPremium">
                    <option value="1" <?= $c['isPremium'] ? 'selected' : '' ?>>Yes</option>
                    <option value="0" <?= !$c['isPremium'] ? 'selected' : '' ?>>No</option>
                  </select>
                </div>
                <div class="field" style="max-width:120px;">
                  <label>Featured</label>
                  <select name="isFeatured">
                    <option value="1" <?= $c['isFeatured'] ? 'selected' : '' ?>>Yes</option>
                    <option value="0" <?= !$c['isFeatured'] ? 'selected' : '' ?>>No</option>
                  </select>
                </div>
                <div class="field" style="max-width:120px;">
                  <label>Active</label>
                  <select name="isActive">
                    <option value="1" <?= $c['isActive'] ? 'selected' : '' ?>>Active</option>
                    <option value="0" <?= !$c['isActive'] ? 'selected' : '' ?>>Inactive</option>
                  </select>
                </div>
                <button type="submit" class="btn btn-primary">Save</button>
                <a href="courses.php" class="btn btn-secondary">Cancel</a>
              </form>
            </td>
          </tr>
        <?php else: ?>
          <tr>
            <td><?php if (!empty($c['imageUrl'])): ?><img class="thumb" src="<?= h($c['imageUrl']) ?>" alt=""><?php endif; ?></td>
            <td><?= h($c['title']) ?></td>
            <td><?= $c['price'] !== null ? h((string) $c['price']) . ' BDT' : '—' ?></td>
            <td><span class="badge <?= $c['isPremium'] ? 'badge-brand' : 'badge-neutral' ?>"><?= $c['isPremium'] ? 'Premium' : 'Free' ?></span></td>
            <td><?= $c['isFeatured'] ? 'Yes' : 'No' ?></td>
            <td><?= h((string) $c['order']) ?></td>
            <td><span class="badge <?= $c['isActive'] ? 'badge-success' : 'badge-neutral' ?>"><?= $c['isActive'] ? 'Active' : 'Inactive' ?></span></td>
            <td class="actions-cell">
              <a href="course-detail.php?id=<?= h($c['id']) ?>" class="btn btn-secondary">Subjects</a>
              <a href="courses.php?edit=<?= h($c['id']) ?>" class="btn btn-secondary">Edit</a>
              <form method="post" action="courses.php" style="display:inline" onsubmit="return confirm('Delete this course?');">
                <?= csrf_field() ?>
                <input type="hidden" name="action" value="delete">
                <input type="hidden" name="id" value="<?= h($c['id']) ?>">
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
