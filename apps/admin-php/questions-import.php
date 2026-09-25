<?php
// CSV bulk import for a chapter's MCQ question bank. Expected columns (header row required):
// text,optionA,optionB,optionC,optionD,correctOption,explanation,order
// explanation and order are optional (blank order auto-increments from the current max).
require_once __DIR__ . '/config.php';
require_once __DIR__ . '/includes/helpers.php';
$admin = require_admin();
require_once __DIR__ . '/includes/db.php';

$chapterId = $_GET['chapterId'] ?? $_POST['chapterId'] ?? null;
if (!$chapterId) {
    flash('error', 'Open CSV import from a chapter\'s Questions page.');
    redirect('chapters.php');
}

$stmt = db()->prepare('SELECT ch.*, s.name AS subjectName, s.id AS subjectId FROM chapters ch JOIN subjects s ON s.id = ch.subjectId WHERE ch.id = ?');
$stmt->execute([$chapterId]);
$chapter = $stmt->fetch();
if (!$chapter) {
    flash('error', 'Chapter not found.');
    redirect('chapters.php');
}

$results = null; // set after a real import attempt: ['imported' => int, 'errors' => [[row, message], ...]]

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    verify_csrf();

    if (empty($_FILES['csvFile']) || $_FILES['csvFile']['error'] !== UPLOAD_ERR_OK) {
        flash('error', 'Please choose a CSV file.');
        redirect('questions-import.php?chapterId=' . urlencode($chapterId));
    }

    $handle = fopen($_FILES['csvFile']['tmp_name'], 'r');
    $header = fgetcsv($handle);
    if (!$header) {
        flash('error', 'CSV file is empty or unreadable.');
        redirect('questions-import.php?chapterId=' . urlencode($chapterId));
    }
    $header = array_map('trim', $header);
    $required = ['text', 'optionA', 'optionB', 'optionC', 'optionD', 'correctOption'];
    $missing = array_diff($required, $header);
    if (!empty($missing)) {
        flash('error', 'CSV is missing required column(s): ' . implode(', ', $missing));
        fclose($handle);
        redirect('questions-import.php?chapterId=' . urlencode($chapterId));
    }

    $maxOrderStmt = db()->prepare('SELECT COALESCE(MAX(`order`), -1) FROM questions WHERE chapterId = ?');
    $maxOrderStmt->execute([$chapterId]);
    $nextOrder = (int) $maxOrderStmt->fetchColumn() + 1;

    $insert = db()->prepare('INSERT INTO questions (id, chapterId, text, optionA, optionB, optionC, optionD, correctOption, explanation, `order`) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)');
    $imported = 0;
    $errors = [];
    $rowNum = 1;
    while (($row = fgetcsv($handle)) !== false) {
        $rowNum++;
        if (count(array_filter($row, fn($v) => trim((string) $v) !== '')) === 0) {
            continue; // skip fully blank lines
        }
        $data = array_combine($header, array_pad($row, count($header), null));
        $text = trim($data['text'] ?? '');
        $optionA = trim($data['optionA'] ?? '');
        $optionB = trim($data['optionB'] ?? '');
        $optionC = trim($data['optionC'] ?? '');
        $optionD = trim($data['optionD'] ?? '');
        $correctOption = strtoupper(trim($data['correctOption'] ?? ''));
        $explanation = trim($data['explanation'] ?? '') ?: null;
        $orderVal = isset($data['order']) && trim((string) $data['order']) !== '' ? (int) $data['order'] : $nextOrder;

        if (!$text || !$optionA || !$optionB || !$optionC || !$optionD) {
            $errors[] = [$rowNum, 'Missing text or one of the 4 options.'];
            continue;
        }
        if (!in_array($correctOption, ['A', 'B', 'C', 'D'], true)) {
            $errors[] = [$rowNum, 'correctOption must be A, B, C, or D (got "' . h($correctOption) . '").'];
            continue;
        }

        $insert->execute([new_id(), $chapterId, $text, $optionA, $optionB, $optionC, $optionD, $correctOption, $explanation, $orderVal]);
        $imported++;
        $nextOrder = max($nextOrder, $orderVal + 1);
    }
    fclose($handle);

    $results = ['imported' => $imported, 'errors' => $errors];
    if ($imported > 0) {
        flash('success', "$imported question(s) imported." . (count($errors) > 0 ? ' ' . count($errors) . ' row(s) had errors (see below).' : ''));
    }
}

$page_title = 'Import Questions (CSV) — ' . $chapter['name'];
$page_description = $chapter['subjectName'];
$page_action = '<a href="questions.php?chapterId=' . h($chapterId) . '" class="btn btn-secondary">&larr; Back to Questions</a>';
require __DIR__ . '/includes/layout_top.php';
?>

<div class="card">
  <p>CSV columns: <code>text,optionA,optionB,optionC,optionD,correctOption,explanation,order</code> (first row must be this header; <code>explanation</code> and <code>order</code> are optional).</p>
  <p><a href="questions-import-template.php">Download a blank CSV template</a></p>
  <form method="post" action="questions-import.php" enctype="multipart/form-data">
    <?= csrf_field() ?>
    <input type="hidden" name="chapterId" value="<?= h($chapterId) ?>">
    <div class="field" style="max-width:400px;">
      <label>CSV file</label>
      <input type="file" name="csvFile" accept=".csv,text/csv" required>
    </div>
    <button type="submit" class="btn btn-primary">Import</button>
  </form>
</div>

<?php if ($results !== null): ?>
<div class="card">
  <h3 style="margin-top:0;">Import Results</h3>
  <p><?= h((string) $results['imported']) ?> question(s) imported successfully.</p>
  <?php if (!empty($results['errors'])): ?>
    <table>
      <thead><tr><th>Row</th><th>Error</th></tr></thead>
      <tbody>
        <?php foreach ($results['errors'] as [$row, $msg]): ?>
          <tr><td><?= h((string) $row) ?></td><td><?= h($msg) ?></td></tr>
        <?php endforeach; ?>
      </tbody>
    </table>
  <?php endif; ?>
</div>
<?php endif; ?>

<?php require __DIR__ . '/includes/layout_bottom.php'; ?>
