# PRD: E-Invoice Configuration Enhancement (Cải tiến cấu hình Hóa đơn điện tử)

## 1. Giới thiệu
Tài liệu này mô tả yêu cầu kỹ thuật cho việc nâng cấp tính năng quản lý hóa đơn điện tử trong trang Thanh toán (`/payments`). Thay đổi chính tập trung vào việc gom nhóm các cấu hình vào một Modal thống nhất để làm gọn giao diện và bổ sung tính năng tích hợp.

## 2. Mục tiêu
- **Tối ưu không gian**: Di chuyển phần cài đặt mẫu hóa đơn vào Modal.
- **Mở rộng tính năng**: Thêm tùy chọn xuất tự động/thủ công và tích hợp nhà cung cấp thứ 3 (Viettel, Misa).
- **Cải thiện UX**: Gom nhóm các cài đặt liên quan vào một nơi.

## 3. Thay đổi Giao diện (UI Changes)

### 3.1. Màn hình chính (EInvoices Tab)
- **Xóa**: Card "Mẫu hóa đơn điện tử" (Template Settings) đang hiển thị trực tiếp.
- **Thêm**: Nút "Tùy chỉnh hóa đơn" (Icon Settings) nằm bên cạnh nút "Tạo hóa đơn mới".
- **Kết quả**: Màn hình chính chỉ hiển thị danh sách hóa đơn, giúp tập trung vào dữ liệu.

### 3.2. Modal "Cấu hình Hóa đơn điện tử"
Modal này xuất hiện khi bấm nút "Tùy chỉnh hóa đơn", bao gồm 3 tab:

#### Tab 1: Mẫu hóa đơn (Template)
- **Nội dung**: Di chuyển toàn bộ chức năng chỉnh sửa mẫu hóa đơn hiện tại vào đây.
- **Chức năng**:
  - Xem trước mẫu (Preview).
  - Form chỉnh sửa thông tin (Logo, Tên cty, MST, Header, Footer...).

#### Tab 2: Tùy chỉnh (General Settings)
- **Nội dung**: Cấu hình quy trình xuất hóa đơn.
- **Tùy chọn**:
  - **Chế độ xuất**:
    - `Thủ công` (Manual): Nhân viên phải bấm nút "Xuất hóa đơn" cho từng giao dịch.
    - `Tự động` (Automatic): Hệ thống tự động xuất hóa đơn khi đơn hàng hoàn thành/thanh toán thành công.
  - **Thời điểm xuất tự động** (nếu chọn Auto):
    - Khi thanh toán thành công.
    - Khi hoàn thành đơn hàng.

#### Tab 3: Tích hợp (Integrations)
- **Nội dung**: Cấu hình kết nối với nhà cung cấp HĐĐT.
- **Danh sách nhà cung cấp**:
  1.  **Viettel Invoice**
  2.  **Misa Meinvoice**
- **Trạng thái**: Chưa kết nối / Đã kết nối.
- **Form kết nối** (khi chọn 1 nhà cung cấp):
  - App ID / Client ID.
  - Secret Key.
  - Tax Code (Mã số thuế).
  - Username/Password (nếu cần).
  - Nút "Kiểm tra kết nối" và "Lưu".

## 4. Mô hình dữ liệu (Data Model)

### 4.1. InvoiceConfig
```typescript
export interface InvoiceConfig {
  issueMode: 'manual' | 'automatic';
  autoIssueTrigger?: 'payment_success' | 'order_completed';
  provider: 'none' | 'viettel' | 'misa';
  providerConfig?: {
    appId?: string;
    secretKey?: string;
    username?: string;
    password?: string;
    taxCode?: string;
  };
}
```

## 5. Kế hoạch triển khai
1.  **Component mới**: `InvoiceSettingsModal.tsx`.
2.  **Refactor**:
    - Sửa `EInvoices.tsx`: Loại bỏ code template cũ, thêm state quản lý modal, thêm nút bấm.
    - Tích hợp `InvoiceSettingsModal` vào `EInvoices`.
3.  **State Management**: Sử dụng local state cho Mock data (chưa cần API thực).
