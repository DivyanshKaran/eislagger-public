"use client";

import { useOnlineStatus } from "@/hooks/useOnlineStatus";
import NoInternet from "@/components/error-pages/NoInternet";

export function OnlineStatusProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const isOnline = useOnlineStatus();

  if (!isOnline) {
    return <NoInternet />;
  }

  return <>{children}</>;
}
