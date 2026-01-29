# Product Requirement Document (PRD) - Promotions Module

## 1. Overview
The Promotions module allows store owners to create and manage discount codes and automatic discounts to drive sales. This implementation aims to mimic Shopify's robust promotion system, providing flexibility in discount types, eligibility, and usage limits.

## 2. Goals
- **Flexible Discount Types**: Support Percentage, Fixed Amount, and Free Shipping.
- **Granular Control**: Define what the discount applies to (Products, Collections, or Entire Order).
- **Usage Restrictions**: Set minimum purchase requirements, usage limits, and active dates.
- **Real-time Validation**: Ensure discounts are applied correctly based on cart contents (future scope for Cart/POS, but data model must support it).
- **Management UI**: A clean, intuitive interface to list, create, edit, and delete promotions.

## 3. User Stories
- As a **Store Manager**, I want to create a "10% Off" discount code for all products.
- As a **Store Manager**, I want to create a "Free Shipping" code for orders over 500k.
- As a **Store Manager**, I want to limit a discount code to be used only 100 times total.
- As a **Store Manager**, I want to schedule a promotion to start next week and end automatically.
- As a **Store Manager**, I want to see how many times a discount code has been used.

## 4. Functional Requirements

### 4.1. Promotion List
- **Display**: Table of promotions with:
  - Name/Code.
  - Status (Active, Scheduled, Expired).
  - Type (Percentage, Fixed Amount).
  - Usage (Used / Limit).
  - Date Range.
- **Filters**: Status (Active, Expired, Scheduled), Type.
- **Search**: By Name or Code.

### 4.2. Create/Edit Promotion
- **Discount Code**: Alphanumeric code (or "Automatic" - future scope, let's focus on Codes first).
- **Value**:
  - Percentage (e.g., 10%).
  - Fixed Amount (e.g., 50,000 VND).
- **Applies To**:
  - Entire Order.
  - Specific Products (Mock selection).
  - Specific Categories (Mock selection).
- **Minimum Requirements**:
  - None.
  - Minimum Purchase Amount (e.g., 200,000 VND).
  - Minimum Quantity of Items (e.g., 2 items).
- **Usage Limits**:
  - Limit number of times this discount can be used in total.
  - Limit to one use per customer (Mock logic).
- **Active Dates**:
  - Start Date & Time.
  - End Date & Time (Optional).

## 5. Data Model

### 5.1. Promotion Interface
```typescript
export type DiscountType = 'percentage' | 'fixed_amount' | 'free_shipping';
export type DiscountScope = 'order' | 'products' | 'categories';

export interface Promotion {
  id: string;
  code: string; // Unique, Uppercase
  title: string; // Description name
  type: DiscountType;
  value: number; // 10 for 10%, 50000 for 50k. 0 for free_shipping.
  
  scope: DiscountScope;
  targetIds?: number[]; // IDs of products or categories if scope is specific
  
  minOrderValue?: number;
  minQuantity?: number;
  
  usageLimit?: number; // Total max usages
  usageCount: number; // Current usages
  limitPerCustomer?: boolean;
  
  startDate: string; // ISO Date
  endDate?: string; // ISO Date, optional
  
  status: 'active' | 'scheduled' | 'expired' | 'disabled'; // Derived or explicit
  createdAt: string;
}
```

## 6. Technical Implementation
- **Service**: `promotionService` managing `Promotion[]` in localStorage (`promotions`).
- **Mock Data**: Pre-populate with ~5 varied promotions.
- **UI**:
  - `Promotions.tsx`: List view.
  - `PromotionModal.tsx` (or distinct Page `PromotionDetail.tsx`): Form for Create/Edit.
  - Reuse common components (`Table`, `Button`, `Input`, `Select`, `Badge`).

## 7. Constraints
- Client-side logic only.
- Mock product/category selection (since we might not have a full picker UI ready, simple ID input or dropdown is fine for MVP).
