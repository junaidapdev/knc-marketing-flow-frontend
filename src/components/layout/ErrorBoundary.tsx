import { Component, type CSSProperties, type ReactNode } from 'react';
import { Button } from '../ui/Button';
import { Card } from '../ui/Card';
import {
  ERROR_BOUNDARY_BLURB,
  ERROR_BOUNDARY_RELOAD,
  ERROR_BOUNDARY_TITLE,
} from '../../constants/copy';
import { COLORS, FONTS, FONT_SIZE, SPACING } from '../../constants/design';
import { logger } from '../../lib/logger';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
}

const wrapStyle: CSSProperties = {
  minHeight: '100vh',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  padding: SPACING.xl,
  background: COLORS.surface,
};

const titleStyle: CSSProperties = {
  fontFamily: FONTS.display,
  fontSize: FONT_SIZE.xxl,
  letterSpacing: '0.04em',
  marginBottom: SPACING.sm,
};

const blurbStyle: CSSProperties = {
  fontFamily: FONTS.body,
  fontSize: FONT_SIZE.sm,
  color: COLORS.textMuted,
  marginBottom: SPACING.lg,
};

const WIDTH_MAX = 440;

export class ErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false };

  static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  componentDidCatch(error: unknown): void {
    logger.error('Unhandled error caught by boundary', error);
  }

  handleReload = (): void => {
    window.location.reload();
  };

  render(): ReactNode {
    if (!this.state.hasError) return this.props.children;
    return (
      <div style={wrapStyle}>
        <div style={{ maxWidth: WIDTH_MAX, width: '100%' }}>
          <Card>
            <h1 style={titleStyle}>{ERROR_BOUNDARY_TITLE}</h1>
            <p style={blurbStyle}>{ERROR_BOUNDARY_BLURB}</p>
            <Button variant="primary" onClick={this.handleReload}>
              {ERROR_BOUNDARY_RELOAD}
            </Button>
          </Card>
        </div>
      </div>
    );
  }
}
