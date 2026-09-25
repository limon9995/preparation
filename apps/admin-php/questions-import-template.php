<?php
// Downloads a blank CSV template matching questions-import.php's expected columns.
require_once __DIR__ . '/config.php';
require_once __DIR__ . '/includes/helpers.php';
require_admin();

header('Content-Type: text/csv');
header('Content-Disposition: attachment; filename="questions-template.csv"');
$out = fopen('php://output', 'w');
fputcsv($out, ['text', 'optionA', 'optionB', 'optionC', 'optionD', 'correctOption', 'explanation', 'order'], ',', '"', '\\');
fputcsv($out, ['What is 2+2?', '3', '4', '5', '6', 'B', 'Basic addition.', '1'], ',', '"', '\\');
fclose($out);
