import { useEffect, useMemo, useState, type CSSProperties } from 'react';
import { AppShell } from '../components/layout/AppShell';
import { Card } from '../components/ui/Card';
import { SELECT_STYLE } from '../components/ui/Field';
import { ActivityDrawer } from '../components/shopActivities/ActivityDrawer';
import { monthWeeks } from '../components/wizard/wizardState';
import {
  COMMON_NONE,
  SHOP_ACTIVITIES_COL_BRANCH,
  SHOP_ACTIVITIES_DETAILS,
  SHOP_ACTIVITIES_NO_PLAN,
  SHOP_ACTIVITIES_PLAN_LABEL,
  SHOP_ACTIVITIES_TITLE,
} from '../constants/copy';
import { ACTIVITY_TYPE_LABELS, ACTIVITY_TYPE_OPTIONS } from '../constants/shopActivityTypes';
import { COLORS, FONTS, FONT_SIZE, SPACING } from '../constants/design';
import { useBranches } from '../hooks/useBranches';
import { useBrands } from '../hooks/useBrands';
import { usePlans } from '../hooks/usePlans';
import {
  useCreateShopActivity,
  useDeleteShopActivity,
  useShopActivities,
  useUpdateShopActivity,
} from '../hooks/useShopActivities';
import type { ShopActivity, ShopActivityType } from '../types/domain/shopActivity';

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

const tableStyle: CSSProperties = {
  width: '100%',
  borderCollapse: 'separate',
  borderSpacing: 0,
  tableLayout: 'fixed',
};

const thStyle: CSSProperties = {
  padding: `${SPACING.xs} ${SPACING.sm}`,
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
  padding: `${SPACING.xs} ${SPACING.sm}`,
  border: `1px solid ${COLORS.border}`,
  borderTop: 'none',
  borderLeft: 'none',
  fontFamily: FONTS.body,
  fontSize: FONT_SIZE.sm,
  verticalAlign: 'top',
};

const branchCellStyle: CSSProperties = {
  ...tdStyle,
  fontWeight: 500,
  background: COLORS.surface,
};

const cellSelectStyle: CSSProperties = {
  width: '100%',
  fontFamily: FONTS.body,
  fontSize: FONT_SIZE.sm,
  padding: `${SPACING.xs} ${SPACING.sm}`,
  border: `1px solid ${COLORS.border}`,
  borderRadius: 4,
  background: COLORS.bg,
};

const detailsBtnStyle: CSSProperties = {
  background: 'transparent',
  border: 'none',
  padding: 0,
  marginTop: SPACING.xs,
  fontFamily: FONTS.body,
  fontSize: FONT_SIZE.xs,
  color: COLORS.accent,
  cursor: 'pointer',
  textDecoration: 'underline',
};

const photoDotStyle: CSSProperties = {
  display: 'inline-block',
  width: 8,
  height: 8,
  borderRadius: '50%',
  background: COLORS.success,
  marginLeft: SPACING.xs,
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

function makeCellKey(branchId: string, weekOf: string): string {
  return `${branchId}::${weekOf}`;
}

export default function ShopActivitiesPage(): JSX.Element {
  const [planId, setPlanId] = useState<string>('');
  const [drawerActivity, setDrawerActivity] = useState<ShopActivity | null>(null);

  const plansQuery = usePlans();
  const brandsQuery = useBrands();
  const kayanBrand = (brandsQuery.data ?? []).find((b) => b.name === 'Kayan Sweets');
  const branchesQuery = useBranches({ brandId: kayanBrand?.id });
  const activitiesQuery = useShopActivities({ planId: planId || undefined });

  const createMutation = useCreateShopActivity();
  const updateMutation = useUpdateShopActivity();
  const deleteMutation = useDeleteShopActivity();

  const plans = useMemo(() => plansQuery.data ?? [], [plansQuery.data]);
  const branches = useMemo(() => branchesQuery.data ?? [], [branchesQuery.data]);
  const activities = useMemo(() => activitiesQuery.data ?? [], [activitiesQuery.data]);

  // Default-select the newest plan once plans load.
  useEffect(() => {
    if (planId !== '' || plans.length === 0) return;
    const sorted = [...plans].sort((a, b) =>
      a.year === b.year ? b.month - a.month : b.year - a.year,
    );
    setPlanId(sorted[0]?.id ?? '');
  }, [plans, planId]);

  const plan = useMemo(() => plans.find((p) => p.id === planId), [plans, planId]);

  const weeks = useMemo(() => (plan ? monthWeeks(plan.year, plan.month) : []), [plan]);

  const byCell = useMemo(() => {
    const m = new Map<string, ShopActivity>();
    for (const a of activities) m.set(makeCellKey(a.branchId, a.weekOf), a);
    return m;
  }, [activities]);

  const handleCellChange = (branchId: string, weekOf: string, nextType: string): void => {
    if (!plan) return;
    const existing = byCell.get(makeCellKey(branchId, weekOf));
    if (nextType === '') {
      if (existing) deleteMutation.mutate(existing.id);
      return;
    }
    if (!existing) {
      createMutation.mutate({
        planId: plan.id,
        branchId,
        weekOf,
        type: nextType as ShopActivityType,
      });
    } else if (existing.type !== nextType) {
      updateMutation.mutate({
        id: existing.id,
        patch: { type: nextType as ShopActivityType },
      });
    }
  };

  const handleDelete = (activity: ShopActivity): void => {
    deleteMutation.mutate(activity.id, { onSuccess: () => setDrawerActivity(null) });
  };

  return (
    <AppShell>
      <h1 style={titleStyle}>{SHOP_ACTIVITIES_TITLE}</h1>

      <div style={toolbarStyle}>
        <label style={filterLabelStyle}>
          <span>{SHOP_ACTIVITIES_PLAN_LABEL}</span>
          <select
            style={SELECT_STYLE}
            value={planId}
            onChange={(e) => setPlanId(e.target.value)}
            aria-label={SHOP_ACTIVITIES_PLAN_LABEL}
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
          <span style={emptyStyle}>{SHOP_ACTIVITIES_NO_PLAN}</span>
        </Card>
      ) : (
        <Card style={{ padding: 0, overflowX: 'auto' }}>
          <table style={tableStyle} aria-label="Shop activities matrix">
            <thead>
              <tr>
                <th style={thStyle}>{SHOP_ACTIVITIES_COL_BRANCH}</th>
                {weeks.map((w) => (
                  <th key={w.start} style={thStyle}>
                    {w.label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {branches.map((branch) => (
                <tr key={branch.id}>
                  <td style={branchCellStyle}>{branch.name}</td>
                  {weeks.map((w) => {
                    const existing = byCell.get(makeCellKey(branch.id, w.start));
                    return (
                      <td key={w.start} style={tdStyle}>
                        <select
                          style={cellSelectStyle}
                          value={existing?.type ?? ''}
                          onChange={(e) => handleCellChange(branch.id, w.start, e.target.value)}
                          aria-label={`${branch.name} — ${w.label}`}
                        >
                          <option value="">{COMMON_NONE}</option>
                          {ACTIVITY_TYPE_OPTIONS.map((t) => (
                            <option key={t} value={t}>
                              {ACTIVITY_TYPE_LABELS[t]}
                            </option>
                          ))}
                        </select>
                        {existing ? (
                          <button
                            type="button"
                            style={detailsBtnStyle}
                            onClick={() => setDrawerActivity(existing)}
                          >
                            {SHOP_ACTIVITIES_DETAILS}
                            {existing.photoUrl ? (
                              <span
                                aria-label="has photo"
                                title="Photo uploaded"
                                style={photoDotStyle}
                              />
                            ) : null}
                          </button>
                        ) : null}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      )}

      <ActivityDrawer
        activity={drawerActivity}
        onClose={() => setDrawerActivity(null)}
        onDelete={handleDelete}
      />
    </AppShell>
  );
}
