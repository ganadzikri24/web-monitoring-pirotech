"use client";

import { useState, useEffect } from "react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import Preloader from "@/components/Preloader";

// Global flag so the preloader only runs ONCE per full page load,
// and doesn't trigger again when clicking navbar menus.
let hasLoadedOnce = false;

export default function PublicLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [loading, setLoading] = useState(!hasLoadedOnce);

  const handlePreloaderFinished = () => {
    hasLoadedOnce = true;
    setLoading(false);
  };

  return (
    <>
      {loading && <Preloader onFinished={handlePreloaderFinished} />}
      <div className="flex flex-col min-h-screen bg-app-bg">
        <Navbar />
        <main className="flex-1">
          {children}
        </main>
        <Footer />
      </div>
    </>
  );
}
