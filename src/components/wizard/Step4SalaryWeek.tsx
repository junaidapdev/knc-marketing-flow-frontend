import { Field, INPUT_STYLE, SELECT_STYLE } from '../ui/Field';
import { Card } from '../ui/Card';
import { COLORS, FONTS, FONT_SIZE, SPACING } from '../../constants/design';
import {
  WIZARD_SALARY_ENABLE,
  WIZARD_SALARY_NAME_LABEL,
  WIZARD_STEP4_BLURB,
  WIZARD_STEP4_TITLE,
} from '../../constants/copy';
import type { Brand } from '../../types/domain/brand';
import type { WizardOfferDraft } from './wizardState';
import { salaryWeekRange } from './wizardState';

interface Props {
  month: number;
  year: number;
  brands: Brand[];
  value: WizardOfferDraft | null;
  onChange: (next: WizardOfferDraft | null) => void;
}

export function Step4SalaryWeek({ month, year, brands, value, onChange }: Props): JSX.Element {
  const { start, end } = salaryWeekRange(year, month);
  const enabled = value !== null;

  const activeBrandId = value?.brandId ?? brands[0]?.id ?? '';

  const toggle = (on: boolean): void => {
    if (!on) {
      onChange(null);
      return;
    }
    onChange({
      brandId: activeBrandId,
      name: value?.name ?? 'Salary week promo',
      type: 'salary_week',
      branchIds: value?.branchIds ?? [],
      startDate: start,
      endDate: end,
    });
  };

  return (
    <div>
      <h2 style={{ marginTop: 0 }}>{WIZARD_STEP4_TITLE}</h2>
      <p>{WIZARD_STEP4_BLURB}</p>

      <Card>
        <label
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: SPACING.sm,
            fontFamily: FONTS.body,
            fontSize: FONT_SIZE.sm,
          }}
        >
          <input type="checkbox" checked={enabled} onChange={(e) => toggle(e.target.checked)} />
          <span>{WIZARD_SALARY_ENABLE}</span>
          <span style={{ fontFamily: FONTS.mono, color: COLORS.textMuted }}>
            {start} → {end}
          </span>
        </label>

        {enabled && value ? (
          <div style={{ marginTop: SPACING.md }}>
            <Field label={WIZARD_SALARY_NAME_LABEL}>
              <input
                style={INPUT_STYLE}
                type="text"
                value={value.name}
                onChange={(e) => onChange({ ...value, name: e.target.value })}
              />
            </Field>
            <Field label="Brand">
              <select
                style={SELECT_STYLE}
                value={value.brandId}
                onChange={(e) => onChange({ ...value, brandId: e.target.value })}
              >
                {brands.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.name}
                  </option>
                ))}
              </select>
            </Field>
          </div>
        ) : null}
      </Card>
    </div>
  );
}
