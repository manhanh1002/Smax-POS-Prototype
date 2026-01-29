import { useState, useEffect, useMemo } from "react"
import {
  TrendingUp,
  TrendingDown,
  ShoppingCart,
  DollarSign,
  AlertCircle,
  Filter,
  Download,
  Search,
  RefreshCw
} from "lucide-react"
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
  LineChart,
  Line,
  Legend
} from "recharts"
import { Button } from "../../components/common/Button"
import { Card } from "../../components/common/Card"
import { Table } from "../../components/common/Table"
import { Select } from "../../components/common/Select"
import { Input } from "../../components/common/Input"
import { Badge } from "../../components/common/Badge"
import { formatCurrency, formatDate } from "../../lib/utils"
import { orderService } from "../../services/orderService"
import { productService } from "../../services/productService"
import { Order, Product } from "../../types"

// Augmented Order type to include simulated fields
interface AugmentedOrder extends Order {
  channel: string
  employee: string
  branch: string
}

export function OrderReport() {
  const [orders, setOrders] = useState<AugmentedOrder[]>([])
  const [loading, setLoading] = useState(true)
  const [dateRange, setDateRange] = useState("this_month")
  const [branch, setBranch] = useState("all")
  const [channel, setChannel] = useState("all")
  const [employee, setEmployee] = useState("all")
  const [status, setStatus] = useState("all")
  const [searchTerm, setSearchTerm] = useState("")

  // Load and augment data
  useEffect(() => {
    const loadData = () => {
      setLoading(true)
      const rawOrders = orderService.getAll()
      
      // Augment with simulated fields deterministically
      const augmented = rawOrders.map(order => {
        // Simple hash from ID string
        const hash = order.id.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0)
        
        const channels = ["POS", "Website", "Facebook", "Shopee"]
        const employees = ["Nguyễn Văn A", "Trần Thị B", "Lê Văn C"]
        const branches = ["CN Quận 1", "CN Quận 3"]
        
        return {
          ...order,
          channel: channels[hash % channels.length],
          employee: employees[hash % employees.length],
          branch: branches[hash % branches.length]
        }
      })
      
      setOrders(augmented)
      setLoading(false)
    }

    loadData()
  }, [])

  // Filter Logic
  const filteredOrders = useMemo(() => {
    return orders.filter(order => {
      // Date Filter
      const orderDate = new Date(order.createdAt)
      const today = new Date()
      let dateMatch = true
      
      if (dateRange === "today") {
        dateMatch = orderDate.toDateString() === today.toDateString()
      } else if (dateRange === "yesterday") {
        const yesterday = new Date(today)
        yesterday.setDate(yesterday.getDate() - 1)
        dateMatch = orderDate.toDateString() === yesterday.toDateString()
      } else if (dateRange === "week") {
        const weekAgo = new Date(today)
        weekAgo.setDate(weekAgo.getDate() - 7)
        dateMatch = orderDate >= weekAgo
      } else if (dateRange === "this_month") {
        dateMatch = orderDate.getMonth() === today.getMonth() && orderDate.getFullYear() === today.getFullYear()
      } else if (dateRange === "last_month") {
        const lastMonth = new Date(today)
        lastMonth.setMonth(lastMonth.getMonth() - 1)
        dateMatch = orderDate.getMonth() === lastMonth.getMonth() && orderDate.getFullYear() === lastMonth.getFullYear()
      }

      // Other Filters
      const branchMatch = branch === "all" || order.branch === branch
      const channelMatch = channel === "all" || order.channel === channel
      const employeeMatch = employee === "all" || order.employee === employee
      const statusMatch = status === "all" || order.status === status
      const searchMatch = !searchTerm || 
        order.id.toLowerCase().includes(searchTerm.toLowerCase()) || 
        order.customerName.toLowerCase().includes(searchTerm.toLowerCase())

      return dateMatch && branchMatch && channelMatch && employeeMatch && statusMatch && searchMatch
    })
  }, [orders, dateRange, branch, channel, employee, status, searchTerm])

  // KPI Calculations
  const kpis = useMemo(() => {
    const totalRevenue = filteredOrders.reduce((sum, o) => sum + o.totalAmount, 0)
    const totalOrders = filteredOrders.length
    const cancelledOrders = filteredOrders.filter(o => o.status === "cancelled").length
    const returnedOrders = filteredOrders.filter(o => o.status === "returned").length
    const aov = totalOrders > 0 ? totalRevenue / totalOrders : 0
    const cancelRate = totalOrders > 0 ? ((cancelledOrders + returnedOrders) / totalOrders) * 100 : 0
    
    return { totalRevenue, totalOrders, aov, cancelRate, cancelledOrders }
  }, [filteredOrders])

  // Chart Data Preparation
  const chartData = useMemo(() => {
    // Revenue by Date (last 7 days from filtered set or relevant range)
    const revenueByDateMap = new Map<string, number>()
    
    // Initialize last 7 days keys if range is week/today to ensure continuity
    if (dateRange === "week" || dateRange === "this_month") {
        for(let i=6; i>=0; i--) {
            const d = new Date()
            d.setDate(d.getDate() - i)
            const key = `${d.getDate()}/${d.getMonth() + 1}`
            revenueByDateMap.set(key, 0)
        }
    }

    filteredOrders.forEach(order => {
        const d = new Date(order.createdAt)
        const key = `${d.getDate()}/${d.getMonth() + 1}`
        const current = revenueByDateMap.get(key) || 0
        revenueByDateMap.set(key, current + order.totalAmount)
    })

    const revenueData = Array.from(revenueByDateMap.entries())
        .map(([date, revenue]) => ({ date, revenue }))
        // Sort by date (simple string sort might fail for cross-month, but sufficient for basic demo)
        // Better to sort by original date object if needed, but key order preservation in Map helps
    
    // Status Distribution
    const statusCounts: Record<string, number> = {}
    filteredOrders.forEach(o => {
        statusCounts[o.status] = (statusCounts[o.status] || 0) + 1
    })
    
    const STATUS_COLORS: Record<string, string> = {
        new: "#3b82f6", // blue
        processing: "#f97316", // orange
        shipped: "#a855f7", // purple
        delivered: "#22c55e", // green
        cancelled: "#fa6e5b", // red
        returned: "#6b7280" // gray
    }
    
    const STATUS_LABELS: Record<string, string> = {
        new: "Mới",
        processing: "Đang xử lý",
        shipped: "Đang giao",
        delivered: "Hoàn thành",
        cancelled: "Đã hủy",
        returned: "Hoàn trả"
    }

    const statusData = Object.entries(statusCounts).map(([key, value]) => ({
        name: STATUS_LABELS[key] || key,
        value,
        color: STATUS_COLORS[key] || "#cbd5e1"
    }))

    return { revenueData, statusData }
  }, [filteredOrders, dateRange])

  // Products snapshot and map for category/sku lookup
  const products = useMemo<Product[]>(() => productService.getAll(), [])
  const productMap = useMemo(() => new Map(products.map(p => [p.id, p])), [products])

  // Top categories by revenue (horizontal bar)
  const topCategoryRevenue = useMemo(() => {
    const categoryRevenue = new Map<string, number>()
    filteredOrders.forEach(order => {
      order.items.forEach(item => {
        const product = productMap.get(item.productId)
        const category = product?.category || "Khác"
        const revenue = item.quantity * item.price
        categoryRevenue.set(category, (categoryRevenue.get(category) || 0) + revenue)
      })
    })
    return Array.from(categoryRevenue.entries())
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value)
      .slice(0, 8)
  }, [filteredOrders, productMap])

  // Top 5 best-selling products by revenue
  const top5Products = useMemo(() => {
    const productStats = new Map<number, { name: string; sku: string; revenue: number; qty: number }>()
    filteredOrders.forEach(order => {
      order.items.forEach(item => {
        const p = productMap.get(item.productId)
        const stat = productStats.get(item.productId) || {
          name: p?.name || item.productName,
          sku: p?.sku || "N/A",
          revenue: 0,
          qty: 0
        }
        stat.revenue += item.quantity * item.price
        stat.qty += item.quantity
        productStats.set(item.productId, stat)
      })
    })
    return Array.from(productStats.entries())
      .map(([productId, data]) => ({ productId, ...data }))
      .sort((a, b) => b.revenue - a.revenue)
      .slice(0, 5)
  }, [filteredOrders, productMap])


  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      {/* Header & Filters */}
      <div className="flex flex-col gap-4">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h2 className="text-xl font-bold text-gray-900">Báo cáo đơn hàng</h2>
            <p className="text-sm text-gray-500">
              Dữ liệu thực tế từ {orders.length} đơn hàng
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button variant="outline" onClick={() => window.location.reload()}>
               <RefreshCw className="h-4 w-4 mr-2"/>
               Làm mới
            </Button>
            <Button variant="outline">
              <Download className="h-4 w-4 mr-2" />
              Xuất Excel
            </Button>
          </div>
        </div>

        {/* Filter Bar */}
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-3 p-4 bg-white rounded-lg border shadow-sm">
          <Select
            value={dateRange}
            onChange={(e) => setDateRange(e.target.value)}
            options={[
              { label: "Hôm nay", value: "today" },
              { label: "Hôm qua", value: "yesterday" },
              { label: "7 ngày qua", value: "week" },
              { label: "Tháng này", value: "this_month" },
              { label: "Tháng trước", value: "last_month" }
            ]}
          />
          <Select
            value={branch}
            onChange={(e) => setBranch(e.target.value)}
            options={[
              { label: "Tất cả chi nhánh", value: "all" },
              { label: "CN Quận 1", value: "CN Quận 1" },
              { label: "CN Quận 3", value: "CN Quận 3" }
            ]}
          />
          <Select
            value={channel}
            onChange={(e) => setChannel(e.target.value)}
            options={[
              { label: "Tất cả kênh bán", value: "all" },
              { label: "POS (Tại quầy)", value: "POS" },
              { label: "Website", value: "Website" },
              { label: "Facebook", value: "Facebook" },
              { label: "Shopee", value: "Shopee" }
            ]}
          />
          <Select
             value={employee}
             onChange={(e) => setEmployee(e.target.value)}
             options={[
              { label: "Tất cả nhân viên", value: "all" },
              { label: "Nguyễn Văn A", value: "Nguyễn Văn A" },
              { label: "Trần Thị B", value: "Trần Thị B" },
              { label: "Lê Văn C", value: "Lê Văn C" }
             ]}
          />
           <Select
             value={status}
             onChange={(e) => setStatus(e.target.value)}
             options={[
              { label: "Tất cả trạng thái", value: "all" },
              { label: "Mới", value: "new" },
              { label: "Đang xử lý", value: "processing" },
              { label: "Đang giao", value: "shipped" },
              { label: "Hoàn thành", value: "delivered" },
              { label: "Đã hủy", value: "cancelled" }
             ]}
          />
        </div>
      </div>

      {loading ? (
        <div className="h-64 flex items-center justify-center">
            <RefreshCw className="h-8 w-8 animate-spin text-primary" />
        </div>
      ) : (
        <>
            {/* Scorecards */}
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <Scorecard
                title="Tổng doanh thu"
                value={formatCurrency(kpis.totalRevenue)}
                subValue="Trong kỳ này"
                icon={DollarSign}
                color="primary"
                />
                <Scorecard
                title="Tổng đơn hàng"
                value={kpis.totalOrders}
                subValue="Đơn hàng thực tế"
                icon={ShoppingCart}
                color="blue"
                />
                <Scorecard
                title="Giá trị đơn TB (AOV)"
                value={formatCurrency(kpis.aov)}
                subValue="Trung bình mỗi đơn"
                icon={TrendingUp}
                color="green"
                />
                <Scorecard
                title="Tỷ lệ hủy/hoàn"
                value={`${kpis.cancelRate.toFixed(1)}%`}
                subValue={`${kpis.cancelledOrders} đơn hủy`}
                icon={AlertCircle}
                color="red"
                />
            </div>

            {/* Charts */}
            <div className="grid gap-6 lg:grid-cols-2">
                <Card className="p-6">
                    <div className="mb-4">
                        <h3 className="text-lg font-bold text-gray-900">Doanh thu theo thời gian</h3>
                        <p className="text-sm text-gray-500">Biểu đồ doanh thu các ngày trong kỳ</p>
                    </div>
                    <div className="h-64">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={chartData.revenueData}>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                                <XAxis dataKey="date" fontSize={12} tickLine={false} axisLine={false} />
                                <YAxis 
                                    fontSize={12} 
                                    tickLine={false} 
                                    axisLine={false} 
                                    tickFormatter={(value) => `${value / 1000000}M`}
                                />
                                <Tooltip 
                                    formatter={(value: number) => formatCurrency(value)}
                                    cursor={{ fill: '#f1f5f9' }}
                                />
                                <Bar dataKey="revenue" fill="#3b82f6" radius={[4, 4, 0, 0]} />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </Card>

                <Card className="p-6">
                    <div className="mb-4">
                        <h3 className="text-lg font-bold text-gray-900">Top danh mục bán chạy theo doanh thu</h3>
                        <p className="text-sm text-gray-500">So sánh doanh thu theo danh mục</p>
                    </div>
                    <div className="h-64">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={topCategoryRevenue} layout="vertical" margin={{ left: 20 }}>
                                <CartesianGrid strokeDasharray="3 3" horizontal={false} />
                                <XAxis type="number" hide />
                                <YAxis dataKey="name" type="category" width={120} fontSize={12} tickLine={false} axisLine={false} />
                                <Tooltip 
                                  formatter={(value: number) => formatCurrency(value)}
                                  cursor={{ fill: '#f1f5f9' }}
                                />
                                <Bar dataKey="value" fill="#10b981" radius={[0, 4, 4, 0]} barSize={20} />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </Card>
            </div>

            {/* Top 5 best-selling products */}
            <Card className="p-0 overflow-hidden">
                <div className="p-4 border-b">
                  <h3 className="font-bold text-gray-900">Top 5 sản phẩm bán chạy nhất</h3>
                </div>
                <div className="overflow-auto">
                    <Table headers={["Sản phẩm", "Doanh thu", "Số lượng"]}>
                      {top5Products.length > 0 ? (
                        top5Products.map(item => (
                          <tr key={item.productId} className="hover:bg-gray-50">
                            <td className="px-6 py-3">
                              <div className="flex flex-col">
                                <span className="font-medium text-gray-900">{item.name}</span>
                                <span className="text-xs text-gray-500">{item.sku}</span>
                              </div>
                            </td>
                            <td className="px-6 py-3 font-medium text-gray-900">
                              {formatCurrency(item.revenue)}
                            </td>
                            <td className="px-6 py-3 text-gray-900">{item.qty}</td>
                          </tr>
                        ))
                      ) : (
                        <tr>
                          <td colSpan={3} className="px-6 py-8 text-center text-gray-500">
                            Không có dữ liệu phù hợp với bộ lọc
                          </td>
                        </tr>
                      )}
                    </Table>
                </div>
            </Card>
        </>
      )}
    </div>
  )
}

function Scorecard({ title, value, subValue, icon: Icon, color }: any) {
  const colorStyles = {
    primary: "bg-primary-100 text-primary-600",
    blue: "bg-blue-100 text-blue-600",
    green: "bg-green-100 text-green-600",
    red: "bg-red-100 text-red-600",
  }

  return (
    <Card className="p-6">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm font-medium text-gray-500">{title}</p>
          <h3 className="mt-2 text-2xl font-bold text-gray-900">{value}</h3>
        </div>
        <div className={`rounded-lg p-2 ${colorStyles[color as keyof typeof colorStyles]}`}>
          <Icon className="h-5 w-5" />
        </div>
      </div>
      <p className="mt-2 text-xs text-gray-500">{subValue}</p>
    </Card>
  )
}

function StatusBadge({ status, type }: { status: string; type: "order" | "payment" }) {
  if (type === "payment") {
    const styles = {
      paid: "bg-green-100 text-green-700 border-green-200",
      pending: "bg-yellow-100 text-yellow-700 border-yellow-200",
      failed: "bg-red-100 text-red-700 border-red-200",
    }
    const labels = {
      paid: "Đã thanh toán",
      pending: "Chờ thanh toán",
      failed: "Thất bại",
    }
    return (
      <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium border ${styles[status as keyof typeof styles] || "bg-gray-100 text-gray-700"}`}>
        {labels[status as keyof typeof labels] || status}
      </span>
    )
  }

  // Order status
  const styles = {
    new: "bg-blue-100 text-blue-700 border-blue-200",
    processing: "bg-orange-100 text-orange-700 border-orange-200",
    shipped: "bg-purple-100 text-purple-700 border-purple-200",
    delivered: "bg-green-100 text-green-700 border-green-200",
    cancelled: "bg-red-100 text-red-700 border-red-200",
    returned: "bg-gray-100 text-gray-700 border-gray-200",
  }
  const labels = {
    new: "Mới",
    processing: "Đang xử lý",
    shipped: "Đang giao",
    delivered: "Hoàn thành",
    cancelled: "Đã hủy",
    returned: "Hoàn trả",
  }
  
  return (
    <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium border ${styles[status as keyof typeof styles] || "bg-gray-100 text-gray-700"}`}>
      {labels[status as keyof typeof labels] || status}
    </span>
  )
}
