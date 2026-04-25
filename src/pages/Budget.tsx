import { useEffect, useMemo, useState, type CSSProperties } from 'react';
import { AppShell } from '../components/layout/AppShell';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { Modal } from '../components/ui/Modal';
import { SELECT_STYLE } from '../components/ui/Field';
import { BudgetSummary } from '../components/budget/BudgetSummary';
import { SpendDonut } from '../components/budget/SpendDonut';
import { BudgetEntryForm, type BudgetEntryFormValues } from '../components/budget/BudgetEntryForm';
import {
  BUDGET_COL_AMOUNT,
  BUDGET_COL_CATEGORY,
  BUDGET_COL_DATE,
  BUDGET_COL_DESCRIPTION,
  BUDGET_COL_RECEIPT,
  BUDGET_DELETE_CONFIRM,
  BUDGET_DIALOG_ADD,
  BUDGET_EMPTY_ENTRIES,
  BUDGET_NEW_BUTTON,
  BUDGET_NO_PLAN,
  BUDGET_PLAN_LABEL,
  BUDGET_TITLE,
  BUDGET_VIEW_RECEIPT,
  SAR_SUFFIX,
} from '../constants/copy';
import { BUDGET_CATEGORY_COLORS, BUDGET_CATEGORY_LABELS } from '../constants/budgetCategories';
import { COLORS, FONTS, FONT_SIZE, SPACING } from '../constants/design';
import { useBudgetDashboard } from '../hooks/useBudgetDashboard';
import {
  useBudgetEntries,
  useCreateBudgetEntry,
  useDeleteBudgetEntry,
} from '../hooks/useBudgetEntries';
import { usePlans } from '../hooks/usePlans';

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
  marginBottom: SPACING.md,
};

const filterLabelStyle: CSSProperties = {
  display: 'inline-flex',
  alignItems: 'center',
  gap: SPACING.xs,
  fontFamily: FONTS.body,
  fontSize: FONT_SIZE.sm,
  color: COLORS.textMuted,
};

const gridStyle: CSSProperties = {
  display: 'grid',
  gridTemplateColumns: 'minmax(280px, 1fr) 2fr',
  gap: SPACING.md,
  alignItems: 'start',
  marginTop: SPACING.md,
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

const monoStyle: CSSProperties = { ...tdStyle, fontFamily: FONTS.mono };

const receiptThumbStyle: CSSProperties = {
  width: 48,
  height: 48,
  objectFit: 'cover',
  borderRadius: 4,
  border: `1px solid ${COLORS.border}`,
  display: 'block',
};

const receiptLinkStyle: CSSProperties = {
  fontFamily: FONTS.body,
  fontSize: FONT_SIZE.xs,
  color: COLORS.accent,
  textDecoration: 'underline',
};

const emptyStyle: CSSProperties = {
  fontFamily: FONTS.body,
  fontSize: FONT_SIZE.sm,
  color: COLORS.textMuted,
};

function monthLabel(month: number, year: number): string {
  const d = new Date(Date.UTC(year, month - 1, 1));
  return d.toLocaleDateString('en-US', { month: 'long', year: 'numeric', timeZone: 'UTC' });
}

function firstOfMonthIso(month: number, year: number): string {
  const pad = (n: number): string => String(n).padStart(2, '0');
  return `${year}-${pad(month)}-01`;
}

function looksLikeImageUrl(url: string): boolean {
  return /\.(png|jpe?g|gif|webp|heic)(\?|$)/i.test(url);
}

export default function BudgetPage(): JSX.Element {
  const [planId, setPlanId] = useState<string>('');
  const [creating, setCreating] = useState(false);

  const plansQuery = usePlans();
  const plans = useMemo(() => plansQuery.data ?? [], [plansQuery.data]);

  useEffect(() => {
    if (planId !== '' || plans.length === 0) return;
    const sorted = [...plans].sort((a, b) =>
      a.year === b.year ? b.month - a.month : b.year - a.year,
    );
    setPlanId(sorted[0]?.id ?? '');
  }, [plans, planId]);

  const plan = useMemo(() => plans.find((p) => p.id === planId), [plans, planId]);

  const dashboardQuery = useBudgetDashboard(plan?.id ?? undefined);
  const entriesQuery = useBudgetEntries({ planId: plan?.id ?? undefined });
  const createMutation = useCreateBudgetEntry();
  const deleteMutation = useDeleteBudgetEntry();

  const entries = entriesQuery.data ?? [];

  const handleCreate = (v: BudgetEntryFormValues): void => {
    if (!plan) return;
    const amount = Number(v.amountSar);
    if (!Number.isFinite(amount)) return;
    createMutation.mutate(
      {
        planId: plan.id,
        category: v.category,
        amountSar: amount,
        date: v.date,
        description: v.description || null,
        receiptUrl: v.receiptUrl || null,
      },
      { onSuccess: () => setCreating(false) },
    );
  };

  const handleDelete = (id: string): void => {
    // eslint-disable-next-line no-alert
    if (!window.confirm(BUDGET_DELETE_CONFIRM)) return;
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
        <h1 style={titleStyle}>{BUDGET_TITLE}</h1>
        <Button variant="primary" onClick={() => setCreating(true)} disabled={!plan}>
          {BUDGET_NEW_BUTTON}
        </Button>
      </div>

      <div style={toolbarStyle}>
        <label style={filterLabelStyle}>
          <span>{BUDGET_PLAN_LABEL}</span>
          <select
            style={SELECT_STYLE}
            value={planId}
            onChange={(e) => setPlanId(e.target.value)}
            aria-label={BUDGET_PLAN_LABEL}
          >
            <option value="" disabled>
              —
            </option>
            {plans.map((p) => (
              <option key={p.id} value={p.id}>
                {monthLabel(p.month, p.year)}
              </option>
            ))}
          </select>
        </label>
      </div>

      {!plan ? (
        <Card>
          <span style={emptyStyle}>{BUDGET_NO_PLAN}</span>
        </Card>
      ) : (
        <>
          <BudgetSummary plan={plan} dashboard={dashboardQuery.data} />

          <div style={gridStyle}>
            <SpendDonut dashboard={dashboardQuery.data} isLoading={dashboardQuery.isLoading} />

            {entries.length === 0 ? (
              <Card>
                <span style={emptyStyle}>{BUDGET_EMPTY_ENTRIES}</span>
              </Card>
            ) : (
              <Card style={{ padding: 0, overflow: 'hidden' }}>
                <table style={tableStyle}>
                  <thead>
                    <tr>
                      <th style={thStyle}>{BUDGET_COL_DATE}</th>
                      <th style={thStyle}>{BUDGET_COL_CATEGORY}</th>
                      <th style={thStyle}>{BUDGET_COL_DESCRIPTION}</th>
                      <th style={thStyle}>{BUDGET_COL_AMOUNT}</th>
                      <th style={thStyle}>{BUDGET_COL_RECEIPT}</th>
                      <th style={thStyle} />
                    </tr>
                  </thead>
                  <tbody>
                    {entries.map((e) => (
                      <tr key={e.id}>
                        <td style={monoStyle}>{e.date}</td>
                        <td style={tdStyle}>
                          <span
                            aria-hidden="true"
                            style={{
                              display: 'inline-block',
                              width: 8,
                              height: 8,
                              borderRadius: 2,
                              background: BUDGET_CATEGORY_COLORS[e.category],
                              marginRight: SPACING.xs,
                            }}
                          />
                          {BUDGET_CATEGORY_LABELS[e.category]}
                        </td>
                        <td style={tdStyle}>{e.description ?? '—'}</td>
                        <td style={monoStyle}>
                          {e.amountSar.toLocaleString('en-US', { maximumFractionDigits: 0 })}{' '}
                          {SAR_SUFFIX}
                        </td>
                        <td style={tdStyle}>
                          {e.receiptUrl ? (
                            looksLikeImageUrl(e.receiptUrl) ? (
                              <a href={e.receiptUrl} target="_blank" rel="noreferrer">
                                <img src={e.receiptUrl} alt="" style={receiptThumbStyle} />
                              </a>
                            ) : (
                              <a
                                href={e.receiptUrl}
                                target="_blank"
                                rel="noreferrer"
                                style={receiptLinkStyle}
                              >
                                {BUDGET_VIEW_RECEIPT}
                              </a>
                            )
                          ) : (
                            '—'
                          )}
                        </td>
                        <td style={tdStyle}>
                          <Button variant="ghost" onClick={() => handleDelete(e.id)}>
                            Delete
                          </Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </Card>
            )}
          </div>
        </>
      )}

      <Modal isOpen={creating} onClose={() => setCreating(false)} title={BUDGET_DIALOG_ADD}>
        {plan ? (
          <BudgetEntryForm
            defaultDate={firstOfMonthIso(plan.month, plan.year)}
            submitting={createMutation.isPending}
            onCancel={() => setCreating(false)}
            onSubmit={handleCreate}
          />
        ) : null}
      </Modal>
    </AppShell>
  );
}
