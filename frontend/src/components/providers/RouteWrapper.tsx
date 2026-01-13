"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

export function RouteWrapper({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  useEffect(() => {
    // Determine the route type based on pathname
    let routeType = "";

    if (pathname?.startsWith("/executive")) {
      routeType = "executive";
    } else if (pathname?.startsWith("/manufacturer")) {
      routeType = "manufacturer";
    } else if (pathname?.startsWith("/clerk")) {
      routeType = "clerk";
    } else if (pathname?.startsWith("/patron")) {
      routeType = "patron";
    }

    // Apply data-route attribute to body
    if (routeType) {
      document.body.setAttribute("data-route", routeType);
    } else {
      document.body.removeAttribute("data-route");
    }

    // Cleanup on unmount
    return () => {
      document.body.removeAttribute("data-route");
    };
  }, [pathname]);

  return <>{children}</>;
}
