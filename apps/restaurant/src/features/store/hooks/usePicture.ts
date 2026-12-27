import { apiMessage, uploadPicture } from '@repo/api';
import { usePictureInput } from '@repo/ui';
import { sileo } from '@/components/DynamicIslandToast';

/** Chooses a picture, sends it, and hands its address to `use` (saving it, or keeping it in a draft). */
export function usePicture(folder: 'restaurants' | 'dishes', use: (address: string) => unknown) {
  return usePictureInput(async (file) => {
    try {
      await use(await uploadPicture(file, folder));
    } catch (error) {
      sileo.error({ title: 'Không đổi được ảnh', description: apiMessage(error) });
    }
  });
}
