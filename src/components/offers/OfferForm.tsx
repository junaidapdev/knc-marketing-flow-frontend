import { useMemo, useState, type FormEvent } from 'react';
import { Button } from '../ui/Button';
import { Field, INPUT_STYLE, SELECT_STYLE, TEXTAREA_STYLE } from '../ui/Field';
import {
  COMMON_CANCEL,
  OFFER_FIELD_BRAND,
  OFFER_FIELD_BUDGET,
  OFFER_FIELD_END,
  OFFER_FIELD_MECHANIC,
  OFFER_FIELD_NAME,
  OFFER_FIELD_PLAN,
  OFFER_FIELD_PRODUCTS,
  OFFER_FIELD_START,
  OFFER_FIELD_STATUS,
  OFFER_FIELD_TYPE,
  OFFER_SUBMIT_CREATE,
  OFFER_SUBMIT_UPDATE,
} from '../../constants/copy';
import {
  OFFER_STATUS_LABELS,
  OFFER_STATUS_OPTIONS,
  OFFER_TYPE_LABELS,
  OFFER_TYPE_OPTIONS,
} from '../../constants/offerTypes';
import { SPACING } from '../../constants/design';
import type { Brand } from '../../types/domain/brand';
import type { Offer, OfferStatus, OfferType } from '../../types/domain/offer';
import type { Plan } from '../../types/domain/plan';

interface OfferFormValues {
  planId: string;
  brandId: string;
  name: string;
  type: OfferType;
  startDate: string;
  endDate: string;
  budgetAmount: string;
  productsText: string;
  mechanicText: string;
  status: OfferStatus;
}

interface Props {
  existing?: Offer;
  plans: Plan[];
  brands: Brand[];
  submitting: boolean;
  onCancel: () => void;
  onSubmit: (values: OfferFormValues) => void;
}

function monthLabel(p: Plan): string {
  const d = new Date(Date.UTC(p.year, p.month - 1, 1));
  return d.toLocaleDateString('en-US', { month: 'long', year: 'numeric', timeZone: 'UTC' });
}

function initial(existing: Offer | undefined, plans: Plan[], brands: Brand[]): OfferFormValues {
  if (existing) {
    return {
      planId: existing.planId,
      brandId: existing.brandId,
      name: existing.name,
      type: existing.type,
      startDate: existing.startDate,
      endDate: existing.endDate,
      budgetAmount: existing.budgetAmount === null ? '' : String(existing.budgetAmount),
      productsText: existing.productsText ?? '',
      mechanicText: existing.mechanicText ?? '',
      status: existing.status,
    };
  }
  return {
    planId: plans[0]?.id ?? '',
    brandId: brands[0]?.id ?? '',
    name: '',
    type: 'bundle',
    startDate: '',
    endDate: '',
    budgetAmount: '',
    productsText: '',
    mechanicText: '',
    status: 'planned',
  };
}

export function OfferForm({
  existing,
  plans,
  brands,
  submitting,
  onCancel,
  onSubmit,
}: Props): JSX.Element {
  const [values, setValues] = useState<OfferFormValues>(() => initial(existing, plans, brands));

  const sortedPlans = useMemo(
    () => [...plans].sort((a, b) => (a.year === b.year ? b.month - a.month : b.year - a.year)),
    [plans],
  );

  const handle = (e: FormEvent<HTMLFormElement>): void => {
    e.preventDefault();
    onSubmit(values);
  };

  const isEdit = Boolean(existing);

  return (
    <form onSubmit={handle}>
      {!isEdit ? (
        <Field label={OFFER_FIELD_PLAN}>
          <select
            style={SELECT_STYLE}
            value={values.planId}
            onChange={(e) => setValues({ ...values, planId: e.target.value })}
            required
          >
            {sortedPlans.map((p) => (
              <option key={p.id} value={p.id}>
                {monthLabel(p)} ({p.status})
              </option>
            ))}
          </select>
        </Field>
      ) : null}

      <Field label={OFFER_FIELD_BRAND}>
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

      <Field label={OFFER_FIELD_NAME}>
        <input
          style={INPUT_STYLE}
          type="text"
          required
          maxLength={200}
          value={values.name}
          onChange={(e) => setValues({ ...values, name: e.target.value })}
        />
      </Field>

      <Field label={OFFER_FIELD_TYPE}>
        <select
          style={SELECT_STYLE}
          value={values.type}
          onChange={(e) => setValues({ ...values, type: e.target.value as OfferType })}
        >
          {OFFER_TYPE_OPTIONS.map((t) => (
            <option key={t} value={t}>
              {OFFER_TYPE_LABELS[t]}
            </option>
          ))}
        </select>
      </Field>

      <div style={{ display: 'flex', gap: SPACING.md }}>
        <div style={{ flex: 1 }}>
          <Field label={OFFER_FIELD_START}>
            <input
              style={INPUT_STYLE}
              type="date"
              required
              value={values.startDate}
              onChange={(e) => setValues({ ...values, startDate: e.target.value })}
            />
          </Field>
        </div>
        <div style={{ flex: 1 }}>
          <Field label={OFFER_FIELD_END}>
            <input
              style={INPUT_STYLE}
              type="date"
              required
              value={values.endDate}
              onChange={(e) => setValues({ ...values, endDate: e.target.value })}
            />
          </Field>
        </div>
      </div>

      <Field label={OFFER_FIELD_BUDGET}>
        <input
          style={INPUT_STYLE}
          type="number"
          min={0}
          step="1"
          value={values.budgetAmount}
          onChange={(e) => setValues({ ...values, budgetAmount: e.target.value })}
        />
      </Field>

      <Field label={OFFER_FIELD_PRODUCTS}>
        <textarea
          style={TEXTAREA_STYLE}
          rows={2}
          value={values.productsText}
          onChange={(e) => setValues({ ...values, productsText: e.target.value })}
        />
      </Field>

      <Field label={OFFER_FIELD_MECHANIC}>
        <textarea
          style={TEXTAREA_STYLE}
          rows={2}
          value={values.mechanicText}
          onChange={(e) => setValues({ ...values, mechanicText: e.target.value })}
        />
      </Field>

      {isEdit ? (
        <Field label={OFFER_FIELD_STATUS}>
          <select
            style={SELECT_STYLE}
            value={values.status}
            onChange={(e) => setValues({ ...values, status: e.target.value as OfferStatus })}
          >
            {OFFER_STATUS_OPTIONS.map((s) => (
              <option key={s} value={s}>
                {OFFER_STATUS_LABELS[s]}
              </option>
            ))}
          </select>
        </Field>
      ) : null}

      <div style={{ display: 'flex', justifyContent: 'flex-end', gap: SPACING.sm }}>
        <Button type="button" variant="ghost" onClick={onCancel} disabled={submitting}>
          {COMMON_CANCEL}
        </Button>
        <Button type="submit" variant="primary" disabled={submitting}>
          {isEdit ? OFFER_SUBMIT_UPDATE : OFFER_SUBMIT_CREATE}
        </Button>
      </div>
    </form>
  );
}

export type { OfferFormValues };
