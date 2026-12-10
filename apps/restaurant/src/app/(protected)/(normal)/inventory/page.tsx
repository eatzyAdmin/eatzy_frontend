'use client';

import { useEffect, useMemo, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { opsApi, type IngredientDTO, type OpeningHoursDTO } from '@repo/api';
import { useLoading } from '@repo/ui';
import RecipeEditor from '@/features/inventory/RecipeEditor';
import { ClosuresTab, ShiftsTab } from '@/features/inventory/StaffTabs';

const DOW = ['', 'Thứ Hai', 'Thứ Ba', 'Thứ Tư', 'Thứ Năm', 'Thứ Sáu', 'Thứ Bảy', 'Chủ nhật'];
const money = (v?: number | null) => (v == null ? '—' : `${Math.round(v).toLocaleString('vi-VN')}đ`);
const num = (v?: number | null) => (v == null ? '—' : Math.round(v).toLocaleString('vi-VN'));

type Tab = 'stock' | 'recipe' | 'cost' | 'hours' | 'shifts' | 'closures';

export default function InventoryPage() {
  const { hide } = useLoading();
  const qc = useQueryClient();
  useEffect(() => { hide(); }, [hide]);
  const [tab, setTab] = useState<Tab>('stock');
  const [qtyInput, setQtyInput] = useState<Record<number, string>>({});

  const ingredients = useQuery({ queryKey: ['ops', 'ingredients'], queryFn: opsApi.ingredients });
  const stock = useQuery({ queryKey: ['ops', 'stock'], queryFn: opsApi.stock });
  const dishOps = useQuery({ queryKey: ['ops', 'dishOps'], queryFn: opsApi.dishOps, enabled: tab === 'cost' || tab === 'recipe' });
  const bom = useQuery({ queryKey: ['ops', 'bom'], queryFn: opsApi.bom, enabled: tab === 'recipe' });
  const [recipeDish, setRecipeDish] = useState<number | null>(null);
  const hours = useQuery({ queryKey: ['ops', 'hours'], queryFn: opsApi.hours, enabled: tab === 'hours' });
  const [draftHours, setDraftHours] = useState<OpeningHoursDTO[] | null>(null);
  useEffect(() => { if (hours.data) setDraftHours(hours.data); }, [hours.data]);

  const onHand = useMemo(() => new Map((stock.data ?? []).map((s) => [s.ingredientId, s])), [stock.data]);
  const refreshStock = () => qc.invalidateQueries({ queryKey: ['ops', 'stock'] });
  const act = useMutation({
    mutationFn: (v: { kind: 'receipt' | 'stocktake' | 'waste'; id: number; qty: number }) => opsApi[v.kind](v.id, v.qty),
    onSuccess: (_d, v) => { refreshStock(); setQtyInput((m) => ({ ...m, [v.id]: '' })); },
  });
  const saveCost = useMutation({
    mutationFn: (v: { dishId: number; costPrice: number }) => opsApi.saveDishOps(v.dishId, { costPrice: v.costPrice }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['ops', 'dishOps'] }),
  });
  const saveHours = useMutation({ mutationFn: (rows: OpeningHoursDTO[]) => opsApi.saveHours(rows), onSuccess: (d) => qc.setQueryData(['ops', 'hours'], d) });

  const tabBtn = (t: Tab, label: string) => (
    <button onClick={() => setTab(t)} className={`px-4 py-2 rounded-xl text-sm ${tab === t ? 'bg-[#78C841] text-white' : 'bg-white text-gray-700 border border-gray-200'}`}>{label}</button>
  );

  return (
    <div className="max-w-6xl mx-auto p-4 md:p-8 md:pl-32 space-y-5">
      <h1 className="text-2xl font-bold text-gray-900">Kho & vận hành</h1>
      <div className="flex flex-wrap gap-2">{tabBtn('stock', 'Tồn kho nguyên liệu')}{tabBtn('recipe', 'Nguyên liệu theo món')}{tabBtn('cost', 'Giá vốn món')}{tabBtn('hours', 'Giờ mở cửa')}{tabBtn('shifts', 'Ca làm')}{tabBtn('closures', 'Ngày nghỉ')}</div>

      {tab === 'recipe' && (
        <div className="grid md:grid-cols-[260px_1fr] gap-4">
          <ul className="bg-white rounded-2xl border border-gray-100 p-2 text-sm self-start">
            {(dishOps.data ?? []).map((d) => {
              const count = (bom.data ?? []).filter((l) => l.dishId === d.dishId).length;
              return (
                <li key={d.dishId}>
                  <button onClick={() => setRecipeDish(d.dishId)} className={`w-full text-left rounded-xl px-3 py-2 ${recipeDish === d.dishId ? 'bg-[#78C841]/15' : 'hover:bg-gray-50'}`}>
                    <span className="block text-gray-900">{d.name}</span>
                    <span className={`text-xs ${count ? 'text-gray-400' : 'text-amber-600'}`}>{count ? `${count} nguyên liệu` : 'chưa khai'}</span>
                  </button>
                </li>
              );
            })}
          </ul>
          <div className="bg-white rounded-2xl border border-gray-100 p-5">
            {recipeDish == null ? <p className="text-sm text-gray-500">Chọn một món ở danh sách để xem hoặc khai nguyên liệu.</p> : <RecipeEditor dishId={recipeDish} />}
          </div>
        </div>
      )}
      {tab === 'shifts' && <ShiftsTab />}
      {tab === 'closures' && <ClosuresTab />}

      {tab === 'stock' && (
        <div className="bg-white rounded-2xl border border-gray-100 p-5 overflow-x-auto">
          <table className="w-full text-sm">
            <thead><tr className="text-left text-gray-500"><th className="py-2">Nguyên liệu</th><th>Tồn hệ thống</th><th>Đơn giá</th><th>Hạn dùng</th><th>Nhập / Kiểm kê / Hủy</th></tr></thead>
            <tbody>
              {(ingredients.data ?? []).map((i: IngredientDTO) => (
                <tr key={i.id} className="border-t border-gray-50">
                  <td className="py-2">{i.name}</td>
                  <td>{num(onHand.get(i.id!)?.onHandQty)} {i.unit}</td>
                  <td>{money(i.unitCost)}/{i.unit}</td>
                  <td>{i.shelfLifeDays ? `${i.shelfLifeDays} ngày` : '—'}</td>
                  <td>
                    <div className="flex gap-1 items-center">
                      <input value={qtyInput[i.id!] ?? ''} onChange={(e) => setQtyInput((m) => ({ ...m, [i.id!]: e.target.value }))} placeholder="Số lượng" className="w-24 rounded-lg border border-gray-200 px-2 py-1" />
                      {(['receipt', 'stocktake', 'waste'] as const).map((k) => (
                        <button key={k} disabled={!qtyInput[i.id!] || act.isPending} onClick={() => act.mutate({ kind: k, id: i.id!, qty: Number(qtyInput[i.id!]) })} className="px-2 py-1 rounded-lg bg-gray-100 hover:bg-gray-200 text-xs disabled:opacity-40">
                          {k === 'receipt' ? 'Nhập' : k === 'stocktake' ? 'Kiểm kê' : 'Hủy'}
                        </button>
                      ))}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="mt-3 text-xs text-gray-400">Khi đơn giao xong, hệ thống tự trừ nguyên liệu theo định mức. Kiểm kê đặt lại tồn theo số bạn đếm được.</p>
        </div>
      )}

      {tab === 'cost' && (
        <div className="bg-white rounded-2xl border border-gray-100 p-5 overflow-x-auto">
          <table className="w-full text-sm">
            <thead><tr className="text-left text-gray-500"><th className="py-2">Món</th><th>Giá bán</th><th>Giá vốn</th><th>Lãi gộp</th><th>Độ dễ hỏng</th></tr></thead>
            <tbody>
              {(dishOps.data ?? []).map((d) => (
                <tr key={d.dishId} className="border-t border-gray-50">
                  <td className="py-2">{d.name}</td><td>{money(d.price)}</td>
                  <td><input defaultValue={d.costPrice ?? ''} className="w-24 rounded-lg border border-gray-200 px-2 py-1" onBlur={(e) => { const v = Number(e.target.value); if (v > 0 && v !== d.costPrice) saveCost.mutate({ dishId: d.dishId, costPrice: v }); }} /></td>
                  <td>{d.costPrice ? `${Math.round((1 - d.costPrice / d.price) * 100)}%` : '—'}</td><td>{d.perishability ?? '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="mt-3 text-xs text-gray-400">Giá vốn chính xác giúp cố vấn tính đúng lợi nhuận khi đề xuất số lượng chuẩn bị và khuyến mãi.</p>
        </div>
      )}

      {tab === 'hours' && draftHours && (
        <div className="bg-white rounded-2xl border border-gray-100 p-5 space-y-2">
          {draftHours.map((h, idx) => (
            <div key={idx} className="flex items-center gap-3 text-sm">
              <span className="w-24">{DOW[h.dayOfWeek]}</span>
              <input type="time" value={h.openTime} onChange={(e) => setDraftHours(draftHours.map((x, i) => i === idx ? { ...x, openTime: e.target.value } : x))} className="rounded-lg border border-gray-200 px-2 py-1" />
              <span>đến</span>
              <input type="time" value={h.closeTime} onChange={(e) => setDraftHours(draftHours.map((x, i) => i === idx ? { ...x, closeTime: e.target.value } : x))} className="rounded-lg border border-gray-200 px-2 py-1" />
            </div>
          ))}
          <button onClick={() => saveHours.mutate(draftHours)} disabled={saveHours.isPending} className="mt-3 px-4 py-2 rounded-xl bg-[#78C841] text-white text-sm">{saveHours.isPending ? 'Đang lưu...' : 'Lưu giờ mở cửa'}</button>
          <p className="text-xs text-gray-400">Giờ đóng nhỏ hơn giờ mở nghĩa là mở qua nửa đêm.</p>
        </div>
      )}
    </div>
  );
}
