'use client';

import { useState } from 'react';
import { useMutation, useQuery } from '@tanstack/react-query';
import { advisorApi, type AdvisorStatus } from '@repo/api';
import { Send } from '@repo/ui/icons';

type Mode = 'rule' | 'single' | 'multi';
type Turn = { q: string; mode: Mode; a: string; sources: string[]; agents?: string[]; verified?: string };

const AGENT_LABEL: Record<string, string> = { review: 'đánh giá', demand_ops: 'nhu cầu và vận hành', pricing_menu: 'giá và thực đơn' };
const SOURCE_LABEL: Record<string, string> = {
  review_summary: 'tổng quan đánh giá', review_alerts: 'cảnh báo đánh giá', demand_forecast: 'dự báo nhu cầu', inventory_plan: 'kế hoạch nhập hàng',
  opening_hours: 'giờ mở cửa', revenue_orders: 'doanh thu và đơn', promo_ideas: 'đề xuất khuyến mãi', menu_matrix: 'ma trận thực đơn', combo_rules: 'combo',
};
const MODE_HINT: Record<Mode, string> = {
  single: 'AI chọn số liệu của quán rồi trả lời, thường mất vài giây.',
  multi: 'Nhiều chuyên gia AI cùng xem, thường mất 5 đến 20 giây.',
  rule: 'Trả lời ngay theo mẫu câu có sẵn.',
};
const EXAMPLES = ['Hôm nay nên chuẩn bị bao nhiêu phần?', 'Khách đang phàn nàn điều gì?', 'Tuần này doanh thu thế nào và nên làm gì?'];

/** Bỏ nhãn trích dẫn dạng [ten_cong_cu] (nguồn đã liệt kê riêng) và ký hiệu markdown đơn giản. */
export const tidyAnswer = (s: string) => s.replace(/ ?\[[a-z_]+\]/g, '').replace(/\*\*/g, '').replace(/^\s*[*-]\s+/gm, '• ').trim();

async function askAdvisor(q: string, mode: Mode): Promise<Turn> {
  if (mode === 'rule') {
    const r = await advisorApi.chat(q);
    return { q, mode, a: r.answer, sources: r.sources };
  }
  const r = await advisorApi.chatLlm(q, mode);
  const c = r.critic;
  const verified = r.fallback
    ? 'AI đang bận, câu này do bộ quy tắc trả lời'
    : c.redacted
      ? 'Đã lược ý có số chưa xác minh được'
      : c.numbers_checked
        ? `Đã đối chiếu ${c.numbers_checked} con số với dữ liệu của quán`
        : undefined;
  return { q, mode, a: tidyAnswer(r.answer), agents: r.agents, verified, sources: [...new Set(r.tools.map((t) => SOURCE_LABEL[t.tool] ?? t.tool))] };
}

export function AdvisorChat() {
  const status = useQuery<AdvisorStatus>({ queryKey: ['advisor', 'status'], queryFn: () => advisorApi.getStatus(), staleTime: 5 * 60_000 });
  const llmReady = status.data?.llm === true;
  const [picked, setPicked] = useState<Mode | null>(null);
  const mode: Mode = llmReady ? (picked ?? 'single') : 'rule';
  const [question, setQuestion] = useState('');
  const [thread, setThread] = useState<Turn[]>([]);
  const ask = useMutation({
    mutationFn: (v: { q: string; mode: Mode }) => askAdvisor(v.q, v.mode),
    onSuccess: (t) => setThread((old) => [...old, t]),
    onError: (_e, v) => setThread((old) => [...old, { q: v.q, mode: v.mode, sources: [], a: v.mode !== 'rule' ? 'AI chưa trả lời được lúc này. Bạn thử lại sau hoặc chuyển sang “Trả lời nhanh”.' : 'Chưa trả lời được lúc này. Bạn thử lại sau nhé.' }]),
  });
  const send = (q: string) => {
    if (!q.trim() || ask.isPending) return;
    ask.mutate({ q: q.trim(), mode });
    setQuestion('');
  };

  return (
    <div>
      <div className="flex flex-wrap items-center gap-2 mb-3" role="radiogroup" aria-label="Cách trả lời">
        {([['single', 'Hỏi AI'], ['multi', 'Phân tích sâu'], ['rule', 'Trả lời nhanh']] as [Mode, string][]).map(([m, label]) => (
          <button key={m} type="button" role="radio" aria-checked={mode === m} disabled={m !== 'rule' && !llmReady} onClick={() => setPicked(m)}
            className={`text-sm px-3 py-1.5 rounded-lg disabled:opacity-50 ${mode === m ? 'bg-[#4c9a2a] text-white' : 'bg-gray-100 text-gray-700'}`}>{label}</button>
        ))}
        <span className="text-xs text-gray-500">
          {status.isLoading ? '' : llmReady ? MODE_HINT[mode] : 'Dịch vụ chưa cấu hình khóa AI nên chỉ dùng được trả lời nhanh.'}
        </span>
      </div>
      <div className="space-y-4 mb-3" aria-live="polite">
        {thread.length === 0 && !ask.isPending && (
          <div className="flex flex-wrap gap-2">
            {EXAMPLES.map((e) => <button key={e} type="button" onClick={() => send(e)} className="text-sm px-3 py-1.5 rounded-lg border border-gray-200 text-gray-700 hover:bg-gray-50">{e}</button>)}
          </div>
        )}
        {thread.map((t, i) => (
          <div key={i}>
            <p className="text-sm font-medium text-gray-900">{t.q}</p>
            <p className="text-sm text-gray-700 whitespace-pre-line mt-1">{t.a}</p>
            <p className="text-xs text-gray-500 mt-1">
              {[t.verified, t.agents?.length ? `Chuyên gia: ${t.agents.map((x) => AGENT_LABEL[x] ?? x).join(', ')}` : '', t.sources.length ? `Nguồn: ${t.sources.join(', ')}` : ''].filter(Boolean).join(' · ')}
            </p>
          </div>
        ))}
        {ask.isPending && (
          <div>
            <p className="text-sm font-medium text-gray-900">{ask.variables?.q}</p>
            <p className="text-sm text-gray-500 mt-1">{ask.variables?.mode === 'multi' ? 'Các chuyên gia đang xem dữ liệu của quán...' : 'Đang trả lời...'}</p>
          </div>
        )}
      </div>
      <form className="flex gap-2" onSubmit={(e) => { e.preventDefault(); send(question); }}>
        <input aria-label="Câu hỏi" maxLength={1000} value={question} onChange={(e) => setQuestion(e.target.value)} placeholder="Ví dụ: Nguyên liệu nào sắp hết?" className="flex-1 min-w-0 rounded-xl border border-gray-200 px-4 py-2 text-sm" />
        <button type="submit" aria-label="Gửi câu hỏi" disabled={ask.isPending || !question.trim()} className="rounded-xl bg-[#4c9a2a] text-white px-4 inline-flex items-center gap-1 disabled:opacity-50"><Send className="w-4 h-4" /></button>
      </form>
    </div>
  );
}
