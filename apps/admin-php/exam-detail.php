<?php
// Exam question-set management, opened via ?id=<examId> from exams.php. Basic exam fields
// (title/type/duration/etc) are edited on exams.php itself — this page is purely about
// attaching content: for MCQ-type exams, a question-set builder pooling from the question
// bank; for ADMISSION_WRITTEN, a flat written-question list instead. Unlike the original
// Next.js builder (which always started empty and full-replaced on save), this one preloads
// what's already attached and lets the admin edit marks/order in place or remove rows —
// avoiding that known gotcha.
require_once __DIR__ . '/config.php';
require_once __DIR__ . '/includes/helpers.php';
$admin = require_admin();
require_once __DIR__ . '/includes/db.php';

$examId = $_GET['id'] ?? $_POST['examId'] ?? null;
if (!$examId) {
    flash('error', 'Open an exam\'s question set from the Exams list.');
    redirect('exams.php');
}

$stmt = db()->prepare('SELECT * FROM exams WHERE id = ?');
$stmt->execute([$examId]);
$exam = $stmt->fetch();
if (!$exam) {
    flash('error', 'Exam not found.');
    redirect('exams.php');
}

$isWritten = $exam['type'] === 'ADMISSION_WRITTEN';

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    verify_csrf();
    $action = $_POST['action'] ?? '';

    if ($action === 'add_questions') {
        // Adds the checked question ids from a chapter's bank, skipping ones already attached
        // (the @@unique([examId, questionId]) constraint would reject a duplicate anyway).
        $questionIds = $_POST['question_ids'] ?? [];
        $maxOrderStmt = db()->prepare('SELECT COALESCE(MAX(`order`), -1) FROM exam_questions WHERE examId = ?');
        $maxOrderStmt->execute([$examId]);
        $nextOrder = (int) $maxOrderStmt->fetchColumn() + 1;
        $insert = db()->prepare('INSERT IGNORE INTO exam_questions (id, examId, questionId, `order`, marks) VALUES (?, ?, ?, ?, 1)');
        foreach ($questionIds as $qid) {
            $insert->execute([new_id(), $examId, $qid, $nextOrder]);
            $nextOrder++;
        }
        flash('success', count($questionIds) . ' question(s) added to the set.');
    } elseif ($action === 'save_set') {
        // Full save of the current set's marks/order, plus removal of any row whose
        // "remove" checkbox was ticked.
        $ids = $_POST['eq_id'] ?? [];
        $marks = $_POST['eq_marks'] ?? [];
        $orders = $_POST['eq_order'] ?? [];
        $remove = $_POST['eq_remove'] ?? [];
        $update = db()->prepare('UPDATE exam_questions SET marks = ?, `order` = ? WHERE id = ? AND examId = ?');
        $delete = db()->prepare('DELETE FROM exam_questions WHERE id = ? AND examId = ?');
        foreach ($ids as $i => $eqId) {
            if (in_array($eqId, $remove, true)) {
                $delete->execute([$eqId, $examId]);
            } else {
                $update->execute([(int) ($marks[$i] ?? 1), (int) ($orders[$i] ?? 0), $eqId, $examId]);
            }
        }
        flash('success', 'Question set saved.');
    } elseif ($action === 'wq_create') {
        $text = post_str('text');
        if (!$text) {
            flash('error', 'Question text is required.');
        } else {
            $maxOrderStmt = db()->prepare('SELECT COALESCE(MAX(`order`), -1) FROM written_questions WHERE examId = ?');
            $maxOrderStmt->execute([$examId]);
            $nextOrder = (int) $maxOrderStmt->fetchColumn() + 1;
            $stmt = db()->prepare('INSERT INTO written_questions (id, examId, text, answer, `order`) VALUES (?, ?, ?, ?, ?)');
            $stmt->execute([new_id(), $examId, $text, post_str('answer'), $nextOrder]);
            flash('success', 'Written question added.');
        }
    } elseif ($action === 'wq_update') {
        $id = $_POST['id'] ?? '';
        $text = post_str('text');
        if ($id && $text) {
            $stmt = db()->prepare('UPDATE written_questions SET text = ?, answer = ?, `order` = ? WHERE id = ?');
            $stmt->execute([$text, post_str('answer'), post_int('order') ?? 0, $id]);
            flash('success', 'Written question updated.');
        }
    } elseif ($action === 'wq_delete') {
        $id = $_POST['id'] ?? '';
        if ($id) {
            db()->prepare('DELETE FROM written_questions WHERE id = ?')->execute([$id]);
            flash('success', 'Written question deleted.');
        }
    }
    redirect('exam-detail.php?id=' . urlencode($examId));
}

$page_title = 'Question Set — ' . $exam['title'];
$page_description = h($exam['type']) . ($isWritten ? '' : ' — pooled from the question bank');
$page_action = '<a href="exams.php" class="btn btn-secondary">&larr; Back to Exams</a> <a href="exam-attempts.php?id=' . h($examId) . '" class="btn btn-secondary">View Attempts</a>';
require __DIR__ . '/includes/layout_top.php';

if ($isWritten) {
    $stmt = db()->prepare('SELECT * FROM written_questions WHERE examId = ? ORDER BY `order` ASC');
    $stmt->execute([$examId]);
    $writtenQuestions = $stmt->fetchAll();
    $editId = $_GET['edit'] ?? null;
    ?>
    <div class="card">
      <h3 style="margin-top:0;">Add a written question</h3>
      <form method="post" action="exam-detail.php">
        <?= csrf_field() ?>
        <input type="hidden" name="action" value="wq_create">
        <input type="hidden" name="examId" value="<?= h($examId) ?>">
        <div class="field"><label>Question text</label><textarea name="text" required></textarea></div>
        <div class="field"><label>Model answer (optional)</label><textarea name="answer"></textarea></div>
        <button type="submit" class="btn btn-primary">+ Add</button>
      </form>
    </div>
    <div class="card">
      <?php if (empty($writtenQuestions)): ?>
        <div class="empty-state"><div class="emoji">✍️</div><p>No written questions yet.</p></div>
      <?php else: foreach ($writtenQuestions as $wq): ?>
        <?php if ($editId === $wq['id']): ?>
          <div class="card" style="background:#f8fafc;">
            <form method="post" action="exam-detail.php">
              <?= csrf_field() ?>
              <input type="hidden" name="action" value="wq_update">
              <input type="hidden" name="id" value="<?= h($wq['id']) ?>">
              <input type="hidden" name="examId" value="<?= h($examId) ?>">
              <div class="field"><label>Question text</label><textarea name="text" required><?= h($wq['text']) ?></textarea></div>
              <div class="field"><label>Model answer</label><textarea name="answer"><?= h($wq['answer'] ?? '') ?></textarea></div>
              <div class="field" style="max-width:100px;"><label>Order</label><input type="number" name="order" value="<?= h((string) $wq['order']) ?>"></div>
              <button type="submit" class="btn btn-primary">Save</button>
              <a href="exam-detail.php?id=<?= h($examId) ?>" class="btn btn-secondary">Cancel</a>
            </form>
          </div>
        <?php else: ?>
          <div style="padding:10px 0; border-bottom:1px solid var(--border); display:flex; justify-content:space-between; align-items:flex-start;">
            <div><strong><?= h((string) $wq['order']) ?>.</strong> <?= h($wq['text']) ?></div>
            <div class="actions-cell">
              <a href="exam-detail.php?id=<?= h($examId) ?>&edit=<?= h($wq['id']) ?>" class="btn btn-secondary">Edit</a>
              <form method="post" action="exam-detail.php" style="display:inline" onsubmit="return confirm('Delete this written question?');">
                <?= csrf_field() ?>
                <input type="hidden" name="action" value="wq_delete">
                <input type="hidden" name="id" value="<?= h($wq['id']) ?>">
                <input type="hidden" name="examId" value="<?= h($examId) ?>">
                <button type="submit" class="btn btn-danger">Delete</button>
              </form>
            </div>
          </div>
        <?php endif; ?>
      <?php endforeach; endif; ?>
    </div>
    <?php
} else {
    $stmt = db()->prepare('SELECT eq.id AS eqId, eq.marks, eq.`order`, q.* FROM exam_questions eq JOIN questions q ON q.id = eq.questionId WHERE eq.examId = ? ORDER BY eq.`order` ASC');
    $stmt->execute([$examId]);
    $currentSet = $stmt->fetchAll();

    $chapterId = $_GET['chapterId'] ?? null;
    $chapters = db()->query('SELECT c.id, c.name, s.name AS subjectName FROM chapters c JOIN subjects s ON s.id = c.subjectId ORDER BY s.name, c.name')->fetchAll();
    $chapterQuestions = [];
    if ($chapterId) {
        $stmt = db()->prepare('SELECT * FROM questions WHERE chapterId = ? ORDER BY `order`');
        $stmt->execute([$chapterId]);
        $chapterQuestions = $stmt->fetchAll();
    }
    ?>
    <div class="card">
      <h3 style="margin-top:0;">Current question set (<?= count($currentSet) ?> question<?= count($currentSet) === 1 ? '' : 's' ?>, <?= array_sum(array_column($currentSet, 'marks')) ?> total marks)</h3>
      <?php if (empty($currentSet)): ?>
        <p style="color:var(--text-muted);">No questions attached yet — add some from a chapter below.</p>
      <?php else: ?>
        <form method="post" action="exam-detail.php">
          <?= csrf_field() ?>
          <input type="hidden" name="action" value="save_set">
          <input type="hidden" name="examId" value="<?= h($examId) ?>">
          <table>
            <thead><tr><th>Question</th><th style="width:90px;">Order</th><th style="width:90px;">Marks</th><th style="width:80px;">Remove</th></tr></thead>
            <tbody>
              <?php foreach ($currentSet as $q): ?>
                <tr>
                  <td><?= h($q['text']) ?></td>
                  <td><input type="hidden" name="eq_id[]" value="<?= h($q['eqId']) ?>"><input type="number" name="eq_order[]" value="<?= h((string) $q['order']) ?>" style="width:70px;"></td>
                  <td><input type="number" name="eq_marks[]" value="<?= h((string) $q['marks']) ?>" style="width:70px;" min="1"></td>
                  <td style="text-align:center;"><input type="checkbox" name="eq_remove[]" value="<?= h($q['eqId']) ?>"></td>
                </tr>
              <?php endforeach; ?>
            </tbody>
          </table>
          <div style="margin-top:10px;"><button type="submit" class="btn btn-primary">Save Order/Marks/Removals</button></div>
        </form>
      <?php endif; ?>
    </div>

    <div class="card">
      <h3 style="margin-top:0;">Add questions from a chapter</h3>
      <form method="get" action="exam-detail.php" class="inline-form" style="margin-bottom:16px;">
        <input type="hidden" name="id" value="<?= h($examId) ?>">
        <div class="field">
          <label>Chapter</label>
          <select name="chapterId" onchange="this.form.submit()">
            <option value="">— pick a chapter —</option>
            <?php foreach ($chapters as $c): ?>
              <option value="<?= h($c['id']) ?>" <?= $chapterId === $c['id'] ? 'selected' : '' ?>><?= h($c['subjectName'] . ' — ' . $c['name']) ?></option>
            <?php endforeach; ?>
          </select>
        </div>
        <noscript><button type="submit" class="btn btn-secondary">Load</button></noscript>
      </form>

      <?php if ($chapterId): ?>
        <?php if (empty($chapterQuestions)): ?>
          <p style="color:var(--text-muted);">This chapter has no questions yet.</p>
        <?php else: ?>
          <form method="post" action="exam-detail.php">
            <?= csrf_field() ?>
            <input type="hidden" name="action" value="add_questions">
            <input type="hidden" name="examId" value="<?= h($examId) ?>">
            <?php $attachedIds = array_column($currentSet, 'id'); ?>
            <?php foreach ($chapterQuestions as $q): ?>
              <div style="padding:6px 0; border-bottom:1px solid var(--border);">
                <label>
                  <input type="checkbox" name="question_ids[]" value="<?= h($q['id']) ?>" <?= in_array($q['id'], $attachedIds, true) ? 'disabled checked' : '' ?>>
                  <?= h($q['text']) ?>
                  <?php if (in_array($q['id'], $attachedIds, true)): ?><span class="badge badge-neutral">already in set</span><?php endif; ?>
                </label>
              </div>
            <?php endforeach; ?>
            <div style="margin-top:10px;"><button type="submit" class="btn btn-primary">Add Checked Questions</button></div>
          </form>
        <?php endif; ?>
      <?php endif; ?>
    </div>
    <?php
}
require __DIR__ . '/includes/layout_bottom.php';
