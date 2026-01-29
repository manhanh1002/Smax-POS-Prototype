# PRD: Báo cáo Thanh toán (Payment Report)

## 1. Tổng quan
Quản lý dòng tiền vào từ các phương thức thanh toán khác nhau. Đối soát doanh thu thực tế và công nợ.

## 2. Metrics (Scorecard)
*   **Tổng thực thu:** Tổng số tiền thực tế đã nhận (Cash in).
*   **Công nợ phải thu:** Tổng số tiền khách hàng còn nợ (bán chịu).
*   **Tiền mặt:** Tổng thu tiền mặt.
*   **Chuyển khoản/Thẻ:** Tổng thu qua ngân hàng/POS.

## 3. Biểu đồ (Charts)
*   **Biểu đồ đường (Line Chart):**
    *   **Dòng tiền theo thời gian:** Biến động thu/chi (nếu có chi).
*   **Biểu đồ cột (Bar Chart):**
    *   **Doanh thu theo phương thức thanh toán:** So sánh Tiền mặt, Chuyển khoản, MOMO, Thẻ...
*   **Biểu đồ tròn (Pie Chart):**
    *   **Cơ cấu phương thức thanh toán:** Tỷ trọng các hình thức thanh toán.

## 4. Bảng dữ liệu (Table)
*   **Lịch sử giao dịch:**
    *   Cột: Mã giao dịch, Mã đơn hàng, Phương thức, Số tiền, Người thực hiện, Thời gian, Trạng thái (Thành công/Hoàn tiền).

## 5. Bộ lọc (Filters)
*   **Thời gian:** Ngày giao dịch.
*   **Phương thức thanh toán:** Tiền mặt, Bank, Ví điện tử...
*   **Loại giao dịch:** Thu tiền, Hoàn tiền.
*   **Nhân viên thu ngân.**
