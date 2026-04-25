import { useMemo, useState, type CSSProperties } from 'react';
import { AppShell } from '../components/layout/AppShell';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { Modal } from '../components/ui/Modal';
import { MonthGrid } from '../components/calendar/MonthGrid';
import { WeekGrid } from '../components/calendar/WeekGrid';
import { EntryForm, type EntryFormValues } from '../components/calendar/EntryForm';
import { EntryDetailDrawer } from '../components/calendar/EntryDetailDrawer';
import { SELECT_STYLE } from '../components/ui/Field';
import {
  addDaysIso,
  iso,
  monthLabel,
  monthOf,
  startOfWeekIso,
  todayIsoUtc,
  yearOf,
} from '../components/calendar/dateUtils';
import {
  CALENDAR_BRAND_ALL,
  CALENDAR_BRAND_FILTER_LABEL,
  CALENDAR_NEXT_LABEL,
  CALENDAR_NO_PLAN,
  CALENDAR_PREV_LABEL,
  CALENDAR_TITLE,
  CALENDAR_TODAY_LABEL,
  CALENDAR_VIEW_MONTH,
  CALENDAR_VIEW_WEEK,
  ENTRY_DELETE_CONFIRM,
  ENTRY_DIALOG_ADD_TITLE,
  ENTRY_DIALOG_EDIT_TITLE,
} from '../constants/copy';
import { COLORS, FONTS, FONT_SIZE, SPACING } from '../constants/design';
import { useAssignees } from '../hooks/useAssignees';
import { useBrands } from '../hooks/useBrands';
import {
  useCalendarEntries,
  useCreateCalendarEntry,
  useDeleteCalendarEntry,
  useUpdateCalendarEntry,
} from '../hooks/useCalendarEntries';
import { usePlanForMonth } from '../hooks/usePlans';
import { useTasks } from '../hooks/useTasks';
import type { CalendarEntry } from '../types/domain/calendarEntry';

type ViewMode = 'month' | 'week';

const titleStyle: CSSProperties = {
  fontFamily: FONTS.display,
  fontSize: FONT_SIZE.display,
  letterSpacing: '0.04em',
  marginBottom: SPACING.md,
};

const toolbarStyle: CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  gap: SPACING.md,
  flexWrap: 'wrap',
  marginBottom: SPACING.md,
};

const toolbarMonthStyle: CSSProperties = {
  fontFamily: FONTS.display,
  fontSize: FONT_SIZE.xl,
  letterSpacing: '0.04em',
  minWidth: 200,
};

const toggleWrap: CSSProperties = {
  display: 'inline-flex',
  gap: SPACING.xs,
};

const noteStyle: CSSProperties = {
  fontFamily: FONTS.body,
  fontSize: FONT_SIZE.sm,
  color: COLORS.textMuted,
};

export default function CalendarPage(): JSX.Element {
  const today = todayIsoUtc();

  const [anchor, setAnchor] = useState(iso(yearOf(today), monthOf(today) - 1, 1));
  const [view, setView] = useState<ViewMode>('month');
  const [brandFilter, setBrandFilter] = useState<string>('');

  const [addingDate, setAddingDate] = useState<string | null>(null);
  const [selectedEntry, setSelectedEntry] = useState<CalendarEntry | null>(null);
  const [editing, setEditing] = useState(false);

  const anchorMonth = monthOf(anchor);
  const anchorYear = yearOf(anchor);

  const brandsQuery = useBrands();
  const assigneesQuery = useAssignees();
  const { data: plan } = usePlanForMonth(anchorMonth, anchorYear);
  const entriesQuery = useCalendarEntries(plan?.id, {
    brandId: brandFilter || undefined,
  });
  const tasksQuery = useTasks({ planId: plan?.id });

  const createMutation = useCreateCalendarEntry(plan?.id);
  const updateMutation = useUpdateCalendarEntry();
  const deleteMutation = useDeleteCalendarEntry();

  const brands = brandsQuery.data ?? [];
  const entries = entriesQuery.data ?? [];
  const tasks = tasksQuery.data ?? [];
  const assigneesById = useMemo(
    () => Object.fromEntries((assigneesQuery.data ?? []).map((a) => [a.id, a])),
    [assigneesQuery.data],
  );

  const tasksForSelected = selectedEntry
    ? tasks.filter((t) => t.calendarEntryId === selectedEntry.id)
    : [];

  const goPrev = (): void => {
    if (view === 'month') {
      const prevMonth = anchorMonth === 1 ? 12 : anchorMonth - 1;
      const prevYear = anchorMonth === 1 ? anchorYear - 1 : anchorYear;
      setAnchor(iso(prevYear, prevMonth - 1, 1));
    } else {
      setAnchor(addDaysIso(anchor, -7));
    }
  };
  const goNext = (): void => {
    if (view === 'month') {
      const nextMonth = anchorMonth === 12 ? 1 : anchorMonth + 1;
      const nextYear = anchorMonth === 12 ? anchorYear + 1 : anchorYear;
      setAnchor(iso(nextYear, nextMonth - 1, 1));
    } else {
      setAnchor(addDaysIso(anchor, 7));
    }
  };
  const goToday = (): void => {
    setAnchor(iso(yearOf(today), monthOf(today) - 1, 1));
  };

  const handleSelectDate = (dateIso: string): void => {
    if (!plan) return;
    setAddingDate(dateIso);
  };

  const handleSelectEntry = (entry: CalendarEntry): void => {
    setSelectedEntry(entry);
  };

  const closeAddModal = (): void => setAddingDate(null);
  const closeEditModal = (): void => setEditing(false);
  const closeDrawer = (): void => {
    setSelectedEntry(null);
    setEditing(false);
  };

  const handleCreate = (values: EntryFormValues): void => {
    if (!plan) return;
    createMutation.mutate(
      {
        brandId: values.brandId,
        date: values.date,
        type: values.type,
        title: values.title,
        platform: values.platform || null,
        script: values.script || null,
        notes: values.notes || null,
      },
      { onSuccess: closeAddModal },
    );
  };

  const handleUpdate = (values: EntryFormValues): void => {
    if (!selectedEntry) return;
    updateMutation.mutate(
      {
        id: selectedEntry.id,
        patch: {
          brandId: values.brandId,
          date: values.date,
          type: values.type,
          title: values.title,
          platform: values.platform || null,
          script: values.script || null,
          notes: values.notes || null,
          status: values.status,
        },
      },
      {
        onSuccess: (updated) => {
          setSelectedEntry(updated);
          closeEditModal();
        },
      },
    );
  };

  const handleDelete = (): void => {
    if (!selectedEntry) return;
    // eslint-disable-next-line no-alert
    if (!window.confirm(ENTRY_DELETE_CONFIRM)) return;
    deleteMutation.mutate(selectedEntry.id, { onSuccess: closeDrawer });
  };

  const periodLabel =
    view === 'month' ? monthLabel(anchorYear, anchorMonth) : `Week of ${startOfWeekIso(anchor)}`;

  return (
    <AppShell>
      <h1 style={titleStyle}>{CALENDAR_TITLE}</h1>

      <div style={toolbarStyle}>
        <span style={toolbarMonthStyle}>{periodLabel}</span>
        <div style={toggleWrap}>
          <Button variant="secondary" onClick={goPrev}>
            {CALENDAR_PREV_LABEL}
          </Button>
          <Button variant="ghost" onClick={goToday}>
            {CALENDAR_TODAY_LABEL}
          </Button>
          <Button variant="secondary" onClick={goNext}>
            {CALENDAR_NEXT_LABEL}
          </Button>
        </div>

        <div style={{ ...toggleWrap, marginLeft: 'auto' }}>
          <label
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: SPACING.xs,
              fontFamily: FONTS.body,
              fontSize: FONT_SIZE.sm,
              color: COLORS.textMuted,
            }}
          >
            <span>{CALENDAR_BRAND_FILTER_LABEL}</span>
            <select
              style={SELECT_STYLE}
              value={brandFilter}
              onChange={(e) => setBrandFilter(e.target.value)}
              aria-label={CALENDAR_BRAND_FILTER_LABEL}
            >
              <option value="">{CALENDAR_BRAND_ALL}</option>
              {brands.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.name}
                </option>
              ))}
            </select>
          </label>

          <Button variant={view === 'month' ? 'primary' : 'ghost'} onClick={() => setView('month')}>
            {CALENDAR_VIEW_MONTH}
          </Button>
          <Button variant={view === 'week' ? 'primary' : 'ghost'} onClick={() => setView('week')}>
            {CALENDAR_VIEW_WEEK}
          </Button>
        </div>
      </div>

      {!plan ? (
        <Card style={{ marginBottom: SPACING.md }}>
          <span style={noteStyle}>{CALENDAR_NO_PLAN}</span>
        </Card>
      ) : null}

      <Card style={{ padding: 0, overflow: 'hidden' }}>
        {view === 'month' ? (
          <MonthGrid
            year={anchorYear}
            month={anchorMonth}
            entries={entries}
            onSelectDate={handleSelectDate}
            onSelectEntry={handleSelectEntry}
          />
        ) : (
          <WeekGrid
            anchorIso={anchor}
            entries={entries}
            onSelectDate={handleSelectDate}
            onSelectEntry={handleSelectEntry}
          />
        )}
      </Card>

      <Modal isOpen={addingDate !== null} onClose={closeAddModal} title={ENTRY_DIALOG_ADD_TITLE}>
        <EntryForm
          initial={{ date: addingDate ?? '', brandId: brandFilter || undefined }}
          brands={brands}
          submitting={createMutation.isPending}
          onCancel={closeAddModal}
          onSubmit={handleCreate}
        />
      </Modal>

      <Modal
        isOpen={editing && selectedEntry !== null}
        onClose={closeEditModal}
        title={ENTRY_DIALOG_EDIT_TITLE}
      >
        {selectedEntry ? (
          <EntryForm
            initial={{
              date: selectedEntry.date,
              type: selectedEntry.type,
              brandId: selectedEntry.brandId,
              title: selectedEntry.title,
              platform: selectedEntry.platform ?? '',
              script: selectedEntry.script ?? '',
              notes: selectedEntry.notes ?? '',
              status: selectedEntry.status,
            }}
            brands={brands}
            existing={selectedEntry}
            submitting={updateMutation.isPending}
            onCancel={closeEditModal}
            onSubmit={handleUpdate}
          />
        ) : null}
      </Modal>

      <EntryDetailDrawer
        entry={editing ? null : selectedEntry}
        tasks={tasksForSelected}
        assigneesById={assigneesById}
        onClose={closeDrawer}
        onEdit={() => setEditing(true)}
        onDelete={handleDelete}
        deleting={deleteMutation.isPending}
      />
    </AppShell>
  );
}
