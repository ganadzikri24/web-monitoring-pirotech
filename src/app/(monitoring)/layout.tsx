"use client";

import { useEffect, useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import nextDynamic from "next/dynamic";
import { useRole } from "@/lib/useRole";

export const dynamic = "force-dynamic";

const Sidebar = nextDynamic(() => import("@/components/Sidebar"), { ssr: false });
const Topbar = nextDynamic(() => import("@/components/Topbar"), { ssr: false });

function LoadingScreen() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-app-bg">
      <div className="flex items-center gap-3 bg-card-bg px-6 py-4 rounded-2xl border border-card-border shadow-sm">
        <svg className="animate-spin w-5 h-5 text-brand-green" viewBox="0 0 24 24" fill="none">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
        </svg>
        <span className="text-brand-green700 font-medium">Memuat...</span>
      </div>
    </div>
  );
}

export default function MonitoringLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const isLoginPage = pathname === "/login";

  const { role, loading } = useRole();
  const router = useRouter();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    // Skip auth redirect for login page
    if (isLoginPage) return;
    // Once auth check is done and user is not logged in, redirect
    if (!loading && role === null) {
      router.replace("/login");
    }
  }, [role, loading, router, isLoginPage]);

  // Login page: render directly, no auth needed
  if (isLoginPage) {
    return <>{children}</>;
  }

  // SECURITY: While auth state is loading, show loading screen — never expose content
  if (loading) {
    return <LoadingScreen />;
  }

  // SECURITY: Auth check done but user is NOT logged in → show loading screen
  // (redirect via useEffect is in-flight, don't flash the dashboard)
  if (role === null) {
    return <LoadingScreen />;
  }

  // Auth confirmed — render the full monitoring dashboard
  return (
    <div className="flex min-h-screen bg-app-bg">
      <Sidebar isOpen={sidebarOpen} setIsOpen={setSidebarOpen} />
      <div className="flex-1 lg:ml-[260px] flex flex-col min-w-0 transition-all duration-300">
        <Topbar onMenuClick={() => setSidebarOpen(true)} />
        <main className="flex-1 p-4 md:p-8 w-full max-w-full">
          {children}
        </main>
      </div>
    </div>
  );
}
