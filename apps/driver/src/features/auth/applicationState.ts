import { driverApi } from "@repo/api";
import type { DriverProfile } from "@repo/types";

/** The signed-in driver's profile, or null when they have not sent an application yet. */
export async function myDriverProfile(): Promise<DriverProfile | null> {
  try {
    return (await driverApi.getMyProfile()).data ?? null;
  } catch (error) {
    const message = (error as { message?: unknown })?.message;
    if (typeof message === "string" && message.startsWith("No driver profile found")) return null;
    throw error;
  }
}

/** Whether an admin has ever approved this driver. */
export const isApproved = (profile: DriverProfile) => profile.kycEligible === true
  || !!profile.kycRevisionState && (profile.kycRevisionState.legacyApproved || profile.kycRevisionState.activeRevisionNumber > 0);

/** Where a driver belongs right after signing in. */
export async function firstPage(): Promise<"/home" | "/onboarding" | "/pending-review"> {
  const profile = await myDriverProfile();
  if (!profile) return "/onboarding";
  return isApproved(profile) ? "/home" : "/pending-review";
}
