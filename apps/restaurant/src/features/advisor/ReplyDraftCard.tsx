'use client';

import { useState } from 'react';
import type { AdvisorReplyDraft } from '@repo/api';
import { useReplyToReview } from '@/features/store/hooks/useReviews';

const TONE_LABEL: Record<string, string> = { friendly: 'thân thiện', formal: 'lịch sự', casual: 'gần gũi' };

/** Nháp phản hồi: chủ quán đọc, sửa rồi mới gửi. Phản hồi gửi từ đây được ghi nguồn AI_ASSISTED. */
export function ReplyDraftCard({ draft, onSent }: { draft: AdvisorReplyDraft; onSent: (reviewId: number) => void }) {
  const [text, setText] = useState(draft.draft);
  const [editing, setEditing] = useState(false);
  const { replyToReview, isReplying } = useReplyToReview();
  const send = async () => {
    try {
      await replyToReview({ reviewId: draft.review_id, reply: text.trim(), replySource: 'AI_ASSISTED' });
      onSent(draft.review_id);
    } catch {
      // useReplyToReview đã hiện thông báo lỗi; giữ nguyên nháp để gửi lại
    }
  };
  return (
    <div className="rounded-xl border border-gray-100 p-3 text-sm">
      <p className="text-gray-500">“{draft.comment}” · {draft.rating}★</p>
      {editing
        ? <textarea aria-label="Sửa nháp phản hồi" value={text} maxLength={1000} rows={3} onChange={(e) => setText(e.target.value)} className="mt-2 w-full rounded-lg border border-gray-200 px-3 py-2 text-gray-900" />
        : <p className="mt-1 text-gray-900">{text}</p>}
      <div className="mt-2 flex flex-wrap items-center gap-2 text-xs text-gray-500">
        <button type="button" disabled={isReplying || !text.trim()} onClick={send} className="px-3 py-1.5 rounded-lg bg-[#4c9a2a] text-white text-sm disabled:opacity-50">{isReplying ? 'Đang gửi...' : 'Gửi phản hồi'}</button>
        <button type="button" onClick={() => setEditing((v) => !v)} className="px-3 py-1.5 rounded-lg bg-gray-100 text-gray-700 text-sm">{editing ? 'Xong' : 'Sửa'}</button>
        <span>giọng: {TONE_LABEL[draft.tone] ?? draft.tone}</span>
        {!draft.checks.no_compensation_promise && <span className="text-rose-600">có lời hứa bồi thường, hãy sửa</span>}
      </div>
    </div>
  );
}
