# PRD: Báo cáo Vận đơn (Shipment Report)

## 1. Tổng quan
Theo dõi hiệu quả của quá trình giao vận, chi phí vận chuyển và hiệu suất của các đối tác vận chuyển.

## 2. Metrics (Scorecard)
*   **Tổng phí vận chuyển:** Tổng chi phí trả cho đối tác vận chuyển.
*   **Tổng số đơn giao hàng:** Số lượng đơn cần giao vận.
*   **Tỷ lệ giao thành công:** (Số đơn giao thành công / Tổng đơn giao) * 100%.
*   **Tỷ lệ hoàn hàng:** Phần trăm đơn hàng bị hoàn trả.
*   **Thời gian giao trung bình:** Thời gian trung bình từ lúc gửi đến lúc khách nhận.

## 3. Biểu đồ (Charts)
*   **Biểu đồ đường (Line Chart):**
    *   **Số lượng vận đơn theo thời gian:** Theo ngày/tuần.
*   **Biểu đồ cột (Bar Chart):**
    *   **Số lượng đơn theo đối tác vận chuyển:** So sánh GHN, GHTK, ViettelPost, v.v.
    *   **Chi phí vận chuyển theo đối tác.**
*   **Biểu đồ tròn (Pie Chart):**
    *   **Trạng thái vận đơn:** (Chờ lấy, Đang giao, Đã giao, Hoàn trả, Thất bại).

## 4. Bảng dữ liệu (Table)
*   **Danh sách vận đơn:**
    *   Cột: Mã vận đơn, Mã đơn hàng, Đối tác vận chuyển, Phí ship, COD, Trạng thái, Ngày gửi, Ngày cập nhật cuối.

## 5. Bộ lọc (Filters)
*   **Thời gian:** Ngày tạo vận đơn.
*   **Đối tác vận chuyển:** Lọc theo đơn vị vận chuyển.
*   **Trạng thái giao hàng:** Lọc theo trạng thái hiện tại.
*   **Khu vực:** Lọc theo Tỉnh/Thành phố giao hàng (nếu có dữ liệu).
