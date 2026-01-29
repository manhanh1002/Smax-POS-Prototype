# Product Requirement Document (PRD) - Inventory Enhancement

## 1. Overview
The Inventory module is a critical component of the POS system, allowing store owners to track stock levels, manage stock movements (import/export), and view transaction history. This enhancement aims to transform the static placeholder into a fully functional, persistent module integrated with the Product system.

## 2. Goals
- **Real-time Stock Tracking**: Display accurate stock levels directly from the Product service.
- **Stock Movements**: Record and view history of all stock changes (Imports, Sales, Returns, Adjustments).
- **Stock Management**: Provide easy-to-use tools for importing goods and correcting stock discrepancies.
- **Data Persistence**: Store all inventory data (transactions) in local storage.
- **Enhanced UX**: Pagination for large lists and detailed stock breakdown by warehouse.

## 3. User Stories
- As a **Store Manager**, I want to see a list of all products with their current stock and cost price.
- As a **Store Manager**, I want to filter products by specific warehouses to see local availability.
- As a **Store Manager**, I want to see a detailed breakdown of stock per warehouse without cluttering the main view.
- As a **Warehouse Staff**, I want to record "Goods Receipt" (Nhập kho) when new supplies arrive.
- As a **Warehouse Staff**, I want to perform "Stock Count" (Kiểm kho) to correct discrepancies between system stock and physical stock.
- As a **Manager**, I want to see a history of stock movements to understand why stock is low or high, paginated for better readability.

## 4. Functional Requirements

### 4.1. Inventory Overview (Dashboard/List)
- **Display**: Table of products with:
  - SKU, Name, Image (mini).
  - Current Stock (Quantity).
  - Cost Price (Giá vốn).
  - Stock Value (Stock * Cost Price).
  - Status (In Stock, Low Stock, Out of Stock).
- **Pagination**:
  - Display 10 products per page.
  - Controls for Next/Previous/Page Numbers.
- **Filters**:
  - **Warehouse Filter**: Dropdown to select a specific warehouse or "All Warehouses".
  - **Advanced Filters**:
    - **Status**: Filter by "In Stock" (Sẵn hàng), "Low Stock" (Sắp hết), "Out of Stock" (Hết hàng).
    - **Category**: Filter by product category (dynamically loaded from product list).
    - **Stock Quantity**: Filter by range (Min - Max).
    - **Cost Price**: Filter by range (Min - Max).
    - **Stock Value**: Filter by range (Min - Max).
  - Search by Name/SKU.
- **Stock Detail Dropdown**:
  - Next to the "Total Stock" number, display a dropdown/popover icon.
  - On click/hover, show a list of stock quantities for that product in each warehouse (e.g., "Kho Tổng: 10", "Kho CN1: 5").

### 4.2. Stock Actions (Adjustments)
- **Import (Nhập hàng)**:
  - Add quantity to existing stock.
  - Required fields: Product, Quantity, Unit Cost (optional update), Supplier (optional), Note.
  - Effect: Increases stock, updates Cost Price (Weighted Average or Last Import Price - configurable, let's stick to Last Import Price for simplicity).
- **Adjustment/Check (Kiểm kho)**:
  - Set exact stock quantity.
  - Reason: Damaged, Lost, Found, System Error.
  - Effect: Updates stock to specific value.

### 4.3. Inventory History (Logs)
- **Log Data**:
  - Date/Time.
  - Transaction Type: Import (Nhập hàng), Sale (Bán hàng), Adjustment (Kiểm kho), Return (Hoàn trả).
  - Product Name/SKU.
  - Quantity Change (+/-).
  - New Balance (Stock after change).
  - User/Staff (Mock "Admin").
  - Note/Reason.
- **Pagination**:
  - Display 10 transactions per page.
  - Controls for Next/Previous/Page Numbers.

## 5. Data Model

### 5.1. InventoryTransaction
```typescript
export type TransactionType = 'import' | 'sale' | 'adjustment' | 'return' | 'transfer_in' | 'transfer_out';

export interface InventoryTransaction {
  id: string; // UUID
  productId: number;
  productName: string;
  sku: string;
  type: TransactionType;
  quantityChange: number; // Positive for import/return, negative for sale
  newStock: number; // Snapshot of stock after transaction
  costPrice?: number; // For imports
  warehouseId: number;
  warehouseName: string;
  reason?: string; // Optional note
  createdAt: string; // ISO Date
  referenceId?: string; // e.g., Order ID
}
```

## 6. Technical Implementation
- **Services**:
  - `inventoryService`: Manages `InventoryTransaction[]` in localStorage (`inventory_transactions`).
  - **Integration**:
    - When `inventoryService.addTransaction()` is called, it must also call `productService.update()` to change the product's `stock` and `costPrice`.
    - **Note**: `orderService` should ideally call `inventoryService` when an order is placed (future refactor), but for now, we can simulate stock deduction or just manually adjust in Inventory page for this scope. *Better approach*: We will expose a method `inventoryService.recordSale(order)` that can be hooked up later. For this task, we focus on the Inventory Page features (Import/Adjust).

## 7. UI/UX Design
- **Tabs**:
  - **Tổng quan (Overview)**: Main product list with stock indicators, warehouse filter, and pagination.
  - **Lịch sử kho (History)**: Table of all transactions with pagination.
- **Modals**:
  - **Nhập kho / Kiểm kho**: A unified or separate modal to select product and enter quantity/new stock.

## 8. Constraints & Assumptions
- Single user (Admin).
- LocalStorage limit (5MB) - we assume reasonable data size for demo.
- No backend; all logic client-side.
