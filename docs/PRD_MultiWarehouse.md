# Product Requirement Document (PRD) - Multi-Warehouse & Stock Transfers

## 1. Overview
This enhancement extends the Inventory module to support **Multiple Warehouses**. It allows businesses to manage stock across different physical locations (Main Store, Warehouse A, Warehouse B) and link them to specific Sales Channels (e.g., Warehouse A for Shopee, Main Store for Walk-in customers). Additionally, it introduces **Stock Transfers** to move inventory between warehouses with a request/approval workflow.

## 2. Goals
- **Multi-Location Tracking**: Track stock levels independently for each warehouse.
- **Channel Linking**: Associate warehouses with sales channels (POS, Facebook, Shopee, Website).
- **Stock Transfers**: Formal process for moving stock (Request -> Approve -> Move).
- **Unified Visibility**: View total stock vs. specific warehouse stock.

## 3. User Stories
- As a **Manager**, I want to create a new "Online Warehouse" to separate stock for E-commerce orders.
- As a **Manager**, I want to link "Store Warehouse" to the POS channel so walk-in sales deduct from there.
- As a **Staff**, I want to request a transfer of 50 items from "Main Warehouse" to "Store Warehouse" because we are running low.
- As a **Manager**, I want to approve transfer requests to execute the stock movement.
- As a **Manager**, I want to see the history of transfers.

## 4. Functional Requirements

### 4.1. Warehouse Management
- **CRUD Operations**: Create, Read, Update, Delete warehouses.
- **Fields**: Name, Code, Address, Manager, Linked Channels (Array of: 'POS', 'Facebook', 'Shopee', 'Website', 'Lazada', 'Tiktok').
- **Default Warehouse**: One warehouse must be designated as "Default" (usually Main Store).

### 4.2. Multi-Warehouse Inventory
- **Stock Data**:
  - `Product` entity keeps `stock` (Total).
  - New `WarehouseStock` entity tracks `{ productId, warehouseId, quantity }`.
- **Transactions**:
  - All Inventory Transactions (Import, Sale, Adjust) must now reference a `warehouseId`.
  - "Import" increases stock in a specific warehouse.
  - "Sale" deducts stock from the warehouse linked to the order's channel (defaulting to Main if not specified).

### 4.3. Stock Transfers (Chuyển kho)
- **Workflow**:
  1.  **Draft/Request**: Created by staff. Source Warehouse, Dest Warehouse, Items (Product + Qty), Note.
  2.  **Approved/Completed**: Stock is deducted from Source and added to Dest immediately (for simplicity in this phase).
  3.  **Cancelled**: Request voided.
- **UI**:
  - List of Transfer Receipts.
  - Detail View of a Transfer.
  - Create Transfer Modal.

## 5. Data Model Updates

### 5.1. Warehouse
```typescript
export type SalesChannel = 'POS' | 'Facebook' | 'Shopee' | 'Lazada' | 'Tiktok' | 'Website';

export interface Warehouse {
  id: number;
  name: string;
  code: string;
  address?: string;
  manager?: string;
  isDefault: boolean;
  linkedChannels: SalesChannel[];
  createdAt: string;
  updatedAt: string;
}
```

### 5.2. WarehouseStock (Internal/Storage)
```typescript
export interface WarehouseStock {
  id: string; // Composite key-like: "wh_{id}_prod_{id}"
  warehouseId: number;
  productId: number;
  quantity: number;
}
```

### 5.3. StockTransfer
```typescript
export type TransferStatus = 'pending' | 'completed' | 'cancelled';

export interface TransferItem {
  productId: number;
  productName: string;
  sku: string;
  quantity: number;
}

export interface StockTransfer {
  id: string; // "TRF-2025..."
  sourceWarehouseId: number;
  destWarehouseId: number;
  sourceWarehouseName: string;
  destWarehouseName: string;
  items: TransferItem[];
  status: TransferStatus;
  note?: string;
  createdBy: string;
  approvedBy?: string;
  createdAt: string;
  updatedAt: string;
}
```

### 5.4. InventoryTransaction (Update)
- Add `warehouseId: number`.
- Add `warehouseName: string`.

## 6. Technical Implementation Strategy
1.  **Initialize**: Create default "Main Warehouse" if none exists.
2.  **Migration**: Existing products with `stock` need to be assigned to the Default Warehouse initially.
3.  **Services**:
    - `warehouseService`: Manage Warehouses.
    - `inventoryService`:
        - `getStock(productId, warehouseId)`
        - `updateStock(productId, warehouseId, delta)`
        - `transferStock(transferData)`
4.  **UI Refactor**:
    - **Inventory Page**:
        - **Tabs**: Overview | Warehouses | Transfers | History.
        - **Overview**: Add specific Warehouse Filter dropdown.
        - **Warehouses**: List & Create/Edit Modal.
        - **Transfers**: List & Create Modal.
