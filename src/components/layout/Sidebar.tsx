import * as React from "react"
import { NavLink } from "react-router-dom"
import { cn } from "../../lib/utils"
import {
  LayoutDashboard,
  ShoppingBag,
  Package,
  Inbox,
  Truck,
  Users,
  Tag,
  CreditCard,
  BarChart2,
  Menu,
  ChevronLeft,
  Settings,
} from "lucide-react"
import { Button } from "../common/Button"

interface SidebarProps {
  collapsed: boolean
  toggleSidebar: () => void
}

const menuItems = [
  { path: "/", icon: LayoutDashboard, label: "Tổng quan" },
  { path: "/orders", icon: ShoppingBag, label: "Đơn hàng" },
  { path: "/products", icon: Package, label: "Sản phẩm" },
  { path: "/inventory", icon: Inbox, label: "Kho hàng" },
  { path: "/shipping", icon: Truck, label: "Vận chuyển" },
  { path: "/customers", icon: Users, label: "Khách hàng" },
  { path: "/promotions", icon: Tag, label: "Khuyến mãi" },
  { path: "/payments", icon: CreditCard, label: "Thanh toán" },
  { path: "/reports", icon: BarChart2, label: "Báo cáo" },
  { path: "/settings", icon: Settings, label: "Cấu hình" },
]

export function Sidebar({ collapsed, toggleSidebar }: SidebarProps) {
  const [isHovered, setIsHovered] = React.useState(false)
  
  // Sidebar is expanded if user explicitly uncollapsed it OR if it's collapsed but hovered
  const isExpanded = !collapsed || isHovered

  return (
    <aside
      className={cn(
        "fixed left-0 top-0 z-40 h-screen border-r bg-white transition-all duration-300 ease-in-out shadow-sm",
        isExpanded ? "w-[240px]" : "w-[60px]"
      )}
      onMouseEnter={() => collapsed && setIsHovered(true)}
      onMouseLeave={() => collapsed && setIsHovered(false)}
    >
      <div className="flex h-[56px] items-center border-b px-3 overflow-hidden">
        <Button
          variant="ghost"
          size="icon"
          onClick={toggleSidebar}
          className="mr-2 shrink-0"
        >
          {collapsed && !isHovered ? <Menu className="h-5 w-5" /> : <ChevronLeft className="h-5 w-5" />}
        </Button>
        <img
          src="/LOGO.png"
          alt="Logo"
          className={cn(
            "h-8 object-contain transition-opacity duration-300",
            isExpanded ? "opacity-100" : "opacity-0"
          )}
        />
      </div>

      <div className="h-[calc(100vh-56px)] overflow-y-auto py-4 overflow-x-hidden">
        <nav className="space-y-1 px-2">
          {menuItems.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) =>
                cn(
                  "flex items-center rounded-md px-3 py-2 text-sm font-medium transition-colors whitespace-nowrap",
                  isActive
                    ? "bg-primary/10 text-primary"
                    : "text-text-secondary hover:bg-slate-50 hover:text-primary",
                  !isExpanded && "justify-center px-0"
                )
              }
              title={!isExpanded ? item.label : undefined}
            >
              <item.icon className={cn("h-5 w-5 shrink-0", isExpanded && "mr-3")} />
              <span 
                className={cn(
                  "transition-opacity duration-200",
                  isExpanded ? "opacity-100" : "opacity-0 w-0 hidden"
                )}
              >
                {item.label}
              </span>
            </NavLink>
          ))}
        </nav>
      </div>
    </aside>
  )
}
