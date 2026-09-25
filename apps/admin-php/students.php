<?php
// Read-only student roster — students self-register via the mobile app, so there's no
// create form here, just a list linking to each student's detail/ban/performance page.
require_once __DIR__ . '/config.php';
require_once __DIR__ . '/includes/helpers.php';
$admin = require_admin();
require_once __DIR__ . '/includes/db.php';

$students = db()->query("
    SELECT u.id, u.name, u.email, u.accountStatus, u.createdAt, p.classTier, p.`group`, p.classYear
    FROM users u LEFT JOIN student_profiles p ON p.userId = u.id
    WHERE u.role = 'STUDENT'
    ORDER BY u.createdAt DESC
")->fetchAll();

$page_title = 'Students';
$page_description = count($students) . ' registered student(s).';
require __DIR__ . '/includes/layout_top.php';
?>

<div class="card">
  <?php if (empty($students)): ?>
    <div class="empty-state"><div class="emoji">🎓</div><p>No students have registered yet.</p></div>
  <?php else: ?>
  <table>
    <thead><tr><th>Name</th><th>Email</th><th>Class/Group</th><th>Status</th><th>Joined</th><th></th></tr></thead>
    <tbody>
      <?php foreach ($students as $s): ?>
        <tr>
          <td><?= h($s['name']) ?></td>
          <td><?= h($s['email']) ?></td>
          <td><?= $s['classTier'] ? h($s['classTier'] . ($s['group'] ? ' / ' . $s['group'] : '') . ($s['classYear'] ? ' / ' . $s['classYear'] : '')) : '<span style="color:var(--text-muted);">not onboarded</span>' ?></td>
          <td><span class="badge <?= $s['accountStatus'] === 'ACTIVE' ? 'badge-success' : 'badge-danger' ?>"><?= h($s['accountStatus']) ?></span></td>
          <td><?= h(substr($s['createdAt'], 0, 10)) ?></td>
          <td><a href="student-detail.php?id=<?= h($s['id']) ?>" class="btn btn-secondary">View</a></td>
        </tr>
      <?php endforeach; ?>
    </tbody>
  </table>
  <?php endif; ?>
</div>

<?php require __DIR__ . '/includes/layout_bottom.php'; ?>
