'use client';
// Reusable banner create/edit form. The image field offers two ways to set `imageUrl`:
// upload to Cloudinary (fails gracefully right now, since credentials aren't configured
// yet — see uploads.actions.ts) or paste a URL directly, so banners stay fully usable
// either way.
import { useState, useTransition } from 'react';
import type { BannerDto, BannerLinkType } from '@prepstation/shared-types';
import { Button } from '@/components/ui/Button';
import { Input, Select, Field } from '@/components/ui/Input';
import { uploadImage } from '@/actions/uploads.actions';

const LINK_TYPES: BannerLinkType[] = ['NONE', 'SUBJECT', 'CATEGORY', 'EXTERNAL_URL'];

export function BannerForm({
  banner,
  action,
  onDone,
}: {
  banner?: BannerDto;
  action: (formData: FormData) => Promise<void>;
  onDone?: () => void;
}) {
  const [imageUrl, setImageUrl] = useState(banner?.imageUrl ?? '');
  const [uploading, startUpload] = useTransition();
  const [uploadError, setUploadError] = useState<string | null>(null);

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadError(null);
    const uploadData = new FormData();
    uploadData.set('file', file);
    startUpload(async () => {
      const result = await uploadImage(uploadData);
      if ('error' in result) {
        setUploadError(`Upload failed: ${result.error} — you can paste an image URL below instead.`);
      } else {
        setImageUrl(result.url);
      }
    });
  }

  return (
    <form
      action={async (formData) => {
        await action(formData);
        onDone?.();
      }}
      className="flex flex-wrap items-end gap-3"
    >
      <Field label="Title">
        <Input name="title" defaultValue={banner?.title ?? ''} className="w-48" />
      </Field>
      <Field label="Subtitle">
        <Input name="subtitle" defaultValue={banner?.subtitle ?? ''} className="w-56" />
      </Field>
      <Field label="Link type">
        <Select name="linkType" defaultValue={banner?.linkType ?? 'NONE'} className="w-36">
          {LINK_TYPES.map((t) => (
            <option key={t} value={t}>
              {t}
            </option>
          ))}
        </Select>
      </Field>
      <Field label="Link target (optional)" hint="Subject/category id, or a URL for EXTERNAL_URL.">
        <Input name="linkTarget" defaultValue={banner?.linkTarget ?? ''} className="w-48" />
      </Field>
      <Field label="Order">
        <Input name="order" type="number" defaultValue={banner?.order ?? 0} className="w-20" />
      </Field>
      <label className="mb-4 flex items-center gap-2 text-sm text-ink">
        <input
          type="checkbox"
          name="isActive"
          defaultChecked={banner?.isActive ?? true}
          className="h-4 w-4 rounded border-border"
        />
        Active
      </label>

      <div className="w-full">
        <p className="mb-1 block text-sm font-medium text-ink">Image</p>
        <div className="flex flex-wrap items-center gap-3">
          <input type="file" accept="image/*" onChange={handleFileChange} disabled={uploading} className="text-sm" />
          {uploading && <span className="text-sm text-ink-muted">Uploading…</span>}
          <Input
            name="imageUrl"
            value={imageUrl}
            onChange={(e) => setImageUrl(e.target.value)}
            placeholder="Or paste an image URL"
            className="w-64"
          />
        </div>
        {uploadError && <p className="mt-1 text-xs text-danger">{uploadError}</p>}
        {imageUrl && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={imageUrl} alt="Banner preview" className="mt-2 h-16 rounded-lg border border-border object-cover" />
        )}
      </div>

      <Button type="submit">{banner ? 'Save' : 'Add banner'}</Button>
      {onDone && (
        <Button type="button" variant="secondary" onClick={onDone}>
          Cancel
        </Button>
      )}
    </form>
  );
}
