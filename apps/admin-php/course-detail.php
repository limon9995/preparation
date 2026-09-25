<?php
// Course → Subject linking (a course is a thin bundle over existing subjects). Unlike the
// exam question-set builder, this preloads currently-linked subjects (matching the original
// Next.js SubjectSetBuilder's behavior) and does a full-replace save: every checked subject
// becomes the new CourseSubject set, in the order typed.
require_once __DIR__ . '/config.php';
require_once __DIR__ . '/includes/helpers.php';
$admin = require_admin();
require_once __DIR__ . '/includes/db.php';

$courseId = $_GET['id'] ?? $_POST['courseId'] ?? null;
if (!$courseId) {
    flash('error', 'Open subject-linking from the Courses list.');
    redirect('courses.php');
}

$stmt = db()->prepare('SELECT * FROM courses WHERE id = ?');
$stmt->execute([$courseId]);
$course = $stmt->fetch();
if (!$course) {
    flash('error', 'Course not found.');
    redirect('courses.php');
}

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    verify_csrf();
    $subjectIds = $_POST['subject_ids'] ?? [];
    $orders = $_POST['subject_order'] ?? [];

    db()->beginTransaction();
    db()->prepare('DELETE FROM course_subjects WHERE courseId = ?')->execute([$courseId]);
    $insert = db()->prepare('INSERT INTO course_subjects (id, courseId, subjectId, `order`) VALUES (?, ?, ?, ?)');
    foreach ($subjectIds as $sid) {
        $insert->execute([new_id(), $courseId, $sid, (int) ($orders[$sid] ?? 0)]);
    }
    db()->commit();
    flash('success', count($subjectIds) . ' subject(s) linked to this course.');
    redirect('course-detail.php?id=' . urlencode($courseId));
}

$stmt = db()->prepare('SELECT subjectId, `order` FROM course_subjects WHERE courseId = ?');
$stmt->execute([$courseId]);
$linked = [];
foreach ($stmt->fetchAll() as $row) {
    $linked[$row['subjectId']] = $row['order'];
}

$subjects = db()->query('SELECT id, name, classTier FROM subjects ORDER BY classTier, name')->fetchAll();

$page_title = 'Manage Subjects — ' . $course['title'];
$page_description = 'Check the subjects included in this course and set their display order.';
$page_action = '<a href="courses.php" class="btn btn-secondary">&larr; Back to Courses</a>';
require __DIR__ . '/includes/layout_top.php';
?>

<div class="card">
  <form method="post" action="course-detail.php">
    <?= csrf_field() ?>
    <input type="hidden" name="courseId" value="<?= h($courseId) ?>">
    <div style="max-height:500px; overflow-y:auto; border:1px solid var(--border); border-radius:6px; padding:8px;">
      <table>
        <thead><tr><th style="width:40px;"></th><th>Subject</th><th>Class Tier</th><th style="width:100px;">Order</th></tr></thead>
        <tbody>
          <?php foreach ($subjects as $s): ?>
            <?php $isLinked = array_key_exists($s['id'], $linked); ?>
            <tr>
              <td><input type="checkbox" name="subject_ids[]" value="<?= h($s['id']) ?>" <?= $isLinked ? 'checked' : '' ?>></td>
              <td><?= h($s['name']) ?></td>
              <td><?= h($s['classTier']) ?></td>
              <td><input type="number" name="subject_order[<?= h($s['id']) ?>]" value="<?= h((string) ($linked[$s['id']] ?? 0)) ?>" style="width:70px;"></td>
            </tr>
          <?php endforeach; ?>
        </tbody>
      </table>
    </div>
    <div style="margin-top:12px;">
      <button type="submit" class="btn btn-primary">Save Subject Set (<?= count($linked) ?> currently linked)</button>
    </div>
  </form>
</div>

<?php require __DIR__ . '/includes/layout_bottom.php'; ?>
