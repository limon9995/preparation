// Chapter detail page: edit/delete the chapter itself, manage its study materials and
// video classes (plain URL fields for now — no upload wiring here, that's only built for
// Banners), and a link through to the question bank for this chapter.
import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { ChapterDetailDto, MaterialType } from '@prepstation/shared-types';
import { apiFetch, ApiError } from '@/lib/api-client';
import { PageHeader, Card } from '@/components/ui/Card';
import { Table, Th } from '@/components/ui/Table';
import { Field, Input, Select } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { ConfirmButton } from '@/components/ui/ConfirmButton';
import { PandaEmptyState } from '@/components/PandaEmptyState';
import { updateChapter, deleteChapter, createStudyMaterial, createVideoClass } from '@/actions/chapters.actions';
import { StudyMaterialRow } from './StudyMaterialRow';
import { VideoClassRow } from './VideoClassRow';

const MATERIAL_TYPES: MaterialType[] = ['PDF', 'NOTE', 'LINK'];

async function getChapter(id: string): Promise<ChapterDetailDto> {
  try {
    return await apiFetch<ChapterDetailDto>(`/chapters/${id}`);
  } catch (err) {
    if (err instanceof ApiError && err.status === 404) notFound();
    throw err;
  }
}

export default async function ChapterDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const chapter = await getChapter(id);
  const updateAction = updateChapter.bind(null, chapter.id, chapter.subjectId);
  const deleteAction = deleteChapter.bind(null, chapter.id, chapter.subjectId);
  const addMaterialAction = createStudyMaterial.bind(null, chapter.id);
  const addVideoAction = createVideoClass.bind(null, chapter.id);

  return (
    <div>
      <PageHeader
        title={chapter.name}
        description={`${chapter._count.questions} MCQ question${chapter._count.questions === 1 ? '' : 's'}, ${chapter._count.cqQuestions} CQ question${chapter._count.cqQuestions === 1 ? '' : 's'}.`}
        action={
          <div className="flex items-center gap-3">
            <Link href={`/questions?chapterId=${chapter.id}`} className="text-sm text-brand hover:underline">
              Manage MCQ questions →
            </Link>
            <Link href={`/cq-questions?chapterId=${chapter.id}`} className="text-sm text-brand hover:underline">
              Manage CQ questions →
            </Link>
            <Link href={`/subjects/${chapter.subjectId}/chapters`} className="text-sm text-brand hover:underline">
              ← Back to chapters
            </Link>
          </div>
        }
      />

      <Card className="mb-8">
        <h2 className="mb-4 text-sm font-semibold text-ink">Chapter details</h2>
        <form action={updateAction} className="flex flex-wrap items-end gap-3">
          <Field label="Name">
            <Input name="name" defaultValue={chapter.name} required className="w-56" />
          </Field>
          <Field label="Order">
            <Input name="order" type="number" defaultValue={chapter.order} className="w-24" />
          </Field>
          <Button type="submit">Save</Button>
          <ConfirmButton
            action={deleteAction}
            confirmMessage={`Delete chapter "${chapter.name}"? This also deletes its questions and materials.`}
          >
            Delete chapter
          </ConfirmButton>
        </form>
      </Card>

      <section className="mb-8">
        <h2 className="mb-3 text-sm font-semibold text-ink">Study materials</h2>
        <Card className="mb-4">
          <form action={addMaterialAction} className="flex flex-wrap items-end gap-3">
            <Field label="Title">
              <Input name="title" required className="w-48" />
            </Field>
            <Field label="Type">
              <Select name="type" defaultValue="PDF" className="w-28">
                {MATERIAL_TYPES.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </Select>
            </Field>
            <Field label="File URL" hint="Paste a link for now — upload support isn't wired up here yet.">
              <Input name="fileUrl" required className="w-64" />
            </Field>
            <Field label="Order (optional)">
              <Input name="order" type="number" className="w-24" />
            </Field>
            <Button type="submit">Add material</Button>
          </form>
        </Card>
        {chapter.studyMaterials.length === 0 ? (
          <PandaEmptyState title="No study materials yet" />
        ) : (
          <Table>
            <thead>
              <tr>
                <Th>Title</Th>
                <Th>Type</Th>
                <Th>File</Th>
                <Th></Th>
              </tr>
            </thead>
            <tbody>
              {chapter.studyMaterials.map((m) => (
                <StudyMaterialRow key={m.id} material={m} chapterId={chapter.id} />
              ))}
            </tbody>
          </Table>
        )}
      </section>

      <section>
        <h2 className="mb-3 text-sm font-semibold text-ink">Video classes</h2>
        <Card className="mb-4">
          <form action={addVideoAction} className="flex flex-wrap items-end gap-3">
            <Field label="Title">
              <Input name="title" required className="w-48" />
            </Field>
            <Field label="Video URL" hint="A YouTube link (youtube.com/watch, youtu.be) or a direct video file URL both work.">
              <Input name="videoUrl" required className="w-64" placeholder="https://youtube.com/watch?v=... or a direct .mp4 URL" />
            </Field>
            <Field label="Duration (min, optional)">
              <Input name="durationMinutes" type="number" className="w-28" />
            </Field>
            <Field label="Thumbnail URL (optional)">
              <Input name="thumbnailUrl" className="w-48" />
            </Field>
            <Field label="Order (optional)">
              <Input name="order" type="number" className="w-24" />
            </Field>
            <Button type="submit">Add video</Button>
          </form>
        </Card>
        {chapter.videoClasses.length === 0 ? (
          <PandaEmptyState title="No video classes yet" />
        ) : (
          <Table>
            <thead>
              <tr>
                <Th>Title</Th>
                <Th>Video</Th>
                <Th>Duration</Th>
                <Th></Th>
              </tr>
            </thead>
            <tbody>
              {chapter.videoClasses.map((v) => (
                <VideoClassRow key={v.id} video={v} chapterId={chapter.id} />
              ))}
            </tbody>
          </Table>
        )}
      </section>
    </div>
  );
}
