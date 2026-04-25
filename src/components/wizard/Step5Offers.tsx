import type { CSSProperties } from 'react';
import { Button } from '../ui/Button';
import { Card } from '../ui/Card';
import { Field, INPUT_STYLE, SELECT_STYLE } from '../ui/Field';
import { COLORS, FONTS, FONT_SIZE, SPACING } from '../../constants/design';
import {
  COMMON_ADD_ANOTHER,
  COMMON_REMOVE,
  WIZARD_OFFER_BRANDS_LABEL,
  WIZARD_OFFER_END_LABEL,
  WIZARD_OFFER_NAME_LABEL,
  WIZARD_OFFER_START_LABEL,
  WIZARD_OFFER_TYPE_LABEL,
  WIZARD_STEP5_BLURB,
  WIZARD_STEP5_TITLE,
} from '../../constants/copy';
import type { Brand } from '../../types/domain/brand';
import type { WizardOfferDraft, WizardOfferType } from './wizardState';
import { isoDate, lastDayOfMonth, OFFER_TYPES } from './wizardState';

interface Props {
  month: number;
  year: number;
  brands: Brand[];
  offers: WizardOfferDraft[];
  onChange: (next: WizardOfferDraft[]) => void;
}

function emptyOffer(brands: Brand[], month: number, year: number): WizardOfferDraft {
  const start = isoDate(year, month, 1);
  const end = isoDate(year, month, lastDayOfMonth(year, month));
  return {
    brandId: brands[0]?.id ?? '',
    name: '',
    type: 'bundle',
    branchIds: [],
    startDate: start,
    endDate: end,
  };
}

const cardStyle: CSSProperties = { marginBottom: SPACING.md };
const rowHeaderStyle: CSSProperties = {
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'center',
  marginBottom: SPACING.sm,
  fontFamily: FONTS.display,
  fontSize: FONT_SIZE.xs,
  letterSpacing: '0.06em',
  textTransform: 'uppercase',
  color: COLORS.textMuted,
};

export function Step5Offers({ month, year, brands, offers, onChange }: Props): JSX.Element {
  const updateOffer = (idx: number, patch: Partial<WizardOfferDraft>): void => {
    const next = offers.map((o, i) => (i === idx ? { ...o, ...patch } : o));
    onChange(next);
  };
  const removeOffer = (idx: number): void => {
    onChange(offers.filter((_, i) => i !== idx));
  };
  const addOffer = (): void => {
    onChange([...offers, emptyOffer(brands, month, year)]);
  };

  return (
    <div>
      <h2 style={{ marginTop: 0 }}>{WIZARD_STEP5_TITLE}</h2>
      <p>{WIZARD_STEP5_BLURB}</p>

      {offers.map((offer, idx) => (
        <Card key={idx} style={cardStyle}>
          <div style={rowHeaderStyle}>
            <span>Offer {idx + 1}</span>
            <Button variant="ghost" onClick={() => removeOffer(idx)}>
              {COMMON_REMOVE}
            </Button>
          </div>
          <Field label={WIZARD_OFFER_NAME_LABEL}>
            <input
              style={INPUT_STYLE}
              type="text"
              value={offer.name}
              onChange={(e) => updateOffer(idx, { name: e.target.value })}
            />
          </Field>
          <Field label={WIZARD_OFFER_TYPE_LABEL}>
            <select
              style={SELECT_STYLE}
              value={offer.type}
              onChange={(e) => updateOffer(idx, { type: e.target.value as WizardOfferType })}
            >
              {OFFER_TYPES.map((t) => (
                <option key={t} value={t}>
                  {t.replace('_', ' ')}
                </option>
              ))}
            </select>
          </Field>
          <Field label={WIZARD_OFFER_BRANDS_LABEL}>
            <select
              style={SELECT_STYLE}
              value={offer.brandId}
              onChange={(e) => updateOffer(idx, { brandId: e.target.value })}
            >
              {brands.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.name}
                </option>
              ))}
            </select>
          </Field>
          <div style={{ display: 'flex', gap: SPACING.md }}>
            <div style={{ flex: 1 }}>
              <Field label={WIZARD_OFFER_START_LABEL}>
                <input
                  style={INPUT_STYLE}
                  type="date"
                  value={offer.startDate}
                  onChange={(e) => updateOffer(idx, { startDate: e.target.value })}
                />
              </Field>
            </div>
            <div style={{ flex: 1 }}>
              <Field label={WIZARD_OFFER_END_LABEL}>
                <input
                  style={INPUT_STYLE}
                  type="date"
                  value={offer.endDate}
                  onChange={(e) => updateOffer(idx, { endDate: e.target.value })}
                />
              </Field>
            </div>
          </div>
        </Card>
      ))}

      <Button variant="secondary" onClick={addOffer}>
        {COMMON_ADD_ANOTHER}
      </Button>
    </div>
  );
}
