"use client";

import { createContext, useContext, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import { useDriverLocationUpdate } from "@repo/socket";
import { useDriverStatus } from "@/features/online/hooks/useDriverStatus";

const DriverLocationContext = createContext<ReturnType<typeof useDriverLocationUpdate> | null>(null);

export function DriverLocationProvider({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const { isOnline } = useDriverStatus();
  const location = useDriverLocationUpdate(isOnline, undefined, pathname === "/home" || pathname === "/");

  return <DriverLocationContext.Provider value={location}>{children}</DriverLocationContext.Provider>;
}

export function useDriverLocation() {
  const location = useContext(DriverLocationContext);
  if (!location) throw new Error("DriverLocationProvider is required");
  return location;
}
