# PRD: Báo cáo Tổng quan (Reports Overview)

## 1. Tổng quan (Overview)
Trang Dashboard tổng hợp dành cho chủ cửa hàng/quản lý để nắm bắt nhanh tình hình kinh doanh trong ngày hoặc theo khoảng thời gian tùy chọn. Đây là trang mặc định khi truy cập vào module Báo cáo.

## 2. Mục tiêu (Goals)
*   Cung cấp cái nhìn toàn cảnh về doanh thu, đơn hàng, lợi nhuận.
*   Cảnh báo các vấn đề cần xử lý gấp (tồn kho thấp, đơn hàng chưa xử lý).
*   Hiển thị xu hướng kinh doanh để hỗ trợ ra quyết định nhanh.

## 3. Scorecard (Chỉ số chính)
Hiển thị 4 thẻ chỉ số quan trọng nhất ở ngay đầu trang:
1.  **Doanh thu thuần (Net Revenue):** Tổng doanh thu sau khi trừ giảm giá/hoàn trả. So sánh với cùng kỳ trước (tăng/giảm %).
2.  **Đơn hàng (Orders):** Tổng số đơn hàng thành công. So sánh %.
3.  **Lợi nhuận gộp (Gross Profit):** Doanh thu - Giá vốn. So sánh %.
4.  **Giá trị trung bình đơn (AOV):** Doanh thu / Số đơn hàng.

## 4. Biểu đồ (Charts)
### 4.1. Xu hướng doanh thu (Revenue Trend)
*   **Loại biểu đồ:** Area Chart (Biểu đồ vùng) hoặc Line Chart.
*   **Trục X:** Thời gian (Giờ trong ngày, hoặc Ngày trong tháng).
*   **Trục Y:** Doanh thu (VNĐ).
*   **Mục đích:** Xem nhịp độ kinh doanh, giờ cao điểm.

### 4.2. Top sản phẩm bán chạy (Top Selling Products)
*   **Loại biểu đồ:** Bar Chart (Ngang) hoặc Table rút gọn.
*   **Dữ liệu:** Tên sản phẩm, Số lượng bán, Doanh thu đóng góp.
*   **Giới hạn:** Top 5 sản phẩm.

## 5. Danh sách cần chú ý (Action Items / Alerts)
*   **Cảnh báo tồn kho:** Danh sách sản phẩm sắp hết hàng (Low Stock) -> Link sang Báo cáo tồn kho.
*   **Đơn hàng cần xử lý:** Số lượng đơn hàng ở trạng thái "Mới" hoặc "Đang xử lý".

## 6. Bộ lọc (Filters)
*   **Phạm vi thời gian:** Hôm nay (Default), Hôm qua, 7 ngày qua, 30 ngày qua, Tháng này.
*   **Chi nhánh:** Chọn chi nhánh (nếu có nhiều chi nhánh).

## 7. Yêu cầu kỹ thuật & UI
*   **Layout:** Grid system.
    *   Hàng 1: 4 Scorecards.
    *   Hàng 2: Biểu đồ doanh thu (chiếm 2/3), Top sản phẩm (chiếm 1/3).
    *   Hàng 3: Cảnh báo tồn kho & Đơn hàng gần đây.
*   **Routing:** Đảm bảo truy cập được từ `/reports/overview` và `/reports` (redirect). Fix lỗi navigation từ các tab con.
*   **Responsive:** Hiển thị tốt trên mobile (stack dọc các khối).
