import { useEffect, useMemo, useState } from "react"
import { Card } from "../../components/common/Card"
import { Table } from "../../components/common/Table"
import { Select } from "../../components/common/Select"
import { Input } from "../../components/common/Input"
import { Badge } from "../../components/common/Badge"
import { formatCurrency } from "../../lib/utils"
import { shippingService } from "../../services/shippingService"
import { Shipment, ShipmentStatus } from "../../types"
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
  AreaChart,
  Area,
} from "recharts"

export function ShipmentReport() {
  const [shipments, setShipments] = useState<Shipment[]>([])
  const [carriers, setCarriers] = useState<{ id: string; name: string }[]>([])
  const [searchTerm, setSearchTerm] = useState("")
  const [carrierId, setCarrierId] = useState<string>("all")
  const [status, setStatus] = useState<string>("all")

  useEffect(() => {
    const data = shippingService.getAllShipments()
    setShipments(data)
    const cs = shippingService.getCarriers().map(c => ({ id: c.id, name: c.name }))
    setCarriers(cs)
  }, [])

  const filtered = useMemo(() => {
    let list = shipments
    if (carrierId !== "all") list = list.filter(s => s.carrierId === carrierId)
    if (status !== "all") list = list.filter(s => s.status === status)
    if (searchTerm) {
      const t = searchTerm.toLowerCase()
      list = list.filter(s =>
        s.trackingCode.toLowerCase().includes(t) ||
        s.customerName.toLowerCase().includes(t) ||
        s.customerPhone.toLowerCase().includes(t)
      )
    }
    return list
  }, [shipments, carrierId, status, searchTerm])

  const metrics = useMemo(() => {
    const total = filtered.length
    const delivered = filtered.filter(s => s.status === "delivered").length
    const successRate = total > 0 ? Math.round((delivered / total) * 100) : 0
    const totalCOD = filtered.reduce((sum, s) => sum + s.codAmount, 0)
    const totalFee = filtered.reduce((sum, s) => sum + s.shippingFee, 0)
    return { total, delivered, successRate, totalCOD, totalFee }
  }, [filtered])

  const statusChartData = useMemo(() => {
    const map: Record<string, number> = {}
    filtered.forEach(s => { map[s.status] = (map[s.status] || 0) + 1 })
    const colorMap: Record<ShipmentStatus, string> = {
      pending: "#6b7280",
      ready_to_pick: "#f59e0b",
      picking: "#fbbf24",
      delivering: "#3b82f6",
      delivered: "#22c55e",
      returned: "#fa6e5b",
      cancelled: "#fa6e5b",
    }
    return Object.entries(map).map(([name, value]) => ({
      name,
      value,
      color: colorMap[name as ShipmentStatus] || "#94a3b8"
    }))
  }, [filtered])

  const byCarrierData = useMemo(() => {
    const map = new Map<string, number>()
    filtered.forEach(s => {
      map.set(s.carrierName, (map.get(s.carrierName) || 0) + 1)
    })
    return Array.from(map.entries())
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value)
  }, [filtered])

  const dailyTrendData = useMemo(() => {
    const map = new Map<string, number>()
    filtered.forEach(s => {
      const d = s.createdAt.slice(0, 10)
      map.set(d, (map.get(d) || 0) + 1)
    })
    return Array.from(map.entries())
      .map(([date, count]) => ({ date, count }))
      .sort((a, b) => a.date.localeCompare(b.date))
      .slice(-14)
  }, [filtered])

  const topCodShipments = useMemo(
    () => [...filtered].sort((a, b) => b.codAmount - a.codAmount).slice(0, 10),
    [filtered]
  )

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
        <div>
          <h2 className="text-xl font-bold text-gray-900">Báo cáo vận đơn</h2>
          <p className="text-sm text-gray-500">Theo dõi hiệu suất giao hàng, COD và ĐVVC</p>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-500">Tổng vận đơn</p>
              <h3 className="mt-2 text-2xl font-bold text-gray-900">{metrics.total}</h3>
            </div>
            <div className="rounded-full bg-blue-100 p-3 text-blue-600">🚚</div>
          </div>
        </Card>
        <Card className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-500">Giao thành công</p>
              <h3 className="mt-2 text-2xl font-bold text-gray-900">{metrics.delivered}</h3>
            </div>
            <div className="rounded-full bg-green-100 p-3 text-green-600">✅</div>
          </div>
        </Card>
        <Card className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-500">Tỷ lệ thành công</p>
              <h3 className="mt-2 text-2xl font-bold text-gray-900">{metrics.successRate}%</h3>
            </div>
            <div className="rounded-full bg-gray-100 p-3 text-gray-600">📈</div>
          </div>
        </Card>
        <Card className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-500">Tổng COD</p>
              <h3 className="mt-2 text-2xl font-bold text-gray-900">{formatCurrency(metrics.totalCOD)}</h3>
            </div>
            <div className="rounded-full bg-yellow-100 p-3 text-yellow-600">💰</div>
          </div>
        </Card>
      </div>

      <Card className="p-4">
        <div className="grid gap-4 md:grid-cols-4">
          <div className="md:col-span-2">
            <label className="text-sm font-medium mb-1 block">Tìm kiếm</label>
            <div className="relative">
              <Input
                placeholder="Mã vận đơn, tên, SĐT..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
          </div>
          <Select
            label="Hãng vận chuyển"
            value={carrierId}
            onChange={(e) => setCarrierId(e.target.value)}
            options={[
              { label: "Tất cả", value: "all" },
              ...carriers.map(c => ({ label: c.name, value: c.id }))
            ]}
          />
          <Select
            label="Trạng thái"
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            options={[
              { label: "Tất cả", value: "all" },
              { label: "Chờ đẩy đơn", value: "pending" },
              { label: "Chờ lấy hàng", value: "ready_to_pick" },
              { label: "Đang lấy hàng", value: "picking" },
              { label: "Đang giao", value: "delivering" },
              { label: "Giao thành công", value: "delivered" },
              { label: "Hoàn hàng", value: "returned" },
              { label: "Hủy", value: "cancelled" },
            ]}
          />
        </div>
      </Card>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="p-6">
          <h3 className="text-lg font-bold text-gray-900 mb-6">Phân bố trạng thái</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={statusChartData} cx="50%" cy="50%" innerRadius={50} outerRadius={90} dataKey="value">
                  {statusChartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend verticalAlign="bottom" height={36} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card className="p-6">
          <h3 className="text-lg font-bold text-gray-900 mb-6">Số lượng theo ĐVVC</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={byCarrierData} layout="vertical" margin={{ left: 20 }}>
                <CartesianGrid strokeDasharray="3 3" horizontal={false} />
                <XAxis type="number" hide />
                <YAxis dataKey="name" type="category" width={120} fontSize={12} tickLine={false} axisLine={false} />
                <Tooltip />
                <Bar dataKey="value" fill="#3b82f6" radius={[0, 4, 4, 0]} barSize={20} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card className="p-6">
          <h3 className="text-lg font-bold text-gray-900 mb-6">Xu hướng theo ngày (14 ngày)</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={dailyTrendData} margin={{ left: 10, right: 10 }}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" tickLine={false} axisLine={false} fontSize={12} />
                <YAxis tickLine={false} axisLine={false} fontSize={12} />
                <Tooltip />
                <Area type="monotone" dataKey="count" stroke="#10b981" fill="#10b981" fillOpacity={0.2} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>

      <Card className="overflow-hidden">
        <div className="p-6 border-b">
          <h3 className="text-lg font-bold text-gray-900">Top 10 vận đơn COD cao nhất</h3>
          <p className="text-sm text-gray-500">Sắp xếp theo số tiền COD giảm dần</p>
        </div>
        <div className="overflow-x-auto">
          <Table headers={["Mã vận đơn", "Khách hàng", "ĐVVC", "COD", "Phí ship", "Trạng thái"]}>
            {topCodShipments.map((s) => (
              <tr key={s.id} className="hover:bg-gray-50">
                <td className="px-6 py-4">
                  <div className="font-mono font-medium text-blue-600">{s.trackingCode}</div>
                  <div className="text-xs text-gray-400">{s.createdAt.slice(0,16).replace("T"," ")}</div>
                </td>
                <td className="px-6 py-4">
                  <div className="font-medium">{s.customerName}</div>
                  <div className="text-xs text-gray-500">{s.customerPhone}</div>
                </td>
                <td className="px-6 py-4">
                  <div className="text-gray-900">{s.carrierName}</div>
                </td>
                <td className="px-6 py-4 text-right font-medium">{formatCurrency(s.codAmount)}</td>
                <td className="px-6 py-4 text-right text-gray-600">{formatCurrency(s.shippingFee)}</td>
                <td className="px-6 py-4">
                  {s.status === "delivered" ? (
                    <Badge variant="success">Giao thành công</Badge>
                  ) : s.status === "delivering" ? (
                    <Badge variant="default" className="bg-blue-500 hover:bg-blue-600">Đang giao</Badge>
                  ) : s.status === "ready_to_pick" ? (
                    <Badge variant="warning">Chờ lấy hàng</Badge>
                  ) : s.status === "picking" ? (
                    <Badge variant="warning">Đang lấy hàng</Badge>
                  ) : s.status === "returned" ? (
                    <Badge variant="destructive">Hoàn hàng</Badge>
                  ) : s.status === "cancelled" ? (
                    <Badge variant="destructive">Hủy</Badge>
                  ) : (
                    <Badge variant="secondary">Chờ đẩy đơn</Badge>
                  )}
                </td>
              </tr>
            ))}
          </Table>
        </div>
      </Card>
    </div>
  )
}
