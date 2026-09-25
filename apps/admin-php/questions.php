<?php
// MCQ question bank, scoped to one chapter via ?chapterId=<id> — reached via chapters.php's
// "MCQ" link, no standalone chapter picker here (matches the original app).
require_once __DIR__ . '/config.php';
require_once __DIR__ . '/includes/helpers.php';
$admin = require_admin();
require_once __DIR__ . '/includes/db.php';

$options = ['A', 'B', 'C', 'D'];
$chapterId = $_GET['chapterId'] ?? $_POST['chapterId'] ?? null;

if (!$chapterId) {
    flash('error', 'Open Questions from a chapter (Chapters → pick a subject → MCQ link).');
    redirect('chapters.php');
}

$stmt = db()->prepare('SELECT ch.*, s.name AS subjectName, s.id AS subjectId FROM chapters ch JOIN subjects s ON s.id = ch.subjectId WHERE ch.id = ?');
$stmt->execute([$chapterId]);
$chapter = $stmt->fetch();
if (!$chapter) {
    flash('error', 'Chapter not found.');
    redirect('chapters.php');
}

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    verify_csrf();
    $action = $_POST['action'] ?? '';

    if ($action === 'create' || $action === 'update') {
        $text = post_str('text');
        $optionA = post_str('optionA');
        $optionB = post_str('optionB');
        $optionC = post_str('optionC');
        $optionD = post_str('optionD');
        $correctOption = in_array($_POST['correctOption'] ?? '', $options, true) ? $_POST['correctOption'] : null;

        if (!$text || !$optionA || !$optionB || !$optionC || !$optionD || !$correctOption) {
            flash('error', 'Question text, all 4 options, and the correct option are required.');
        } elseif ($action === 'create') {
            $stmt = db()->prepare('INSERT INTO questions (id, chapterId, text, optionA, optionB, optionC, optionD, correctOption, explanation, `order`)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)');
            $stmt->execute([new_id(), $chapterId, $text, $optionA, $optionB, $optionC, $optionD, $correctOption, post_str('explanation'), post_int('order') ?? 0]);
            flash('success', 'Question added.');
        } else {
            $id = $_POST['id'] ?? '';
            $stmt = db()->prepare('UPDATE questions SET text = ?, optionA = ?, optionB = ?, optionC = ?, optionD = ?, correctOption = ?, explanation = ?, `order` = ? WHERE id = ?');
            $stmt->execute([$text, $optionA, $optionB, $optionC, $optionD, $correctOption, post_str('explanation'), post_int('order') ?? 0, $id]);
            flash('success', 'Question updated.');
        }
    } elseif ($action === 'delete') {
        $id = $_POST['id'] ?? '';
        if ($id) {
            db()->prepare('DELETE FROM questions WHERE id = ?')->execute([$id]);
            flash('success', 'Question deleted.');
        }
    }
    redirect('questions.php?chapterId=' . urlencode($chapterId));
}

$stmt = db()->prepare('SELECT * FROM questions WHERE chapterId = ? ORDER BY `order` ASC');
$stmt->execute([$chapterId]);
$questions = $stmt->fetchAll();
$editId = $_GET['edit'] ?? null;
$editing = null;
if ($editId) {
    foreach ($questions as $q) {
        if ($q['id'] === $editId) { $editing = $q; break; }
    }
}

$page_title = 'Questions — ' . $chapter['name'];
$page_description = $chapter['subjectName'];
$page_action = '<a href="chapters.php?subjectId=' . h($chapter['subjectId']) . '" class="btn btn-secondary">&larr; Back to Chapters</a> <a href="questions-import.php?chapterId=' . h($chapterId) . '" class="btn btn-secondary">Import CSV</a>';
require __DIR__ . '/includes/layout_top.php';

function render_question_fields(array $options, ?array $q = null): void
{
    ?>
    <div class="field">
      <label>Question text</label>
      <textarea name="text" required><?= h($q['text'] ?? '') ?></textarea>
    </div>
    <div style="display:flex; gap:10px; flex-wrap:wrap;">
      <?php foreach (['A', 'B', 'C', 'D'] as $opt): ?>
        <div class="field" style="flex:1; min-width:180px;">
          <label>Option <?= $opt ?></label>
          <input type="text" name="option<?= $opt ?>" value="<?= h($q['option' . $opt] ?? '') ?>" required>
        </div>
      <?php endforeach; ?>
    </div>
    <div class="field" style="max-width:160px;">
      <label>Correct Option</label>
      <select name="correctOption" required>
        <?php foreach ($options as $opt): ?>
          <option value="<?= h($opt) ?>" <?= ($q && $q['correctOption'] === $opt) ? 'selected' : '' ?>><?= h($opt) ?></option>
        <?php endforeach; ?>
      </select>
    </div>
    <div class="field">
      <label>Explanation (optional)</label>
      <textarea name="explanation"><?= h($q['explanation'] ?? '') ?></textarea>
    </div>
    <div class="field" style="max-width:100px;">
      <label>Order</label>
      <input type="number" name="order" value="<?= h((string) ($q['order'] ?? 0)) ?>">
    </div>
    <?php
}
?>

<div class="card">
  <h3 style="margin-top:0;">Add a question</h3>
  <form method="post" action="questions.php">
    <?= csrf_field() ?>
    <input type="hidden" name="action" value="create">
    <input type="hidden" name="chapterId" value="<?= h($chapterId) ?>">
    <?php render_question_fields($options); ?>
    <button type="submit" class="btn btn-primary">+ Add Question</button>
  </form>
</div>

<div class="card">
  <?php if (empty($questions)): ?>
    <div class="empty-state"><div class="emoji">❓</div><p>No questions yet. Add one above.</p></div>
  <?php else: ?>
    <?php foreach ($questions as $q): ?>
      <?php if ($editing && $editing['id'] === $q['id']): ?>
        <div class="card" style="background:#f8fafc;">
          <form method="post" action="questions.php">
            <?= csrf_field() ?>
            <input type="hidden" name="action" value="update">
            <input type="hidden" name="id" value="<?= h($q['id']) ?>">
            <input type="hidden" name="chapterId" value="<?= h($chapterId) ?>">
            <?php render_question_fields($options, $q); ?>
            <button type="submit" class="btn btn-primary">Save</button>
            <a href="questions.php?chapterId=<?= h($chapterId) ?>" class="btn btn-secondary">Cancel</a>
          </form>
        </div>
      <?php else: ?>
        <div style="padding:12px 0; border-bottom:1px solid var(--border);">
          <div style="font-weight:600; margin-bottom:6px;"><?= h($q['order']) ?>. <?= h($q['text']) ?></div>
          <div style="font-size:13px; color:var(--text-muted);">
            <?php foreach (['A', 'B', 'C', 'D'] as $opt): ?>
              <?php $isCorrect = $q['correctOption'] === $opt; ?>
              <div><?= $isCorrect ? '✅' : '　' ?> <?= $opt ?>. <?= h($q['option' . $opt]) ?></div>
            <?php endforeach; ?>
          </div>
          <div class="actions-cell" style="margin-top:8px;">
            <a href="questions.php?chapterId=<?= h($chapterId) ?>&edit=<?= h($q['id']) ?>" class="btn btn-secondary">Edit</a>
            <form method="post" action="questions.php" style="display:inline" onsubmit="return confirm('Delete this question?');">
              <?= csrf_field() ?>
              <input type="hidden" name="action" value="delete">
              <input type="hidden" name="id" value="<?= h($q['id']) ?>">
              <input type="hidden" name="chapterId" value="<?= h($chapterId) ?>">
              <button type="submit" class="btn btn-danger">Delete</button>
            </form>
          </div>
        </div>
      <?php endif; ?>
    <?php endforeach; ?>
  <?php endif; ?>
</div>

<?php require __DIR__ . '/includes/layout_bottom.php'; ?>
