# PRD: Products Page Enhancement (Local Storage Version)

## 1. Overview
Upgrade the `/products` page to a fully functional product management module. Data will be persisted in `localStorage`.

## 2. User Stories
- **View Products**: See a list of products with Image (placeholder), Name, SKU, Price, Stock, Category, Status.
- **Search & Filter**: Search by Name/SKU. Filter by Category or Stock Status (In Stock/Low Stock/Out of Stock).
- **Create Product**: Add new product with Name, SKU, Price, Stock, Category, Description.
- **Edit Product**: Update existing product details.
- **Delete Product**: Remove a product (soft delete or hard delete).
- **Inventory Warning**: Visual highlights for low stock items.

## 3. Data Model (TypeScript Interface)

```typescript
// Update existing Product interface in src/types/index.ts
export interface Product {
  id: number;
  name: string;
  sku: string;
  price: number;
  costPrice?: number; // Giá vốn
  stock: number;
  category: string;
  image?: string; // URL or placeholder
  status: 'active' | 'inactive';
  description?: string;
  createdAt: string;
  updatedAt: string;
}
```

## 4. Functional Requirements

### 4.1. Data Service (`src/services/productService.ts`)
- `getProducts()`: Fetch all.
- `getProduct(id)`: Fetch one.
- `createProduct(product)`: Add.
- `updateProduct(id, updates)`: Modify.
- `deleteProduct(id)`: Remove.
- **Mock Data**: Initialize with ~50 varied products (Fashion items: Shirts, Pants, Accessories).

### 4.2. UI Components
- **Product List Table**:
    - Columns: Checkbox, Product (Image + Name), SKU, Category, Price, Stock (Color coded), Status, Actions.
    - Pagination: 10 items/page.
- **Product Create/Edit Modal**:
    - Tabs: General Info (Name, SKU, Category), Pricing (Price, Cost), Inventory (Stock).
    - Validation: Name and Price required. SKU must be unique.

### 4.3. Filters
- Search Input.
- Category Filter (Dropdown).
- Stock Filter (All, Low Stock, Out of Stock).

## 5. Technical Stack
- Same as Orders (React, Tailwind, LocalStorage).
- **Language**: Vietnamese.
