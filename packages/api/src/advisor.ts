import { http } from "./http";

// ======== Eatzy Advisor (eatzy-ai-service) ========
// Các endpoint của AI service trả JSON thuần (không bọc IBackendRes). Quán luôn lấy từ token.

export interface AdvisorAction {
  key: string;
  category: "REVIEW" | "INVENTORY" | "PURCHASING" | "PRICING" | "HOURS" | "MENU";
  priority: number;
  title: string;
  detail: string;
  suggestions?: string[];
  checks?: string[];
}

export interface AdvisorPrepItem {
  dish_id: number;
  name: string;
  q10: number;
  q50: number;
  q90: number;
  recommended_qty: number | null;
  baseline_qty: number | null;
  exp_profit_gain: number | null;
}

export interface AdvisorPurchase {
  ingredient_id: number;
  name: string;
  unit: string;
  on_hand: number;
  daily_need: number;
  days_left: number | null;
  supplier: string | null;
  lead_time_days: number;
  order_cutoff: string | null;
  suggest_order_qty: number;
  est_cost: number;
  urgent: boolean;
  overstock_risk: boolean;
}

export interface AdvisorReviewAlert {
  code: string;
  label: string;
  severity: string;
  recent_rate: number;
  baseline_rate: number;
  n_mentions: number;
  n_recent: number;
  first_seen: string;
  actions: string[];
  checks: string[];
  z: number;
}

export interface AdvisorReplyDraft {
  review_id: number;
  rating: number;
  comment: string;
  issues: string[];
  tone: string;
  draft: string;
  checks: { no_compensation_promise: boolean; length_ok: boolean };
}

export interface AdvisorBriefing {
  restaurant_id: number;
  restaurant_name: string;
  as_of: string;
  headline: string;
  weather: string | null;
  narration: string;
  prep: AdvisorPrepItem[];
  actions: AdvisorAction[];
  purchasing: AdvisorPurchase[];
  reviews: {
    summary: { n: number; avg_rating: number | null; with_text: number; reply_rate: number | null; top_issues: [string, number][] };
    alerts: AdvisorReviewAlert[];
    drafts: AdvisorReplyDraft[];
  };
  pricing: { dish_id: number; name: string; discount_pct: number; delta_profit: number; delta_profit_worst: number; epsilon: number; ci: [number, number]; date: string }[];
  menu: { items: { dish_id: number; name: string; qty: number; mix: number; contribution_margin: number; cls: string; tip: string }[] };
  combos: { items: string[]; support: number; confidence: number; lift: number }[];
  hours: { missed: { dow: number; hour: number; views_per_week: number; est_orders_per_week: number; est_profit_per_week: number }[]; low_hours: { hour: number; avg_gross_profit: number; staff_cost_per_hour: number }[]; assumptions?: string };
  variance: { ingredient_id: number; name: string; avg_rate_last2: number; baseline_rate: number }[];
  data_notes: string[];
}

export interface AdvisorAuditAction {
  id: number;
  action_key: string;
  category: string;
  title: string;
  status: "PROPOSED" | "ACCEPTED" | "REJECTED" | "APPLIED";
}

export interface AdvisorChatReply {
  answer: string;
  intent: string;
  sources: string[];
}

/** Trả lời của hệ đa tác tử: mọi con số đã được phản biện bằng mã đối chiếu với kết quả công cụ. */
export interface AdvisorLlmReply {
  answer: string;
  mode: "multi" | "single";
  agents: string[];
  tools: { tool: string; args: Record<string, unknown> }[];
  /** true khi LLM lỗi giữa chừng và câu trả lời đến từ bộ quy tắc. */
  fallback: boolean;
  critic: { final_ok?: boolean; numbers_checked?: number; rounds?: number; redacted?: number };
}

export interface AdvisorStatus {
  ok: boolean;
  today: string;
  llm: boolean;
}

const base = "/api/v1/ai/advisor";
const get = <T>(url: string) => http.get(url) as unknown as Promise<T>;

export const advisorApi = {
  getBriefing: (refresh = false) => get<AdvisorBriefing>(`${base}/briefing${refresh ? "?refresh=true" : ""}`),
  getActions: (status?: string) => get<AdvisorAuditAction[]>(`${base}/actions${status ? `?status=${status}` : ""}`),
  decide: (id: number, status: "ACCEPTED" | "REJECTED" | "APPLIED", note?: string) =>
    http.post(`${base}/actions/${id}/decision`, { status, note }) as unknown as Promise<{ id: number; status: string }>,
  chat: (message: string) => http.post(`${base}/chat`, { message }) as unknown as Promise<AdvisorChatReply>,
  /** Hỏi AI: single là một tác tử (nhanh), multi là nhiều chuyên gia; cả hai đều qua phản biện số liệu. 503 khi dịch vụ chưa có khóa, 502 khi nhà cung cấp lỗi. */
  chatLlm: (message: string, mode: 'single' | 'multi' = 'single') => http.post(`${base}/chat/llm`, { message, mode }, { timeout: 120_000 }) as unknown as Promise<AdvisorLlmReply>,
  getStatus: () => get<AdvisorStatus>(`${base}/status`),
};

// ======== Quản lý vận hành của quán (restaurant-service, /restaurants/my/...) ========

export interface IngredientDTO {
  id?: number;
  name: string;
  unit: string;
  unitCost?: number;
  shelfLifeDays?: number;
  packSize?: number;
  minOrderQty?: number;
  supplierId?: number;
  safetyDays?: number;
  active?: boolean;
}

export interface IngredientStockDTO {
  ingredientId: number;
  onHandQty: number;
  lastStocktakeAt: string | null;
  updatedAt: string | null;
}

export interface OpeningHoursDTO {
  id?: number;
  dayOfWeek: number;
  openTime: string;
  closeTime: string;
  seq?: number;
}

export interface DishOpsDTO {
  dishId: number;
  name: string;
  price: number;
  costPrice: number | null;
  perishability: string | null;
  salvageRate: number | null;
  prepTimeMinutes: number | null;
  active: boolean | null;
}

export interface BomLineDTO {
  dishId?: number;
  ingredientId: number;
  qtyPerPortion: number;
  wastePct?: number;
}

export interface StaffShiftDTO {
  id?: number;
  dayOfWeek: number;
  startTime: string;
  endTime: string;
  role: string;
  headcount: number;
  hourlyWage: number;
}

export interface ClosureDTO {
  id?: number;
  closureDate: string;
  reason?: string;
}

type Wrapped<T> = { data: T };
const my = "/api/v1/restaurants/my";
const unwrap = async <T>(p: Promise<unknown>) => ((await p) as Wrapped<T>).data;

export const opsApi = {
  ingredients: () => unwrap<IngredientDTO[]>(http.get(`${my}/inventory/ingredients`)),
  stock: () => unwrap<IngredientStockDTO[]>(http.get(`${my}/inventory/stock`)),
  receipt: (ingredientId: number, qty: number, unitCost?: number) => unwrap(http.post(`${my}/inventory/receipts`, { ingredientId, qty, unitCost })),
  stocktake: (ingredientId: number, qty: number) => unwrap(http.post(`${my}/inventory/stocktakes`, { ingredientId, qty })),
  waste: (ingredientId: number, qty: number, note?: string) => unwrap(http.post(`${my}/inventory/waste`, { ingredientId, qty, note })),
  saveIngredient: (body: IngredientDTO) => unwrap<IngredientDTO>(http.post(`${my}/inventory/ingredients`, body)),
  bom: () => unwrap<(BomLineDTO & { dishId: number })[]>(http.get(`${my}/inventory/bom`)),
  saveBom: (dishId: number, lines: BomLineDTO[]) => unwrap<BomLineDTO[]>(http.put(`${my}/inventory/bom/${dishId}`, lines)),
  shifts: () => unwrap<StaffShiftDTO[]>(http.get(`${my}/shifts`)),
  saveShifts: (rows: StaffShiftDTO[]) => unwrap<StaffShiftDTO[]>(http.put(`${my}/shifts`, rows)),
  closures: () => unwrap<ClosureDTO[]>(http.get(`${my}/closures`)),
  addClosure: (body: ClosureDTO) => unwrap<ClosureDTO>(http.post(`${my}/closures`, body)),
  removeClosure: (id: number) => unwrap<void>(http.delete(`${my}/closures/${id}`)),
  variance: (from: string, to: string) =>
    unwrap<{ ingredientId: number; name: string; theoretical: number; actual: number; diff: number; diffRate: number }[]>(http.get(`${my}/inventory/variance?from=${from}&to=${to}`)),
  hours: () => unwrap<OpeningHoursDTO[]>(http.get(`${my}/opening-hours`)),
  saveHours: (rows: OpeningHoursDTO[]) => unwrap<OpeningHoursDTO[]>(http.put(`${my}/opening-hours`, rows)),
  dishOps: () => unwrap<DishOpsDTO[]>(http.get(`${my}/dish-ops`)),
  saveDishOps: (dishId: number, body: Partial<DishOpsDTO>) => unwrap<DishOpsDTO>(http.put(`${my}/dish-ops/${dishId}`, body)),
};
