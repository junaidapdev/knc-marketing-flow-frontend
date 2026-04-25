export interface UserError {
  readonly code: string;
  readonly message: string;
}

export const ERRORS = {
  NETWORK: {
    code: 'NETWORK',
    message: 'Unable to reach the server. Check your connection and try again.',
  },
  UNAUTHORIZED: {
    code: 'UNAUTHORIZED',
    message: 'Your session has expired. Please sign in again.',
  },
  FORBIDDEN: {
    code: 'FORBIDDEN',
    message: 'You do not have permission to perform this action.',
  },
  NOT_FOUND: {
    code: 'NOT_FOUND',
    message: "We couldn't find what you were looking for.",
  },
  VALIDATION_FAILED: {
    code: 'VALIDATION_FAILED',
    message: 'Some fields are invalid. Please review and try again.',
  },
  INTERNAL_ERROR: {
    code: 'INTERNAL_ERROR',
    message: 'Something went wrong on our end. Please try again shortly.',
  },
  UNEXPECTED: {
    code: 'UNEXPECTED',
    message: 'An unexpected error occurred.',
  },
} as const satisfies Record<string, UserError>;

export const PAGE_NOT_FOUND_TITLE = 'Page not found';
export const PAGE_NOT_FOUND_BODY = "The page you're looking for doesn't exist or has moved.";
export const PAGE_NOT_FOUND_CTA = 'Back to home';
