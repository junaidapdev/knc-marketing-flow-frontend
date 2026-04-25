import type { CSSProperties } from 'react';
import { Card } from '../ui/Card';
import { COLORS, FONTS, FONT_SIZE, SPACING } from '../../constants/design';
import { COMMON_NONE, WIZARD_STEP6_BLURB, WIZARD_STEP6_TITLE } from '../../constants/copy';
import type { Branch } from '../../types/domain/branch';
import type { WizardActivityType, WizardShopActivityDraft } from './wizardState';
import { ACTIVITY_TYPES, monthWeeks } from './wizardState';

interface Props {
  month: number;
  year: number;
  branches: Branch[];
  value: WizardShopActivityDraft[];
  onChange: (next: WizardShopActivityDraft[]) => void;
}

const tableStyle: CSSProperties = {
  width: '100%',
  borderCollapse: 'separate',
  borderSpacing: 0,
  tableLayout: 'fixed',
};

const thStyle: CSSProperties = {
  padding: `${SPACING.xs} ${SPACING.sm}`,
  borderBottom: `1px solid ${COLORS.border}`,
  fontFamily: FONTS.display,
  fontSize: FONT_SIZE.xs,
  letterSpacing: '0.06em',
  textTransform: 'uppercase',
  color: COLORS.textMuted,
  textAlign: 'left',
};

const tdStyle: CSSProperties = {
  padding: `${SPACING.xs} ${SPACING.sm}`,
  border: `1px solid ${COLORS.border}`,
  borderTop: 'none',
  borderLeft: 'none',
  fontFamily: FONTS.body,
  fontSize: FONT_SIZE.sm,
};

const branchCellStyle: CSSProperties = {
  ...tdStyle,
  fontWeight: 500,
  background: COLORS.surface,
};

const selectStyle: CSSProperties = {
  width: '100%',
  fontFamily: FONTS.body,
  fontSize: FONT_SIZE.sm,
  padding: `${SPACING.xs} ${SPACING.sm}`,
  border: `1px solid ${COLORS.border}`,
  borderRadius: 4,
  background: COLORS.bg,
};

function findActivity(
  list: WizardShopActivityDraft[],
  branchId: string,
  weekOf: string,
): WizardShopActivityDraft | undefined {
  return list.find((a) => a.branchId === branchId && a.weekOf === weekOf);
}

export function Step6ShopActivities({
  month,
  year,
  branches,
  value,
  onChange,
}: Props): JSX.Element {
  const weeks = monthWeeks(year, month);

  const handleCell = (branchId: string, weekOf: string, type: string): void => {
    const rest = value.filter((a) => !(a.branchId === branchId && a.weekOf === weekOf));
    if (type === '') {
      onChange(rest);
    } else {
      onChange([...rest, { branchId, weekOf, type: type as WizardActivityType }]);
    }
  };

  return (
    <div>
      <h2 style={{ marginTop: 0 }}>{WIZARD_STEP6_TITLE}</h2>
      <p>{WIZARD_STEP6_BLURB}</p>
      <Card style={{ padding: 0, overflowX: 'auto' }}>
        <table style={tableStyle}>
          <thead>
            <tr>
              <th style={thStyle}>Branch</th>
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
                  const existing = findActivity(value, branch.id, w.start);
                  return (
                    <td key={w.start} style={tdStyle}>
                      <select
                        style={selectStyle}
                        value={existing?.type ?? ''}
                        onChange={(e) => handleCell(branch.id, w.start, e.target.value)}
                        aria-label={`${branch.name} — ${w.label}`}
                      >
                        <option value="">{COMMON_NONE}</option>
                        {ACTIVITY_TYPES.map((t) => (
                          <option key={t} value={t}>
                            {t.replace('_', ' ')}
                          </option>
                        ))}
                      </select>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
    </div>
  );
}
