<?php
require_once __DIR__ . '/config.php';
require_once __DIR__ . '/includes/helpers.php';
$admin = require_admin();
require_once __DIR__ . '/includes/db.php';

$stats = [
    'Subjects' => db()->query('SELECT COUNT(*) FROM subjects')->fetchColumn(),
    'Questions (MCQ)' => db()->query('SELECT COUNT(*) FROM questions')->fetchColumn(),
    'Students' => db()->query("SELECT COUNT(*) FROM users WHERE role = 'STUDENT'")->fetchColumn(),
    'Exams' => db()->query('SELECT COUNT(*) FROM exams')->fetchColumn(),
];

$page_title = 'Dashboard';
$page_description = 'Welcome back, ' . ($admin['name'] ?? '') . '.';
require __DIR__ . '/includes/layout_top.php';
?>
<div class="card">
  <div style="display:flex; gap:16px; flex-wrap:wrap;">
    <?php foreach ($stats as $label => $value): ?>
      <div style="flex:1; min-width:140px;">
        <div style="font-size:24px; font-weight:700;"><?= h((string) $value) ?></div>
        <div style="color:var(--text-muted); font-size:13px;"><?= h($label) ?></div>
      </div>
    <?php endforeach; ?>
  </div>
</div>
<?php require __DIR__ . '/includes/layout_bottom.php'; ?>
