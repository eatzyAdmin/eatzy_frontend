'use client';

import { useEffect, useMemo, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { advisorApi, type AdvisorBriefing, type AdvisorAuditAction } from '@repo/api';
import { Sparkles, Send, CheckCircle2, X } from '@repo/ui/icons';
import { useLoading } from '@repo/ui';

const CAT_LABEL: Record<string, string> = {
  REVIEW: 'Đánh giá', INVENTORY: 'Kho', PURCHASING: 'Nhập hàng', PRICING: 'Giá', HOURS: 'Giờ mở cửa', MENU: 'Thực đơn',
};
const CAT_COLOR: Record<string, string> = {
  REVIEW: 'bg-rose-100 text-rose-700', INVENTORY: 'bg-amber-100 text-amber-700', PURCHASING: 'bg-sky-100 text-sky-700',
  PRICING: 'bg-violet-100 text-violet-700', HOURS: 'bg-teal-100 text-teal-700', MENU: 'bg-lime-100 text-lime-700',
};
const DOW = ['Thứ Hai', 'Thứ Ba', 'Thứ Tư', 'Thứ Năm', 'Thứ Sáu', 'Thứ Bảy', 'Chủ nhật'];
const TONE_LABEL: Record<string, string> = { friendly: 'thân thiện', formal: 'lịch sự' };
const viDate = (iso: string) => iso.split('-').reverse().join('/');
const money = (v: number) => `${Math.round(v).toLocaleString('vi-VN')}đ`;
const num = (v: number) => Math.round(v).toLocaleString('vi-VN');

function Card({ title, children, right }: { title: string; children: React.ReactNode; right?: React.ReactNode }) {
  return (
    <section className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
      <div className="flex items-center justify-between mb-3">
        <h2 className="font-semibold text-gray-900">{title}</h2>
        {right}
      </div>
      {children}
    </section>
  );
}

export default function AdvisorPage() {
  const { hide } = useLoading();
  const qc = useQueryClient();
  useEffect(() => { hide(); }, [hide]);

  const briefing = useQuery<AdvisorBriefing>({ queryKey: ['advisor', 'briefing'], queryFn: () => advisorApi.getBriefing(), staleTime: 5 * 60_000 });
  const audit = useQuery<AdvisorAuditAction[]>({ queryKey: ['advisor', 'actions'], queryFn: () => advisorApi.getActions('PROPOSED') });
  const refresh = useMutation({
    mutationFn: () => advisorApi.getBriefing(true),
    onSuccess: (d) => { qc.setQueryData(['advisor', 'briefing'], d); qc.invalidateQueries({ queryKey: ['advisor', 'actions'] }); },
  });
  const decide = useMutation({
    mutationFn: (v: { id: number; status: 'ACCEPTED' | 'REJECTED' | 'APPLIED' }) => advisorApi.decide(v.id, v.status),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['advisor', 'actions'] }),
  });

  const b = briefing.data;
  const auditByKey = useMemo(() => {
    const m = new Map<string, AdvisorAuditAction>();
    (audit.data ?? []).forEach((a) => m.set(a.action_key, a));
    return m;
  }, [audit.data]);

  const [question, setQuestion] = useState('');
  const [thread, setThread] = useState<{ q: string; a: string; sources?: string[] }[]>([]);
  const ask = useMutation({
    mutationFn: (q: string) => advisorApi.chat(q),
    onSuccess: (r, q) => setThread((t) => [...t, { q, a: r.answer, sources: r.sources }]),
    onError: (_e, q) => setThread((t) => [...t, { q, a: 'Chưa trả lời được lúc này. Bạn thử lại sau nhé.' }]),
  });

  if (briefing.isLoading) return <div className="p-8 text-gray-500">Đang phân tích dữ liệu quán của bạn...</div>;
  if (briefing.error || !b) return <div className="p-8 text-rose-600">Không tải được bản tin. Kiểm tra dịch vụ AI đang chạy (cổng 8089) và thử lại.</div>;

  return (
    <div className="max-w-6xl mx-auto p-4 md:p-8 space-y-5 md:pl-32">
      <header className="rounded-3xl p-6 text-white" style={{ background: 'linear-gradient(135deg,#78C841,#4c9a2a)' }}>
        <div className="flex items-start justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-white/80 text-sm"><Sparkles className="w-4 h-4" /> Cố vấn AI · {viDate(b.as_of)}</div>
            <h1 className="text-2xl font-bold mt-1">{b.restaurant_name}</h1>
            <p className="mt-2 text-white/95 whitespace-pre-line">{b.narration}</p>
            {b.weather && <p className="mt-2 text-sm text-white/80">{b.weather}</p>}
          </div>
          <button onClick={() => refresh.mutate()} disabled={refresh.isPending} className="shrink-0 bg-white/20 hover:bg-white/30 rounded-xl px-4 py-2 text-sm">
            {refresh.isPending ? 'Đang tính...' : 'Phân tích lại'}
          </button>
        </div>
      </header>

      <Card title={`Việc nên làm (${b.actions.length})`}>
        {b.actions.length === 0 && <p className="text-gray-500 text-sm">Hôm nay chưa có việc nào cần chú ý.</p>}
        <div className="space-y-3">
          {b.actions.map((a) => {
            const rec = auditByKey.get(`${b.as_of}:${a.key}`);
            return (
              <div key={a.key} className="rounded-xl border border-gray-100 p-4">
                <div className="flex items-center gap-2 mb-1">
                  <span className={`text-xs px-2 py-0.5 rounded-full ${CAT_COLOR[a.category] ?? 'bg-gray-100'}`}>{CAT_LABEL[a.category] ?? a.category}</span>
                  <h3 className="font-medium text-gray-900">{a.title}</h3>
                </div>
                <p className="text-sm text-gray-600">{a.detail}</p>
                {a.suggestions && a.suggestions.length > 0 && (
                  <ul className="mt-2 text-sm text-gray-700 list-disc ml-5 space-y-0.5">{a.suggestions.map((s, i) => <li key={i}>{s}</li>)}</ul>
                )}
                {a.checks && a.checks.length > 0 && <p className="mt-2 text-xs text-gray-500">Cần kiểm tra: {a.checks.join(' · ')}</p>}
                <div className="mt-3 flex gap-2">
                  {rec ? (
                    <>
                      <button onClick={() => decide.mutate({ id: rec.id, status: 'APPLIED' })} className="inline-flex items-center gap-1 text-sm px-3 py-1.5 rounded-lg bg-[#78C841] text-white"><CheckCircle2 className="w-4 h-4" /> Đã áp dụng</button>
                      <button onClick={() => decide.mutate({ id: rec.id, status: 'REJECTED' })} className="inline-flex items-center gap-1 text-sm px-3 py-1.5 rounded-lg bg-gray-100 text-gray-700"><X className="w-4 h-4" /> Bỏ qua</button>
                    </>
                  ) : <span className="text-xs text-gray-400">Đã xử lý</span>}
                </div>
              </div>
            );
          })}
        </div>
      </Card>

      <div className="grid md:grid-cols-2 gap-5">
        <Card title="Chuẩn bị hôm nay (khoảng 80%)">
          <table className="w-full text-sm">
            <thead><tr className="text-left text-gray-500"><th className="py-1">Món</th><th>Dự báo</th><th className="text-right">Nên chuẩn bị</th><th className="text-right">Hiện tại</th></tr></thead>
            <tbody>
              {b.prep.map((p) => (
                <tr key={p.dish_id} className="border-t border-gray-50">
                  <td className="py-1.5">{p.name}</td>
                  <td className="text-gray-600">{num(p.q50)} <span className="text-gray-400">({num(p.q10)}–{num(p.q90)})</span></td>
                  <td className="text-right font-medium">{p.recommended_qty ?? '—'}</td>
                  <td className="text-right text-gray-500">{p.baseline_qty != null ? num(p.baseline_qty) : '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="mt-2 text-xs text-gray-400">“Hiện tại” là mức trung bình 7 ngày × 1,1. Với món dễ hỏng, số chuẩn bị cân giữa nguy cơ hết hàng và hao hụt. Dấu “—” là món đóng sẵn, không cần chuẩn bị trước.</p>
        </Card>

        <Card title="Nguyên liệu cần đặt">
          {b.purchasing.filter((p) => p.suggest_order_qty > 0 || p.urgent).length === 0 && <p className="text-sm text-gray-500">Tồn kho đủ cho vài ngày tới.</p>}
          <ul className="space-y-2 text-sm">
            {b.purchasing.filter((p) => p.suggest_order_qty > 0 || p.urgent).map((p) => (
              <li key={p.ingredient_id} className="flex justify-between gap-3">
                <span>{p.name} <span className="text-gray-400">· còn {num(p.on_hand)} {p.unit} (~{p.days_left ?? '?'} ngày)</span></span>
                <span className="font-medium whitespace-nowrap">{num(p.suggest_order_qty)} {p.unit} · {money(p.est_cost)}</span>
              </li>
            ))}
          </ul>
        </Card>
      </div>

      <Card title="Đánh giá của khách" right={<span className="text-sm text-gray-500">{b.reviews.summary.n} đánh giá / 28 ngày · {b.reviews.summary.avg_rating ?? '—'}★</span>}>
        {b.reviews.alerts.length === 0 ? <p className="text-sm text-gray-500">Chưa thấy vấn đề nào tăng bất thường.</p> : (
          <div className="space-y-2 mb-4">{b.reviews.alerts.map((a) => (
            <div key={a.code} className="rounded-lg bg-rose-50 p-3 text-sm"><b>{a.label}</b>: {(a.recent_rate * 100).toFixed(0)}% đánh giá gần đây nhắc tới (trước đó {(a.baseline_rate * 100).toFixed(0)}%), từ {viDate(a.first_seen)}. Gợi ý: {a.actions[0]}</div>
          ))}</div>
        )}
        <h3 className="text-sm font-medium text-gray-700 mb-2">Nháp phản hồi chờ bạn duyệt</h3>
        <div className="space-y-3">
          {b.reviews.drafts.map((d) => (
            <div key={d.review_id} className="rounded-xl border border-gray-100 p-3 text-sm">
              <p className="text-gray-500">“{d.comment}” · {d.rating}★</p>
              <p className="mt-1 text-gray-900">{d.draft}</p>
              <div className="mt-2 flex items-center gap-3 text-xs text-gray-400">
                <button className="text-[#4c9a2a] font-medium" onClick={() => navigator.clipboard?.writeText(d.draft)}>Sao chép</button>
                <span>giọng: {TONE_LABEL[d.tone] ?? d.tone}</span>{!d.checks.no_compensation_promise && <span className="text-rose-500">có lời hứa bồi thường, hãy sửa</span>}
              </div>
            </div>
          ))}
          {b.reviews.drafts.length === 0 && <p className="text-sm text-gray-500">Không còn đánh giá thấp nào chưa trả lời.</p>}
        </div>
      </Card>

      <div className="grid md:grid-cols-2 gap-5">
        <Card title="Thực đơn">
          <ul className="text-sm space-y-1.5">
            {b.menu.items.slice(0, 8).map((m) => (
              <li key={m.dish_id} className="flex justify-between"><span>{m.name}</span><span className="text-gray-500">{m.cls} · lãi gộp {money(m.contribution_margin)}</span></li>
            ))}
          </ul>
          {b.combos.length > 0 && <p className="mt-3 text-sm text-gray-600">Combo gợi ý: {b.combos.slice(0, 3).map((c) => `${c.items.join(' + ')} (lift ${c.lift})`).join('; ')}</p>}
        </Card>
        <Card title="Giờ mở cửa">
          {b.hours.missed.length === 0 && b.hours.low_hours.length === 0 && <p className="text-sm text-gray-500">Chưa thấy khung giờ cần điều chỉnh.</p>}
          <ul className="text-sm space-y-1.5">
            {b.hours.missed.slice(0, 3).map((m, i) => <li key={i}>{DOW[m.dow]} {m.hour}h đóng cửa nhưng có ~{m.views_per_week} lượt xem/tuần (ước ~{m.est_orders_per_week} đơn, {money(m.est_profit_per_week)} lãi gộp)</li>)}
            {b.hours.low_hours.length > 0 && <li className="text-gray-500">Khung giờ đang lỗ (lãi gộp không đủ trả ca):</li>}
            {b.hours.low_hours.slice(0, 3).map((m, i) => <li key={`l${i}`}>{m.hour}h: lãi gộp trung bình {money(m.avg_gross_profit)}/giờ thấp hơn chi phí ca {money(m.staff_cost_per_hour)}</li>)}
          </ul>
          {b.hours.missed.length > 0 && b.hours.assumptions && <p className="mt-2 text-xs text-gray-400">{b.hours.assumptions}</p>}
        </Card>
      </div>

      <Card title="Hỏi cố vấn">
        <div className="space-y-3 mb-3">
          {thread.map((t, i) => (
            <div key={i}><p className="text-sm font-medium text-gray-900">{t.q}</p><p className="text-sm text-gray-700 whitespace-pre-line mt-1">{t.a}</p>
              {t.sources && <p className="text-xs text-gray-400 mt-1">Nguồn: {t.sources.join(', ')}</p>}</div>
          ))}
        </div>
        <form className="flex gap-2" onSubmit={(e) => { e.preventDefault(); if (question.trim()) { ask.mutate(question.trim()); setQuestion(''); } }}>
          <input value={question} onChange={(e) => setQuestion(e.target.value)} placeholder="Ví dụ: Hôm nay chuẩn bị bao nhiêu gà sốt cay? Nguyên liệu nào sắp hết?" className="flex-1 rounded-xl border border-gray-200 px-4 py-2 text-sm" />
          <button type="submit" disabled={ask.isPending} className="rounded-xl bg-[#78C841] text-white px-4 inline-flex items-center gap-1"><Send className="w-4 h-4" /></button>
        </form>
      </Card>

      <footer className="text-xs text-gray-400 space-y-0.5 pb-8">{b.data_notes.map((n, i) => <p key={i}>• {n}</p>)}</footer>
    </div>
  );
}
