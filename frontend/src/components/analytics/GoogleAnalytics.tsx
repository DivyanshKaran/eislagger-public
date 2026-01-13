"use client";

import { useEffect, Suspense } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import { initGA, pageview, GA_MEASUREMENT_ID } from "@/lib/analytics";

function GoogleAnalyticsInner() {
  const pathname = usePathname();
  const searchParams = useSearchParams();

  useEffect(() => {
    // Initialize GA4 if measurement ID is provided
    if (GA_MEASUREMENT_ID && typeof window !== "undefined") {
      initGA(GA_MEASUREMENT_ID);
    }
  }, []);

  useEffect(() => {
    // Track page views on route change
    if (GA_MEASUREMENT_ID && pathname) {
      const url = pathname + (searchParams?.toString() ? `?${searchParams.toString()}` : "");
      pageview(url);
    }
  }, [pathname, searchParams]);

  // Don't render anything, this is just for side effects
  return null;
}

export function GoogleAnalytics() {
  return (
    <Suspense fallback={null}>
      <GoogleAnalyticsInner />
    </Suspense>
  );
}

