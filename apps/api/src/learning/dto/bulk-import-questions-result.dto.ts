// Response shape returned by the CSV bulk-import endpoint. Mirrors BulkImportRowError /
// BulkImportQuestionsResult from packages/shared-types (that package is client-only, so
// apps/api keeps its own copy of the shape rather than importing it).
export interface BulkImportRowError {
  // 1-based row number within the CSV, excluding the header row.
  row: number;
  errors: string[];
}

export interface BulkImportQuestionsResult {
  chapterId: string;
  totalRows: number;
  importedCount: number;
  skippedCount: number;
  errors: BulkImportRowError[];
}
