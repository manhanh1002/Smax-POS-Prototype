# PRD: Orders Page Enhancement (Local Storage Version)

## 1. Overview
The goal is to upgrade the current static `/orders` page into a fully functional, interactive module that feels like a real application. Data will be persisted in the browser's `localStorage` to simulate a backend.

## 2. User Stories
- **View Orders**: As a user, I want to see a list of orders with status, total, and customer info.
- **Filter/Search**: As a user, I want to filter by status and search by customer name or order ID.
- **Create Order**: As a user, I want to create a new order with multiple products.
- **View Details**: As a user, I want to click an order to see its full details (items, shipping address).
- **Update Status**: As a user, I want to change an order's status (e.g., from New to Processing).
- **Delete Order**: As a user, I want to remove an order.

## 3. Data Model (TypeScript Interface)
```typescript
type OrderStatus = 'new' | 'processing' | 'shipped' | 'delivered' | 'cancelled' | 'returned';
type PaymentStatus = 'pending' | 'paid' | 'failed';

interface OrderItem {
  productId: number;
  productName: string;
  quantity: number;
  price: number;
}

interface Order {
  id: string; // e.g., "ORD-20250127-001"
  customerId: string;
  customerName: string;
  customerPhone: string;
  items: OrderItem[];
  totalAmount: number;
  status: OrderStatus;
  paymentStatus: PaymentStatus;
  createdAt: string; // ISO Date
  updatedAt: string;
  shippingAddress?: string;
}
```

## 4. Functional Requirements

### 4.1. Data Service (`src/services/orderService.ts`)
- `getOrders()`: Fetch all from localStorage (or init with mock data if empty).
- `getOrder(id)`: Fetch single.
- `createOrder(order)`: Add to list.
- `updateOrder(id, updates)`: Modify.
- `deleteOrder(id)`: Remove.

### 4.2. UI Components
- **Order List Table**:
    - Columns: Checkbox, ID, Customer, Items Count, Total, Status, Payment, Date, Actions.
    - Pagination: 10 items per page.
- **Order Detail Modal**:
    - Header: ID + Status Badge.
    - Body: Customer Info, Product List (Table), Summary (Subtotal, Tax, Total).
    - Footer: Action buttons (Print, Cancel Order, Update Status).
- **Create/Edit Modal**:
    - Customer selection (mock dropdown).
    - Product selection (add row capability).

### 4.3. Filters & Search
- Text input for ID/Name search.
- Date range picker (optional, simple Start/End date inputs for now).
- Status tabs (already partially implemented, need to wire to real logic).

## 5. Technical Stack
- **State Management**: React `useState` + `useEffect` (loading from Service).
- **Persistence**: `localStorage`.
- **Styling**: Tailwind CSS (existing).
- **Icons**: Lucide React.
- **Language**: Vietnamese.

## 6. Mock Data Initialization
On first load, if `localStorage` is empty, populate with ~20 diverse orders to showcase the UI.
