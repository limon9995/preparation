// Server Component wrapper for the bulk-import screen. Reads `chapterId` from the query
// string server-side (Next.js 15's async searchParams) and hands it to the client form
// that handles the actual file picking, upload, and interactive result rendering.
import { PageHeader } from '@/components/ui/Card';
import { BulkImportForm } from './BulkImportForm';

export default async function BulkImportPage({
  searchParams,
}: {
  searchParams: Promise<{ chapterId?: string }>;
}) {
  const { chapterId } = await searchParams;

  return (
    <div>
      <PageHeader
        title="Bulk Import Questions"
        description="Upload a CSV to add many questions to a chapter at once."
      />
      <BulkImportForm initialChapterId={chapterId ?? ''} />
    </div>
  );
}
