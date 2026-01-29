# PRD: Product Management Enhancement (Cải tiến quản lý sản phẩm)

## 1. Tổng quan
Nâng cấp tính năng quản lý sản phẩm để hỗ trợ đầy đủ các thuộc tính của sản phẩm hiện đại, bao gồm đa phương tiện (ảnh/video), và hệ thống biến thể linh hoạt (variant system) phù hợp cho cả bán lẻ và F&B.

## 2. Tính năng mới

### 2.1. Quản lý Đa phương tiện (Media)
*   **Thumbnail**: Cho phép tải lên ảnh đại diện sản phẩm.
*   **Gallery**: Cho phép tải lên nhiều ảnh bổ sung.
*   **Video**: Cho phép tải lên hoặc nhúng link video giới thiệu.

### 2.2. Hệ thống Biến thể (Variants)
*   **Loại biến thể**:
    *   **Biến thể thường (Regular)**: Dùng cho thời trang, bán lẻ (Màu sắc, Size). Mỗi tổ hợp biến thể là một SKU riêng biệt.
    *   **Topping (F&B)**: Dùng cho đồ ăn uống. Các tùy chọn là "topping" thêm vào sản phẩm chính, có giá cộng thêm, không nhất thiết tạo ra SKU mới hoàn toàn (hoặc quản lý SKU phụ).
*   **Thuộc tính & Tùy chọn**:
    *   Tạo thuộc tính (Attribute): Ví dụ "Màu sắc", "Kích thước", "Đường", "Đá".
    *   Tạo giá trị (Option): Ví dụ "Xanh", "Đỏ" (cho Màu); "S", "M" (cho Size).
*   **Chi tiết biến thể**:
    *   Mỗi biến thể con (Variant Item) sẽ có:
        *   Tên (tự động tạo từ các options: "Áo thun - Xanh - S").
        *   SKU riêng (có thể nhập prefix).
        *   Giá bán (Price).
        *   Giá vốn (Cost Price).
        *   Tồn kho (Stock).

### 2.3. Hiển thị Danh sách Sản phẩm
*   Thêm cột "Biến thể" trong bảng danh sách.
*   Hiển thị tổng số lượng biến thể.
*   Nút Dropdown (mũi tên) để mở rộng xem chi tiết các biến thể con ngay trong bảng (Nested Row).

## 3. Thiết kế Data Model (Dự kiến)

```typescript
type ProductType = 'normal' | 'food_beverage';

interface ProductVariantOption {
  name: string; // e.g., "Size", "Color", "Sugar"
  values: string[]; // e.g., ["S", "M"], ["Red", "Blue"]
}

interface ProductVariant {
  id: string;
  sku: string;
  name: string; // "Product Name - Red - S"
  options: string[]; // ["Red", "S"] matches order of ProductVariantOption
  price: number;
  costPrice: number;
  stock: number;
  image?: string;
}

interface Product {
  // ... existing fields
  type: ProductType;
  hasVariants: boolean;
  images: string[]; // URLs
  video?: string; // URL
  variantOptions: ProductVariantOption[]; // Definition of attributes
  variants: ProductVariant[]; // The actual generated variants
}
```

## 4. Yêu cầu UI/UX

### 4.1. Modal Tạo/Sửa Sản phẩm
*   **Media Section**: Khu vực kéo thả hoặc nút bấm để upload ảnh. Ảnh đầu tiên là thumbnail.
*   **Variant Toggle**: Switch "Sản phẩm có nhiều biến thể?".
*   **Variant Configuration**:
    *   Nếu bật biến thể -> Ẩn trường Giá/Stock ở thông tin chung (hoặc dùng làm giá trị mặc định).
    *   Chọn loại: Regular vs F&B.
    *   Nút "Thêm thuộc tính" -> Nhập tên (Màu) -> Nhập giá trị (Đỏ, Xanh).
    *   Bảng danh sách biến thể được sinh ra (Matrix): Cho phép sửa nhanh Giá, SKU, Stock cho từng dòng.

### 4.2. Danh sách Sản phẩm
*   Row chính: Hiển thị thông tin chung. Nếu có biến thể, hiển thị khoảng giá (Min - Max) hoặc giá đại diện.
*   Cột "Biến thể": "3 variants" + Icon Chevron.
*   Click Chevron -> Xổ xuống bảng con liệt kê 3 biến thể (SKU | Tên | Giá | Tồn kho).
