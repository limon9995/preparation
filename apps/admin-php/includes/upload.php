<?php
// Local-disk file uploads (the owner's choice over Cloudinary for the PHP side — see the
// plan doc). Saves under uploads/images/ or uploads/documents/ with a random filename
// (never trusts the original name), returns a URL relative to the app root suitable for
// storing directly in an imageUrl/fileUrl column, exactly like the plain-string URL fields
// already do. Returns null if no file was actually chosen (that's not an error — the field
// is optional and the caller should just keep whatever URL was already there).

const ALLOWED_IMAGE_MIME = ['image/jpeg' => 'jpg', 'image/png' => 'png', 'image/webp' => 'webp', 'image/gif' => 'gif'];
const ALLOWED_DOCUMENT_MIME = ['application/pdf' => 'pdf'];

// Returns [url_or_null, error_or_null].
function handle_file_upload(string $fieldName, string $type): array
{
    if (empty($_FILES[$fieldName]) || $_FILES[$fieldName]['error'] === UPLOAD_ERR_NO_FILE) {
        return [null, null];
    }
    $file = $_FILES[$fieldName];
    if ($file['error'] !== UPLOAD_ERR_OK) {
        return [null, 'Upload failed (error code ' . $file['error'] . ').'];
    }

    $maxBytes = $type === 'document' ? UPLOAD_MAX_DOCUMENT_BYTES : UPLOAD_MAX_IMAGE_BYTES;
    if ($file['size'] > $maxBytes) {
        return [null, 'File is too large (max ' . round($maxBytes / 1024 / 1024) . 'MB).'];
    }

    $allowed = $type === 'document' ? ALLOWED_DOCUMENT_MIME : ALLOWED_IMAGE_MIME;
    $mime = mime_content_type($file['tmp_name']);
    if (!isset($allowed[$mime])) {
        return [null, 'Unsupported file type (' . h($mime) . '). Allowed: ' . implode(', ', $allowed) . '.'];
    }

    $subdir = $type === 'document' ? 'documents' : 'images';
    $filename = bin2hex(random_bytes(16)) . '.' . $allowed[$mime];
    $destDir = UPLOAD_DIR . '/' . $subdir;
    if (!is_dir($destDir)) {
        mkdir($destDir, 0755, true);
    }
    $destPath = $destDir . '/' . $filename;

    if (!move_uploaded_file($file['tmp_name'], $destPath)) {
        return [null, 'Could not save the uploaded file.'];
    }

    $baseUrl = rtrim(APP_URL, '/');
    return [$baseUrl . '/uploads/' . $subdir . '/' . $filename, null];
}
