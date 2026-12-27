import type { DriverApplicationDto } from "@repo/types";
import type { DriverOnboardingData } from "./types";
import { ageOf } from "./schemas/forms";

const GENDER = { male: "MALE", female: "FEMALE", other: "OTHER" } as const;

/** What the form collected, in the words of the backend. Approval flags are not ours to send. */
export function driverApplication(userId: number, data: DriverOnboardingData): DriverApplicationDto {
  const clean = (value?: string) => value?.trim() || undefined;
  return {
    user: {
      id: userId,
      name: data.fullName?.trim() ?? "",
      phoneNumber: data.phoneNumber?.trim() ?? "",
      address: [data.address?.trim(), data.city].filter(Boolean).join(", "),
      gender: data.gender && GENDER[data.gender],
      age: data.dob ? ageOf(data.dob) : undefined,
    },
    national_id_front: data.idFrontImageUrl,
    national_id_back: data.idBackImageUrl,
    national_id_number: clean(data.idNumber),
    profile_photo: data.selfieImageUrl,
    driver_license_image: data.driverLicenseImageUrl,
    driver_license_number: clean(data.driverLicenseNumber),
    driver_license_class: data.driverLicenseClass ?? "A1",
    driver_license_expiry: clean(data.driverLicenseExpiry),
    vehicle_type: data.vehicleType ?? "SCOOTER",
    vehicle_brand: clean(data.brand),
    vehicle_model: clean(data.model),
    vehicle_license_plate: clean(data.plateNumber),
    vehicle_year: data.year ? Number(data.year) : undefined,
    vehicle_registration_image: data.registrationImageUrl,
    vehicle_insurance_image: data.insuranceImageUrl,
    vehicle_photo: data.vehiclePhotoUrl,
    criminal_record_image: data.criminalRecordImageUrl,
    criminal_record_number: clean(data.criminalRecordNumber),
    criminal_record_issue_date: clean(data.criminalRecordIssueDate),
    bank_name: clean(data.bankName),
    bank_account_holder: clean(data.bankAccountName),
    bank_account_number: clean(data.bankAccountNumber),
    tax_code: clean(data.taxCode),
    bank_account_image: data.bankAccountImageUrl,
  };
}
