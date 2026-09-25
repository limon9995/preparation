<?php
// CQ (Creative Question / সৃজনশীল) bank, scoped to one chapter via ?chapterId=<id>.
// Mirrors questions.php's structure exactly, just with the 4-part ক/খ/গ/ঘ shape instead
// of MCQ options.
require_once __DIR__ . '/config.php';
require_once __DIR__ . '/includes/helpers.php';
$admin = require_admin();
require_once __DIR__ . '/includes/db.php';

$chapterId = $_GET['chapterId'] ?? $_POST['chapterId'] ?? null;

if (!$chapterId) {
    flash('error', 'Open CQ Questions from a chapter (Chapters → pick a subject → CQ link).');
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
        $stimulus = post_str('stimulus');
        $knowledgeQuestion = post_str('knowledgeQuestion');
        $comprehensionQuestion = post_str('comprehensionQuestion');
        $applicationQuestion = post_str('applicationQuestion');
        $higherOrderQuestion = post_str('higherOrderQuestion');

        if (!$stimulus || !$knowledgeQuestion || !$comprehensionQuestion || !$applicationQuestion || !$higherOrderQuestion) {
            flash('error', 'Stimulus and all 4 part questions (ক/খ/গ/ঘ) are required.');
        } elseif ($action === 'create') {
            $stmt = db()->prepare('INSERT INTO cq_questions (id, chapterId, stimulus, knowledgeQuestion, knowledgeAnswer, comprehensionQuestion, comprehensionAnswer, applicationQuestion, applicationAnswer, higherOrderQuestion, higherOrderAnswer, `order`)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)');
            $stmt->execute([
                new_id(), $chapterId, $stimulus,
                $knowledgeQuestion, post_str('knowledgeAnswer'),
                $comprehensionQuestion, post_str('comprehensionAnswer'),
                $applicationQuestion, post_str('applicationAnswer'),
                $higherOrderQuestion, post_str('higherOrderAnswer'),
                post_int('order') ?? 0,
            ]);
            flash('success', 'CQ question added.');
        } else {
            $id = $_POST['id'] ?? '';
            $stmt = db()->prepare('UPDATE cq_questions SET stimulus = ?, knowledgeQuestion = ?, knowledgeAnswer = ?, comprehensionQuestion = ?, comprehensionAnswer = ?, applicationQuestion = ?, applicationAnswer = ?, higherOrderQuestion = ?, higherOrderAnswer = ?, `order` = ? WHERE id = ?');
            $stmt->execute([
                $stimulus,
                $knowledgeQuestion, post_str('knowledgeAnswer'),
                $comprehensionQuestion, post_str('comprehensionAnswer'),
                $applicationQuestion, post_str('applicationAnswer'),
                $higherOrderQuestion, post_str('higherOrderAnswer'),
                post_int('order') ?? 0,
                $id,
            ]);
            flash('success', 'CQ question updated.');
        }
    } elseif ($action === 'delete') {
        $id = $_POST['id'] ?? '';
        if ($id) {
            db()->prepare('DELETE FROM cq_questions WHERE id = ?')->execute([$id]);
            flash('success', 'CQ question deleted.');
        }
    }
    redirect('cq-questions.php?chapterId=' . urlencode($chapterId));
}

$stmt = db()->prepare('SELECT * FROM cq_questions WHERE chapterId = ? ORDER BY `order` ASC');
$stmt->execute([$chapterId]);
$cqQuestions = $stmt->fetchAll();
$editId = $_GET['edit'] ?? null;
$editing = null;
if ($editId) {
    foreach ($cqQuestions as $q) {
        if ($q['id'] === $editId) { $editing = $q; break; }
    }
}

$page_title = 'CQ Questions — ' . $chapter['name'];
$page_description = $chapter['subjectName'] . ' — সৃজনশীল প্রশ্ন (stimulus + ক/খ/গ/ঘ)';
$page_action = '<a href="chapters.php?subjectId=' . h($chapter['subjectId']) . '" class="btn btn-secondary">&larr; Back to Chapters</a>';
require __DIR__ . '/includes/layout_top.php';

function render_cq_fields(?array $q = null): void
{
    $parts = [
        'knowledge' => ['ক (জ্ঞানমূলক, 1 mark)', 'knowledgeQuestion', 'knowledgeAnswer'],
        'comprehension' => ['খ (অনুধাবনমূলক, 2 marks)', 'comprehensionQuestion', 'comprehensionAnswer'],
        'application' => ['গ (প্রয়োগমূলক, 3 marks)', 'applicationQuestion', 'applicationAnswer'],
        'higherOrder' => ['ঘ (উচ্চতর দক্ষতা, 4 marks)', 'higherOrderQuestion', 'higherOrderAnswer'],
    ];
    ?>
    <div class="field">
      <label>উদ্দীপক (Stimulus)</label>
      <textarea name="stimulus" required><?= h($q['stimulus'] ?? '') ?></textarea>
    </div>
    <?php foreach ($parts as [$label, $qKey, $aKey]): ?>
      <div class="card" style="background:#f8fafc; margin-bottom:10px;">
        <label style="font-weight:600; display:block; margin-bottom:6px;"><?= h($label) ?></label>
        <div class="field">
          <label>Question</label>
          <textarea name="<?= $qKey ?>" required><?= h($q[$qKey] ?? '') ?></textarea>
        </div>
        <div class="field">
          <label>Model Answer (optional)</label>
          <textarea name="<?= $aKey ?>"><?= h($q[$aKey] ?? '') ?></textarea>
        </div>
      </div>
    <?php endforeach; ?>
    <div class="field" style="max-width:100px;">
      <label>Order</label>
      <input type="number" name="order" value="<?= h((string) ($q['order'] ?? 0)) ?>">
    </div>
    <?php
}
?>

<div class="card">
  <h3 style="margin-top:0;">Add a CQ question</h3>
  <form method="post" action="cq-questions.php">
    <?= csrf_field() ?>
    <input type="hidden" name="action" value="create">
    <input type="hidden" name="chapterId" value="<?= h($chapterId) ?>">
    <?php render_cq_fields(); ?>
    <button type="submit" class="btn btn-primary">+ Add CQ Question</button>
  </form>
</div>

<div class="card">
  <?php if (empty($cqQuestions)): ?>
    <div class="empty-state"><div class="emoji">✍️</div><p>No CQ questions yet. Add one above.</p></div>
  <?php else: ?>
    <?php foreach ($cqQuestions as $q): ?>
      <?php if ($editing && $editing['id'] === $q['id']): ?>
        <div class="card" style="background:#f8fafc;">
          <form method="post" action="cq-questions.php">
            <?= csrf_field() ?>
            <input type="hidden" name="action" value="update">
            <input type="hidden" name="id" value="<?= h($q['id']) ?>">
            <input type="hidden" name="chapterId" value="<?= h($chapterId) ?>">
            <?php render_cq_fields($q); ?>
            <button type="submit" class="btn btn-primary">Save</button>
            <a href="cq-questions.php?chapterId=<?= h($chapterId) ?>" class="btn btn-secondary">Cancel</a>
          </form>
        </div>
      <?php else: ?>
        <div style="padding:12px 0; border-bottom:1px solid var(--border);">
          <div style="font-weight:600; margin-bottom:6px;"><?= h((string) $q['order']) ?>. <?= h($q['stimulus']) ?></div>
          <div style="font-size:13px; color:var(--text-muted);">
            <div>ক. <?= h($q['knowledgeQuestion']) ?></div>
            <div>খ. <?= h($q['comprehensionQuestion']) ?></div>
            <div>গ. <?= h($q['applicationQuestion']) ?></div>
            <div>ঘ. <?= h($q['higherOrderQuestion']) ?></div>
          </div>
          <div class="actions-cell" style="margin-top:8px;">
            <a href="cq-questions.php?chapterId=<?= h($chapterId) ?>&edit=<?= h($q['id']) ?>" class="btn btn-secondary">Edit</a>
            <form method="post" action="cq-questions.php" style="display:inline" onsubmit="return confirm('Delete this CQ question?');">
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
