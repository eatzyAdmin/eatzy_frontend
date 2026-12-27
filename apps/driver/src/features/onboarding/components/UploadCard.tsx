"use client";
import { useRef, useState } from 'react';
import Image from "next/image";
import { Camera, Upload } from "@repo/ui/icons";
import { Button } from '@repo/ui';
import { apiMessage, uploadPicture } from "@repo/api";

/** One document picture: it is sent as soon as it is chosen, and the card gives back its address. */
export default function UploadCard({ label, value, onChange }: { label: string; value?: string; onChange: (url: string) => void }) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [isSending, setIsSending] = useState(false);
  const [error, setError] = useState("");

  const handleFile = async (file?: File | null) => {
    if (!file || isSending) return;
    setIsSending(true);
    setError("");
    try {
      onChange(await uploadPicture(file, "driver"));
    } catch (failure) {
      setError(apiMessage(failure, "Không tải được ảnh. Vui lòng thử lại."));
    } finally {
      setIsSending(false);
    }
  };

  return (
    <div className="w-full rounded-[20px] border-2 border-dashed border-gray-200 p-5 bg-gray-50/50 hover:border-lime-300 hover:bg-lime-50/30 transition-all duration-300 group">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-4 min-w-0">
          <div className="w-12 h-12 shrink-0 rounded-2xl bg-white flex items-center justify-center shadow-sm border border-gray-100 group-hover:bg-lime-100 group-hover:border-lime-200 transition-all">
            <Camera size={22} className="text-gray-400 group-hover:text-lime-600 transition-colors" />
          </div>
          <div className="min-w-0">
            <div className="text-sm font-bold text-[#1A1A1A]">{label}</div>
            <div className="text-xs text-gray-400 font-medium uppercase tracking-wider">{isSending ? "Đang tải lên…" : value ? "Đã tải lên" : "Upload Image"}</div>
          </div>
        </div>
        <Button
          variant="primary"
          size="sm"
          disabled={isSending}
          className="shrink-0 px-4 py-2.5 text-xs font-bold bg-lime-500 hover:bg-lime-400 text-[#1A1A1A] rounded-xl shadow-lg shadow-lime-500/20 uppercase tracking-wider flex items-center gap-2 disabled:opacity-50"
          onClick={() => inputRef.current?.click()}
        >
          <Upload size={14} />
          {value ? "Thay ảnh" : "Tải ảnh"}
        </Button>
      </div>
      {error && <p role="alert" className="mt-3 text-sm font-semibold text-red-600">{error}</p>}
      {value && (
        <div className="mt-4 relative w-full h-44 rounded-[16px] overflow-hidden border-2 border-gray-100 shadow-sm">
          <Image src={value} alt={label} fill unoptimized className="object-cover" />
        </div>
      )}
      <input
        ref={inputRef}
        className="hidden"
        type="file"
        accept="image/*"
        aria-label={label}
        onChange={(e) => { const file = e.target.files?.[0]; e.target.value = ""; void handleFile(file); }}
      />
    </div>
  );
}
