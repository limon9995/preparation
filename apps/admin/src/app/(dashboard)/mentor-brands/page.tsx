// Mentor Brands admin page: manages the "Join with us" section — each mentor's own brand
// with its full social-link set (FB Page/Group, YouTube, Telegram, WhatsApp).
import type { MentorBrandDto } from '@prepstation/shared-types';
import { apiFetch } from '@/lib/api-client';
import { PageHeader, Card } from '@/components/ui/Card';
import { Table, Th } from '@/components/ui/Table';
import { Field, Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { PandaEmptyState } from '@/components/PandaEmptyState';
import { createMentorBrand } from '@/actions/mentor-brands.actions';
import { MentorBrandRow } from './MentorBrandRow';

export default async function MentorBrandsPage() {
  const brands = await apiFetch<MentorBrandDto[]>('/mentor-brands/all');

  return (
    <div>
      <PageHeader title="Mentor Brands" description='"Join with us" — each mentor brand and its social links (Himel/Biology, the Physics-focused brand, …).' />

      <Card className="mb-8">
        <h2 className="mb-4 text-sm font-semibold text-ink">Add mentor brand</h2>
        <form action={createMentorBrand} className="flex flex-wrap items-end gap-3">
          <Field label="Name">
            <Input name="name" required className="w-40" placeholder="e.g. Himel" />
          </Field>
          <Field label="Subject tag (optional)">
            <Input name="subjectTag" className="w-32" placeholder="e.g. Biology" />
          </Field>
          <Field label="FB Page">
            <Input name="fbPageUrl" className="w-56" placeholder="https://facebook.com/..." />
          </Field>
          <Field label="FB Group">
            <Input name="fbGroupUrl" className="w-56" placeholder="https://facebook.com/groups/..." />
          </Field>
          <Field label="YouTube">
            <Input name="youtubeUrl" className="w-56" placeholder="https://youtube.com/@..." />
          </Field>
          <Field label="Telegram">
            <Input name="telegramUrl" className="w-56" placeholder="https://t.me/..." />
          </Field>
          <Field label="WhatsApp">
            <Input name="whatsappUrl" className="w-56" placeholder="https://wa.me/..." />
          </Field>
          <Field label="Order (optional)">
            <Input name="order" type="number" className="w-24" />
          </Field>
          <label className="mb-4 flex items-center gap-2 text-sm text-ink">
            <input type="checkbox" name="isActive" defaultChecked className="h-4 w-4 rounded border-border" />
            Active
          </label>
          <Button type="submit">Add mentor brand</Button>
        </form>
      </Card>

      {brands.length === 0 ? (
        <PandaEmptyState title="No mentor brands yet" description="Add one using the form above." />
      ) : (
        <Table>
          <thead>
            <tr>
              <Th>Name</Th>
              <Th>Subject</Th>
              <Th>Links</Th>
              <Th>Status</Th>
              <Th></Th>
            </tr>
          </thead>
          <tbody>
            {brands.map((brand) => (
              <MentorBrandRow key={brand.id} brand={brand} />
            ))}
          </tbody>
        </Table>
      )}
    </div>
  );
}
