<?php
// Two independent CRUD sections stacked on one page: Routine (exam/class schedules), then
// RoutineAdvice (mentor advice) below it. Each section has its own action prefix and its own
// ?edit_*= query param so editing a row in one section never affects the other.
require_once __DIR__ . '/config.php';
require_once __DIR__ . '/includes/helpers.php';
$admin = require_admin();
require_once __DIR__ . '/includes/db.php';

$routineTypes = ['EXAM', 'CLASS'];

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    verify_csrf();
    $action = $_POST['action'] ?? '';

    // --- Routine section ---
    if ($action === 'create_routine') {
        $type = in_array($_POST['type'] ?? '', $routineTypes, true) ? $_POST['type'] : null;
        $title = post_str('title');
        if (!$type || !$title) {
            flash('error', 'Type and title are required.');
        } else {
            $categoryId = post_str('categoryId');
            $boardName = post_str('boardName');
            $fileUrl = post_str('fileUrl');
            $stmt = db()->prepare('INSERT INTO routines (id, type, categoryId, title, boardName, fileUrl, `order`, isActive, createdAt) VALUES (?, ?, ?, ?, ?, ?, ?, 1, NOW())');
            $stmt->execute([new_id(), $type, $categoryId, $title, $boardName, $fileUrl, post_int('order') ?? 0]);
            flash('success', 'Routine added.');
        }
    } elseif ($action === 'update_routine') {
        $id = $_POST['id'] ?? '';
        $type = in_array($_POST['type'] ?? '', $routineTypes, true) ? $_POST['type'] : null;
        $title = post_str('title');
        if (!$id || !$type || !$title) {
            flash('error', 'Type and title are required.');
        } else {
            $categoryId = post_str('categoryId');
            $boardName = post_str('boardName');
            $fileUrl = post_str('fileUrl');
            $stmt = db()->prepare('UPDATE routines SET type = ?, categoryId = ?, title = ?, boardName = ?, fileUrl = ?, `order` = ?, isActive = ? WHERE id = ?');
            $stmt->execute([$type, $categoryId, $title, $boardName, $fileUrl, post_int('order') ?? 0, post_bool('isActive') ? 1 : 0, $id]);
            flash('success', 'Routine updated.');
        }
    } elseif ($action === 'delete_routine') {
        $id = $_POST['id'] ?? '';
        if ($id) {
            db()->prepare('DELETE FROM routines WHERE id = ?')->execute([$id]);
            flash('success', 'Routine deleted.');
        }

    // --- RoutineAdvice section ---
    } elseif ($action === 'create_advice') {
        $title = post_str('title');
        if (!$title) {
            flash('error', 'Title is required.');
        } else {
            $body = post_str('body');
            $fileUrl = post_str('fileUrl');
            $mentorBrandId = post_str('mentorBrandId');
            $stmt = db()->prepare('INSERT INTO routine_advice (id, title, body, fileUrl, mentorBrandId, `order`, isActive, createdAt) VALUES (?, ?, ?, ?, ?, ?, 1, NOW())');
            $stmt->execute([new_id(), $title, $body, $fileUrl, $mentorBrandId, post_int('order') ?? 0]);
            flash('success', 'Advice added.');
        }
    } elseif ($action === 'update_advice') {
        $id = $_POST['id'] ?? '';
        $title = post_str('title');
        if (!$id || !$title) {
            flash('error', 'Title is required.');
        } else {
            $body = post_str('body');
            $fileUrl = post_str('fileUrl');
            $mentorBrandId = post_str('mentorBrandId');
            $stmt = db()->prepare('UPDATE routine_advice SET title = ?, body = ?, fileUrl = ?, mentorBrandId = ?, `order` = ?, isActive = ? WHERE id = ?');
            $stmt->execute([$title, $body, $fileUrl, $mentorBrandId, post_int('order') ?? 0, post_bool('isActive') ? 1 : 0, $id]);
            flash('success', 'Advice updated.');
        }
    } elseif ($action === 'delete_advice') {
        $id = $_POST['id'] ?? '';
        if ($id) {
            db()->prepare('DELETE FROM routine_advice WHERE id = ?')->execute([$id]);
            flash('success', 'Advice deleted.');
        }
    }
    redirect('routines.php');
}

$routines = db()->query('SELECT * FROM routines ORDER BY `order` ASC, createdAt DESC')->fetchAll();
$advices = db()->query('SELECT * FROM routine_advice ORDER BY `order` ASC, createdAt DESC')->fetchAll();
$categories = db()->query('SELECT id, name FROM categories ORDER BY name')->fetchAll();
$mentorBrands = db()->query('SELECT id, name FROM mentor_brands ORDER BY name')->fetchAll();
$editRoutineId = $_GET['edit_routine'] ?? null;
$editAdviceId = $_GET['edit_advice'] ?? null;

function routine_category_name(array $categories, ?string $id): string
{
    if (!$id) {
        return '—';
    }
    foreach ($categories as $c) {
        if ($c['id'] === $id) {
            return $c['name'];
        }
    }
    return '—';
}

function routine_mentor_brand_name(array $mentorBrands, ?string $id): string
{
    if (!$id) {
        return '—';
    }
    foreach ($mentorBrands as $m) {
        if ($m['id'] === $id) {
            return $m['name'];
        }
    }
    return '—';
}

$page_title = 'Routines';
$page_description = 'Exam/class routines and mentor advice shown on the Quick Resources screen.';
require __DIR__ . '/includes/layout_top.php';
?>

<h2 style="margin:0 0 12px;">Routines</h2>

<div class="card">
  <form method="post" action="routines.php" class="inline-form">
    <?= csrf_field() ?>
    <input type="hidden" name="action" value="create_routine">
    <div class="field" style="max-width:140px;">
      <label for="type">Type</label>
      <select id="type" name="type" required>
        <?php foreach ($routineTypes as $t): ?>
          <option value="<?= h($t) ?>"><?= h($t) ?></option>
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
    <div class="field">
      <label for="title">Title</label>
      <input type="text" id="title" name="title" required>
    </div>
    <div class="field">
      <label for="boardName">Board Name</label>
      <input type="text" id="boardName" name="boardName" placeholder="e.g. Dhaka Board">
    </div>
    <div class="field">
      <label for="fileUrl">File URL</label>
      <input type="text" id="fileUrl" name="fileUrl" placeholder="https://...">
    </div>
    <div class="field" style="max-width:100px;">
      <label for="order">Order</label>
      <input type="number" id="order" name="order" value="0">
    </div>
    <button type="submit" class="btn btn-primary">+ Add</button>
  </form>
</div>

<div class="card">
  <?php if (empty($routines)): ?>
    <div class="empty-state">
      <div class="emoji">🗓️</div>
      <p>No routines yet. Add one above.</p>
    </div>
  <?php else: ?>
  <table>
    <thead>
      <tr><th>Type</th><th>Category</th><th>Title</th><th>Board</th><th>File</th><th>Order</th><th>Status</th><th>Actions</th></tr>
    </thead>
    <tbody>
      <?php foreach ($routines as $r): ?>
        <?php if ($editRoutineId === $r['id']): ?>
          <tr>
            <td colspan="8">
              <form method="post" action="routines.php" class="inline-form">
                <?= csrf_field() ?>
                <input type="hidden" name="action" value="update_routine">
                <input type="hidden" name="id" value="<?= h($r['id']) ?>">
                <div class="field" style="max-width:140px;">
                  <label>Type</label>
                  <select name="type" required>
                    <?php foreach ($routineTypes as $t): ?>
                      <option value="<?= h($t) ?>" <?= $r['type'] === $t ? 'selected' : '' ?>><?= h($t) ?></option>
                    <?php endforeach; ?>
                  </select>
                </div>
                <div class="field">
                  <label>Category</label>
                  <select name="categoryId">
                    <option value="" <?= empty($r['categoryId']) ? 'selected' : '' ?>>— none —</option>
                    <?php foreach ($categories as $c): ?>
                      <option value="<?= h($c['id']) ?>" <?= $r['categoryId'] === $c['id'] ? 'selected' : '' ?>><?= h($c['name']) ?></option>
                    <?php endforeach; ?>
                  </select>
                </div>
                <div class="field">
                  <label>Title</label>
                  <input type="text" name="title" value="<?= h($r['title']) ?>" required>
                </div>
                <div class="field">
                  <label>Board Name</label>
                  <input type="text" name="boardName" value="<?= h($r['boardName']) ?>">
                </div>
                <div class="field">
                  <label>File URL</label>
                  <input type="text" name="fileUrl" value="<?= h($r['fileUrl']) ?>">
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
                <a href="routines.php" class="btn btn-secondary">Cancel</a>
              </form>
            </td>
          </tr>
        <?php else: ?>
          <tr>
            <td><?= h($r['type']) ?></td>
            <td><?= h(routine_category_name($categories, $r['categoryId'])) ?></td>
            <td><?= h($r['title']) ?></td>
            <td><?= h($r['boardName'] ?? '—') ?></td>
            <td><?php if (!empty($r['fileUrl'])): ?><a href="<?= h($r['fileUrl']) ?>" target="_blank" rel="noopener">link</a><?php else: ?>—<?php endif; ?></td>
            <td><?= h((string) $r['order']) ?></td>
            <td><span class="badge <?= $r['isActive'] ? 'badge-success' : 'badge-neutral' ?>"><?= $r['isActive'] ? 'Active' : 'Inactive' ?></span></td>
            <td class="actions-cell">
              <a href="routines.php?edit_routine=<?= h($r['id']) ?>" class="btn btn-secondary">Edit</a>
              <form method="post" action="routines.php" style="display:inline" onsubmit="return confirm('Delete this routine?');">
                <?= csrf_field() ?>
                <input type="hidden" name="action" value="delete_routine">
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

<h2 style="margin:32px 0 12px;">Routine Advice</h2>

<div class="card">
  <form method="post" action="routines.php" class="inline-form">
    <?= csrf_field() ?>
    <input type="hidden" name="action" value="create_advice">
    <div class="field">
      <label for="advice_title">Title</label>
      <input type="text" id="advice_title" name="title" required>
    </div>
    <div class="field">
      <label for="advice_body">Body</label>
      <textarea id="advice_body" name="body" rows="2"></textarea>
    </div>
    <div class="field">
      <label for="advice_fileUrl">File URL</label>
      <input type="text" id="advice_fileUrl" name="fileUrl" placeholder="https://...">
    </div>
    <div class="field">
      <label for="advice_mentorBrandId">Mentor Brand</label>
      <select id="advice_mentorBrandId" name="mentorBrandId">
        <option value="">— none —</option>
        <?php foreach ($mentorBrands as $m): ?>
          <option value="<?= h($m['id']) ?>"><?= h($m['name']) ?></option>
        <?php endforeach; ?>
      </select>
    </div>
    <div class="field" style="max-width:100px;">
      <label for="advice_order">Order</label>
      <input type="number" id="advice_order" name="order" value="0">
    </div>
    <button type="submit" class="btn btn-primary">+ Add</button>
  </form>
</div>

<div class="card">
  <?php if (empty($advices)): ?>
    <div class="empty-state">
      <div class="emoji">💡</div>
      <p>No advice entries yet. Add one above.</p>
    </div>
  <?php else: ?>
  <table>
    <thead>
      <tr><th>Title</th><th>Body</th><th>File</th><th>Mentor Brand</th><th>Order</th><th>Status</th><th>Actions</th></tr>
    </thead>
    <tbody>
      <?php foreach ($advices as $a): ?>
        <?php if ($editAdviceId === $a['id']): ?>
          <tr>
            <td colspan="7">
              <form method="post" action="routines.php" class="inline-form">
                <?= csrf_field() ?>
                <input type="hidden" name="action" value="update_advice">
                <input type="hidden" name="id" value="<?= h($a['id']) ?>">
                <div class="field">
                  <label>Title</label>
                  <input type="text" name="title" value="<?= h($a['title']) ?>" required>
                </div>
                <div class="field">
                  <label>Body</label>
                  <textarea name="body" rows="2"><?= h($a['body']) ?></textarea>
                </div>
                <div class="field">
                  <label>File URL</label>
                  <input type="text" name="fileUrl" value="<?= h($a['fileUrl']) ?>">
                </div>
                <div class="field">
                  <label>Mentor Brand</label>
                  <select name="mentorBrandId">
                    <option value="" <?= empty($a['mentorBrandId']) ? 'selected' : '' ?>>— none —</option>
                    <?php foreach ($mentorBrands as $m): ?>
                      <option value="<?= h($m['id']) ?>" <?= $a['mentorBrandId'] === $m['id'] ? 'selected' : '' ?>><?= h($m['name']) ?></option>
                    <?php endforeach; ?>
                  </select>
                </div>
                <div class="field" style="max-width:100px;">
                  <label>Order</label>
                  <input type="number" name="order" value="<?= h((string) $a['order']) ?>">
                </div>
                <div class="field" style="max-width:120px;">
                  <label>Active</label>
                  <select name="isActive">
                    <option value="1" <?= $a['isActive'] ? 'selected' : '' ?>>Active</option>
                    <option value="0" <?= !$a['isActive'] ? 'selected' : '' ?>>Inactive</option>
                  </select>
                </div>
                <button type="submit" class="btn btn-primary">Save</button>
                <a href="routines.php" class="btn btn-secondary">Cancel</a>
              </form>
            </td>
          </tr>
        <?php else: ?>
          <tr>
            <td><?= h($a['title']) ?></td>
            <td><?= h($a['body'] ? (mb_strlen($a['body']) > 60 ? mb_substr($a['body'], 0, 60) . '…' : $a['body']) : '—') ?></td>
            <td><?php if (!empty($a['fileUrl'])): ?><a href="<?= h($a['fileUrl']) ?>" target="_blank" rel="noopener">link</a><?php else: ?>—<?php endif; ?></td>
            <td><?= h(routine_mentor_brand_name($mentorBrands, $a['mentorBrandId'])) ?></td>
            <td><?= h((string) $a['order']) ?></td>
            <td><span class="badge <?= $a['isActive'] ? 'badge-success' : 'badge-neutral' ?>"><?= $a['isActive'] ? 'Active' : 'Inactive' ?></span></td>
            <td class="actions-cell">
              <a href="routines.php?edit_advice=<?= h($a['id']) ?>" class="btn btn-secondary">Edit</a>
              <form method="post" action="routines.php" style="display:inline" onsubmit="return confirm('Delete this advice entry?');">
                <?= csrf_field() ?>
                <input type="hidden" name="action" value="delete_advice">
                <input type="hidden" name="id" value="<?= h($a['id']) ?>">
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
