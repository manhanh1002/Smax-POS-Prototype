import { InventoryTransaction, TransactionType, Product, StockTransfer, TransferStatus } from "../types";
import { storage } from "./storage";
import { productService } from "./productService";
import { warehouseService } from "./warehouseService";

const STORAGE_KEY = "inventory_transactions";
const TRANSFER_KEY = "stock_transfers";

// Helper to get default warehouse ID (Mock: 1)
const DEFAULT_WAREHOUSE_ID = 1;

export const inventoryService = {
  getAllTransactions: (): InventoryTransaction[] => {
    return storage.get<InventoryTransaction[]>(STORAGE_KEY, []).sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  },

  getTransactionsByWarehouse: (warehouseId: number): InventoryTransaction[] => {
    return inventoryService.getAllTransactions().filter(t => t.warehouseId === warehouseId);
  },

  // Initialize stocks if empty
  initialize: () => {
    const products = productService.getAll();
    warehouseService.initializeStocks(products);
    
    // Check if transactions exist, if not create mock ones linked to Default Warehouse
    const transactions = storage.get<InventoryTransaction[]>(STORAGE_KEY, []);
    if (transactions.length === 0) {
      // Create simplified mocks
      const mocks: InventoryTransaction[] = products.map(p => ({
        id: crypto.randomUUID(),
        productId: p.id,
        productName: p.name,
        sku: p.sku,
        type: 'import',
        quantityChange: p.stock,
        newStock: p.stock,
        warehouseId: DEFAULT_WAREHOUSE_ID,
        warehouseName: "Kho Chính (Cửa hàng)",
        reason: 'Khởi tạo hệ thống',
        createdAt: new Date().toISOString(),
      }));
      storage.set(STORAGE_KEY, mocks);
    }
  },

  createTransaction: (data: {
    productId: number;
    variantId?: string;
    warehouseId: number;
    type: TransactionType;
    quantityChange: number;
    costPrice?: number;
    reason?: string;
    referenceId?: string;
  }): InventoryTransaction | null => {
    const product = productService.getById(data.productId);
    const warehouse = warehouseService.getById(data.warehouseId);
    if (!product || !warehouse) return null;

    let targetName = product.name;
    let targetSku = product.sku;

    if (data.variantId && product.variants) {
        const variant = product.variants.find(v => v.id === data.variantId);
        if (variant) {
            targetName = variant.name;
            targetSku = variant.sku;
        }
    }

    // 1. Update Warehouse Stock
    warehouseService.updateStock(data.warehouseId, data.productId, data.quantityChange, data.variantId);
    const newWarehouseStock = warehouseService.getStock(data.warehouseId, data.productId, data.variantId);

    // 2. Update Product Stock (Global & Variant)
    productService.updateStock(data.productId, data.quantityChange, data.variantId);

    // Update cost price if import
    if (data.type === 'import' && data.costPrice) {
       productService.update(product.id, { costPrice: data.costPrice });
    }

    // 3. Create Transaction Record
    const transaction: InventoryTransaction = {
      id: crypto.randomUUID(),
      productId: product.id,
      variantId: data.variantId,
      productName: targetName,
      sku: targetSku,
      type: data.type,
      quantityChange: data.quantityChange,
      newStock: newWarehouseStock, // Record stock AT THAT WAREHOUSE
      warehouseId: data.warehouseId,
      warehouseName: warehouse.name,
      costPrice: data.costPrice,
      reason: data.reason,
      createdAt: new Date().toISOString(),
      referenceId: data.referenceId
    };

    const transactions = inventoryService.getAllTransactions();
    storage.set(STORAGE_KEY, [transaction, ...transactions]);

    return transaction;
  },

  // --- Transfers ---

  getAllTransfers: (): StockTransfer[] => {
    return storage.get<StockTransfer[]>(TRANSFER_KEY, []).sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  },

  createTransferRequest: (data: {
    sourceWarehouseId: number;
    destWarehouseId: number;
    items: { productId: number; variantId?: string; quantity: number }[];
    note?: string;
    createdBy: string;
  }): StockTransfer => {
    const source = warehouseService.getById(data.sourceWarehouseId);
    const dest = warehouseService.getById(data.destWarehouseId);
    if (!source || !dest) throw new Error("Kho không tồn tại");

    const itemsWithDetails = data.items.map(item => {
      const p = productService.getById(item.productId);
      let name = p?.name || "Unknown";
      let sku = p?.sku || "N/A";

      if (item.variantId && p?.variants) {
          const v = p.variants.find(varItem => varItem.id === item.variantId);
          if (v) {
              name = v.name;
              sku = v.sku;
          }
      }

      return {
        productId: item.productId,
        variantId: item.variantId,
        productName: name,
        sku: sku,
        quantity: item.quantity
      };
    });

    const transfer: StockTransfer = {
      id: `TRF-${Date.now()}`,
      sourceWarehouseId: data.sourceWarehouseId,
      destWarehouseId: data.destWarehouseId,
      sourceWarehouseName: source.name,
      destWarehouseName: dest.name,
      items: itemsWithDetails,
      status: 'pending',
      note: data.note,
      createdBy: data.createdBy,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    const transfers = inventoryService.getAllTransfers();
    storage.set(TRANSFER_KEY, [transfer, ...transfers]);
    return transfer;
  },

  approveTransfer: (transferId: string, approvedBy: string): boolean => {
    const transfers = inventoryService.getAllTransfers();
    const index = transfers.findIndex(t => t.id === transferId);
    if (index === -1 || transfers[index].status !== 'pending') return false;

    const transfer = transfers[index];

    // Execute Stock Movement
    // 1. Deduct from Source
    transfer.items.forEach(item => {
      inventoryService.createTransaction({
        productId: item.productId,
        variantId: item.variantId,
        warehouseId: transfer.sourceWarehouseId,
        type: 'transfer_out',
        quantityChange: -item.quantity,
        reason: `Chuyển kho tới ${transfer.destWarehouseName} (#${transfer.id})`,
        referenceId: transfer.id
      });

      // 2. Add to Dest
      inventoryService.createTransaction({
        productId: item.productId,
        variantId: item.variantId,
        warehouseId: transfer.destWarehouseId,
        type: 'transfer_in',
        quantityChange: item.quantity,
        reason: `Nhận từ kho ${transfer.sourceWarehouseName} (#${transfer.id})`,
        referenceId: transfer.id
      });
    });

    // Update Status
    transfer.status = 'completed';
    transfer.approvedBy = approvedBy;
    transfer.updatedAt = new Date().toISOString();
    
    transfers[index] = transfer;
    storage.set(TRANSFER_KEY, transfers);
    return true;
  },

  cancelTransfer: (transferId: string): boolean => {
    const transfers = inventoryService.getAllTransfers();
    const index = transfers.findIndex(t => t.id === transferId);
    if (index === -1 || transfers[index].status !== 'pending') return false;

    transfers[index].status = 'cancelled';
    transfers[index].updatedAt = new Date().toISOString();
    storage.set(TRANSFER_KEY, transfers);
    return true;
  }
};
