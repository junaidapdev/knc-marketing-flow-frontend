import { Field, INPUT_STYLE } from '../ui/Field';
import { WIZARD_CEILING_LABEL, WIZARD_STEP2_BLURB, WIZARD_STEP2_TITLE } from '../../constants/copy';

interface Props {
  value: number | null;
  onChange: (next: number | null) => void;
}

export function Step2Budget({ value, onChange }: Props): JSX.Element {
  return (
    <div>
      <h2 style={{ marginTop: 0 }}>{WIZARD_STEP2_TITLE}</h2>
      <p>{WIZARD_STEP2_BLURB}</p>
      <Field label={WIZARD_CEILING_LABEL}>
        <input
          style={INPUT_STYLE}
          type="number"
          min={0}
          step="100"
          inputMode="decimal"
          value={value ?? ''}
          onChange={(e) => {
            const raw = e.target.value;
            onChange(raw === '' ? null : Number(raw));
          }}
        />
      </Field>
    </div>
  );
}
