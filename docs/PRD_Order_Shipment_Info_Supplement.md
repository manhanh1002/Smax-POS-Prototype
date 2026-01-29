# PRD Bổ Sung: Đồng Bộ Thông Tin Đơn Hàng & Vận Chuyển

## 1. Tổng Quan
Tài liệu này mô tả yêu cầu bổ sung hiển thị và đồng bộ dữ liệu cho hệ thống SMAXAI POS, tập trung vào việc đảm bảo thông tin được nhập lúc tạo đơn (Order Create) được hiển thị đầy đủ trong chi tiết đơn hàng (Order Detail) và đồng bộ sang chi tiết vận đơn (Shipment Detail).

## 2. Mục Tiêu
- **Order Detail**: Hiển thị đầy đủ thông tin "Thông tin tạo đơn" và "Kênh bán & Kho" đã nhập.
- **Shipment Detail**: Hiển thị đầy đủ "Người xử lý đơn", "Thông tin vận chuyển", và "Kho lấy hàng".
- **Data Sync**: Đảm bảo dữ liệu từ Order được sao chép/tham chiếu chính xác sang Shipment khi tạo vận đơn.

## 3. Chi Tiết Thay Đổi

### 3.1. Data Model (Types)

#### Shipment Interface (Cập nhật)
Bổ sung các trường sau vào `Shipment` interface:
- `fulfillmentStaffId`: string (ID nhân viên xử lý đơn - lấy từ Order)
- `warehouseId`: number (ID kho lấy hàng - lấy từ Order)
- `packageDimensions`: object (Kích thước đóng gói - lấy từ Order)
  - `length`: number
  - `width`: number
  - `height`: number

### 3.2. Logic Backend (Services)

#### shippingService.ts
- Cập nhật hàm `createShipment` (hoặc logic tạo shipment từ order):
  - Khi tạo Shipment từ Order, phải copy các giá trị `fulfillmentStaffId`, `warehouseId`, `packageDimensions` từ Order sang Shipment.

### 3.3. Giao Diện (UI Components)

#### OrderDetailModal.tsx
Bổ sung 2 section mới vào cột bên trái (hoặc vị trí phù hợp):

1.  **Thông tin tạo đơn**
    - Thời gian tạo: `createdAt` (format DD/MM/YYYY HH:mm)
    - Nhân viên bán hàng: Hiển thị tên nhân viên (map `saleStaffId` với danh sách nhân viên).
    - Nhân viên xử lý: Hiển thị tên nhân viên (map `fulfillmentStaffId` với danh sách nhân viên).
    - Tags: Hiển thị danh sách tags (`tags`).

2.  **Kênh bán & Kho**
    - Kênh bán: Hiển thị `channelType` (Online/Tại quầy).
    - Platform/Cửa hàng: Hiển thị `channelPlatform` (nếu Online) hoặc tên cửa hàng (nếu Tại quầy).
    - Kho hàng: Hiển thị tên kho (`warehouseId` map với danh sách kho).

#### ShipmentDetailModal.tsx
Bổ sung các thông tin vào các section hiện có hoặc thêm mới:

1.  **Thông tin chung / Người xử lý**
    - Thêm dòng "Người xử lý đơn": Hiển thị tên nhân viên (`fulfillmentStaffId`).

2.  **Thông tin vận chuyển (Bổ sung)**
    - Kích thước: Hiển thị `DxRxC` từ `packageDimensions`.

3.  **Thông tin kho lấy hàng**
    - Thêm section hoặc dòng "Kho lấy hàng": Hiển thị tên kho (`warehouseId`).

## 4. Kế Hoạch Thực Hiện
1.  Update `src/types/index.ts`.
2.  Update `src/services/shippingService.ts`.
3.  Update `src/components/orders/OrderDetailModal.tsx`.
4.  Update `src/components/shipping/ShipmentDetailModal.tsx`.
