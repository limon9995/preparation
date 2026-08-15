// Banners admin page: manages the mobile app's Home-screen carousel. Uses GET /banners/all
// (admin-only) rather than the public GET /banners so inactive banners stay visible here.
import type { BannerDto } from '@prepstation/shared-types';
import { apiFetch } from '@/lib/api-client';
import { PageHeader, Card } from '@/components/ui/Card';
import { Table, Th } from '@/components/ui/Table';
import { PandaEmptyState } from '@/components/PandaEmptyState';
import { createBanner } from '@/actions/banners.actions';
import { BannerForm } from './BannerForm';
import { BannerRow } from './BannerRow';

export default async function BannersPage() {
  const banners = await apiFetch<BannerDto[]>('/banners/all');

  return (
    <div>
      <PageHeader title="Banners" description="The promotional carousel shown at the top of the app's Home screen." />

      <Card className="mb-8">
        <h2 className="mb-4 text-sm font-semibold text-ink">Add banner</h2>
        <BannerForm action={createBanner} />
      </Card>

      {banners.length === 0 ? (
        <PandaEmptyState title="No banners yet" description="Add one using the form above." />
      ) : (
        <Table>
          <thead>
            <tr>
              <Th>Image</Th>
              <Th>Title</Th>
              <Th>Subtitle</Th>
              <Th>Order</Th>
              <Th>Status</Th>
              <Th></Th>
            </tr>
          </thead>
          <tbody>
            {banners.map((banner) => (
              <BannerRow key={banner.id} banner={banner} />
            ))}
          </tbody>
        </Table>
      )}
    </div>
  );
}
