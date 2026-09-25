/**
 * URL helpers for cross-domain navigation between landing and monitoring sites.
 * Uses env vars in production, falls back to relative paths in development.
 */

const isServer = typeof window === 'undefined';

function getHost(): string {
  if (isServer) return '';
  return window.location.hostname;
}

function isDev(): boolean {
  const host = getHost();
  return (
    host === 'localhost' ||
    host === '127.0.0.1' ||
    host.startsWith('192.168.')
  );
}

/** Base URL for the landing site (pirotech.id) */
export function getLandingUrl(path: string = '/'): string {
  if (isDev()) return path;
  const base = process.env.NEXT_PUBLIC_LANDING_URL || 'https://pirotech.id';
  return `${base}${path}`;
}

/** Base URL for the monitoring site (monitoring.pirotech.id) */
export function getMonitoringUrl(path: string = '/'): string {
  if (isDev()) return path;
  const base = process.env.NEXT_PUBLIC_MONITORING_URL || 'https://monitoring.pirotech.id';
  return `${base}${path}`;
}
