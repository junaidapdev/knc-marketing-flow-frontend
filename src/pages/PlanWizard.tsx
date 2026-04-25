import { useCallback, useState, type CSSProperties } from 'react';
import { useNavigate } from 'react-router-dom';
import { AppShell } from '../components/layout/AppShell';
import { Card } from '../components/ui/Card';
import { Step1Month } from '../components/wizard/Step1Month';
import { Step2Budget } from '../components/wizard/Step2Budget';
import { Step3Templates } from '../components/wizard/Step3Templates';
import { Step4SalaryWeek } from '../components/wizard/Step4SalaryWeek';
import { Step5Offers } from '../components/wizard/Step5Offers';
import { Step6ShopActivities } from '../components/wizard/Step6ShopActivities';
import { Step7Review } from '../components/wizard/Step7Review';
import { StepNav } from '../components/wizard/StepNav';
import {
  defaultWizardState,
  TOTAL_STEPS,
  type WizardState,
} from '../components/wizard/wizardState';
import { WIZARD_TITLE } from '../constants/copy';
import { ROUTES } from '../constants/routes';
import { FONTS, FONT_SIZE, SPACING } from '../constants/design';
import { useBrands } from '../hooks/useBrands';
import { useBranches } from '../hooks/useBranches';
import { useLocalStorageState } from '../hooks/useLocalStorageState';
import {
  useSubmitWizard,
  type WizardOfferInput,
  type WizardShopActivityInput,
} from '../hooks/useSubmitWizard';
import { useTemplates } from '../hooks/useTemplates';

const DRAFT_KEY = 'mf.wizard.draft.v1';

const titleStyle: CSSProperties = {
  fontFamily: FONTS.display,
  fontSize: FONT_SIZE.display,
  letterSpacing: '0.04em',
  marginBottom: SPACING.md,
};

export default function PlanWizardPage(): JSX.Element {
  const navigate = useNavigate();
  const [state, setState, clearDraft] = useLocalStorageState<WizardState>(
    DRAFT_KEY,
    defaultWizardState(),
  );
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const templatesQuery = useTemplates();
  const brandsQuery = useBrands();
  const kayanBrand = (brandsQuery.data ?? []).find((b) => b.name === 'Kayan Sweets');
  const branchesQuery = useBranches({ brandId: kayanBrand?.id });

  const submitMutation = useSubmitWizard();

  const setStep = (step: number): void => {
    setState((prev) => ({ ...prev, step }));
  };
  const goNext = (): void => setStep(Math.min(TOTAL_STEPS, state.step + 1));
  const goBack = (): void => setStep(Math.max(1, state.step - 1));

  const brands = brandsQuery.data ?? [];
  const branches = branchesQuery.data ?? [];

  const buildOffersForSubmit = (): WizardOfferInput[] =>
    [...state.offers, ...(state.salary ? [state.salary] : [])]
      .filter((o) => o.name.trim().length > 0 && o.brandId && o.startDate && o.endDate)
      .map((o) => ({
        brandId: o.brandId,
        name: o.name.trim(),
        type: o.type,
        branchIds: o.branchIds,
        startDate: o.startDate,
        endDate: o.endDate,
      }));

  const buildActivitiesForSubmit = (): WizardShopActivityInput[] =>
    state.shopActivities.map((a) => ({
      branchId: a.branchId,
      weekOf: a.weekOf,
      type: a.type,
    }));

  const submit = useCallback(
    (status: 'draft' | 'published') => {
      setErrorMessage(null);
      submitMutation.mutate(
        {
          month: state.month,
          year: state.year,
          budgetCeiling: state.budgetCeiling,
          applyTemplateIds: state.applyTemplateIds,
          offers: buildOffersForSubmit(),
          shopActivities: buildActivitiesForSubmit(),
          status,
        },
        {
          onSuccess: () => {
            clearDraft();
            navigate(ROUTES.CALENDAR);
          },
          onError: (err) => {
            setErrorMessage(err instanceof Error ? err.message : 'unknown');
          },
        },
      );
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [state],
  );

  return (
    <AppShell>
      <h1 style={titleStyle}>{WIZARD_TITLE}</h1>

      <Card>
        {state.step === 1 ? (
          <Step1Month
            month={state.month}
            year={state.year}
            onChange={({ month, year }) => setState((prev) => ({ ...prev, month, year }))}
          />
        ) : null}

        {state.step === 2 ? (
          <Step2Budget
            value={state.budgetCeiling}
            onChange={(v) => setState((prev) => ({ ...prev, budgetCeiling: v }))}
          />
        ) : null}

        {state.step === 3 ? (
          <Step3Templates
            templates={templatesQuery.data}
            isLoading={templatesQuery.isLoading}
            month={state.month}
            year={state.year}
            selectedIds={state.applyTemplateIds}
            onToggle={(id) =>
              setState((prev) => ({
                ...prev,
                applyTemplateIds: prev.applyTemplateIds.includes(id)
                  ? prev.applyTemplateIds.filter((x) => x !== id)
                  : [...prev.applyTemplateIds, id],
              }))
            }
          />
        ) : null}

        {state.step === 4 ? (
          <Step4SalaryWeek
            month={state.month}
            year={state.year}
            brands={brands}
            value={state.salary}
            onChange={(v) => setState((prev) => ({ ...prev, salary: v }))}
          />
        ) : null}

        {state.step === 5 ? (
          <Step5Offers
            month={state.month}
            year={state.year}
            brands={brands}
            offers={state.offers}
            onChange={(v) => setState((prev) => ({ ...prev, offers: v }))}
          />
        ) : null}

        {state.step === 6 ? (
          <Step6ShopActivities
            month={state.month}
            year={state.year}
            branches={branches}
            value={state.shopActivities}
            onChange={(v) => setState((prev) => ({ ...prev, shopActivities: v }))}
          />
        ) : null}

        {state.step === 7 ? (
          <Step7Review
            state={state}
            templates={templatesQuery.data}
            submitting={submitMutation.isPending}
            errorMessage={errorMessage}
            onDraft={() => submit('draft')}
            onPublish={() => submit('published')}
          />
        ) : null}

        {state.step < TOTAL_STEPS ? (
          <StepNav
            step={state.step}
            total={TOTAL_STEPS}
            onBack={goBack}
            onNext={goNext}
            onSkip={goNext}
          />
        ) : (
          <StepNav
            step={state.step}
            total={TOTAL_STEPS}
            onBack={goBack}
            onNext={() => {
              /* review step owns its own action buttons */
            }}
            onSkip={goNext}
            hideNext
            hideSkip
          />
        )}
      </Card>
    </AppShell>
  );
}
