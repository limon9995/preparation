<?php
// Singleton settings row (id is always the literal string 'singleton') — no list/create/delete,
// just one PATCH-style form. The four *CountOverride fields are nullable: leave blank to let
// the mobile app's About screen compute the number live (COUNT(*) from the relevant table),
// or set a number to show that fixed value instead.
require_once __DIR__ . '/config.php';
require_once __DIR__ . '/includes/helpers.php';
$admin = require_admin();
require_once __DIR__ . '/includes/db.php';

// Ensure the singleton row exists (mirrors NestJS's own "upsert on first access" behavior).
$exists = db()->query("SELECT COUNT(*) FROM app_settings WHERE id = 'singleton'")->fetchColumn();
if (!$exists) {
    db()->exec("INSERT INTO app_settings (id, updatedAt) VALUES ('singleton', NOW())");
}

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    verify_csrf();
    $stmt = db()->prepare("UPDATE app_settings SET
        aboutDescription = ?, mcqCountOverride = ?, studentCountOverride = ?, cqCountOverride = ?, courseCountOverride = ?,
        contactAddress = ?, contactPhone = ?, contactEmail = ?, contactNote = ?, updatedAt = NOW()
        WHERE id = 'singleton'");
    $stmt->execute([
        post_str('aboutDescription'),
        post_int('mcqCountOverride'), post_int('studentCountOverride'), post_int('cqCountOverride'), post_int('courseCountOverride'),
        post_str('contactAddress'), post_str('contactPhone'), post_str('contactEmail'), post_str('contactNote'),
    ]);
    flash('success', 'Settings saved.');
    redirect('settings.php');
}

$settings = db()->query("SELECT * FROM app_settings WHERE id = 'singleton'")->fetch();
$liveMcq = db()->query('SELECT COUNT(*) FROM questions')->fetchColumn();
$liveStudents = db()->query("SELECT COUNT(*) FROM users WHERE role = 'STUDENT'")->fetchColumn();
$liveCq = db()->query('SELECT COUNT(*) FROM cq_questions')->fetchColumn();
$liveCourses = db()->query('SELECT COUNT(*) FROM courses WHERE isActive = 1')->fetchColumn();

$page_title = 'Settings';
$page_description = 'About-page stat overrides and Contact-page info, shown in the mobile app.';
require __DIR__ . '/includes/layout_top.php';
?>

<div class="card">
  <form method="post" action="settings.php">
    <?= csrf_field() ?>

    <h3 style="margin-top:0;">About Page</h3>
    <div class="field">
      <label>Description</label>
      <textarea name="aboutDescription"><?= h($settings['aboutDescription'] ?? '') ?></textarea>
    </div>
    <div style="display:flex; gap:16px; flex-wrap:wrap;">
      <div class="field" style="max-width:200px;">
        <label>MCQ Count Override</label>
        <input type="number" name="mcqCountOverride" value="<?= h((string) ($settings['mcqCountOverride'] ?? '')) ?>" placeholder="live: <?= h((string) $liveMcq) ?>">
        <div class="hint">Blank = show live count (<?= h((string) $liveMcq) ?> right now)</div>
      </div>
      <div class="field" style="max-width:200px;">
        <label>Student Count Override</label>
        <input type="number" name="studentCountOverride" value="<?= h((string) ($settings['studentCountOverride'] ?? '')) ?>" placeholder="live: <?= h((string) $liveStudents) ?>">
        <div class="hint">Blank = show live count (<?= h((string) $liveStudents) ?> right now)</div>
      </div>
      <div class="field" style="max-width:200px;">
        <label>CQ Count Override</label>
        <input type="number" name="cqCountOverride" value="<?= h((string) ($settings['cqCountOverride'] ?? '')) ?>" placeholder="live: <?= h((string) $liveCq) ?>">
        <div class="hint">Blank = show live count (<?= h((string) $liveCq) ?> right now)</div>
      </div>
      <div class="field" style="max-width:200px;">
        <label>Course Count Override</label>
        <input type="number" name="courseCountOverride" value="<?= h((string) ($settings['courseCountOverride'] ?? '')) ?>" placeholder="live: <?= h((string) $liveCourses) ?>">
        <div class="hint">Blank = show live count (<?= h((string) $liveCourses) ?> right now)</div>
      </div>
    </div>

    <h3>Contact Page</h3>
    <div style="display:flex; gap:16px; flex-wrap:wrap;">
      <div class="field" style="flex:1; min-width:220px;">
        <label>Address</label>
        <input type="text" name="contactAddress" value="<?= h($settings['contactAddress'] ?? '') ?>">
      </div>
      <div class="field" style="max-width:200px;">
        <label>Phone</label>
        <input type="text" name="contactPhone" value="<?= h($settings['contactPhone'] ?? '') ?>">
      </div>
      <div class="field" style="max-width:240px;">
        <label>Email</label>
        <input type="email" name="contactEmail" value="<?= h($settings['contactEmail'] ?? '') ?>">
      </div>
    </div>
    <div class="field">
      <label>Contact Note</label>
      <textarea name="contactNote"><?= h($settings['contactNote'] ?? '') ?></textarea>
    </div>

    <button type="submit" class="btn btn-primary">Save Settings</button>
  </form>
</div>

<?php require __DIR__ . '/includes/layout_bottom.php'; ?>
