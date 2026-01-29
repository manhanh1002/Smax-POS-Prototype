import { NavLink, Routes, Route, Navigate } from "react-router-dom"
import { cn } from "../lib/utils"
import { ReportsOverview } from "./reports/ReportsOverview"
import { OrderReport } from "./reports/OrderReport"
import { InventoryReport } from "./reports/InventoryReport"
import { ShipmentReport } from "./reports/ShipmentReport"
import { PromotionReport } from "./reports/PromotionReport"
import { PaymentReport } from "./reports/PaymentReport"
import {
  LayoutDashboard,
  ShoppingBag,
  Inbox,
  Truck,
  Tag,
  CreditCard,
} from "lucide-react"

const REPORTS_MENU = [
  { path: "/reports/overview", label: "Tổng quan", icon: LayoutDashboard },
  { path: "/reports/orders", label: "Báo cáo đơn hàng", icon: ShoppingBag },
  { path: "/reports/inventory", label: "Báo cáo tồn kho", icon: Inbox },
  { path: "/reports/shipments", label: "Báo cáo vận đơn", icon: Truck },
  { path: "/reports/promotions", label: "Báo cáo khuyến mãi", icon: Tag },
  { path: "/reports/payments", label: "Báo cáo thanh toán", icon: CreditCard },
]

export function Reports() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-text-primary">Báo cáo</h1>
        <p className="text-sm text-text-secondary">
          Xem tổng quan và chi tiết hiệu suất kinh doanh
        </p>
      </div>

      <div className="flex flex-col gap-6 md:flex-row">
        {/* Reports Sidebar */}
        <aside className="w-full md:w-56 shrink-0">
          <nav className="flex flex-col space-y-1">
            {REPORTS_MENU.map((item) => (
              <NavLink
                key={item.path}
                to={item.path}
                className={({ isActive }) =>
                  cn(
                    "flex items-center rounded-md px-3 py-2 text-sm font-medium transition-colors",
                    isActive
                      ? "bg-primary/10 text-primary"
                      : "text-text-secondary hover:bg-slate-50 hover:text-primary"
                  )
                }
              >
                <item.icon className="mr-3 h-4 w-4" />
                {item.label}
              </NavLink>
            ))}
          </nav>
        </aside>

        {/* Reports Content */}
        <div className="flex-1">
          <Routes>
            <Route index element={<Navigate to="overview" replace />} />
            <Route path="overview" element={<ReportsOverview />} />
            <Route path="orders" element={<OrderReport />} />
            <Route path="inventory" element={<InventoryReport />} />
            <Route path="shipments" element={<ShipmentReport />} />
            <Route path="promotions" element={<PromotionReport />} />
            <Route path="payments" element={<PaymentReport />} />
          </Routes>
        </div>
      </div>
    </div>
  )
}
