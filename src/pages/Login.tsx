import { useEffect, useState, type CSSProperties, type FormEvent, type ReactNode } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import {
  LOGIN_EMAIL_LABEL,
  LOGIN_EMAIL_PLACEHOLDER,
  LOGIN_PASSWORD_LABEL,
  LOGIN_PASSWORD_PLACEHOLDER,
  LOGIN_SUBMIT,
  LOGIN_SUBMITTING,
  LOGIN_SUBTITLE,
  LOGIN_TITLE,
} from '../constants/copy';
import { APP_NAME, COLORS, FONTS, FONT_SIZE, ORG_NAME, SPACING } from '../constants/design';
import { ERRORS } from '../constants/errors';
import { ROUTES } from '../constants/routes';
import { useAuth } from '../hooks/useAuth';
import { ApiError } from '../lib/api';
import { logger } from '../lib/logger';

const pageStyle: CSSProperties = {
  minHeight: '100vh',
  background: COLORS.surface,
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  justifyContent: 'center',
  padding: SPACING.xl,
  gap: SPACING.xl,
};

const wordmarkWrapStyle: CSSProperties = {
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  gap: SPACING.xs,
};

const wordmarkStyle: CSSProperties = {
  fontFamily: FONTS.display,
  fontSize: FONT_SIZE.display,
  letterSpacing: '0.04em',
  lineHeight: 1,
  color: COLORS.text,
};

const accentUnderlineStyle: CSSProperties = {
  height: 3,
  width: 64,
  background: COLORS.accent,
  borderRadius: 2,
};

const orgStyle: CSSProperties = {
  fontFamily: FONTS.body,
  fontSize: FONT_SIZE.sm,
  color: COLORS.textMuted,
};

const cardStyle: CSSProperties = {
  width: '100%',
  maxWidth: 400,
};

const titleStyle: CSSProperties = {
  fontFamily: FONTS.display,
  fontSize: FONT_SIZE.xxl,
  marginBottom: SPACING.xs,
};

const subtitleStyle: CSSProperties = {
  fontFamily: FONTS.body,
  fontSize: FONT_SIZE.sm,
  color: COLORS.textMuted,
  marginBottom: SPACING.lg,
};

const formStyle: CSSProperties = {
  display: 'flex',
  flexDirection: 'column',
  gap: SPACING.md,
};

const fieldStyle: CSSProperties = {
  display: 'flex',
  flexDirection: 'column',
  gap: SPACING.xs,
};

const labelStyle: CSSProperties = {
  fontFamily: FONTS.body,
  fontSize: FONT_SIZE.xs,
  fontWeight: 600,
  color: COLORS.textMuted,
  textTransform: 'uppercase',
  letterSpacing: '0.06em',
};

const inputStyle: CSSProperties = {
  fontFamily: FONTS.body,
  fontSize: FONT_SIZE.base,
  padding: `${SPACING.sm} ${SPACING.md}`,
  border: `1px solid ${COLORS.border}`,
  borderRadius: 'var(--radius)',
  background: COLORS.bg,
  color: COLORS.text,
  outline: 'none',
};

const errorStyle: CSSProperties = {
  fontFamily: FONTS.body,
  fontSize: FONT_SIZE.sm,
  color: COLORS.error,
  marginTop: SPACING.xs,
};

const submitStyle: CSSProperties = {
  marginTop: SPACING.sm,
};

interface LocationState {
  from?: string;
}

function messageFor(err: unknown): string {
  if (err instanceof ApiError) return err.message;
  if (err instanceof Error && err.message) {
    // Supabase auth errors come through as plain Error instances.
    return /invalid login/i.test(err.message) ? ERRORS.UNAUTHORIZED.message : err.message;
  }
  return ERRORS.UNEXPECTED.message;
}

export function Login(): ReactNode {
  const { user, isLoading, signIn } = useAuth();
  const location = useLocation();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setError(null);
  }, [email, password]);

  if (isLoading) return null;
  if (user) {
    const from = (location.state as LocationState | null)?.from ?? ROUTES.HOME;
    return <Navigate to={from} replace />;
  }

  const handleSubmit = async (e: FormEvent<HTMLFormElement>): Promise<void> => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      await signIn(email.trim(), password);
    } catch (err) {
      logger.warn('sign-in failed', err);
      setError(messageFor(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div style={pageStyle}>
      <div style={wordmarkWrapStyle}>
        <span style={wordmarkStyle}>{APP_NAME}</span>
        <span aria-hidden="true" style={accentUnderlineStyle} />
        <span style={orgStyle}>{ORG_NAME}</span>
      </div>

      <Card style={cardStyle}>
        <h1 style={titleStyle}>{LOGIN_TITLE}</h1>
        <p style={subtitleStyle}>{LOGIN_SUBTITLE}</p>

        <form style={formStyle} onSubmit={handleSubmit} noValidate>
          <label style={fieldStyle}>
            <span style={labelStyle}>{LOGIN_EMAIL_LABEL}</span>
            <input
              style={inputStyle}
              type="email"
              autoComplete="email"
              required
              placeholder={LOGIN_EMAIL_PLACEHOLDER}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              disabled={submitting}
            />
          </label>

          <label style={fieldStyle}>
            <span style={labelStyle}>{LOGIN_PASSWORD_LABEL}</span>
            <input
              style={inputStyle}
              type="password"
              autoComplete="current-password"
              required
              placeholder={LOGIN_PASSWORD_PLACEHOLDER}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              disabled={submitting}
            />
          </label>

          {error ? (
            <div role="alert" style={errorStyle}>
              {error}
            </div>
          ) : null}

          <Button type="submit" variant="primary" disabled={submitting} style={submitStyle}>
            {submitting ? LOGIN_SUBMITTING : LOGIN_SUBMIT}
          </Button>
        </form>
      </Card>
    </div>
  );
}
