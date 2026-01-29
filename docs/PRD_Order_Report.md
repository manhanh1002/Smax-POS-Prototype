# PRD: Báo cáo Đơn hàng (Order Report)

## 1. Tổng quan
Trang báo cáo này cung cấp cái nhìn chi tiết về hoạt động bán hàng thông qua các đơn đặt hàng. Giúp chủ cửa hàng nắm bắt xu hướng doanh số, tỷ lệ hoàn thành đơn hàng và hiệu quả xử lý đơn hàng.

## 2. Metrics (Scorecard)
*   **Tổng doanh thu (Gross Revenue):** Tổng giá trị các đơn hàng (trước trừ chi phí/hoàn trả).
*   **Số lượng đơn hàng:** Tổng số đơn hàng được tạo trong khoảng thời gian.
*   **Giá trị đơn hàng trung bình (AOV):** Tổng doanh thu / Tổng số đơn hàng.
*   **Tỷ lệ hủy/hoàn trả:** Phần trăm đơn hàng bị hủy hoặc hoàn trả.
*   **Lợi nhuận ước tính:** Doanh thu - Giá vốn.

## 3. Biểu đồ (Charts)
*   **Biểu đồ đường (Line Chart):**
    *   **Doanh thu theo thời gian:** Thể hiện biến động doanh thu theo ngày/tuần/tháng.
    *   **Số lượng đơn hàng theo thời gian:** So sánh lượng đơn hàng giữa các kỳ.
*   **Biểu đồ cột (Bar Chart):**
    *   **Doanh thu theo nguồn bán hàng (Channel):** So sánh hiệu quả giữa POS, Website, Facebook, v.v.
    *   **Doanh thu theo nhân viên:** Top nhân viên có doanh số cao nhất.
*   **Biểu đồ tròn (Pie Chart):**
    *   **Tỷ trọng trạng thái đơn hàng:** (Hoàn thành, Đang xử lý, Đã hủy, v.v.)

## 4. Bảng dữ liệu (Table)
*   **Chi tiết đơn hàng:**
    *   Cột: Mã đơn hàng, Khách hàng, Ngày đặt, Kênh bán, Tổng tiền, Trạng thái thanh toán, Trạng thái đơn hàng.
    *   Tính năng: Sort theo ngày, sort theo giá trị.

## 5. Bộ lọc (Filters)
*   **Thời gian:** Hôm nay, Hôm qua, 7 ngày qua, 30 ngày qua, Tháng này, Tùy chỉnh.
*   **Chi nhánh/Kho:** Lọc theo chi nhánh phát sinh đơn.
*   **Kênh bán hàng:** POS, Online, Shopee, v.v.
*   **Nhân viên:** Lọc theo nhân viên tạo đơn.
*   **Trạng thái:** Lọc theo trạng thái đơn hàng (Mới, Đang giao, Hoàn thành...).
