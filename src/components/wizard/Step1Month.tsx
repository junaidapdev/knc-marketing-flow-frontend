import { Field, SELECT_STYLE } from '../ui/Field';
import {
  WIZARD_MONTH_LABEL,
  WIZARD_STEP1_BLURB,
  WIZARD_STEP1_TITLE,
  WIZARD_YEAR_LABEL,
} from '../../constants/copy';
import { MONTH_NAMES } from './wizardState';

interface Props {
  month: number;
  year: number;
  onChange: (next: { month: number; year: number }) => void;
}

const YEAR_SPAN = 3;

export function Step1Month({ month, year, onChange }: Props): JSX.Element {
  const currentYear = new Date().getUTCFullYear();
  const years = Array.from({ length: YEAR_SPAN + 1 }, (_, i) => currentYear + i);

  return (
    <div>
      <h2 style={{ marginTop: 0 }}>{WIZARD_STEP1_TITLE}</h2>
      <p>{WIZARD_STEP1_BLURB}</p>
      <Field label={WIZARD_MONTH_LABEL}>
        <select
          style={SELECT_STYLE}
          value={month}
          onChange={(e) => onChange({ month: Number(e.target.value), year })}
        >
          {MONTH_NAMES.map((name, i) => (
            <option key={name} value={i + 1}>
              {name}
            </option>
          ))}
        </select>
      </Field>
      <Field label={WIZARD_YEAR_LABEL}>
        <select
          style={SELECT_STYLE}
          value={year}
          onChange={(e) => onChange({ month, year: Number(e.target.value) })}
        >
          {years.map((y) => (
            <option key={y} value={y}>
              {y}
            </option>
          ))}
        </select>
      </Field>
    </div>
  );
}
