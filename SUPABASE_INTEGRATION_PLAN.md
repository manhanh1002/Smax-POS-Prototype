# Kế hoạch Tích hợp Supabase (Backend & Database)

Tài liệu này mô tả chi tiết lộ trình và các bước kỹ thuật để chuyển đổi hệ thống lưu trữ từ LocalStorage sang Supabase (PostgreSQL), nhằm mục tiêu xây dựng backend bền vững, hỗ trợ realtime và bảo mật dữ liệu.

## 1. Kiến trúc Tổng quan

*   **Database**: PostgreSQL (được host bởi Supabase).
*   **Authentication**: Supabase Auth (Email/Password, Social Login).
*   **API Layer**: Sử dụng Supabase JavaScript Client (`@supabase/supabase-js`) để gọi trực tiếp từ Frontend (thay thế các Mock Service hiện tại).
*   **Security**: Row Level Security (RLS) để bảo vệ dữ liệu theo user/tenant.
*   **Realtime**: Sử dụng tính năng Realtime của Supabase để đồng bộ dữ liệu tức thời (VD: tồn kho, trạng thái đơn hàng).

## 2. Thiết kế Cơ sở dữ liệu (Schema Design)

Dựa trên các Type hiện có trong `src/types/index.ts`, dưới đây là thiết kế bảng dự kiến:

### 2.1. Nhóm Sản phẩm & Kho (Product & Inventory)

*   **`categories`**:
    *   `id` (int8, PK), `name`, `slug`, `description`, `created_at`.
*   **`products`**:
    *   `id` (int8, PK), `name`, `sku`, `price`, `cost_price`, `stock` (tổng), `category_id` (FK), `image_url`, `status`, `has_variants`, `description`, `created_at`, `updated_at`.
*   **`product_variants`**:
    *   `id` (uuid, PK), `product_id` (FK), `sku`, `name`, `options` (jsonb - lưu `["Red", "S"]`), `price`, `cost_price`, `stock`.
*   **`warehouses`**:
    *   `id` (int8, PK), `name`, `code`, `address`, `is_default`, `created_at`.
*   **`warehouse_stocks`**:
    *   `id` (uuid, PK), `warehouse_id` (FK), `product_id` (FK), `variant_id` (FK, nullable), `quantity`.
*   **`inventory_transactions`**:
    *   `id` (uuid, PK), `product_id` (FK), `variant_id` (FK), `warehouse_id` (FK), `type` (enum), `quantity_change`, `new_stock`, `reason`, `reference_id` (để link tới order/transfer), `created_at`.

### 2.2. Nhóm Khách hàng & Đơn hàng (Customer & Order)

*   **`customers`**:
    *   `id` (uuid, PK), `name`, `phone`, `email`, `address` (full), `province`, `district`, `ward`, `specific_address`, `company`, `custom_fields` (jsonb), `created_at`, `updated_at`.
*   **`orders`**:
    *   `id` (uuid, PK), `customer_id` (FK), `total_amount`, `status` (enum), `payment_status` (enum), `shipping_address`, `warehouse_id` (FK), `carrier_id` (FK), `shipping_fee`, `discount_amount`, `note`, `created_at`, `updated_at`.
*   **`order_items`**:
    *   `id` (uuid, PK), `order_id` (FK), `product_id` (FK), `variant_id` (FK), `product_name`, `quantity`, `price`.

### 2.3. Nhóm Vận chuyển & Thanh toán (Shipping & Payment)

*   **`shipments`**:
    *   `id` (uuid, PK), `order_id` (FK), `carrier_id` (FK), `tracking_code`, `cod_amount`, `shipping_fee`, `status` (enum), `created_at`, `updated_at`.
*   **`shipment_history`**:
    *   `id` (uuid, PK), `shipment_id` (FK), `status`, `description`, `timestamp`.
*   **`cod_sessions`**:
    *   `id` (uuid, PK), `carrier_id`, `start_date`, `end_date`, `total_cod`, `status`, `created_at`.
*   **`cod_session_shipments`** (Bảng trung gian):
    *   `session_id` (FK), `shipment_id` (FK).

### 2.4. Nhóm Khuyến mãi (Promotion)

*   **`promotions`**:
    *   `id` (uuid, PK), `code`, `title`, `type`, `value`, `scope`, `target_ids` (jsonb), `start_date`, `end_date`, `usage_limit`, `usage_count`, `status`, `created_at`.

## 3. Lộ trình Thực hiện (Implementation Plan)

### Giai đoạn 1: Khởi tạo & Cấu hình (Setup)

1.  **Tạo Project Supabase**: Thiết lập project mới trên Supabase dashboard.
2.  **Cài đặt Dependencies**:
    *   `npm install @supabase/supabase-js`
3.  **Cấu hình Environment**:
    *   Tạo `.env` chứa `VITE_SUPABASE_URL` và `VITE_SUPABASE_ANON_KEY`.
4.  **Database Migration (SQL)**:
    *   Viết script SQL để tạo các bảng (Tables), ràng buộc (Constraints/Foreign Keys), và kiểu dữ liệu (Enums).
    *   Thiết lập Policies (RLS) cơ bản (ví dụ: `public` read-only hoặc authenticated users full access).

### Giai đoạn 2: Refactor Service Layer (Code Transition)

Mục tiêu: Thay thế toàn bộ logic `localStorage` trong folder `src/services` bằng Supabase Client.

1.  **Tạo `supabaseClient.ts`**: Cấu hình client instance dùng chung.
2.  **Refactor từng Service**:
    *   **`productService.ts`**: Chuyển các hàm `getAll`, `create`, `updateStock` sang gọi `supabase.from('products')...`.
    *   **`customerService.ts`**: Map lại các trường custom fields vào cột JSONB.
    *   **`orderService.ts`**: Xử lý transaction khi tạo đơn (tạo order -> tạo order_items -> trừ tồn kho). Dùng `rpc` (Stored Procedure) nếu logic phức tạp.
    *   **`shippingService.ts`**, **`warehouseService.ts`**, v.v.
3.  **Xử lý Type Compatibility**: Đảm bảo dữ liệu trả về từ Supabase khớp với Interface TypeScript hiện tại của Frontend để tránh sửa đổi UI nhiều.

### Giai đoạn 3: Di chuyển Dữ liệu (Data Migration)

Vì đang dùng LocalStorage, cần một công cụ để đẩy dữ liệu "mồi" (mock data hiện tại) lên Supabase.

1.  **Viết Script Migration**:
    *   Tạo một file script (hoặc một trang Admin tạm) đọc dữ liệu từ `localStorage` (hoặc file mock cứng).
    *   Loop qua và `insert` vào các bảng Supabase tương ứng theo thứ tự: Categories -> Products -> Warehouses -> Customers -> Orders.
2.  **Chạy Migration**: Thực thi script một lần duy nhất để populate database.

### Giai đoạn 4: Authentication & Security (Nâng cao)

1.  **Tích hợp Đăng nhập**:
    *   Tạo trang Login (nếu chưa có).
    *   Dùng `supabase.auth.signInWithPassword`.
2.  **Bảo mật**:
    *   Bật RLS (Row Level Security).
    *   Chỉ cho phép user đã đăng nhập được xem/sửa dữ liệu.

## 4. Các lưu ý kỹ thuật

*   **JSONB**: Các trường như `options` của biến thể, `customFields` của khách hàng nên lưu dạng `JSONB` trong Postgres để linh hoạt.
*   **Foreign Keys**: Đảm bảo toàn vẹn dữ liệu (VD: không thể xóa sản phẩm nếu đã có đơn hàng).
*   **Realtime**: Cân nhắc bật Realtime cho bảng `orders` và `shipments` để UI tự cập nhật khi có đơn mới hoặc trạng thái vận đơn thay đổi.
*   **Stored Procedures**: Với logic phức tạp như "Tạo đơn hàng" (gồm nhiều bước: check tồn kho -> trừ kho -> tạo đơn -> tạo chi tiết), nên viết SQL Function trong Supabase và gọi qua `supabase.rpc()` để đảm bảo tính nguyên vẹn (Atomicity).

---
*Tài liệu này dùng để định hướng việc phát triển Backend. Bước tiếp theo là thực hiện Giai đoạn 1.*
