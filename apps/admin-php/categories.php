<?php
// Recursive category tree (Class 6-8 / SSC / HSC / Admission, with nested sub-categories).
// New categories are added anywhere in the tree via a parent picker (flattened with indentation).
// Editing a row can change name/kind/code/order but not its parent (matches the original app —
// re-parenting isn't supported from this row-edit UI). Deleting cascades to all descendants at
// the DB level (categories.parentId has ON DELETE CASCADE), so the confirm text warns about that.
require_once __DIR__ . '/config.php';
require_once __DIR__ . '/includes/helpers.php';
$admin = require_admin();
require_once __DIR__ . '/includes/db.php';

$kinds = ['CLASS_6_TO_8', 'SSC', 'HSC', 'ADMISSION'];

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    verify_csrf();
    $action = $_POST['action'] ?? '';

    if ($action === 'create') {
        $name = post_str('name');
        $kind = in_array($_POST['kind'] ?? '', $kinds, true) ? $_POST['kind'] : null;
        if (!$name || !$kind) {
            flash('error', 'Name and kind are required.');
        } else {
            try {
                $stmt = db()->prepare('INSERT INTO categories (id, name, kind, code, parentId, `order`) VALUES (?, ?, ?, ?, ?, ?)');
                $stmt->execute([new_id(), $name, $kind, post_str('code'), post_str('parentId'), post_int('order') ?? 0]);
                flash('success', 'Category added.');
            } catch (PDOException $e) {
                flash('error', str_contains($e->getMessage(), 'Duplicate') ? 'That code is already used by another category.' : 'Could not add category.');
            }
        }
    } elseif ($action === 'update') {
        $id = $_POST['id'] ?? '';
        $name = post_str('name');
        $kind = in_array($_POST['kind'] ?? '', $kinds, true) ? $_POST['kind'] : null;
        if (!$id || !$name || !$kind) {
            flash('error', 'Name and kind are required.');
        } else {
            try {
                $stmt = db()->prepare('UPDATE categories SET name = ?, kind = ?, code = ?, `order` = ? WHERE id = ?');
                $stmt->execute([$name, $kind, post_str('code'), post_int('order') ?? 0, $id]);
                flash('success', 'Category updated.');
            } catch (PDOException $e) {
                flash('error', str_contains($e->getMessage(), 'Duplicate') ? 'That code is already used by another category.' : 'Could not update category.');
            }
        }
    } elseif ($action === 'delete') {
        $id = $_POST['id'] ?? '';
        if ($id) {
            db()->prepare('DELETE FROM categories WHERE id = ?')->execute([$id]);
            flash('success', 'Category (and any sub-categories) deleted.');
        }
    }
    redirect('categories.php');
}

$all = db()->query('SELECT * FROM categories ORDER BY `order` ASC, name ASC')->fetchAll();
$byParent = [];
foreach ($all as $cat) {
    $byParent[$cat['parentId'] ?? ''][] = $cat;
}

// Flattened, breadcrumb-labelled list for the "Parent" picker — built by walking the same
// tree structure so the indentation/order matches what's rendered below.
$flatForPicker = [];
$buildFlat = function (?string $parentId, int $depth, string $breadcrumb) use (&$buildFlat, &$flatForPicker, $byParent) {
    foreach ($byParent[$parentId ?? ''] ?? [] as $cat) {
        $label = $breadcrumb === '' ? $cat['name'] : $breadcrumb . ' > ' . $cat['name'];
        $flatForPicker[] = ['id' => $cat['id'], 'label' => str_repeat('— ', $depth) . $cat['name'], 'depth' => $depth];
        $buildFlat($cat['id'], $depth + 1, $label);
    }
};
$buildFlat(null, 0, '');

$editId = $_GET['edit'] ?? null;

$page_title = 'Categories';
$page_description = 'The class/exam tree that drives Subject filtering and the mobile app\'s home drill-down.';
require __DIR__ . '/includes/layout_top.php';

function render_category_node(array $cat, array $byParent, int $depth, ?string $editId): void
{
    $children = $byParent[$cat['id']] ?? [];
    ?>
    <div style="margin-left:<?= $depth * 20 ?>px; border:1px solid var(--border); border-radius:6px; padding:10px 12px; margin-bottom:6px; background:#fff;">
      <?php if ($editId === $cat['id']): ?>
        <form method="post" action="categories.php" class="inline-form">
          <?= csrf_field() ?>
          <input type="hidden" name="action" value="update">
          <input type="hidden" name="id" value="<?= h($cat['id']) ?>">
          <div class="field">
            <label>Name</label>
            <input type="text" name="name" value="<?= h($cat['name']) ?>" required>
          </div>
          <div class="field" style="max-width:160px;">
            <label>Kind</label>
            <select name="kind" required>
              <?php foreach (['CLASS_6_TO_8', 'SSC', 'HSC', 'ADMISSION'] as $k): ?>
                <option value="<?= h($k) ?>" <?= $cat['kind'] === $k ? 'selected' : '' ?>><?= h($k) ?></option>
              <?php endforeach; ?>
            </select>
          </div>
          <div class="field" style="max-width:180px;">
            <label>Code (optional)</label>
            <input type="text" name="code" value="<?= h($cat['code'] ?? '') ?>">
          </div>
          <div class="field" style="max-width:100px;">
            <label>Order</label>
            <input type="number" name="order" value="<?= h((string) $cat['order']) ?>">
          </div>
          <button type="submit" class="btn btn-primary">Save</button>
          <a href="categories.php" class="btn btn-secondary">Cancel</a>
        </form>
      <?php else: ?>
        <div style="display:flex; justify-content:space-between; align-items:center;">
          <div>
            <strong><?= h($cat['name']) ?></strong>
            <span class="badge badge-brand" style="margin-left:8px;"><?= h($cat['kind']) ?></span>
            <?php if ($cat['code']): ?><span class="badge badge-neutral" style="margin-left:4px;"><?= h($cat['code']) ?></span><?php endif; ?>
          </div>
          <div class="actions-cell">
            <a href="categories.php?edit=<?= h($cat['id']) ?>" class="btn btn-secondary">Edit</a>
            <form method="post" action="categories.php" style="display:inline" onsubmit="return confirm('Delete &quot;<?= h(addslashes($cat['name'])) ?>&quot; and ALL its sub-categories? This cannot be undone.');">
              <?= csrf_field() ?>
              <input type="hidden" name="action" value="delete">
              <input type="hidden" name="id" value="<?= h($cat['id']) ?>">
              <button type="submit" class="btn btn-danger">Delete</button>
            </form>
          </div>
        </div>
      <?php endif; ?>
    </div>
    <?php
    foreach ($children as $child) {
        render_category_node($child, $byParent, $depth + 1, $editId);
    }
}
?>

<div class="card">
  <form method="post" action="categories.php" class="inline-form">
    <?= csrf_field() ?>
    <input type="hidden" name="action" value="create">
    <div class="field">
      <label for="name">Name</label>
      <input type="text" id="name" name="name" required>
    </div>
    <div class="field" style="max-width:160px;">
      <label for="kind">Kind</label>
      <select id="kind" name="kind" required>
        <?php foreach ($kinds as $k): ?>
          <option value="<?= h($k) ?>"><?= h($k) ?></option>
        <?php endforeach; ?>
      </select>
    </div>
    <div class="field">
      <label for="parentId">Parent (optional)</label>
      <select id="parentId" name="parentId">
        <option value="">— top level —</option>
        <?php foreach ($flatForPicker as $p): ?>
          <option value="<?= h($p['id']) ?>"><?= h($p['label']) ?></option>
        <?php endforeach; ?>
      </select>
    </div>
    <div class="field" style="max-width:180px;">
      <label for="code">Code (optional)</label>
      <input type="text" id="code" name="code" placeholder="e.g. admission-nursing-bsc">
    </div>
    <div class="field" style="max-width:100px;">
      <label for="order">Order</label>
      <input type="number" id="order" name="order" value="0">
    </div>
    <button type="submit" class="btn btn-primary">+ Add</button>
  </form>
</div>

<div class="card">
  <?php if (empty($all)): ?>
    <div class="empty-state"><div class="emoji">🌳</div><p>No categories yet. Add one above.</p></div>
  <?php else: ?>
    <?php foreach ($byParent[''] ?? [] as $root): ?>
      <?php render_category_node($root, $byParent, 0, $editId); ?>
    <?php endforeach; ?>
  <?php endif; ?>
</div>

<?php require __DIR__ . '/includes/layout_bottom.php'; ?>
