"use client";

import { useRef, useState, type ReactNode } from "react";

/**
 * A hidden file input for one picture. Put `input` anywhere in the component and call `choose` from a button;
 * `busy` is true while `send` runs. What went wrong is up to `send`.
 */
export function usePictureInput(send: (file: File) => Promise<unknown>): { choose: () => void; busy: boolean; input: ReactNode } {
  const ref = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);

  const picked = async (file: File | undefined) => {
    if (!file || busy) return;
    setBusy(true);
    try {
      await send(file);
    } finally {
      setBusy(false);
    }
  };

  return {
    busy,
    choose: () => { if (!busy) ref.current?.click(); },
    input: (
      <input
        ref={ref}
        type="file"
        accept="image/*"
        className="hidden"
        aria-label="Choose a picture"
        onChange={(event) => {
          const file = event.target.files?.[0];
          event.target.value = ""; // the same picture may be chosen again
          void picked(file);
        }}
      />
    ),
  };
}
