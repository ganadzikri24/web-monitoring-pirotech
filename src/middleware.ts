import { NextRequest, NextResponse } from 'next/server';

// Domain configuration
const LANDING_HOSTS = ['pirotech.id', 'www.pirotech.id'];
const MONITORING_HOSTS = ['monitoring.pirotech.id'];

// Routes that belong to the landing site
const LANDING_ROUTES = ['/', '/panduan', '/hubungi'];

// Routes that belong to the monitoring site
const MONITORING_ROUTES = [
  '/login',
  '/overview',
  '/dashboard',
  '/log-activity',
  '/pengaturan',
  '/profil',
  '/notifikasi',
];

function isLandingRoute(pathname: string): boolean {
  return LANDING_ROUTES.some(
    (route) => pathname === route || pathname.startsWith(`${route}/`)
  );
}

function isMonitoringRoute(pathname: string): boolean {
  return MONITORING_ROUTES.some(
    (route) => pathname === route || pathname.startsWith(`${route}/`)
  );
}

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const hostname = request.headers.get('host') || '';
  const hostWithoutPort = hostname.split(':')[0];

  // Always allow API routes, static files, Next.js internals
  if (
    pathname.startsWith('/api') ||
    pathname.startsWith('/_next') ||
    pathname.startsWith('/favicon') ||
    pathname.includes('.')
  ) {
    return NextResponse.next();
  }

  // In development (localhost), allow all routes without restrictions
  if (
    hostWithoutPort === 'localhost' ||
    hostWithoutPort === '127.0.0.1' ||
    hostWithoutPort.startsWith('192.168.')
  ) {
    return NextResponse.next();
  }

  const landingUrl = process.env.NEXT_PUBLIC_LANDING_URL || 'https://pirotech.id';
  const monitoringUrl = process.env.NEXT_PUBLIC_MONITORING_URL || 'https://monitoring.pirotech.id';

  // === Landing domain: pirotech.id ===
  if (LANDING_HOSTS.includes(hostWithoutPort)) {
    // If trying to access a monitoring route from the landing domain, redirect
    if (isMonitoringRoute(pathname)) {
      return NextResponse.redirect(new URL(pathname, monitoringUrl));
    }
    // Allow landing routes
    return NextResponse.next();
  }

  // === Monitoring domain: monitoring.pirotech.id ===
  if (MONITORING_HOSTS.includes(hostWithoutPort)) {
    // Root of monitoring domain → go to overview
    if (pathname === '/') {
      return NextResponse.redirect(new URL('/overview', monitoringUrl));
    }
    // If trying to access a landing route from the monitoring domain, redirect
    if (isLandingRoute(pathname) && pathname !== '/') {
      return NextResponse.redirect(new URL(pathname, landingUrl));
    }
    // Allow monitoring routes
    return NextResponse.next();
  }

  // For any other host, allow all routes
  return NextResponse.next();
}

export const config = {
  matcher: [
    /*
     * Match all request paths except:
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico, icon.png, etc.
     */
    '/((?!_next/static|_next/image|favicon\\.ico|icon\\.png).*)',
  ],
};
