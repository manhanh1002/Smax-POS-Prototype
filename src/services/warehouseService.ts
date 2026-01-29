import { Warehouse, WarehouseStock, Product } from "../types";
import { storage } from "./storage";

const WAREHOUSE_KEY = "warehouses";
const WAREHOUSE_STOCK_KEY = "warehouse_stocks";

// Initial Mock Data
const DEFAULT_WAREHOUSE: Warehouse = {
  id: 1,
  name: "Kho Chính (Cửa hàng)",
  code: "MAIN",
  address: "123 Đường ABC, TP.HCM",
  manager: "Nguyễn Văn A",
  isDefault: true,
  linkedChannels: ["POS", "Website"],
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
};

export const warehouseService = {
  getAll: (): Warehouse[] => {
    const warehouses = storage.get<Warehouse[]>(WAREHOUSE_KEY, []);
    if (warehouses.length === 0) {
      storage.set(WAREHOUSE_KEY, [DEFAULT_WAREHOUSE]);
      return [DEFAULT_WAREHOUSE];
    }
    return warehouses;
  },

  getById: (id: number): Warehouse | undefined => {
    return warehouseService.getAll().find((w) => w.id === id);
  },

  create: (data: Omit<Warehouse, "id" | "createdAt" | "updatedAt">): Warehouse => {
    const warehouses = warehouseService.getAll();
    const newWarehouse: Warehouse = {
      ...data,
      id: warehouses.length > 0 ? Math.max(...warehouses.map((w) => w.id)) + 1 : 1,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    storage.set(WAREHOUSE_KEY, [...warehouses, newWarehouse]);
    return newWarehouse;
  },

  update: (id: number, data: Partial<Warehouse>): Warehouse | null => {
    const warehouses = warehouseService.getAll();
    const index = warehouses.findIndex((w) => w.id === id);
    if (index === -1) return null;

    const updated = { ...warehouses[index], ...data, updatedAt: new Date().toISOString() };
    warehouses[index] = updated;
    storage.set(WAREHOUSE_KEY, warehouses);
    return updated;
  },

  delete: (id: number): boolean => {
    const warehouses = warehouseService.getAll();
    // Prevent deleting default warehouse
    const warehouse = warehouses.find((w) => w.id === id);
    if (warehouse?.isDefault) return false;

    const filtered = warehouses.filter((w) => w.id !== id);
    storage.set(WAREHOUSE_KEY, filtered);
    return true;
  },

  // Stock Management per Warehouse
  getAllStocks: (): WarehouseStock[] => {
    return storage.get<WarehouseStock[]>(WAREHOUSE_STOCK_KEY, []);
  },

  getStock: (warehouseId: number, productId: number, variantId?: string): number => {
    const stocks = storage.get<WarehouseStock[]>(WAREHOUSE_STOCK_KEY, []);
    const record = stocks.find((s) => s.warehouseId === warehouseId && s.productId === productId && s.variantId === variantId);
    return record ? record.quantity : 0;
  },

  updateStock: (warehouseId: number, productId: number, delta: number, variantId?: string) => {
    const stocks = storage.get<WarehouseStock[]>(WAREHOUSE_STOCK_KEY, []);
    
    // Normalize variantId: treat empty string, null, undefined as equivalent for non-variant products
    const normalizedVariantId = (!variantId || variantId === "") ? undefined : variantId;

    const index = stocks.findIndex((s) => {
        const sVariant = (!s.variantId || s.variantId === "") ? undefined : s.variantId;
        return s.warehouseId === warehouseId && s.productId === productId && sVariant === normalizedVariantId;
    });

    if (index > -1) {
      stocks[index].quantity += delta;
      storage.set(WAREHOUSE_STOCK_KEY, stocks);
    } else {
      // If reducing stock and record doesn't exist, we should probably create it (negative stock allowed?)
      // Or maybe we should initialize it with 0 first? 
      // For now, let's create it.
      const newStock: WarehouseStock = {
        id: normalizedVariantId ? `wh_${warehouseId}_prod_${productId}_var_${normalizedVariantId}` : `wh_${warehouseId}_prod_${productId}`,
        warehouseId,
        productId,
        variantId: normalizedVariantId,
        quantity: delta, // If delta is negative, stock becomes negative
      };
      storage.set(WAREHOUSE_STOCK_KEY, [...stocks, newStock]);
    }
  },

  // Initialize stocks from Product.stock for Default Warehouse if empty or missing
  initializeStocks: (products: Product[]) => {
    let stocks = storage.get<WarehouseStock[]>(WAREHOUSE_STOCK_KEY, []);
    const defaultWh = warehouseService.getAll().find(w => w.isDefault);
    if (!defaultWh) return;

    let hasChanges = false;

    products.forEach(p => {
      if (p.hasVariants && p.variants) {
        p.variants.forEach(v => {
          // Check if stock record exists for this variant in ANY warehouse
          // Actually, we should check if it exists in the DEFAULT warehouse, 
          // or if the total across all warehouses matches. 
          // Simplified strategy: If NO record exists for this variant in DEFAULT warehouse, create it.
          // This allows users to have moved stock to other warehouses, but ensures new variants get an entry.
          
          const existing = stocks.find(s => s.warehouseId === defaultWh.id && s.productId === p.id && s.variantId === v.id);
          
          if (!existing) {
            stocks.push({
              id: `wh_${defaultWh.id}_prod_${p.id}_var_${v.id}`,
              warehouseId: defaultWh.id,
              productId: p.id,
              variantId: v.id,
              quantity: v.stock // Initial stock from product definition
            });
            hasChanges = true;
          }
        });
      } else {
        // Simple product
        const existing = stocks.find(s => s.warehouseId === defaultWh.id && s.productId === p.id && !s.variantId);
        
        if (!existing) {
          stocks.push({
            id: `wh_${defaultWh.id}_prod_${p.id}`,
            warehouseId: defaultWh.id,
            productId: p.id,
            quantity: p.stock
          });
          hasChanges = true;
        }
      }
    });
    
    if (hasChanges) {
      storage.set(WAREHOUSE_STOCK_KEY, stocks);
    }
  }
};
