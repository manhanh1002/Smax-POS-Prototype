# Product Requirement Document (PRD) - Quản lý Vận chuyển & Giao hàng (Shipping)

## 1. Tổng quan (Overview)
Module quản lý vận chuyển giúp chủ cửa hàng kết nối với các đơn vị vận chuyển (ĐVVC), đẩy đơn hàng, theo dõi hành trình, in vận đơn và đối soát tiền thu hộ (COD) một cách tập trung ngay trên phần mềm POS.

## 2. Mục tiêu (Goals)
- Tập trung quản lý đơn giao hàng từ nhiều ĐVVC (GHTK, GHN, ViettelPost, J&T) tại một nơi.
- Tự động hóa quy trình đẩy đơn và cập nhật trạng thái.
- Quản lý dòng tiền COD minh bạch, tránh thất thoát.
- Giao diện thân thiện, thao tác nhanh như ứng dụng thực tế.

## 3. Tính năng cốt lõi (Core Features)

### 3.1. Quản lý Đơn vị vận chuyển (Carrier Management)
- **Danh sách ĐVVC**: Hiển thị các đối tác tích hợp sẵn (Giao Hàng Tiết Kiệm, Giao Hàng Nhanh, Viettel Post, Ahamove).
- **Kết nối/Ngắt kết nối**: Nhập Token/API Key để kết nối tài khoản.
- **Cấu hình**: Thiết lập kho lấy hàng mặc định cho từng ĐVVC.

### 3.2. Quản lý Vận đơn (Shipment Management)
- **Danh sách vận đơn**:
  - Hiển thị tất cả đơn hàng cần giao/đang giao.
  - Bộ lọc: Theo trạng thái (Chờ lấy, Đang giao, Đã giao, Hủy/Hoàn), Theo ĐVVC, Theo ngày.
- **Thao tác**:
  - **Đẩy đơn**: Gửi thông tin đơn hàng sang ĐVVC để lấy mã vận đơn.
  - **In vận đơn**: In phiếu gửi hàng (khổ A6/A7) để dán lên gói hàng.
  - **Hủy đơn**: Hủy giao hàng khi chưa lấy.
- **Chi tiết hành trình**: Xem log trạng thái chi tiết (Đã lấy hàng -> Đang luân chuyển -> Đang phát -> Giao thành công).

### 3.3. Đối soát COD (COD Reconciliation)
- **Danh sách phiên đối soát**:
  - Hiển thị danh sách các phiên đối soát từ ĐVVC.
  - Thông tin: Mã phiên, ĐVVC, Thời gian, Tổng tiền COD, Phí dịch vụ, Thực nhận, Trạng thái (Chưa đối soát, Đã đối soát, Lệch).
- **Chi tiết phiên đối soát**:
  - Danh sách các vận đơn trong phiên.
  - Khớp nối dữ liệu hệ thống vs dữ liệu ĐVVC.
  - Xác nhận "Đã thanh toán" khi nhận được tiền từ ĐVVC.

## 4. Yêu cầu Giao diện (UI/UX Requirements)
- **Tab Navigation**: Chia thành các tab: "Tổng quan", "Danh sách vận đơn", "Đối soát COD", "Cấu hình vận chuyển".
- **Visual Status**: Sử dụng màu sắc rõ ràng cho các trạng thái (Xanh lá: Thành công, Vàng: Đang giao, Đỏ: Hủy/Hoàn).
- **Real-time Feel**: Loading states, Toast notifications khi đẩy đơn thành công.

## 5. Luồng dữ liệu (Data Flow)
1. **Tạo Đơn hàng (Order)** -> Chọn phương thức "Giao hàng" -> Tạo bản ghi **Shipment**.
2. **Shipment** ở trạng thái "Chờ đẩy đơn" (Draft).
3. User nhấn "Đẩy đơn" -> Hệ thống (Mock) gọi API ĐVVC -> Nhận về `trackingCode` -> Trạng thái chuyển sang "Chờ lấy hàng".
4. User nhấn "In vận đơn" -> Mở popup in.
5. Khi đơn hàng "Giao thành công" -> Cập nhật trạng thái Order thành "Completed" -> Ghi nhận COD vào bảng Đối soát.

## 6. Mô hình dữ liệu (Data Model)

### Shipment
```typescript
interface Shipment {
  id: string; // SHP-001
  orderId: string; // ORD-001
  carrierId: string; // 'ghtk' | 'ghn' | 'viettel'
  trackingCode: string; // Mã vận đơn
  codAmount: number; // Tiền thu hộ
  shippingFee: number; // Phí ship
  status: 'pending' | 'ready_to_pick' | 'picking' | 'delivering' | 'delivered' | 'returned' | 'cancelled';
  customerName: string;
  customerPhone: string;
  customerAddress: string;
  createdAt: string;
  updatedAt: string;
  history: ShipmentHistory[];
}
```

### Carrier
```typescript
interface Carrier {
  id: string; // 'ghtk'
  name: string;
  logo: string;
  status: 'connected' | 'disconnected';
  config?: {
    token: string;
    shopId?: string;
  };
}
```

### CODSession (Phiên đối soát)
```typescript
interface CODSession {
    id: string; // COD-20250127-01
    carrierId: string;
    carrierName: string;
    startDate: string;
    endDate: string;
    totalCod: number; // Tổng tiền COD ĐVVC thu
    totalFee: number; // Tổng phí vận chuyển
    netAmount: number; // Thực nhận (COD - Fee)
    status: 'pending' | 'confirmed' | 'paid';
    shipmentCount: number;
    createdAt: string;
}
```

## 7. Kế hoạch triển khai (Implementation Plan)
1. Update `types/index.ts` với Shipment, Carrier, và CODSession interfaces.
2. Implement `shippingService` với mock logic cho đẩy đơn, sinh mã vận đơn, và **mock data cho các phiên đối soát**.
3. Build `CarrierConfig` component để giả lập kết nối (mặc định GHTK, GHN connected).
4. Build `ShippingList` với tính năng lọc và action Đẩy đơn/In.
5. Build `CODReconciliation` component để quản lý phiên đối soát.
6. Build `ShippingPage` tích hợp tất cả.
