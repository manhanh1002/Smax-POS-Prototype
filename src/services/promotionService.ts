import { Promotion } from "../types";

const STORAGE_KEY = "promotions";

const MOCK_PROMOTIONS: Promotion[] = [
  {
    id: "PROMO-001",
    code: "WELCOME10",
    title: "Giảm 10% cho đơn hàng đầu tiên",
    type: "percentage",
    value: 10,
    scope: "order",
    minOrderValue: 200000,
    usageCount: 150,
    startDate: "2024-01-01T00:00:00Z",
    status: "active",
    createdAt: "2023-12-25T10:00:00Z",
    updatedAt: "2023-12-25T10:00:00Z",
  },
  {
    id: "PROMO-002",
    code: "FREESHIP500",
    title: "Freeship cho đơn trên 500k",
    type: "free_shipping",
    value: 0,
    scope: "order",
    minOrderValue: 500000,
    usageCount: 45,
    startDate: "2024-01-01T00:00:00Z",
    endDate: "2025-12-31T23:59:59Z",
    status: "active",
    createdAt: "2024-01-01T10:00:00Z",
    updatedAt: "2024-01-01T10:00:00Z",
  },
  {
    id: "PROMO-003",
    code: "SALE50K",
    title: "Giảm 50k cho bộ sưu tập Hè",
    type: "fixed_amount",
    value: 50000,
    scope: "categories",
    targetIds: [1], // Mock Category ID
    targetNames: ["Thời trang Hè"],
    usageCount: 12,
    usageLimit: 100,
    startDate: "2024-06-01T00:00:00Z",
    endDate: "2024-08-31T23:59:59Z",
    status: "active",
    createdAt: "2024-05-20T10:00:00Z",
    updatedAt: "2024-05-20T10:00:00Z",
  },
  {
    id: "PROMO-004",
    code: "FLASH20",
    title: "Flash Sale 20% (Hết hạn)",
    type: "percentage",
    value: 20,
    scope: "order",
    usageCount: 200,
    usageLimit: 200,
    startDate: "2023-11-11T00:00:00Z",
    endDate: "2023-11-12T00:00:00Z",
    status: "expired",
    createdAt: "2023-11-01T10:00:00Z",
    updatedAt: "2023-11-01T10:00:00Z",
  },
  {
    id: "PROMO-005",
    code: "TET2026",
    title: "Lì xì Tết 2026",
    type: "fixed_amount",
    value: 100000,
    scope: "order",
    usageCount: 0,
    startDate: "2026-02-01T00:00:00Z",
    endDate: "2026-02-10T23:59:59Z",
    status: "scheduled",
    createdAt: "2025-01-01T10:00:00Z",
    updatedAt: "2025-01-01T10:00:00Z",
  },
];

export const promotionService = {
  initialize() {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (!stored) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(MOCK_PROMOTIONS));
    }
  },

  getAll(): Promotion[] {
    this.initialize();
    const stored = localStorage.getItem(STORAGE_KEY);
    const promotions: Promotion[] = stored ? JSON.parse(stored) : [];
    
    // Auto-update status based on date
    const now = new Date();
    const updated = promotions.map(p => {
      let status = p.status;
      const start = new Date(p.startDate);
      const end = p.endDate ? new Date(p.endDate) : null;
      
      if (p.status !== 'disabled') {
        if (now < start) {
          status = 'scheduled';
        } else if (end && now > end) {
          status = 'expired';
        } else if (p.usageLimit && p.usageCount >= p.usageLimit) {
            // Keep active but maybe visual indicator? Or mark expired?
            // Shopify marks as "Used up" or similar. We can stick to 'active' but valid logic checks limit.
            // Or force 'expired' if limit reached.
            // Let's keep 'active' but UI shows limit reached.
            status = 'active'; 
        } else {
          status = 'active';
        }
      }
      return { ...p, status };
    });
    
    // Save back if status changed (simplified: always save for now to ensure consistency)
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    return updated;
  },

  getById(id: string): Promotion | undefined {
    const all = this.getAll();
    return all.find((p) => p.id === id);
  },

  create(data: Omit<Promotion, "id" | "createdAt" | "updatedAt" | "usageCount">): Promotion {
    const all = this.getAll();
    const newPromo: Promotion = {
      ...data,
      id: `PROMO-${Date.now()}`,
      usageCount: 0,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    all.unshift(newPromo);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(all));
    return newPromo;
  },

  update(id: string, data: Partial<Promotion>): Promotion | null {
    const all = this.getAll();
    const index = all.findIndex((p) => p.id === id);
    if (index === -1) return null;

    const updated = {
      ...all[index],
      ...data,
      updatedAt: new Date().toISOString(),
    };
    all[index] = updated;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(all));
    return updated;
  },

  incrementUsage(code: string): boolean {
    const all = this.getAll();
    const index = all.findIndex(p => p.code === code);
    if (index === -1) return false;

    const promo = all[index];
    // Check limit? Logic implies we already validated before calling this, 
    // but good to check. However, for incrementing, we just do it.
    
    promo.usageCount = (promo.usageCount || 0) + 1;
    promo.updatedAt = new Date().toISOString();
    
    all[index] = promo;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(all));
    return true;
  },

  delete(id: string): void {
    const all = this.getAll();
    const filtered = all.filter((p) => p.id !== id);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(filtered));
  },
};
