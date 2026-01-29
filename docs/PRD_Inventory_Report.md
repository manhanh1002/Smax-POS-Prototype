# PRD: Báo cáo Tồn kho (Inventory Report)

## 1. Tổng quan
Báo cáo này giúp theo dõi sức khỏe kho hàng, giá trị tài sản tồn kho và tốc độ luân chuyển hàng hóa. Hỗ trợ ra quyết định nhập hàng và xả hàng.

## 2. Metrics (Scorecard)
*   **Tổng giá trị tồn kho:** Tổng giá vốn của tất cả sản phẩm đang tồn.
*   **Số lượng tồn kho:** Tổng số lượng sản phẩm (items).
*   **Sản phẩm sắp hết hàng (Low stock):** Số lượng SKU có tồn kho dưới mức tối thiểu.
*   **Sản phẩm bán chạy (Best sellers):** Top sản phẩm có tốc độ xuất kho cao nhất.
*   **Sản phẩm tồn kho lâu (Dead stock):** Sản phẩm không có giao dịch xuất trong X ngày.

## 3. Biểu đồ (Charts)
*   **Biểu đồ đường (Line Chart):**
    *   **Biến động giá trị tồn kho:** Theo dõi giá trị tồn kho tăng/giảm theo thời gian.
*   **Biểu đồ cột (Bar Chart):**
    *   **Top 10 sản phẩm bán chạy nhất:** Theo số lượng và doanh thu.
    *   **Top 10 sản phẩm tồn kho nhiều nhất:** Theo giá trị.
*   **Biểu đồ tròn (Pie Chart):**
    *   **Cơ cấu tồn kho theo danh mục:** Tỷ trọng giá trị tồn kho của từng nhóm hàng.

## 4. Bảng dữ liệu (Table)
*   **Báo cáo Xuất - Nhập - Tồn:**
    *   Cột: Mã SKU, Tên sản phẩm, Tồn đầu kỳ, Nhập trong kỳ, Xuất trong kỳ, Tồn cuối kỳ, Giá trị tồn.
*   **Cảnh báo tồn kho:**
    *   Cột: Sản phẩm, Tồn hiện tại, Mức tối thiểu, Đề xuất nhập.

## 5. Bộ lọc (Filters)
*   **Thời gian:** Khoảng thời gian báo cáo (để tính xuất/nhập).
*   **Kho hàng:** Chọn kho cụ thể hoặc tất cả kho.
*   **Danh mục sản phẩm:** Lọc theo nhóm hàng.
*   **Nhà cung cấp:** Lọc sản phẩm theo nhà cung cấp.
