<?php
// Included by every protected page after it has called require_admin() and set $page_title
// (and optionally $page_description / $page_action html). Closed by layout_bottom.php.
$nav = require __DIR__ . '/nav.php';
$current_file = basename($_SERVER['SCRIPT_NAME']);
?>
<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title><?= h($page_title ?? 'Admin') ?> — PrepStation Admin</title>
<link rel="stylesheet" href="assets/style.css">
</head>
<body>
<div class="layout">
  <nav class="sidebar">
    <div class="brand">PrepStation Admin</div>
    <?php foreach ($nav as $group => $links): ?>
      <?php if (empty($links)) continue; ?>
      <div class="group-label"><?= h($group) ?></div>
      <?php foreach ($links as [$href, $label]): ?>
        <a href="<?= h($href) ?>" class="<?= $current_file === $href ? 'active' : '' ?>"><?= h($label) ?></a>
      <?php endforeach; ?>
    <?php endforeach; ?>
  </nav>
  <div class="main">
    <div class="topbar">
      <div class="user-info">Logged in as <strong><?= h($admin['name'] ?? '') ?></strong> (<?= h($admin['email'] ?? '') ?>)</div>
      <form method="post" action="logout.php">
        <?= csrf_field() ?>
        <button type="submit" class="btn btn-ghost">Log out</button>
      </form>
    </div>
    <div class="content">
      <?php foreach (get_flashes() as $flash): ?>
        <div class="flash flash-<?= h($flash['type']) ?>"><?= h($flash['message']) ?></div>
      <?php endforeach; ?>
      <div class="page-header">
        <div>
          <h1><?= h($page_title ?? '') ?></h1>
          <?php if (!empty($page_description)): ?><p><?= h($page_description) ?></p><?php endif; ?>
        </div>
        <?php if (!empty($page_action)) echo $page_action; ?>
      </div>
