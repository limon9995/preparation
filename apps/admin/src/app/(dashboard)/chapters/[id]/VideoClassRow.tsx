'use client';
// Client row for a chapter's video-class list — same edit-toggle pattern as SubjectRow.
import { useState } from 'react';
import type { VideoClassDto } from '@prepstation/shared-types';
import { Td, Tr } from '@/components/ui/Table';
import { Button } from '@/components/ui/Button';
import { Input, Field } from '@/components/ui/Input';
import { ConfirmButton } from '@/components/ui/ConfirmButton';
import { updateVideoClass, deleteVideoClass } from '@/actions/chapters.actions';

export function VideoClassRow({ video, chapterId }: { video: VideoClassDto; chapterId: string }) {
  const [editing, setEditing] = useState(false);
  const updateAction = updateVideoClass.bind(null, video.id, chapterId);
  const deleteAction = deleteVideoClass.bind(null, video.id, chapterId);

  if (editing) {
    return (
      <Tr>
        <td colSpan={4} className="border-b border-border px-4 py-3">
          <form
            action={async (formData) => {
              await updateAction(formData);
              setEditing(false);
            }}
            className="flex flex-wrap items-end gap-3"
          >
            <Field label="Title">
              <Input name="title" defaultValue={video.title} required className="w-48" />
            </Field>
            <Field label="Video URL" hint="A YouTube link or a direct video file URL both work.">
              <Input name="videoUrl" defaultValue={video.videoUrl} required className="w-64" />
            </Field>
            <Field label="Duration (min)">
              <Input name="durationMinutes" type="number" defaultValue={video.durationMinutes ?? ''} className="w-24" />
            </Field>
            <Field label="Thumbnail URL">
              <Input name="thumbnailUrl" defaultValue={video.thumbnailUrl ?? ''} className="w-48" />
            </Field>
            <Field label="Order">
              <Input name="order" type="number" defaultValue={video.order} className="w-20" />
            </Field>
            <Button type="submit">Save</Button>
            <Button type="button" variant="secondary" onClick={() => setEditing(false)}>
              Cancel
            </Button>
          </form>
        </td>
      </Tr>
    );
  }

  return (
    <Tr>
      <Td className="font-medium text-ink">{video.title}</Td>
      <Td>
        <a href={video.videoUrl} target="_blank" rel="noreferrer" className="text-brand hover:underline">
          Open
        </a>
      </Td>
      <Td>{video.durationMinutes ? `${video.durationMinutes} min` : <span className="text-ink-muted">—</span>}</Td>
      <Td className="text-right">
        <div className="flex justify-end gap-2">
          <Button type="button" variant="secondary" onClick={() => setEditing(true)}>
            Edit
          </Button>
          <ConfirmButton action={deleteAction} confirmMessage={`Delete "${video.title}"?`}>
            Delete
          </ConfirmButton>
        </div>
      </Td>
    </Tr>
  );
}
