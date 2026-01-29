# Product Requirements Document (PRD): Dashboard Enhancement

## 1. Overview
The Dashboard (Overview) page serves as the command center for the POS system, providing business owners and staff with real-time insights into sales performance, operational status, and key trends. This enhancement aims to redesign the dashboard to be more data-driven, visually unique, and aligned with the new brand identity.

## 2. Objectives
- **Data-Driven**: Replace static/mock data with real data computed from local storage (Orders, Products).
- **Comprehensive Overview**: Cover key metrics including Revenue, Orders, Product Performance, and Operational Status.
- **Visual Clarity**: Use charts and clear layout to make data digestible.
- **Brand Alignment**: Apply the new color palette and typography.

## 3. Layout & Components

### 3.1. Header & Filters
- **Title**: "Tổng quan kinh doanh" (Business Overview).
- **Global Filter**: Date range picker.
    - Options: "Hôm nay" (Today), "7 ngày qua" (Last 7 days), "30 ngày qua" (Last 30 days), "Tháng này" (This Month).
    - Default: "7 ngày qua".
- **Actions**: "Làm mới" (Refresh) button, "Tạo đơn hàng" (Create Order) shortcut.

### 3.2. Key Metrics (Top Row - 4 Cards)
Display critical KPIs with trend indicators (comparison to previous period).
1.  **Doanh thu thuần** (Net Revenue): Total `totalAmount` of valid orders (excluding cancelled).
    - *Visual*: Icon (Wallet/Dollar), Big Number, Growth % (Green/Red).
2.  **Số lượng đơn hàng** (Total Orders): Count of all orders.
    - *Visual*: Icon (ShoppingBag), Big Number.
3.  **Đơn hàng thành công** (Success Rate): % of orders with status `delivered` or `shipped` / Total orders.
    - *Visual*: Icon (CheckCircle), Percentage.
4.  **Giá trị trung bình** (AOV): Net Revenue / Total Orders.
    - *Visual*: Icon (TrendingUp), Currency.

### 3.3. Performance Analysis (Middle Section)
1.  **Biểu đồ doanh thu** (Revenue Trend - Line Chart):
    - X-Axis: Time (Days).
    - Y-Axis: Revenue (VND).
    - Tooltip: Show specific revenue per day.
    - *Style*: Use brand primary color for the line, gradient fill below.
2.  **Trạng thái đơn hàng** (Order Status - Donut Chart or Distribution Bar):
    - Breakdown of orders by status: `Mới`, `Đang xử lý`, `Đã giao`, `Hủy`.
    - *Goal*: Quickly identify bottlenecks (e.g., too many "Processing" orders).

### 3.4. Operational Insights (Bottom Section)
1.  **Đơn hàng gần đây** (Recent Orders - Table):
    - List of 5-10 most recent orders.
    - Columns: ID, Customer Name, Total, Status, Date.
    - Action: Click to view details.
2.  **Top Sản phẩm bán chạy** (Top Selling Products - List):
    - List of top 5 products by quantity sold.
    - Details: Product Name, Quantity Sold, Revenue contribution.
    - *Visual*: Small progress bar indicating relative performance.

## 4. Data Logic
- **Source**: `orderService.getAll()` is the primary source.
- **Filtering**:
    - Filter orders based on `createdAt` timestamp matching the selected date range.
- **Calculations**:
    - **Revenue**: Sum of `totalAmount` for orders where `status !== 'cancelled'`.
    - **Top Products**: Aggregate item quantities from all filtered orders.
    - **Trends**: Calculate the same metrics for the *previous* equivalent period (e.g., if "Last 7 days" is selected, compare with the 7 days prior to that) to determine growth %.

## 5. Technical Requirements
- **Library**: Use `recharts` for charts (LineChart, PieChart/BarChart).
- **Styling**: Tailwind CSS with custom brand colors (`bg-brand-gradient`, `text-primary`, etc.).
- **State Management**: Local state in `Dashboard.tsx` (using `useState`, `useMemo` for expensive calculations).

## 6. Implementation Steps
1.  Fetch all orders from `orderService`.
2.  Implement `useMemo` hooks to filter data based on selected date range.
3.  Compute derived metrics (Revenue, Counts, Top Products).
4.  Build the grid layout (CSS Grid).
5.  Integrate `recharts` components.
6.  Apply Brand styling.
