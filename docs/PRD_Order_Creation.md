# PRD: Tính năng Tạo Đơn Hàng Mới (Order Creation)

## 1. Tổng quan
Tài liệu này mô tả chi tiết yêu cầu chức năng cho **Modal Tạo Đơn Hàng Mới** trong hệ thống POS. Mục tiêu là bổ sung các trường thông tin chi tiết để phục vụ quản lý kênh bán, nhân viên và vận chuyển chính xác hơn.

## 2. Yêu cầu Giao diện & Chức năng (UI/UX)

### 2.1. Mục "Thông tin tạo đơn" (Mới)
Khu vực này nằm ở phần đầu hoặc vị trí nổi bật trong modal, chứa các thông tin meta của đơn hàng.

*   **Dropdown: Thời gian tạo đơn**
    *   **Mô tả**: Cho phép chọn ngày giờ ghi nhận đơn hàng.
    *   **Giá trị mặc định**: Thời điểm hiện tại (Now) khi mở modal.
    *   **Định dạng**: `dd/MM/yyyy HH:mm`.

*   **Dropdown: Nhân viên bán hàng (NV bán hàng)**
    *   **Mô tả**: Chọn nhân viên chịu trách nhiệm tư vấn/chốt đơn.
    *   **Nguồn dữ liệu**: Danh sách nhân viên (Employee Service).

*   **Dropdown: Nhân viên xử lý đơn (NV xử lý đơn)**
    *   **Mô tả**: Chọn nhân viên chịu trách nhiệm đóng gói/xử lý kho.
    *   **Nguồn dữ liệu**: Danh sách nhân viên.

*   **Ô nhập: Tag đơn hàng**
    *   **Loại**: Multi-select / Creatable (Cho phép chọn tag có sẵn hoặc tạo mới tức thì).
    *   **Ví dụ**: "VIP", "Đơn gấp", "Khách quen".

### 2.2. Khu vực Kho & Kênh bán (Cập nhật)
Bổ sung các trường chọn kênh bán bên cạnh hoặc phía trước dropdown chọn Kho hàng.

*   **Dropdown: Loại kênh bán**
    *   **Giá trị cố định**:
        1.  `Online`
        2.  `Tại quầy` (In-store)
    *   **Logic hiển thị**:
        *   Nếu chọn `Tại quầy`: Chọn các Cửa hàng đã thiết lập trong trang Cấu hình - Cấu hình cửa hàng.
        *   Nếu chọn `Online`: Hiển thị thêm phần chọn Nguồn kênh chi tiết bên dưới.

*   **Dropdown/Container: Nguồn kênh chi tiết (Chỉ hiện khi chọn Online)**
    *   **Cấp 1 (Platform)**: Facebook, Instagram, Zalo, Website.
    *   **Cấp 2 (Account/Page)**:
        *   Facebook: Fanpage 1, Fanpage 2...
        *   Instagram: Insta Account 1, Insta Account 2...
        *   Website: Main Store, Landing Page...
    *   **Mục đích**: Để phân loại chính xác doanh thu đến từ nguồn nào.

### 2.3. Mục Vận chuyển (Shipping) (Cập nhật)
Bổ sung các trường kỹ thuật phục vụ tính phí và tích hợp vận đơn.

*   **Ô nhập: Kích thước đóng gói**
    *   Gồm 3 ô nhập nhỏ: `Dài` x `Rộng` x `Cao` (cm).
    *   **Mục đích**: Tính trọng lượng quy đổi (Volumetric Weight) khi đẩy đơn sang đơn vị vận chuyển.

*   **Ô nhập: Phí ship (Thủ công)**
    *   **Mô tả**: Cho phép nhập số tiền phí vận chuyển cụ thể.
    *   **Logic tính toán**: Giá trị này sẽ được **cộng thẳng** vào Tổng tiền đơn hàng (Total Amount).
    *   **Lưu ý**: Có thể ghi đè phí ship tính tự động (nếu có tính năng tính cước API sau này).

## 3. Tác động đến Dữ liệu & Báo cáo (Impact Analysis)

### 3.1. Cấu trúc dữ liệu (Data Model)
Cần bổ sung các trường sau vào `Order` interface:

```typescript
interface Order {
  // ... existing fields
  createdAt: string; // ISO string (User selectable)
  saleStaffId?: string; // NV bán hàng
  fulfillmentStaffId?: string; // NV xử lý đơn
  tags: string[]; // Mảng các tag

  channelType: 'online' | 'in_store';
  channelSourceId?: string; // ID của Fanpage/Account cụ thể
  channelPlatform?: 'facebook' | 'instagram' | 'zalo' | 'website';

  packageDimensions?: {
    length: number;
    width: number;
    height: number;
  };
  shippingFee: number; // Đã có, nhưng cần UI input thủ công
}
```

### 3.2. Tác động đến Báo cáo (Reports)
Việc bổ sung các trường trên sẽ thay đổi các báo cáo sau:

1.  **Báo cáo Doanh thu theo Kênh (Sales by Channel)**:
    *   Cần phân tách rõ doanh thu `Online` vs `Tại quầy`.
    *   Drill-down (xem chi tiết) theo từng Fanpage/Account (Ví dụ: Doanh thu từ Fanpage A cao hơn Fanpage B).

2.  **Báo cáo Hiệu suất Nhân viên (Staff Performance)**:
    *   **Doanh số theo NV Bán hàng**: Tính thưởng hoa hồng (Commission).
    *   **Năng suất NV Xử lý đơn**: Đếm số lượng đơn đã đóng gói/xử lý trong khoảng thời gian.

3.  **Báo cáo Vận chuyển**:
    *   Đối soát phí ship: So sánh `shippingFee` thu của khách vs phí thực tế trả cho bưu cục (dựa trên kích thước/khối lượng).

### 3.3. Tác động đến Vận đơn (Waybills)
*   **Tích hợp API**: Khi đẩy đơn sang Giao Hàng Tiết Kiệm/GHN, bắt buộc phải gửi kèm thông tin `Dài x Rộng x Cao`. Nếu thiếu, phí ship thực tế có thể bị tính sai hoặc bị từ chối nhận hàng.
*   **In phiếu gửi hàng**: Cần hiển thị thông tin Kênh bán (Ví dụ: "Nguồn: Facebook - Page A") trên phiếu để nhân viên kho dễ phân loại nếu cần.
