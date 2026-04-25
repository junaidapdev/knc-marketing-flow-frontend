import { useState, type FormEvent } from 'react';
import { Button } from '../ui/Button';
import { Field, INPUT_STYLE, SELECT_STYLE, TEXTAREA_STYLE } from '../ui/Field';
import {
  COMMON_CANCEL,
  TEMPLATE_FIELD_ACTIVE,
  TEMPLATE_FIELD_ASSIGNEE,
  TEMPLATE_FIELD_BRAND,
  TEMPLATE_FIELD_CADENCE,
  TEMPLATE_FIELD_CONTENT_TYPE,
  TEMPLATE_FIELD_DAYS_OF_WEEK,
  TEMPLATE_FIELD_NAME,
  TEMPLATE_FIELD_NOTES,
  TEMPLATE_FIELD_SHOOT_MODE,
  TEMPLATE_SUBMIT_CREATE,
  TEMPLATE_SUBMIT_UPDATE,
} from '../../constants/copy';
import { ENTRY_TYPE_VISUALS } from '../../constants/entryTypes';
import {
  DAYS_OF_WEEK,
  SHOOT_MODE_LABELS,
  SHOOT_MODE_OPTIONS,
  TEMPLATE_CADENCE_LABELS,
  TEMPLATE_CADENCE_OPTIONS,
  TEMPLATE_CONTENT_TYPES,
} from '../../constants/templateTypes';
import { FONTS, FONT_SIZE, SPACING } from '../../constants/design';
import type { Assignee } from '../../types/domain/assignee';
import type { Brand } from '../../types/domain/brand';
import type { CalendarEntryType } from '../../types/domain/calendarEntry';
import type {
  RecurringTemplate,
  ShootMode,
  TemplateCadence,
} from '../../types/domain/recurringTemplate';

export interface TemplateFormValues {
  name: string;
  brandId: string;
  contentType: CalendarEntryType;
  cadence: TemplateCadence;
  daysOfWeek: number[];
  defaultAssigneeId: string;
  shootMode: ShootMode;
  notes: string;
  isActive: boolean;
}

interface Props {
  existing?: RecurringTemplate;
  brands: Brand[];
  assignees: Assignee[];
  submitting: boolean;
  onCancel: () => void;
  onSubmit: (values: TemplateFormValues) => void;
}

function initial(
  existing: RecurringTemplate | undefined,
  brands: Brand[],
  assignees: Assignee[],
): TemplateFormValues {
  if (existing) {
    return {
      name: existing.name,
      brandId: existing.brandId,
      contentType: existing.contentType,
      cadence: existing.cadence,
      daysOfWeek: existing.daysOfWeek ?? [],
      defaultAssigneeId: existing.defaultAssigneeId,
      shootMode: existing.shootMode,
      notes: existing.notes ?? '',
      isActive: existing.isActive,
    };
  }
  return {
    name: '',
    brandId: brands[0]?.id ?? '',
    contentType: 'snap_story',
    cadence: 'weekly',
    daysOfWeek: [],
    defaultAssigneeId: assignees[0]?.id ?? '',
    shootMode: 'none',
    notes: '',
    isActive: true,
  };
}

export function TemplateForm({
  existing,
  brands,
  assignees,
  submitting,
  onCancel,
  onSubmit,
}: Props): JSX.Element {
  const [values, setValues] = useState<TemplateFormValues>(() =>
    initial(existing, brands, assignees),
  );

  const handle = (e: FormEvent<HTMLFormElement>): void => {
    e.preventDefault();
    onSubmit(values);
  };

  const toggleDay = (d: number): void => {
    setValues((prev) => ({
      ...prev,
      daysOfWeek: prev.daysOfWeek.includes(d)
        ? prev.daysOfWeek.filter((x) => x !== d)
        : [...prev.daysOfWeek, d].sort((a, b) => a - b),
    }));
  };

  const showDaysOfWeek = values.cadence === 'weekly' || values.cadence === 'custom';
  const isEdit = Boolean(existing);

  return (
    <form onSubmit={handle}>
      <Field label={TEMPLATE_FIELD_NAME}>
        <input
          style={INPUT_STYLE}
          type="text"
          required
          maxLength={100}
          value={values.name}
          onChange={(e) => setValues({ ...values, name: e.target.value })}
        />
      </Field>

      <Field label={TEMPLATE_FIELD_BRAND}>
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

      <Field label={TEMPLATE_FIELD_CONTENT_TYPE}>
        <select
          style={SELECT_STYLE}
          value={values.contentType}
          onChange={(e) =>
            setValues({ ...values, contentType: e.target.value as CalendarEntryType })
          }
        >
          {TEMPLATE_CONTENT_TYPES.map((t) => (
            <option key={t} value={t}>
              {ENTRY_TYPE_VISUALS[t].label}
            </option>
          ))}
        </select>
      </Field>

      <Field label={TEMPLATE_FIELD_CADENCE}>
        <select
          style={SELECT_STYLE}
          value={values.cadence}
          onChange={(e) => setValues({ ...values, cadence: e.target.value as TemplateCadence })}
        >
          {TEMPLATE_CADENCE_OPTIONS.map((c) => (
            <option key={c} value={c}>
              {TEMPLATE_CADENCE_LABELS[c]}
            </option>
          ))}
        </select>
      </Field>

      {showDaysOfWeek ? (
        <Field label={TEMPLATE_FIELD_DAYS_OF_WEEK}>
          <div style={{ display: 'flex', gap: SPACING.xs, flexWrap: 'wrap' }}>
            {DAYS_OF_WEEK.map((d) => {
              const checked = values.daysOfWeek.includes(d.value);
              return (
                <label
                  key={d.value}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: SPACING.xs,
                    fontFamily: FONTS.body,
                    fontSize: FONT_SIZE.sm,
                  }}
                >
                  <input type="checkbox" checked={checked} onChange={() => toggleDay(d.value)} />
                  <span>{d.label}</span>
                </label>
              );
            })}
          </div>
        </Field>
      ) : null}

      <Field label={TEMPLATE_FIELD_ASSIGNEE}>
        <select
          style={SELECT_STYLE}
          value={values.defaultAssigneeId}
          onChange={(e) => setValues({ ...values, defaultAssigneeId: e.target.value })}
          required
        >
          {assignees.map((a) => (
            <option key={a.id} value={a.id}>
              {a.name}
            </option>
          ))}
        </select>
      </Field>

      <Field label={TEMPLATE_FIELD_SHOOT_MODE}>
        <select
          style={SELECT_STYLE}
          value={values.shootMode}
          onChange={(e) => setValues({ ...values, shootMode: e.target.value as ShootMode })}
        >
          {SHOOT_MODE_OPTIONS.map((m) => (
            <option key={m} value={m}>
              {SHOOT_MODE_LABELS[m]}
            </option>
          ))}
        </select>
      </Field>

      <Field label={TEMPLATE_FIELD_NOTES}>
        <textarea
          style={TEXTAREA_STYLE}
          rows={2}
          maxLength={2000}
          value={values.notes}
          onChange={(e) => setValues({ ...values, notes: e.target.value })}
        />
      </Field>

      <Field label={TEMPLATE_FIELD_ACTIVE}>
        <label
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: SPACING.xs,
            fontFamily: FONTS.body,
            fontSize: FONT_SIZE.sm,
          }}
        >
          <input
            type="checkbox"
            checked={values.isActive}
            onChange={(e) => setValues({ ...values, isActive: e.target.checked })}
          />
          <span>Active</span>
        </label>
      </Field>

      <div style={{ display: 'flex', justifyContent: 'flex-end', gap: SPACING.sm }}>
        <Button type="button" variant="ghost" onClick={onCancel} disabled={submitting}>
          {COMMON_CANCEL}
        </Button>
        <Button type="submit" variant="primary" disabled={submitting}>
          {isEdit ? TEMPLATE_SUBMIT_UPDATE : TEMPLATE_SUBMIT_CREATE}
        </Button>
      </div>
    </form>
  );
}
