// Settings admin page: the singleton config row behind the About Us stats block and
// Contact Us info — one editable form (PATCH-only, no list/create/delete) since there's
// exactly one settings row per app. Stat overrides are optional; leaving one blank means
// the public /settings/about endpoint computes it live from real data instead.
import type { AppSettingsDto } from '@prepstation/shared-types';
import { apiFetch } from '@/lib/api-client';
import { PageHeader, Card } from '@/components/ui/Card';
import { Field, Input, Textarea } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { updateSettings } from '@/actions/settings.actions';

export default async function SettingsPage() {
  const settings = await apiFetch<AppSettingsDto>('/settings');

  return (
    <div>
      <PageHeader title="Settings" description="About Us stats and Contact Us info shown across the mobile app." />

      <form action={updateSettings} className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card>
          <h2 className="mb-1 text-sm font-semibold text-ink">About Us</h2>
          <p className="mb-4 text-sm text-ink-secondary">
            MCQ/Student/Course counts default to live counts from real data — only set an override to replace one with a
            fixed number.
          </p>
          <Field label="Description" htmlFor="aboutDescription">
            <Textarea id="aboutDescription" name="aboutDescription" defaultValue={settings.aboutDescription ?? ''} rows={3} />
          </Field>
          <Field label="MCQ count override" htmlFor="mcqCountOverride" hint="Leave blank to use the live question count.">
            <Input id="mcqCountOverride" name="mcqCountOverride" type="number" defaultValue={settings.mcqCountOverride ?? ''} />
          </Field>
          <Field label="Student count override" htmlFor="studentCountOverride" hint="Leave blank to use the live student count.">
            <Input id="studentCountOverride" name="studentCountOverride" type="number" defaultValue={settings.studentCountOverride ?? ''} />
          </Field>
          <Field label="CQ count" htmlFor="cqCountOverride" hint="No Creative-Question model exists yet — this is a manually typed number with no live fallback.">
            <Input id="cqCountOverride" name="cqCountOverride" type="number" defaultValue={settings.cqCountOverride ?? ''} />
          </Field>
          <Field label="Course count override" htmlFor="courseCountOverride" hint="Leave blank to use the live active-course count.">
            <Input id="courseCountOverride" name="courseCountOverride" type="number" defaultValue={settings.courseCountOverride ?? ''} />
          </Field>
        </Card>

        <Card>
          <h2 className="mb-4 text-sm font-semibold text-ink">Contact Us</h2>
          <Field label="Address" htmlFor="contactAddress">
            <Input id="contactAddress" name="contactAddress" defaultValue={settings.contactAddress ?? ''} />
          </Field>
          <Field label="Phone" htmlFor="contactPhone">
            <Input id="contactPhone" name="contactPhone" defaultValue={settings.contactPhone ?? ''} />
          </Field>
          <Field label="Email" htmlFor="contactEmail">
            <Input id="contactEmail" name="contactEmail" defaultValue={settings.contactEmail ?? ''} />
          </Field>
          <Field label="Note" htmlFor="contactNote">
            <Textarea id="contactNote" name="contactNote" defaultValue={settings.contactNote ?? ''} rows={3} />
          </Field>

          <Button type="submit" className="mt-2">
            Save settings
          </Button>
        </Card>
      </form>
    </div>
  );
}
