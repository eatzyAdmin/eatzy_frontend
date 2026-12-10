'use client';

import { useEffect, useMemo, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { opsApi } from '@repo/api';

const money = (v: number) => `${Math.round(v).toLocaleString('vi-VN')}đ`;
const field = 'rounded-lg border border-gray-200 bg-white px-2 py-1 text-sm';

interface Line { ingredientId: number | ''; qty: string; waste: string }

/** Khai báo một phần món dùng bao nhiêu nguyên liệu (định mức). Dùng ở trang Kho và ở màn sửa món. */
export default function RecipeEditor({ dishId }: { dishId: number }) {
  const qc = useQueryClient();
  const ingredients = useQuery({ queryKey: ['ops', 'ingredients'], queryFn: opsApi.ingredients });
  const stock = useQuery({ queryKey: ['ops', 'stock'], queryFn: opsApi.stock });
  const bom = useQuery({ queryKey: ['ops', 'bom'], queryFn: opsApi.bom });

  const [lines, setLines] = useState<Line[]>([]);
  const [message, setMessage] = useState('');
  const [adding, setAdding] = useState(false);
  const [fresh, setFresh] = useState({ name: '', unit: 'g', unitCost: '' });

  useEffect(() => {
    setLines((bom.data ?? []).filter((l) => l.dishId === dishId)
      .map((l) => ({ ingredientId: l.ingredientId, qty: String(l.qtyPerPortion), waste: String(Math.round((l.wastePct ?? 0) * 100)) })));
  }, [bom.data, dishId]);
  useEffect(() => { setMessage(''); }, [dishId]);

  const byId = useMemo(() => new Map((ingredients.data ?? []).map((i) => [i.id!, i])), [ingredients.data]);
  const onHand = useMemo(() => new Map((stock.data ?? []).map((s) => [s.ingredientId, s.onHandQty])), [stock.data]);

  const valid = lines.filter((l) => l.ingredientId !== '' && Number(l.qty) > 0);
  const need = (l: Line) => Number(l.qty) * (1 + (Number(l.waste) || 0) / 100);
  const cost = valid.reduce((s, l) => s + need(l) * (byId.get(l.ingredientId as number)?.unitCost ?? 0), 0);
  const portions = valid.length
    ? Math.max(0, Math.floor(Math.min(...valid.map((l) => (onHand.get(l.ingredientId as number) ?? 0) / need(l)))))
    : null;

  const save = useMutation({
    mutationFn: () => opsApi.saveBom(dishId, valid.map((l) => ({ ingredientId: l.ingredientId as number, qtyPerPortion: Number(l.qty), wastePct: (Number(l.waste) || 0) / 100 }))),
    onSuccess: () => { setMessage('Đã lưu.'); qc.invalidateQueries({ queryKey: ['ops', 'bom'] }); },
    onError: () => setMessage('Chưa lưu được, bạn thử lại nhé.'),
  });
  const useAsCost = useMutation({
    mutationFn: () => opsApi.saveDishOps(dishId, { costPrice: Math.round(cost) }),
    onSuccess: () => { setMessage('Đã cập nhật giá vốn.'); qc.invalidateQueries({ queryKey: ['ops', 'dishOps'] }); },
    onError: () => setMessage('Chưa cập nhật được giá vốn.'),
  });
  const addIngredient = useMutation({
    mutationFn: () => opsApi.saveIngredient({ name: fresh.name.trim(), unit: fresh.unit, unitCost: Number(fresh.unitCost) || 0 }),
    onSuccess: (i) => {
      setLines((ls) => [...ls, { ingredientId: i.id!, qty: '', waste: '0' }]);
      setFresh({ name: '', unit: 'g', unitCost: '' });
      setAdding(false);
      qc.invalidateQueries({ queryKey: ['ops', 'ingredients'] });
      qc.invalidateQueries({ queryKey: ['ops', 'stock'] });
    },
    onError: () => setMessage('Chưa thêm được nguyên liệu.'),
  });

  const update = (idx: number, patch: Partial<Line>) => { setMessage(''); setLines((ls) => ls.map((l, i) => (i === idx ? { ...l, ...patch } : l))); };
  const duplicated = new Set(valid.map((l) => l.ingredientId)).size !== valid.length;

  if (bom.isLoading || ingredients.isLoading) return <p className="text-sm text-gray-500">Đang tải định mức...</p>;
  if (bom.error || ingredients.error) return <p className="text-sm text-rose-600">Không tải được định mức.</p>;

  return (
    <div className="space-y-3">
      <p className="text-xs text-gray-500">Một phần món này dùng những gì. Chỉ cần khai nguyên liệu chính, đắt hoặc dễ hỏng.</p>
      {lines.length === 0 && <p className="text-sm text-gray-500">Món này chưa khai nguyên liệu, nên chưa trừ kho và chưa có gợi ý nhập hàng.</p>}
      {lines.map((l, idx) => {
        const unit = l.ingredientId === '' ? '' : byId.get(l.ingredientId)?.unit;
        return (
          <div key={idx} className="flex flex-wrap items-center gap-2 text-sm">
            <select aria-label="Nguyên liệu" className={`${field} min-w-40 flex-1`} value={l.ingredientId} onChange={(e) => update(idx, { ingredientId: e.target.value ? Number(e.target.value) : '' })}>
              <option value="">Chọn nguyên liệu</option>
              {(ingredients.data ?? []).map((i) => <option key={i.id} value={i.id}>{i.name} ({i.unit})</option>)}
            </select>
            <input aria-label="Lượng cho một phần" className={`${field} w-24 text-right`} type="number" min="0" step="any" value={l.qty} onChange={(e) => update(idx, { qty: e.target.value })} placeholder="Lượng" />
            <span className="w-8 text-gray-500">{unit}</span>
            <span className="text-gray-500">hao hụt</span>
            <input aria-label="Phần trăm hao hụt" className={`${field} w-16 text-right`} type="number" min="0" max="90" value={l.waste} onChange={(e) => update(idx, { waste: e.target.value })} />
            <span className="text-gray-500">%</span>
            <button type="button" onClick={() => { setMessage(''); setLines((ls) => ls.filter((_, i) => i !== idx)); }} className="px-2 text-gray-400 hover:text-rose-600">Xóa</button>
          </div>
        );
      })}

      <div className="flex flex-wrap gap-3 text-sm">
        <button type="button" onClick={() => setLines((ls) => [...ls, { ingredientId: '', qty: '', waste: '0' }])} className="font-medium text-[#4c9a2a]">+ Thêm dòng</button>
        <button type="button" onClick={() => setAdding((v) => !v)} className="text-gray-600">+ Nguyên liệu mới</button>
      </div>

      {adding && (
        <div className="flex flex-wrap items-center gap-2 rounded-xl bg-gray-50 p-3 text-sm">
          <input aria-label="Tên nguyên liệu mới" className={`${field} flex-1`} placeholder="Tên nguyên liệu" value={fresh.name} onChange={(e) => setFresh({ ...fresh, name: e.target.value })} />
          <select aria-label="Đơn vị" className={field} value={fresh.unit} onChange={(e) => setFresh({ ...fresh, unit: e.target.value })}>
            {['g', 'ml', 'cái'].map((u) => <option key={u}>{u}</option>)}
          </select>
          <input aria-label="Giá mỗi đơn vị" className={`${field} w-32`} type="number" min="0" step="any" placeholder="Giá / đơn vị (đ)" value={fresh.unitCost} onChange={(e) => setFresh({ ...fresh, unitCost: e.target.value })} />
          <button type="button" disabled={!fresh.name.trim() || addIngredient.isPending} onClick={() => addIngredient.mutate()} className="rounded-lg bg-gray-900 px-3 py-1.5 text-white disabled:opacity-40">Tạo</button>
        </div>
      )}

      {valid.length > 0 && (
        <div className="rounded-xl bg-gray-50 p-3 text-sm text-gray-700">
          <p>Giá nguyên liệu một phần: <b>{money(cost)}</b>{' '}
            <button type="button" disabled={!cost || useAsCost.isPending} onClick={() => useAsCost.mutate()} className="ml-2 text-[#4c9a2a] underline disabled:opacity-40">dùng làm giá vốn</button>
          </p>
          <p>Tồn kho hiện tại đủ làm khoảng <b>{portions}</b> phần.</p>
        </div>
      )}

      <div className="flex items-center gap-3">
        <button type="button" disabled={save.isPending || duplicated} onClick={() => save.mutate()} className="rounded-xl bg-[#78C841] px-4 py-2 text-sm text-white disabled:opacity-40">
          {save.isPending ? 'Đang lưu...' : 'Lưu nguyên liệu'}
        </button>
        {duplicated && <span className="text-sm text-rose-600">Một nguyên liệu đang bị chọn hai lần.</span>}
        {message && <span className="text-sm text-gray-600">{message}</span>}
      </div>
    </div>
  );
}
