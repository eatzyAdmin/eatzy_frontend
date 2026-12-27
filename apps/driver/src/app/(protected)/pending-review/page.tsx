"use client";
import { useEffect, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { Button, useLoading } from "@repo/ui";
import { AlertCircle, CheckCircle2, Clock } from "@repo/ui/icons";
import { apiMessage, driverApi } from "@repo/api";
import type { DriverProfile, VerificationStatus } from "@repo/types";
import UploadCard from "@/features/onboarding/components/UploadCard";
import { isApproved, myDriverProfile } from "@/features/auth/applicationState";
import { useLogout } from "@/features/auth/hooks/useLogout";
import { sileo } from "@/components/DynamicIslandToast";

type Field = keyof DriverProfile;
type Picture =
  | "national_id_front" | "national_id_back" | "profile_photo" | "driver_license_image" | "vehicle_registration_image"
  | "vehicle_insurance_image" | "vehicle_photo" | "criminal_record_image" | "bank_account_image";
type Pictures = Partial<Record<Picture, string>>;
interface Document { label: string; status: Field; reason: Field; pictures: [Picture, string][] }
const DOCUMENTS: Document[] = [
  { label: "National ID", status: "national_id_status", reason: "national_id_rejection_reason", pictures: [["national_id_front", "Front"], ["national_id_back", "Back"]] },
  { label: "Portrait", status: "profile_photo_status", reason: "profile_photo_rejection_reason", pictures: [["profile_photo", "Portrait"]] },
  { label: "Driving licence", status: "driver_license_status", reason: "driver_license_rejection_reason", pictures: [["driver_license_image", "Driving licence"]] },
  { label: "Vehicle registration", status: "vehicle_registration_status", reason: "vehicle_registration_rejection_reason", pictures: [["vehicle_registration_image", "Vehicle registration"]] },
  { label: "Vehicle insurance", status: "vehicle_insurance_status", reason: "vehicle_insurance_rejection_reason", pictures: [["vehicle_insurance_image", "Vehicle insurance"]] },
  { label: "Vehicle photo", status: "vehicle_photo_status", reason: "vehicle_photo_rejection_reason", pictures: [["vehicle_photo", "Vehicle photo"]] },
  { label: "Criminal record", status: "criminal_record_status", reason: "criminal_record_rejection_reason", pictures: [["criminal_record_image", "Criminal record"]] },
  { label: "Bank account", status: "bank_account_status", reason: "bank_account_rejection_reason", pictures: [["bank_account_image", "Bank statement"]] },
];
const LOOK: Record<VerificationStatus, { text: string; color: string; Icon: typeof Clock }> = {
  APPROVED: { text: "Approved", color: "text-lime-600", Icon: CheckCircle2 },
  PENDING: { text: "In review", color: "text-amber-600", Icon: Clock },
  REJECTED: { text: "Send again", color: "text-red-600", Icon: AlertCircle },
};

/** New pictures for a refused document. They go together: the first one that arrives puts it in review again. */
function Refused({ document: { reason, pictures }, profile, onSend }: { document: Document; profile: DriverProfile; onSend: (pictures: Pictures) => Promise<void> }) {
  const [chosen, setChosen] = useState<Pictures>({});
  const [isSending, setIsSending] = useState(false);
  const send = async () => {
    setIsSending(true);
    await onSend(chosen);
    setIsSending(false);
  };
  return (
    <>
      {!!profile[reason] && <p className="text-sm text-red-700 break-words">{String(profile[reason])}</p>}
      {pictures.map(([field, name]) => (
        <UploadCard key={field} label={name} value={chosen[field] ?? profile[field]} onChange={(address) => setChosen((before) => ({ ...before, [field]: address }))} />
      ))}
      <Button size="lg" onClick={() => void send()} disabled={isSending || !Object.values(chosen).some(Boolean)} className="w-full">{isSending ? "Sending…" : "Send again"}</Button>
    </>
  );
}

/** Where an applicant waits: what an admin decided so far, and a new picture for what was refused. */
export default function PendingReviewPage() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { hide } = useLoading();
  const { handleLogout } = useLogout();
  const { data: profile, isLoading, error } = useQuery({ queryKey: ["driver", "application"], queryFn: myDriverProfile, refetchInterval: 5000 });
  const approved = !!profile && isApproved(profile);

  useEffect(() => {
    hide();
    const t = setTimeout(() => hide(), 1500);
    return () => clearTimeout(t);
  }, [hide]);
  useEffect(() => { if (profile === null) router.replace("/onboarding"); }, [profile, router]);

  const isRefused = DOCUMENTS.some(({ status }) => profile?.[status] === "REJECTED");

  const replace = async (pictures: Pictures) => {
    if (!profile) return;
    try {
      await driverApi.updateDriverProfile({ ...pictures, id: profile.id });
      await queryClient.invalidateQueries({ queryKey: ["driver", "application"] });
      sileo.success({ title: "Đã gửi lại ảnh", description: "Quản trị viên sẽ xem lại." });
    } catch (failure) {
      sileo.error({ title: "Chưa gửi được ảnh", description: apiMessage(failure) });
    }
  };

  return (
    <div className="min-h-screen bg-[#F8F9FA] p-6">
      <div className="max-w-md mx-auto space-y-6 pt-6 pb-16">
        <div>
          <h1 className="text-3xl font-anton uppercase tracking-tight text-[#1A1A1A]">{isRefused ? "New photos needed" : approved ? "You are approved" : "Application in review"}</h1>
          <p className="mt-2 text-[#555]">
            {isRefused
              ? "Some of your documents were refused. Read why below, and send new photos of them."
              : approved
              ? "All your documents are approved. You can go online and take orders."
              : "An admin checks your documents. This page shows the result as soon as it is there: come back or sign in any time."}
          </p>
        </div>

        {isLoading && <p role="status" className="text-sm text-gray-500">Loading…</p>}
        {!!error && !profile && <p role="alert" className="text-sm font-semibold text-red-600">{apiMessage(error)}</p>}
        {profile && (
          <ul className="space-y-3">
            {DOCUMENTS.map((document) => {
              const { label, status } = document;
              const state = (profile[status] as VerificationStatus | undefined) ?? "PENDING";
              const { text, color, Icon } = LOOK[state];
              return (
                <li key={label} className="rounded-[20px] bg-white border border-gray-100 p-4 space-y-3">
                  <div className="flex items-center justify-between gap-3">
                    <span className="font-bold text-[#1A1A1A]">{label}</span>
                    <span className={`flex items-center gap-1.5 text-sm font-bold ${color}`}><Icon className="w-4 h-4" />{text}</span>
                  </div>
                  {state === "REJECTED" && <Refused document={document} profile={profile} onSend={replace} />}
                </li>
              );
            })}
          </ul>
        )}

        {approved
          ? <Button size="lg" onClick={() => router.push("/home")} className="w-full">Start driving</Button>
          : <Button variant="outline" size="lg" onClick={() => void handleLogout()} className="w-full">Sign out</Button>}
      </div>
    </div>
  );
}
