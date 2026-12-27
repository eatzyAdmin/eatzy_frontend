'use client';

import { useState } from 'react';
import { apiMessage, uploadPicture } from '@repo/api';
import { useNotification } from '@repo/ui';

export function useFileUpload() {
  const { showNotification } = useNotification();
  const [isUploading, setIsUploading] = useState(false);

  const uploadFile = async (file: File, folder: string = 'general') => {
    setIsUploading(true);
    try {
      return await uploadPicture(file, folder);
    } catch (error) {
      showNotification({
        message: apiMessage(error, 'Upload failed'),
        type: 'error'
      });
      return null;
    } finally {
      setIsUploading(false);
    }
  };

  return {
    uploadFile,
    isUploading
  };
}
