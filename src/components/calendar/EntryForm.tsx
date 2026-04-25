import { useEffect, useState, type FormEvent } from 'react';
import { Field, INPUT_STYLE, SELECT_STYLE, TEXTAREA_STYLE } from '../ui/Field';
import { Button } from '../ui/Button';
import {
  COMMON_CANCEL,
  ENTRY_BRAND_LABEL,
  ENTRY_DATE_LABEL,
  ENTRY_NOTES_LABEL,
  ENTRY_PLATFORM_LABEL,
  ENTRY_SCRIPT_LABEL,
  ENTRY_STATUS_LABEL,
  ENTRY_SUBMIT_CREATE,
  ENTRY_SUBMIT_UPDATE,
  ENTRY_TITLE_LABEL,
  ENTRY_TYPE_LABEL,
} from '../../constants/copy';
import { ENTRY_TYPE_OPTIONS, ENTRY_TYPE_VISUALS } from '../../constants/entryTypes';
import type { Brand } from '../../types/domain/brand';
import type {
  CalendarEntry,
  CalendarEntryStatus,
  CalendarEntryType,
} from '../../types/domain/calendarEntry';

const STATUSES: readonly CalendarEntryStatus[] = ['planned', 'in_progress', 'ready', 'posted'];

interface EntryFormValues {
  date: string;
  type: CalendarEntryType;
  brandId: string;
  title: string;
  platform: string;
  script: string;
  notes: string;
  status: CalendarEntryStatus;
}

interface EntryFormProps {
  initial: Partial<EntryFormValues>;
  brands: Brand[];
  existing?: CalendarEntry;
  submitting: boolean;
  onCancel: () => void;
  onSubmit: (values: EntryFormValues) => void;
}

const VIDEO_TYPES: readonly CalendarEntryType[] = ['tiktok_video', 'ig_video', 'snap_spotlight'];

const STORY_TYPES: readonly CalendarEntryType[] = ['snap_story', 'ig_story'];

function requiresPlatform(type: CalendarEntryType): boolean {
  return VIDEO_TYPES.includes(type) || STORY_TYPES.includes(type);
}

function requiresScript(type: CalendarEntryType): boolean {
  return VIDEO_TYPES.includes(type);
}

function defaults(initial: Partial<EntryFormValues>, brands: Brand[]): EntryFormValues {
  const firstBrandId = brands[0]?.id ?? '';
  return {
    date: initial.date ?? '',
    type: initial.type ?? 'snap_story',
    brandId: initial.brandId ?? firstBrandId,
    title: initial.title ?? '',
    platform: initial.platform ?? '',
    script: initial.script ?? '',
    notes: initial.notes ?? '',
    status: initial.status ?? 'planned',
  };
}

export function EntryForm({
  initial,
  brands,
  existing,
  submitting,
  onCancel,
  onSubmit,
}: EntryFormProps): JSX.Element {
  const [values, setValues] = useState<EntryFormValues>(defaults(initial, brands));

  useEffect(() => {
    setValues((prev) => ({ ...prev, ...initial }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initial.date, initial.brandId, initial.type]);

  const handle = (e: FormEvent<HTMLFormElement>): void => {
    e.preventDefault();
    onSubmit(values);
  };

  const isEdit = Boolean(existing);
  const showPlatform = requiresPlatform(values.type);
  const showScript = requiresScript(values.type);

  return (
    <form onSubmit={handle}>
      <Field label={ENTRY_DATE_LABEL}>
        <input
          style={INPUT_STYLE}
          type="date"
          required
          value={values.date}
          onChange={(e) => setValues({ ...values, date: e.target.value })}
        />
      </Field>
      <Field label={ENTRY_TYPE_LABEL}>
        <select
          style={SELECT_STYLE}
          value={values.type}
          onChange={(e) => setValues({ ...values, type: e.target.value as CalendarEntryType })}
        >
          {ENTRY_TYPE_OPTIONS.map((t) => (
            <option key={t} value={t}>
              {ENTRY_TYPE_VISUALS[t].label}
            </option>
          ))}
        </select>
      </Field>
      <Field label={ENTRY_BRAND_LABEL}>
        <select
          style={SELECT_STYLE}
          value={values.brandId}
          onChange={(e) => setValues({ ...values, brandId: e.target.value })}
          required
        >
          {brands.map((b) => (
            <option key={b.id} value={b.id}>
              {b.name}
            </option>
          ))}
        </select>
      </Field>
      <Field label={ENTRY_TITLE_LABEL}>
        <input
          style={INPUT_STYLE}
          type="text"
          required
          maxLength={200}
          value={values.title}
          onChange={(e) => setValues({ ...values, title: e.target.value })}
        />
      </Field>
      {showPlatform ? (
        <Field label={ENTRY_PLATFORM_LABEL}>
          <input
            style={INPUT_STYLE}
            type="text"
            maxLength={32}
            value={values.platform}
            onChange={(e) => setValues({ ...values, platform: e.target.value })}
          />
        </Field>
      ) : null}
      {showScript ? (
        <Field label={ENTRY_SCRIPT_LABEL}>
          <textarea
            style={TEXTAREA_STYLE}
            rows={4}
            maxLength={5000}
            value={values.script}
            onChange={(e) => setValues({ ...values, script: e.target.value })}
          />
        </Field>
      ) : null}
      <Field label={ENTRY_NOTES_LABEL}>
        <textarea
          style={TEXTAREA_STYLE}
          rows={3}
          maxLength={2000}
          value={values.notes}
          onChange={(e) => setValues({ ...values, notes: e.target.value })}
        />
      </Field>
      {isEdit ? (
        <Field label={ENTRY_STATUS_LABEL}>
          <select
            style={SELECT_STYLE}
            value={values.status}
            onChange={(e) =>
              setValues({ ...values, status: e.target.value as CalendarEntryStatus })
            }
          >
            {STATUSES.map((s) => (
              <option key={s} value={s}>
                {s.replace('_', ' ')}
              </option>
            ))}
          </select>
        </Field>
      ) : null}
      <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
        <Button type="button" variant="ghost" onClick={onCancel} disabled={submitting}>
          {COMMON_CANCEL}
        </Button>
        <Button type="submit" variant="primary" disabled={submitting}>
          {isEdit ? ENTRY_SUBMIT_UPDATE : ENTRY_SUBMIT_CREATE}
        </Button>
      </div>
    </form>
  );
}

export type { EntryFormValues };
