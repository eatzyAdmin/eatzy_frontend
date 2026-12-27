import { apiMessage, uploadPicture } from "@repo/api";
import { usePictureInput } from "@repo/ui";
import { sileo } from "@/components/DynamicIslandToast";
import { useCustomerProfile } from "./useCustomerProfile";

/** The camera button on the customer's picture: sends the photo and saves it in the profile. */
export function useProfilePicture() {
  const { updateProfile, isUpdating } = useCustomerProfile();
  const picture = usePictureInput(async (file) => {
    try {
      updateProfile({ user: { avatar: await uploadPicture(file, "avatars") } });
    } catch (error) {
      sileo.error({ title: "Picture not changed", description: apiMessage(error) });
    }
  });
  return { ...picture, busy: picture.busy || isUpdating };
}
