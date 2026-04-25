import { useState, type FormEvent } from 'react';
import { Button } from '../ui/Button';
import { Field, INPUT_STYLE, SELECT_STYLE, TEXTAREA_STYLE } from '../ui/Field';
import {
  BUDGET_FIELD_AMOUNT,
  BUDGET_FIELD_CATEGORY,
  BUDGET_FIELD_DATE,
  BUDGET_FIELD_DESCRIPTION,
  BUDGET_FIELD_RECEIPT_URL,
  BUDGET_SUBMIT_CREATE,
  COMMON_CANCEL,
} from '../../constants/copy';
import { BUDGET_CATEGORY_LABELS, BUDGET_CATEGORY_OPTIONS } from '../../constants/budgetCategories';
import { SPACING } from '../../constants/design';
import type { BudgetCategory } from '../../types/domain/budget';

export interface BudgetEntryFormValues {
  category: BudgetCategory;
  amountSar: string;
  date: string;
  description: string;
  receiptUrl: string;
}

interface Props {
  defaultDate: string;
  submitting: boolean;
  onCancel: () => void;
  onSubmit: (values: BudgetEntryFormValues) => void;
}

export function BudgetEntryForm({
  defaultDate,
  submitting,
  onCancel,
  onSubmit,
}: Props): JSX.Element {
  const [values, setValues] = useState<BudgetEntryFormValues>({
    category: 'general_marketing',
    amountSar: '',
    date: defaultDate,
    description: '',
    receiptUrl: '',
  });

  const handle = (e: FormEvent<HTMLFormElement>): void => {
    e.preventDefault();
    onSubmit(values);
  };

  return (
    <form onSubmit={handle}>
      <Field label={BUDGET_FIELD_DATE}>
        <input
          style={INPUT_STYLE}
          type="date"
          required
          value={values.date}
          onChange={(e) => setValues({ ...values, date: e.target.value })}
        />
      </Field>
      <Field label={BUDGET_FIELD_CATEGORY}>
        <select
          style={SELECT_STYLE}
          value={values.category}
          onChange={(e) => setValues({ ...values, category: e.target.value as BudgetCategory })}
        >
          {BUDGET_CATEGORY_OPTIONS.map((c) => (
            <option key={c} value={c}>
              {BUDGET_CATEGORY_LABELS[c]}
            </option>
          ))}
        </select>
      </Field>
      <Field label={BUDGET_FIELD_AMOUNT}>
        <input
          style={INPUT_STYLE}
          type="number"
          min={0}
          step="1"
          required
          value={values.amountSar}
          onChange={(e) => setValues({ ...values, amountSar: e.target.value })}
        />
      </Field>
      <Field label={BUDGET_FIELD_DESCRIPTION}>
        <textarea
          style={TEXTAREA_STYLE}
          rows={2}
          maxLength={2000}
          value={values.description}
          onChange={(e) => setValues({ ...values, description: e.target.value })}
        />
      </Field>
      <Field label={BUDGET_FIELD_RECEIPT_URL}>
        <input
          style={INPUT_STYLE}
          type="url"
          placeholder="https://"
          value={values.receiptUrl}
          onChange={(e) => setValues({ ...values, receiptUrl: e.target.value })}
        />
      </Field>
      <div style={{ display: 'flex', justifyContent: 'flex-end', gap: SPACING.sm }}>
        <Button type="button" variant="ghost" onClick={onCancel} disabled={submitting}>
          {COMMON_CANCEL}
        </Button>
        <Button type="submit" variant="primary" disabled={submitting}>
          {BUDGET_SUBMIT_CREATE}
        </Button>
      </div>
    </form>
  );
}
