# PRD: Payments Enhancement (Cải tiến thanh toán)

## 1. Giới thiệu
Tài liệu này mô tả yêu cầu kỹ thuật và chức năng cho việc nâng cấp trang **Thanh toán (/payments)** của hệ thống SMAXAI POS. Tính năng mới bao gồm việc quản lý cổng thanh toán và hóa đơn điện tử, đồng thời tái cấu trúc giao diện hiện tại.

## 2. Mục tiêu
- **Quản lý đa kênh thanh toán**: Tích hợp và quản lý các phương thức thanh toán như Momo, COD, Chuyển khoản ngân hàng.
- **Hóa đơn điện tử**: Cung cấp khả năng xem, tải và tùy chỉnh mẫu hóa đơn điện tử.
- **Tối ưu trải nghiệm**: Sắp xếp lại giao diện với các tab rõ ràng.

## 3. Cấu trúc trang
Trang `/payments` sẽ được chia thành 3 tab chính:
1.  **Lịch sử giao dịch (Transaction History)**: (Hiện tại) Danh sách các giao dịch, bộ lọc và thống kê.
2.  **Cổng thanh toán (Payment Gateways)**: (Mới) Quản lý các phương thức thanh toán.
3.  **Hóa đơn điện tử (E-Invoices)**: (Mới) Quản lý mẫu hóa đơn và danh sách hóa đơn đã xuất.

## 4. Chi tiết tính năng

### 4.1. Tab 1: Lịch sử giao dịch (Transaction History)
- **Chức năng**: Giữ nguyên tính năng hiện tại của trang `/payments`.
- **UI**:
  - Dashboard thống kê (Tổng thu, Giao dịch thành công, Đang chờ).
  - Bộ lọc & Tìm kiếm.
  - Bảng danh sách giao dịch.

### 4.2. Tab 2: Cổng thanh toán (Payment Gateways)
- **Chức năng**:
  - Danh sách các cổng thanh toán được hỗ trợ:
    - **Tiền mặt (Cash)**: Mặc định bật.
    - **Chuyển khoản (Bank Transfer)**: Cấu hình thông tin ngân hàng (Tên ngân hàng, Số tài khoản, Chủ tài khoản, QR Code template).
    - **COD (Cash on Delivery)**: Cấu hình phí thu hộ mặc định.
    - **Momo / E-Wallets**: Cấu hình tích hợp (API Key - Mock).
  - Trạng thái: Bật/Tắt (Active/Inactive).
  - Hành động: Cấu hình (Edit), Bật/Tắt (Toggle).

### 4.3. Tab 3: Hóa đơn điện tử (E-Invoices)
- **Chức năng**:
  - **Danh sách hóa đơn**: Bảng rút gọn của lịch sử giao dịch nhưng tập trung vào trạng thái xuất hóa đơn (Đã xuất, Chưa xuất, Lỗi).
  - **Mẫu hóa đơn (Invoice Template)**:
    - Xem trước mẫu hóa đơn hiện tại.
    - Chỉnh sửa thông tin mẫu: Logo, Tên doanh nghiệp, Mã số thuế, Địa chỉ, Lời cảm ơn, Ghi chú chân trang.
  - **Tải hóa đơn**: Nút tải xuống (Download PDF - Mock action).

## 5. Mô hình dữ liệu (Data Model)

### 5.1. PaymentMethod
```typescript
export interface PaymentMethod {
  id: string;
  name: string; // "Tiền mặt", "Momo", "VietQR", "COD"
  type: 'cash' | 'bank_transfer' | 'wallet' | 'cod';
  status: 'active' | 'inactive';
  config?: {
    bankName?: string;
    accountNumber?: string;
    accountName?: string;
    qrTemplate?: string;
    apiKey?: string;
    fee?: number; // for COD
  };
  icon?: string;
}
```

### 5.2. InvoiceTemplate
```typescript
export interface InvoiceTemplate {
  id: string;
  companyName: string;
  taxId: string;
  address: string;
  phone: string;
  email: string;
  logoUrl?: string;
  headerNote?: string; // "Hóa đơn GTGT"
  footerNote?: string; // "Cảm ơn quý khách"
  templateColor: string; // Hex code
}
```

### 5.3. Invoice
```typescript
export interface Invoice {
  id: string; // "INV-2025..."
  transactionId: string;
  orderId: string;
  customerName: string;
  amount: number;
  issuedDate: string;
  status: 'issued' | 'draft' | 'cancelled';
  url?: string; // Link to PDF
}
```

## 6. Kế hoạch triển khai
1.  **Refactor**: Tạo component `TransactionHistory` từ code hiện tại của `Payments.tsx`.
2.  **Implement**:
    - Tạo `PaymentGateways.tsx`.
    - Tạo `EInvoices.tsx`.
    - Cập nhật `Payments.tsx` để sử dụng `Tabs` component (cần kiểm tra xem có sẵn chưa hoặc dùng state đơn giản).
3.  **Data**: Tạo mock data cho Payment Methods và Invoice Template.
4.  **Verify**: Kiểm tra chuyển tab và các chức năng CRUD cơ bản (Mock).
