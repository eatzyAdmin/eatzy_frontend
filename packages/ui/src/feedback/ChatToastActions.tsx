"use client";

import { useEffect, useRef } from "react";

interface ChatToastActionsProps {
  onReply?: () => void;
  onDismiss?: () => void;
}

export function ChatToastActions({ onReply, onDismiss }: ChatToastActionsProps) {
  const actions = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Sileo's outer button supplies native keyboard activation for Reply.
    const toast = actions.current?.closest("[data-sileo-toast]");
    if (!toast) return;
    const reply = () => { onReply?.(); onDismiss?.(); };
    const dismissOnEscape = (event: Event) => {
      if ((event as KeyboardEvent).key === "Escape") onDismiss?.();
    };
    toast.addEventListener("click", reply);
    toast.addEventListener("keydown", dismissOnEscape);
    return () => {
      toast.removeEventListener("click", reply);
      toast.removeEventListener("keydown", dismissOnEscape);
    };
  }, [onReply, onDismiss]);

  return (
    <div ref={actions} data-chat-toast-actions className="mt-1 flex gap-2">
      <span data-sileo-button className="flex-1 rounded-xl border border-white/5 bg-white/10 py-2.5 text-xs font-bold text-white transition-colors hover:bg-white/20">
        Trả lời
      </span>
      <span
        data-sileo-button
        title="Bỏ qua (Esc)"
        className="cursor-pointer rounded-xl px-4 py-2.5 text-xs font-bold text-white/50 transition-colors hover:text-white"
        onClick={(event) => {
          event.stopPropagation();
          onDismiss?.();
        }}
      >
        Bỏ qua
      </span>
    </div>
  );
}
