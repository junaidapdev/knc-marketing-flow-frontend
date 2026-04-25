import { useEffect, useState, type CSSProperties, type FormEvent } from 'react';
import { AppShell } from '../components/layout/AppShell';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { Field, INPUT_STYLE } from '../components/ui/Field';
import { Pill } from '../components/ui/Pill';
import {
  SETTINGS_CLAUDE_KEY_HELP,
  SETTINGS_CLAUDE_KEY_LABEL,
  SETTINGS_CLAUDE_KEY_PLACEHOLDER,
  SETTINGS_GENERATE_SCRIPT,
  SETTINGS_GENERATE_SCRIPT_TOOLTIP,
  SETTINGS_SAVE,
  SETTINGS_SAVED,
  SETTINGS_SECTION_AI,
  SETTINGS_SECTION_API,
  SETTINGS_TITLE,
} from '../constants/copy';
import { COLORS, FONTS, FONT_SIZE, SPACING } from '../constants/design';
import { useSettings, useUpdateSettings } from '../hooks/useSettings';

const SAVED_TOAST_MS = 2000;

const titleStyle: CSSProperties = {
  fontFamily: FONTS.display,
  fontSize: FONT_SIZE.display,
  letterSpacing: '0.04em',
  marginBottom: SPACING.md,
};

const sectionTitleStyle: CSSProperties = {
  fontFamily: FONTS.display,
  fontSize: FONT_SIZE.sm,
  letterSpacing: '0.08em',
  textTransform: 'uppercase',
  color: COLORS.textMuted,
  marginBottom: SPACING.sm,
};

const helpStyle: CSSProperties = {
  fontFamily: FONTS.body,
  fontSize: FONT_SIZE.xs,
  color: COLORS.textMuted,
  marginBottom: SPACING.md,
};

const rowStyle: CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  gap: SPACING.md,
  marginBottom: SPACING.md,
};

const cardStackStyle: CSSProperties = {
  display: 'flex',
  flexDirection: 'column',
  gap: SPACING.lg,
};

export default function SettingsPage(): JSX.Element {
  const settingsQuery = useSettings();
  const updateMutation = useUpdateSettings();
  const [keyInput, setKeyInput] = useState('');
  const [justSaved, setJustSaved] = useState(false);

  // Clear the input once settings load so we don't show the placeholder
  // stored value (which the backend never returns anyway).
  useEffect(() => {
    if (settingsQuery.data) setKeyInput('');
  }, [settingsQuery.data]);

  const handleSubmit = (e: FormEvent<HTMLFormElement>): void => {
    e.preventDefault();
    const trimmed = keyInput.trim();
    updateMutation.mutate(
      { claudeApiKey: trimmed === '' ? null : trimmed },
      {
        onSuccess: () => {
          setKeyInput('');
          setJustSaved(true);
          window.setTimeout(() => setJustSaved(false), SAVED_TOAST_MS);
        },
      },
    );
  };

  const hasKey = settingsQuery.data?.claudeApiKeySet === true;

  return (
    <AppShell>
      <h1 style={titleStyle}>{SETTINGS_TITLE}</h1>

      <div style={cardStackStyle}>
        <Card>
          <div style={sectionTitleStyle}>{SETTINGS_SECTION_API}</div>

          <div style={rowStyle}>
            <span style={{ fontFamily: FONTS.body, fontSize: FONT_SIZE.sm }}>Current key:</span>
            {hasKey ? <Pill tone="success">Configured</Pill> : <Pill tone="neutral">Not set</Pill>}
          </div>

          <p style={helpStyle}>{SETTINGS_CLAUDE_KEY_HELP}</p>

          <form onSubmit={handleSubmit}>
            <Field label={SETTINGS_CLAUDE_KEY_LABEL}>
              <input
                style={INPUT_STYLE}
                type="password"
                placeholder={SETTINGS_CLAUDE_KEY_PLACEHOLDER}
                value={keyInput}
                onChange={(e) => setKeyInput(e.target.value)}
                autoComplete="off"
              />
            </Field>
            <div style={{ display: 'flex', alignItems: 'center', gap: SPACING.md }}>
              <Button type="submit" variant="primary" disabled={updateMutation.isPending}>
                {SETTINGS_SAVE}
              </Button>
              {justSaved ? <Pill tone="success">{SETTINGS_SAVED}</Pill> : null}
            </div>
          </form>
        </Card>

        <Card>
          <div style={sectionTitleStyle}>{SETTINGS_SECTION_AI}</div>
          <div style={rowStyle}>
            <Button
              variant="primary"
              disabled
              title={SETTINGS_GENERATE_SCRIPT_TOOLTIP}
              aria-disabled="true"
            >
              {SETTINGS_GENERATE_SCRIPT}
            </Button>
            <Pill tone="neutral">{SETTINGS_GENERATE_SCRIPT_TOOLTIP}</Pill>
          </div>
        </Card>
      </div>
    </AppShell>
  );
}
