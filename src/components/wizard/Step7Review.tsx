import type { CSSProperties } from 'react';
import { Card } from '../ui/Card';
import { Button } from '../ui/Button';
import { COLORS, FONTS, FONT_SIZE, SPACING } from '../../constants/design';
import {
  SAR_SUFFIX,
  WIZARD_PUBLISH,
  WIZARD_SAVE_DRAFT,
  WIZARD_STEP7_BLURB,
  WIZARD_STEP7_TITLE,
  WIZARD_SUBMITTING,
  WIZARD_SUBMIT_ERROR,
  WIZARD_SUMMARY_ACTIVITIES,
  WIZARD_SUMMARY_BUDGET,
  WIZARD_SUMMARY_OFFERS,
  WIZARD_SUMMARY_TEMPLATES,
} from '../../constants/copy';
import type { RecurringTemplate } from '../../types/domain/recurringTemplate';
import { MONTH_NAMES, type WizardState } from './wizardState';

interface Props {
  state: WizardState;
  templates: RecurringTemplate[] | undefined;
  submitting: boolean;
  errorMessage: string | null;
  onDraft: () => void;
  onPublish: () => void;
}

const summaryRow: CSSProperties = {
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'baseline',
  padding: `${SPACING.sm} 0`,
  borderBottom: `1px solid ${COLORS.border}`,
  fontFamily: FONTS.body,
  fontSize: FONT_SIZE.sm,
};

const labelStyle: CSSProperties = {
  color: COLORS.textMuted,
  textTransform: 'uppercase',
  letterSpacing: '0.06em',
  fontSize: FONT_SIZE.xs,
};

const valueStyle: CSSProperties = {
  fontFamily: FONTS.mono,
};

const monthStyle: CSSProperties = {
  fontFamily: FONTS.display,
  fontSize: FONT_SIZE.xxl,
  letterSpacing: '0.04em',
  marginBottom: SPACING.md,
};

const errStyle: CSSProperties = {
  color: COLORS.error,
  fontFamily: FONTS.body,
  fontSize: FONT_SIZE.sm,
  marginTop: SPACING.sm,
};

export function Step7Review({
  state,
  templates,
  submitting,
  errorMessage,
  onDraft,
  onPublish,
}: Props): JSX.Element {
  const selectedTemplates = (templates ?? []).filter((t) => state.applyTemplateIds.includes(t.id));
  const totalOffers = state.offers.length + (state.salary ? 1 : 0);

  return (
    <div>
      <h2 style={{ marginTop: 0 }}>{WIZARD_STEP7_TITLE}</h2>
      <p>{WIZARD_STEP7_BLURB}</p>

      <Card>
        <div style={monthStyle}>
          {MONTH_NAMES[state.month - 1]} {state.year}
        </div>

        <div style={summaryRow}>
          <span style={labelStyle}>{WIZARD_SUMMARY_BUDGET}</span>
          <span style={valueStyle}>
            {state.budgetCeiling !== null ? `${state.budgetCeiling} ${SAR_SUFFIX}` : '—'}
          </span>
        </div>

        <div style={summaryRow}>
          <span style={labelStyle}>{WIZARD_SUMMARY_TEMPLATES}</span>
          <span style={valueStyle}>
            {selectedTemplates.length === 0 ? '—' : selectedTemplates.map((t) => t.name).join(', ')}
          </span>
        </div>

        <div style={summaryRow}>
          <span style={labelStyle}>{WIZARD_SUMMARY_OFFERS}</span>
          <span style={valueStyle}>{totalOffers}</span>
        </div>

        <div style={summaryRow}>
          <span style={labelStyle}>{WIZARD_SUMMARY_ACTIVITIES}</span>
          <span style={valueStyle}>{state.shopActivities.length}</span>
        </div>
      </Card>

      {errorMessage ? <div style={errStyle}>{WIZARD_SUBMIT_ERROR}</div> : null}

      <div
        style={{
          display: 'flex',
          justifyContent: 'flex-end',
          gap: SPACING.sm,
          marginTop: SPACING.lg,
        }}
      >
        <Button variant="secondary" onClick={onDraft} disabled={submitting}>
          {submitting ? WIZARD_SUBMITTING : WIZARD_SAVE_DRAFT}
        </Button>
        <Button variant="primary" onClick={onPublish} disabled={submitting}>
          {submitting ? WIZARD_SUBMITTING : WIZARD_PUBLISH}
        </Button>
      </div>
    </div>
  );
}
