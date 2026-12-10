'use client';

import { useEffect, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { opsApi, type StaffShiftDTO } from '@repo/api';

const DOW = ['', 'Thứ Hai', 'Thứ Ba', 'Thứ Tư', 'Thứ Năm', 'Thứ Sáu', 'Thứ Bảy', 'Chủ nhật'];
const ROLES = { KITCHEN: 'Bếp', PACKING: 'Đóng gói', CASHIER: 'Thu ngân' } as const;
const field = 'rounded-lg border border-gray-200 bg-white px-2 py-1 text-sm';
const card = 'bg-white rounded-2xl border border-gray-100 p-5 space-y-3';

export function ShiftsTab() {
  const shifts = useQuery({ queryKey: ['ops', 'shifts'], queryFn: opsApi.shifts });
  const qc = useQueryClient();
  const [draft, setDraft] = useState<StaffShiftDTO[]>([]);
  const [message, setMessage] = useState('');
  useEffect(() => { if (shifts.data) setDraft([...shifts.data].sort((a, b) => a.dayOfWeek - b.dayOfWeek || a.startTime.localeCompare(b.startTime))); }, [shifts.data]);
  const save = useMutation({
    mutationFn: () => opsApi.saveShifts(draft),
    onSuccess: (d) => { qc.setQueryData(['ops', 'shifts'], d); setMessage('Đã lưu.'); },
    onError: () => setMessage('Chưa lưu được.'),
  });
  const update = (idx: number, patch: Partial<StaffShiftDTO>) => { setMessage(''); setDraft((d) => d.map((s, i) => (i === idx ? { ...s, ...patch } : s))); };

  if (shifts.isLoading) return <div className={card}>Đang tải ca làm...</div>;
  return (
    <div className={card}>
      {draft.length === 0 && <p className="text-sm text-gray-500">Chưa khai ca làm nào.</p>}
      {draft.map((s, idx) => (
        <div key={idx} className="flex flex-wrap items-center gap-2 text-sm">
          <select aria-label="Thứ" className={field} value={s.dayOfWeek} onChange={(e) => update(idx, { dayOfWeek: Number(e.target.value) })}>
            {DOW.slice(1).map((d, i) => <option key={d} value={i + 1}>{d}</option>)}
          </select>
          <input aria-label="Giờ bắt đầu" type="time" className={field} value={s.startTime} onChange={(e) => update(idx, { startTime: e.target.value })} />
          <span>đến</span>
          <input aria-label="Giờ kết thúc" type="time" className={field} value={s.endTime} onChange={(e) => update(idx, { endTime: e.target.value })} />
          <select aria-label="Vị trí" className={field} value={s.role} onChange={(e) => update(idx, { role: e.target.value })}>
            {Object.entries(ROLES).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
          </select>
          <input aria-label="Số người" type="number" min="1" className={`${field} w-16 text-right`} value={s.headcount} onChange={(e) => update(idx, { headcount: Number(e.target.value) })} />
          <span className="text-gray-500">người,</span>
          <input aria-label="Lương giờ" type="number" min="0" step="1000" className={`${field} w-28 text-right`} value={s.hourlyWage} onChange={(e) => update(idx, { hourlyWage: Number(e.target.value) })} />
          <span className="text-gray-500">đ/giờ</span>
          <button type="button" onClick={() => setDraft((d) => d.filter((_, i) => i !== idx))} className="px-2 text-gray-400 hover:text-rose-600">Xóa</button>
        </div>
      ))}
      <button type="button" className="text-sm font-medium text-[#4c9a2a]" onClick={() => setDraft((d) => [...d, { dayOfWeek: 1, startTime: '10:00', endTime: '14:00', role: 'KITCHEN', headcount: 1, hourlyWage: 25000 }])}>+ Thêm ca</button>
      <div className="flex items-center gap-3">
        <button type="button" onClick={() => save.mutate()} disabled={save.isPending} className="rounded-xl bg-[#78C841] px-4 py-2 text-sm text-white">{save.isPending ? 'Đang lưu...' : 'Lưu ca làm'}</button>
        {message && <span className="text-sm text-gray-600">{message}</span>}
      </div>
      <p className="text-xs text-gray-400">Ca làm dùng để tính chi phí từng khung giờ, từ đó cố vấn biết khung nào đang lỗ.</p>
    </div>
  );
}

export function ClosuresTab() {
  const closures = useQuery({ queryKey: ['ops', 'closures'], queryFn: opsApi.closures });
  const qc = useQueryClient();
  const [date, setDate] = useState('');
  const [reason, setReason] = useState('');
  const refresh = () => qc.invalidateQueries({ queryKey: ['ops', 'closures'] });
  const add = useMutation({ mutationFn: () => opsApi.addClosure({ closureDate: date, reason }), onSuccess: () => { setDate(''); setReason(''); refresh(); } });
  const remove = useMutation({ mutationFn: (id: number) => opsApi.removeClosure(id), onSuccess: refresh });

  return (
    <div className={card}>
      <div className="flex flex-wrap items-center gap-2">
        <input aria-label="Ngày nghỉ" type="date" className={field} value={date} onChange={(e) => setDate(e.target.value)} />
        <input aria-label="Lý do" className={`${field} flex-1`} placeholder="Lý do (không bắt buộc)" value={reason} onChange={(e) => setReason(e.target.value)} />
        <button type="button" disabled={!date || add.isPending} onClick={() => add.mutate()} className="rounded-xl bg-[#78C841] px-4 py-2 text-sm text-white disabled:opacity-40">Thêm ngày nghỉ</button>
      </div>
      {(add.isError || remove.isError) && <p className="text-sm text-rose-600">Chưa thực hiện được, bạn thử lại nhé.</p>}
      {(closures.data ?? []).length === 0 && <p className="text-sm text-gray-500">Chưa có ngày nghỉ nào.</p>}
      <ul className="space-y-1 text-sm">
        {[...(closures.data ?? [])].sort((a, b) => a.closureDate.localeCompare(b.closureDate)).map((c) => (
          <li key={c.id} className="flex justify-between border-t border-gray-50 py-1.5">
            <span>{c.closureDate.split('-').reverse().join('/')} {c.reason && <span className="text-gray-500">· {c.reason}</span>}</span>
            <button type="button" onClick={() => remove.mutate(c.id!)} className="text-gray-400 hover:text-rose-600">Xóa</button>
          </li>
        ))}
      </ul>
    </div>
  );
}
