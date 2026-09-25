"use client";

import { useEffect, useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import nextDynamic from "next/dynamic";
import { useRole } from "@/lib/useRole";

import { motion } from "framer-motion";
import Logo from "@/components/Logo";

export const dynamic = "force-dynamic";

const Sidebar = nextDynamic(() => import("@/components/Sidebar"), { ssr: false });
const Topbar = nextDynamic(() => import("@/components/Topbar"), { ssr: false });

function LoadingScreen() {
  return (
    <div className="min-h-screen bg-app-bg flex items-center justify-center">
      <div className="flex flex-col items-center gap-6">
        <motion.div
          animate={{
            scale: [1, 1.05, 1],
          }}
          transition={{
            duration: 2,
            repeat: Infinity,
            ease: "easeInOut",
          }}
        >
          <Logo size="lg" />
        </motion.div>

        {/* Loading bar */}
        <div className="w-48 h-1.5 bg-card-border/50 rounded-full overflow-hidden relative shadow-inner">
          <motion.div
            initial={{ scaleX: 0, x: "-100%" }}
            animate={{ scaleX: 0.5, x: "200%" }}
            transition={{ 
              duration: 1.5, 
              ease: "easeInOut",
              repeat: Infinity
            }}
            className="absolute inset-y-0 left-0 h-full w-full bg-brand-green rounded-full shadow-[0_0_10px_rgba(22,163,74,0.7)] origin-left"
          />
        </div>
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
