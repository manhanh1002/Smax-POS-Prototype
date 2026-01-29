import { NavLink, Routes, Route, Navigate } from "react-router-dom";
import { cn } from "../lib/utils";
import { StaffSettings } from "./settings/StaffSettings";
import { ChannelSettings } from "./settings/ChannelSettings";
import { StoreSettings } from "./settings/StoreSettings";
import { Users, Globe, Store as StoreIcon } from "lucide-react";

const SETTINGS_MENU = [
  { path: "/settings/staff", label: "Cấu hình nhân viên", icon: Users },
  { path: "/settings/channels", label: "Kết nối kênh bán", icon: Globe },
  { path: "/settings/store", label: "Cấu hình cửa hàng", icon: StoreIcon },
];

export function Settings() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Cấu hình hệ thống</h1>
        <p className="text-sm text-gray-500">
          Quản lý nhân viên, kênh bán và thông tin cửa hàng
        </p>
      </div>

      <div className="flex flex-col gap-6 md:flex-row">
        {/* Settings Sidebar */}
        <aside className="w-full md:w-64 shrink-0">
            <div className="bg-white rounded-lg shadow-sm border p-2">
                <nav className="flex flex-col space-y-1">
                    {SETTINGS_MENU.map((item) => (
                    <NavLink
                        key={item.path}
                        to={item.path}
                        className={({ isActive }) =>
                        cn(
                            "flex items-center rounded-md px-3 py-2 text-sm font-medium transition-colors",
                            isActive
                            ? "bg-blue-50 text-blue-700"
                            : "text-gray-600 hover:bg-gray-50 hover:text-gray-900"
                        )
                        }
                    >
                        <item.icon className={cn("mr-3 h-4 w-4", ({ isActive }: any) => isActive ? "text-blue-600" : "text-gray-400")} />
                        {item.label}
                    </NavLink>
                    ))}
                </nav>
            </div>
        </aside>

        {/* Settings Content */}
        <div className="flex-1 min-h-[500px]">
          <Routes>
            <Route index element={<Navigate to="staff" replace />} />
            <Route path="staff" element={<StaffSettings />} />
            <Route path="channels" element={<ChannelSettings />} />
            <Route path="store" element={<StoreSettings />} />
          </Routes>
        </div>
      </div>
    </div>
  );
}
