# PRD: Cải thiện tính năng Chuyển kho (Inventory Transfer)

## 1. Mục tiêu
Nâng cấp tính năng "Chuyển kho" để hỗ trợ đầy đủ sản phẩm có biến thể, đảm bảo tính nhất quán dữ liệu với "Tổng quan tồn kho", và cải thiện trải nghiệm người dùng (UX) khi tạo phiếu chuyển.

## 2. Yêu cầu Chức năng

### 2.1. Modal Tạo Phiếu Chuyển Kho
- **Chọn Kho**:
  - Chọn Kho Xuất (Nguồn) và Kho Nhập (Đích).
  - Validation: Kho Nhập phải khác Kho Xuất.
- **Thêm Sản phẩm vào phiếu**:
  - **Dropdown chọn sản phẩm**: Hiển thị danh sách sản phẩm (Tên + SKU). Hỗ trợ tìm kiếm (nếu có thể, hoặc dropdown đơn giản trước).
  - **Dropdown chọn biến thể**:
    - Chỉ hiển thị khi sản phẩm đã chọn có biến thể.
    - Hiển thị Tên biến thể + SKU + Tồn kho hiện tại ở Kho Xuất (để người dùng biết có đủ hàng chuyển không).
  - **Nhập số lượng**: Validation số lượng > 0 và <= Tồn kho hiện tại.
  - **Nút Thêm**: Thêm sản phẩm vào danh sách chờ chuyển.
- **Danh sách sản phẩm chờ chuyển (Bảng trong Modal)**:
  - Các cột: Mã SP (SKU), Tên sản phẩm, Phân loại (Biến thể), Số lượng chuyển, Hành động (Xóa).
  - Giao diện đồng bộ với bảng Inventory Overview.

### 2.2. Danh sách Phiếu Chuyển (Transfer List Page)
- Hiển thị danh sách các phiếu chuyển kho.
- Cột: Mã phiếu, Ngày tạo, Kho Nguồn, Kho Đích, Tổng SL, Trạng thái, Hành động.
- Nút "Chi tiết": Xem lại thông tin phiếu.

### 2.3. Xử lý Logic (Backend/Service)
- **Tạo phiếu**: Lưu thông tin phiếu với trạng thái "Pending" (Chờ duyệt).
- **Duyệt phiếu**:
  - Trừ tồn kho tại Kho Xuất (theo đúng ProductId và VariantId).
  - Cộng tồn kho tại Kho Nhập (theo đúng ProductId và VariantId).
  - Nếu Kho Nhập chưa có record tồn kho cho biến thể này -> Tạo mới record.
  - Cập nhật trạng thái phiếu thành "Completed".
- **Hủy phiếu**: Cập nhật trạng thái "Cancelled", không ảnh hưởng tồn kho.

## 3. Yêu cầu Giao diện (UI/UX)
- **Dropdown**: Phải hiển thị rõ ràng giá trị đã chọn. Có placeholder khi chưa chọn.
- **Bảng hiển thị**: Rõ ràng, dễ nhìn, thể hiện được thông tin biến thể.

## 4. Kế hoạch thực hiện
1.  **Refactor UI `TransferList.tsx`**:
    - Sửa lại phần chọn sản phẩm/biến thể dùng `select` thuần hoặc component `Select` đã fix lỗi hiển thị.
    - Cập nhật bảng danh sách sản phẩm trong modal.
2.  **Verify Logic `inventoryService.ts`**:
    - Kiểm tra hàm `approveTransfer` để đảm bảo trừ/cộng tồn kho đúng biến thể.
