import { useState, useEffect } from "react";
import { Card } from "../../components/common/Card";
import { Table } from "../../components/common/Table";
import { Badge } from "../../components/common/Badge";
import { settingsService } from "../../services/settingsService";
import { Employee } from "../../types/settings";
import { User, Briefcase, PackageCheck } from "lucide-react";

export function StaffSettings() {
  const [employees, setEmployees] = useState<Employee[]>([]);

  useEffect(() => {
    setEmployees(settingsService.getEmployees());
  }, []);

  const toggleRole = (id: string, role: 'isSales' | 'isFulfillment') => {
    const emp = employees.find(e => e.id === id);
    if (!emp) return;

    const updated = settingsService.updateEmployee(id, { [role]: !emp[role] });
    if (updated) {
      setEmployees(prev => prev.map(e => e.id === id ? updated : e));
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-lg font-medium text-gray-900">Cấu hình nhân viên</h2>
        <p className="text-sm text-gray-500">Phân quyền chức năng cho nhân viên (Bán hàng, Xử lý đơn)</p>
      </div>

      <Card>
        <Table
          headers={["Nhân viên", "Vai trò hệ thống", "NV Bán hàng", "NV Xử lý đơn"]}
        >
          {employees.map((emp) => (
            <tr key={emp.id} className="hover:bg-gray-50">
              <td className="px-6 py-4">
                <div className="flex items-center gap-3">
                    <div className="h-10 w-10 rounded-full bg-gray-200 overflow-hidden">
                        <img src={emp.avatar} alt={emp.name} className="h-full w-full object-cover" />
                    </div>
                    <div>
                        <div className="font-medium text-gray-900">{emp.name}</div>
                        <div className="text-sm text-gray-500">{emp.email}</div>
                    </div>
                </div>
              </td>
              <td className="px-6 py-4">
                <Badge variant={emp.role === 'admin' ? 'destructive' : emp.role === 'manager' ? 'info' : 'secondary'}>
                    {emp.role.toUpperCase()}
                </Badge>
              </td>
              <td className="px-6 py-4">
                <label className="flex items-center gap-2 cursor-pointer">
                    <input 
                        type="checkbox" 
                        checked={emp.isSales}
                        onChange={() => toggleRole(emp.id, 'isSales')}
                        className="rounded border-gray-300 text-blue-600 shadow-sm focus:border-blue-300 focus:ring focus:ring-blue-200 focus:ring-opacity-50 h-5 w-5"
                    />
                    <span className="text-sm text-gray-700 select-none">Cho phép bán hàng</span>
                </label>
              </td>
              <td className="px-6 py-4">
                <label className="flex items-center gap-2 cursor-pointer">
                    <input 
                        type="checkbox" 
                        checked={emp.isFulfillment}
                        onChange={() => toggleRole(emp.id, 'isFulfillment')}
                        className="rounded border-gray-300 text-blue-600 shadow-sm focus:border-blue-300 focus:ring focus:ring-blue-200 focus:ring-opacity-50 h-5 w-5"
                    />
                    <span className="text-sm text-gray-700 select-none">Cho phép xử lý đơn</span>
                </label>
              </td>
            </tr>
          ))}
        </Table>
      </Card>
    </div>
  );
}
