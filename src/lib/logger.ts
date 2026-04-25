import { env } from '../config/env';

type LogFn = (...args: unknown[]) => void;

const noop: LogFn = () => {
  // intentionally empty
};

function make(level: 'debug' | 'info' | 'warn' | 'error'): LogFn {
  if (env.VITE_APP_ENV === 'production' && level !== 'error') {
    return noop;
  }
  if (env.VITE_APP_ENV === 'test') {
    return noop;
  }
  // eslint-disable-next-line no-console
  return console[level].bind(console);
}

export const logger = Object.freeze({
  debug: make('debug'),
  info: make('info'),
  warn: make('warn'),
  error: make('error'),
});
