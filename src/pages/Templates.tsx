import { useMemo, useState, type CSSProperties } from 'react';
import { AppShell } from '../components/layout/AppShell';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { Modal } from '../components/ui/Modal';
import { Pill } from '../components/ui/Pill';
import { TemplateForm, type TemplateFormValues } from '../components/templates/TemplateForm';
import {
  TEMPLATES_EMPTY,
  TEMPLATES_NEW_BUTTON,
  TEMPLATES_TITLE,
  TEMPLATE_DELETE_CONFIRM,
  TEMPLATE_DIALOG_ADD,
  TEMPLATE_DIALOG_EDIT,
} from '../constants/copy';
import { ENTRY_TYPE_VISUALS } from '../constants/entryTypes';
import {
  DAYS_OF_WEEK,
  SHOOT_MODE_LABELS,
  TEMPLATE_CADENCE_LABELS,
} from '../constants/templateTypes';
import { COLORS, FONTS, FONT_SIZE, SPACING } from '../constants/design';
import { useAssignees } from '../hooks/useAssignees';
import { useBrands } from '../hooks/useBrands';
import {
  useCreateTemplate,
  useDeleteTemplate,
  useTemplates,
  useUpdateTemplate,
} from '../hooks/useTemplates';
import type { RecurringTemplate } from '../types/domain/recurringTemplate';

const titleStyle: CSSProperties = {
  fontFamily: FONTS.display,
  fontSize: FONT_SIZE.display,
  letterSpacing: '0.04em',
  marginBottom: SPACING.md,
};

const tableStyle: CSSProperties = {
  width: '100%',
  borderCollapse: 'separate',
  borderSpacing: 0,
};

const thStyle: CSSProperties = {
  padding: `${SPACING.sm} ${SPACING.md}`,
  borderBottom: `1px solid ${COLORS.border}`,
  textAlign: 'left',
  fontFamily: FONTS.display,
  fontSize: FONT_SIZE.xs,
  letterSpacing: '0.06em',
  textTransform: 'uppercase',
  color: COLORS.textMuted,
  background: COLORS.surface,
};

const tdStyle: CSSProperties = {
  padding: `${SPACING.sm} ${SPACING.md}`,
  borderBottom: `1px solid ${COLORS.border}`,
  fontFamily: FONTS.body,
  fontSize: FONT_SIZE.sm,
  verticalAlign: 'top',
};

const linkStyle: CSSProperties = {
  background: 'transparent',
  border: 'none',
  padding: 0,
  color: COLORS.text,
  fontFamily: FONTS.body,
  fontSize: FONT_SIZE.sm,
  cursor: 'pointer',
  textAlign: 'left',
  textDecoration: 'underline',
};

const emptyStyle: CSSProperties = {
  fontFamily: FONTS.body,
  fontSize: FONT_SIZE.sm,
  color: COLORS.textMuted,
};

function formatDays(days: number[] | null): string {
  if (!days || days.length === 0) return '—';
  return days.map((d) => DAYS_OF_WEEK[d]?.label ?? '?').join(', ');
}

export default function TemplatesPage(): JSX.Element {
  const [creating, setCreating] = useState(false);
  const [editing, setEditing] = useState<RecurringTemplate | null>(null);

  const templatesQuery = useTemplates();
  const brandsQuery = useBrands();
  const assigneesQuery = useAssignees();
  const createMutation = useCreateTemplate();
  const updateMutation = useUpdateTemplate();
  const deleteMutation = useDeleteTemplate();

  const brands = useMemo(() => brandsQuery.data ?? [], [brandsQuery.data]);
  const assignees = useMemo(() => assigneesQuery.data ?? [], [assigneesQuery.data]);
  const templates = templatesQuery.data ?? [];

  const brandsById = useMemo(() => new Map(brands.map((b) => [b.id, b])), [brands]);

  const handleCreate = (v: TemplateFormValues): void => {
    createMutation.mutate(
      {
        name: v.name,
        brandId: v.brandId,
        contentType: v.contentType,
        cadence: v.cadence,
        daysOfWeek: v.daysOfWeek.length === 0 ? null : v.daysOfWeek,
        defaultAssigneeId: v.defaultAssigneeId,
        shootMode: v.shootMode,
        notes: v.notes || null,
        isActive: v.isActive,
      },
      { onSuccess: () => setCreating(false) },
    );
  };

  const handleUpdate = (v: TemplateFormValues): void => {
    if (!editing) return;
    updateMutation.mutate(
      {
        id: editing.id,
        patch: {
          name: v.name,
          contentType: v.contentType,
          cadence: v.cadence,
          daysOfWeek: v.daysOfWeek.length === 0 ? null : v.daysOfWeek,
          defaultAssigneeId: v.defaultAssigneeId,
          shootMode: v.shootMode,
          notes: v.notes || null,
          isActive: v.isActive,
        },
      },
      { onSuccess: () => setEditing(null) },
    );
  };

  const handleDelete = (id: string): void => {
    // eslint-disable-next-line no-alert
    if (!window.confirm(TEMPLATE_DELETE_CONFIRM)) return;
    deleteMutation.mutate(id);
  };

  return (
    <AppShell>
      <div
        style={{
          display: 'flex',
          alignItems: 'baseline',
          justifyContent: 'space-between',
        }}
      >
        <h1 style={titleStyle}>{TEMPLATES_TITLE}</h1>
        <Button variant="primary" onClick={() => setCreating(true)}>
          {TEMPLATES_NEW_BUTTON}
        </Button>
      </div>

      {templates.length === 0 ? (
        <Card>
          <span style={emptyStyle}>{TEMPLATES_EMPTY}</span>
        </Card>
      ) : (
        <Card style={{ padding: 0, overflow: 'hidden' }}>
          <table style={tableStyle}>
            <thead>
              <tr>
                <th style={thStyle}>Name</th>
                <th style={thStyle}>Brand</th>
                <th style={thStyle}>Content</th>
                <th style={thStyle}>Cadence</th>
                <th style={thStyle}>Days</th>
                <th style={thStyle}>Shoot mode</th>
                <th style={thStyle}>Active</th>
                <th style={thStyle} />
              </tr>
            </thead>
            <tbody>
              {templates.map((t) => (
                <tr key={t.id}>
                  <td style={tdStyle}>
                    <button type="button" onClick={() => setEditing(t)} style={linkStyle}>
                      {t.name}
                    </button>
                  </td>
                  <td style={tdStyle}>{brandsById.get(t.brandId)?.name ?? '—'}</td>
                  <td style={tdStyle}>
                    {ENTRY_TYPE_VISUALS[t.contentType]?.label ?? t.contentType}
                  </td>
                  <td style={tdStyle}>{TEMPLATE_CADENCE_LABELS[t.cadence]}</td>
                  <td style={tdStyle}>{formatDays(t.daysOfWeek)}</td>
                  <td style={tdStyle}>{SHOOT_MODE_LABELS[t.shootMode]}</td>
                  <td style={tdStyle}>
                    <Pill tone={t.isActive ? 'success' : 'neutral'}>
                      {t.isActive ? 'Active' : 'Inactive'}
                    </Pill>
                  </td>
                  <td style={tdStyle}>
                    <Button variant="ghost" onClick={() => handleDelete(t.id)}>
                      Delete
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      )}

      <Modal isOpen={creating} onClose={() => setCreating(false)} title={TEMPLATE_DIALOG_ADD}>
        <TemplateForm
          brands={brands}
          assignees={assignees}
          submitting={createMutation.isPending}
          onCancel={() => setCreating(false)}
          onSubmit={handleCreate}
        />
      </Modal>

      <Modal
        isOpen={editing !== null}
        onClose={() => setEditing(null)}
        title={TEMPLATE_DIALOG_EDIT}
      >
        {editing ? (
          <TemplateForm
            existing={editing}
            brands={brands}
            assignees={assignees}
            submitting={updateMutation.isPending}
            onCancel={() => setEditing(null)}
            onSubmit={handleUpdate}
          />
        ) : null}
      </Modal>
    </AppShell>
  );
}
