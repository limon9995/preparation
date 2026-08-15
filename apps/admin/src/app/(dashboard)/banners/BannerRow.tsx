'use client';
// Client row for the /banners table: plain row with a thumbnail preview, or swaps into
// the shared BannerForm for inline editing.
import { useState } from 'react';
import type { BannerDto } from '@prepstation/shared-types';
import { Td, Tr } from '@/components/ui/Table';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { ConfirmButton } from '@/components/ui/ConfirmButton';
import { updateBanner, deleteBanner } from '@/actions/banners.actions';
import { BannerForm } from './BannerForm';

export function BannerRow({ banner }: { banner: BannerDto }) {
  const [editing, setEditing] = useState(false);
  const updateAction = updateBanner.bind(null, banner.id);
  const deleteAction = deleteBanner.bind(null, banner.id);

  if (editing) {
    return (
      <Tr>
        <td colSpan={6} className="border-b border-border px-4 py-3">
          <BannerForm banner={banner} action={updateAction} onDone={() => setEditing(false)} />
        </td>
      </Tr>
    );
  }

  return (
    <Tr>
      <Td>
        {banner.imageUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={banner.imageUrl} alt={banner.title ?? 'Banner'} className="h-10 w-16 rounded object-cover" />
        ) : (
          <div className="h-10 w-16 rounded bg-surface-muted" />
        )}
      </Td>
      <Td className="font-medium text-ink">{banner.title ?? <span className="text-ink-muted">—</span>}</Td>
      <Td>{banner.subtitle ?? <span className="text-ink-muted">—</span>}</Td>
      <Td>{banner.order}</Td>
      <Td>{banner.isActive ? <Badge tone="success">Active</Badge> : <Badge tone="danger">Inactive</Badge>}</Td>
      <Td className="text-right">
        <div className="flex justify-end gap-2">
          <Button type="button" variant="secondary" onClick={() => setEditing(true)}>
            Edit
          </Button>
          <ConfirmButton action={deleteAction} confirmMessage={`Delete banner "${banner.title ?? banner.id}"?`}>
            Delete
          </ConfirmButton>
        </div>
      </Td>
    </Tr>
  );
}
