import { useMemo, useState, type CSSProperties } from 'react';
import { AppShell } from '../components/layout/AppShell';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { Modal } from '../components/ui/Modal';
import { Pill } from '../components/ui/Pill';
import { SELECT_STYLE } from '../components/ui/Field';
import { OfferForm, type OfferFormValues } from '../components/offers/OfferForm';
import {
  OFFERS_COL_BRAND,
  OFFERS_COL_DATES,
  OFFERS_COL_NAME,
  OFFERS_COL_PLAN,
  OFFERS_COL_STATUS,
  OFFERS_COL_TYPE,
  OFFERS_DELETE_CONFIRM,
  OFFERS_EMPTY,
  OFFERS_FILTER_ALL,
  OFFERS_FILTER_BRAND,
  OFFERS_FILTER_PLAN,
  OFFERS_FILTER_STATUS,
  OFFERS_NEW_BUTTON,
  OFFERS_TITLE,
  OFFER_DIALOG_ADD,
  OFFER_DIALOG_EDIT,
  OFFER_NO_PLAN,
  SAR_SUFFIX,
} from '../constants/copy';
import {
  OFFER_STATUS_LABELS,
  OFFER_STATUS_OPTIONS,
  OFFER_TYPE_LABELS,
} from '../constants/offerTypes';
import { COLORS, FONTS, FONT_SIZE, SPACING } from '../constants/design';
import { useBrands } from '../hooks/useBrands';
import {
  useCreateOffer,
  useDeleteOffer,
  useOffers,
  useUpdateOffer,
  type OfferFilters,
} from '../hooks/useOffers';
import { usePlans } from '../hooks/usePlans';
import type { Offer, OfferStatus } from '../types/domain/offer';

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
  flexWrap: 'wrap',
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
};

const dateStyle: CSSProperties = { ...tdStyle, fontFamily: FONTS.mono };

const emptyStyle: CSSProperties = {
  fontFamily: FONTS.body,
  fontSize: FONT_SIZE.sm,
  color: COLORS.textMuted,
};

const nameLinkStyle: CSSProperties = {
  background: 'transparent',
  border: 'none',
  padding: 0,
  color: COLORS.text,
  fontFamily: FONTS.body,
  fontSize: FONT_SIZE.sm,
  cursor: 'pointer',
  textAlign: 'left',
  textDecoration: 'underline',
};

function statusTone(status: OfferStatus): 'success' | 'warning' | 'neutral' {
  if (status === 'live') return 'success';
  if (status === 'planned') return 'warning';
  return 'neutral';
}

function monthLabel(month: number, year: number): string {
  const d = new Date(Date.UTC(year, month - 1, 1));
  return d.toLocaleDateString('en-US', { month: 'short', year: 'numeric', timeZone: 'UTC' });
}

export default function OffersPage(): JSX.Element {
  const [filters, setFilters] = useState<OfferFilters>({});
  const [creating, setCreating] = useState(false);
  const [editing, setEditing] = useState<Offer | null>(null);

  const offersQuery = useOffers(filters);
  const plansQuery = usePlans();
  const brandsQuery = useBrands();
  const createMutation = useCreateOffer();
  const updateMutation = useUpdateOffer();
  const deleteMutation = useDeleteOffer();

  const brands = useMemo(() => brandsQuery.data ?? [], [brandsQuery.data]);
  const plans = useMemo(() => plansQuery.data ?? [], [plansQuery.data]);
  const offers = offersQuery.data ?? [];

  const brandsById = useMemo(() => new Map(brands.map((b) => [b.id, b])), [brands]);
  const plansById = useMemo(() => new Map(plans.map((p) => [p.id, p])), [plans]);

  const openCreate = (): void => setCreating(true);
  const closeCreate = (): void => setCreating(false);
  const closeEdit = (): void => setEditing(null);

  const parseBudget = (raw: string): number | null => (raw.trim() === '' ? null : Number(raw));

  const handleCreate = (v: OfferFormValues): void => {
    if (!v.planId || !v.brandId) return;
    createMutation.mutate(
      {
        planId: v.planId,
        brandId: v.brandId,
        name: v.name,
        type: v.type,
        branchIds: [],
        startDate: v.startDate,
        endDate: v.endDate,
        budgetAmount: parseBudget(v.budgetAmount),
        productsText: v.productsText || null,
        mechanicText: v.mechanicText || null,
      },
      { onSuccess: closeCreate },
    );
  };

  const handleUpdate = (v: OfferFormValues): void => {
    if (!editing) return;
    updateMutation.mutate(
      {
        id: editing.id,
        patch: {
          brandId: v.brandId,
          name: v.name,
          type: v.type,
          branchIds: editing.branchIds,
          startDate: v.startDate,
          endDate: v.endDate,
          budgetAmount: parseBudget(v.budgetAmount),
          productsText: v.productsText || null,
          mechanicText: v.mechanicText || null,
          status: v.status,
        },
      },
      { onSuccess: closeEdit },
    );
  };

  const handleDelete = (offer: Offer): void => {
    // eslint-disable-next-line no-alert
    if (!window.confirm(OFFERS_DELETE_CONFIRM)) return;
    deleteMutation.mutate(offer.id);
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
        <h1 style={titleStyle}>{OFFERS_TITLE}</h1>
        <Button
          variant="primary"
          onClick={openCreate}
          disabled={plans.length === 0}
          title={plans.length === 0 ? OFFER_NO_PLAN : undefined}
        >
          {OFFERS_NEW_BUTTON}
        </Button>
      </div>

      <div style={toolbarStyle}>
        <label style={filterLabelStyle}>
          <span>{OFFERS_FILTER_PLAN}</span>
          <select
            style={SELECT_STYLE}
            value={filters.planId ?? ''}
            onChange={(e) => setFilters((f) => ({ ...f, planId: e.target.value || undefined }))}
            aria-label={OFFERS_FILTER_PLAN}
          >
            <option value="">{OFFERS_FILTER_ALL}</option>
            {plans.map((p) => (
              <option key={p.id} value={p.id}>
                {monthLabel(p.month, p.year)}
              </option>
            ))}
          </select>
        </label>

        <label style={filterLabelStyle}>
          <span>{OFFERS_FILTER_BRAND}</span>
          <select
            style={SELECT_STYLE}
            value={filters.brandId ?? ''}
            onChange={(e) => setFilters((f) => ({ ...f, brandId: e.target.value || undefined }))}
            aria-label={OFFERS_FILTER_BRAND}
          >
            <option value="">{OFFERS_FILTER_ALL}</option>
            {brands.map((b) => (
              <option key={b.id} value={b.id}>
                {b.name}
              </option>
            ))}
          </select>
        </label>

        <label style={filterLabelStyle}>
          <span>{OFFERS_FILTER_STATUS}</span>
          <select
            style={SELECT_STYLE}
            value={filters.status ?? ''}
            onChange={(e) =>
              setFilters((f) => ({
                ...f,
                status: (e.target.value as OfferStatus) || undefined,
              }))
            }
            aria-label={OFFERS_FILTER_STATUS}
          >
            <option value="">{OFFERS_FILTER_ALL}</option>
            {OFFER_STATUS_OPTIONS.map((s) => (
              <option key={s} value={s}>
                {OFFER_STATUS_LABELS[s]}
              </option>
            ))}
          </select>
        </label>
      </div>

      {offers.length === 0 ? (
        <Card>
          <span style={emptyStyle}>{OFFERS_EMPTY}</span>
        </Card>
      ) : (
        <Card style={{ padding: 0, overflow: 'hidden' }}>
          <table style={tableStyle}>
            <thead>
              <tr>
                <th style={thStyle}>{OFFERS_COL_NAME}</th>
                <th style={thStyle}>{OFFERS_COL_TYPE}</th>
                <th style={thStyle}>{OFFERS_COL_BRAND}</th>
                <th style={thStyle}>{OFFERS_COL_PLAN}</th>
                <th style={thStyle}>{OFFERS_COL_DATES}</th>
                <th style={thStyle}>{OFFERS_COL_STATUS}</th>
                <th style={thStyle} />
              </tr>
            </thead>
            <tbody>
              {offers.map((offer) => {
                const plan = plansById.get(offer.planId);
                const brand = brandsById.get(offer.brandId);
                return (
                  <tr key={offer.id}>
                    <td style={tdStyle}>
                      <button type="button" onClick={() => setEditing(offer)} style={nameLinkStyle}>
                        {offer.name}
                      </button>
                      {offer.budgetAmount !== null ? (
                        <span
                          style={{
                            fontFamily: FONTS.mono,
                            color: COLORS.textMuted,
                            fontSize: FONT_SIZE.xs,
                            marginLeft: SPACING.sm,
                          }}
                        >
                          {offer.budgetAmount} {SAR_SUFFIX}
                        </span>
                      ) : null}
                    </td>
                    <td style={tdStyle}>{OFFER_TYPE_LABELS[offer.type]}</td>
                    <td style={tdStyle}>{brand?.name ?? '—'}</td>
                    <td style={tdStyle}>{plan ? monthLabel(plan.month, plan.year) : '—'}</td>
                    <td style={dateStyle}>
                      {offer.startDate} → {offer.endDate}
                    </td>
                    <td style={tdStyle}>
                      <Pill tone={statusTone(offer.status)}>
                        {OFFER_STATUS_LABELS[offer.status]}
                      </Pill>
                    </td>
                    <td style={tdStyle}>
                      <Button variant="ghost" onClick={() => handleDelete(offer)}>
                        Delete
                      </Button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </Card>
      )}

      <Modal isOpen={creating} onClose={closeCreate} title={OFFER_DIALOG_ADD}>
        <OfferForm
          plans={plans}
          brands={brands}
          submitting={createMutation.isPending}
          onCancel={closeCreate}
          onSubmit={handleCreate}
        />
      </Modal>

      <Modal isOpen={editing !== null} onClose={closeEdit} title={OFFER_DIALOG_EDIT}>
        {editing ? (
          <OfferForm
            existing={editing}
            plans={plans}
            brands={brands}
            submitting={updateMutation.isPending}
            onCancel={closeEdit}
            onSubmit={handleUpdate}
          />
        ) : null}
      </Modal>
    </AppShell>
  );
}
