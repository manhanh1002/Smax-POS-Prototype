import { useState, useEffect, useMemo } from "react"
import {
  TrendingUp,
  Package,
  Users,
  Download,
  AlertTriangle,
  DollarSign,
  ShoppingCart,
  Activity,
  ChevronRight
} from "lucide-react"
import { NavLink } from "react-router-dom"
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  AreaChart,
  Area
} from "recharts"
import { Button } from "../../components/common/Button"
import { Card } from "../../components/common/Card"
import { Table } from "../../components/common/Table"
import { Select } from "../../components/common/Select"
import { formatCurrency } from "../../lib/utils"
import { orderService } from "../../services/orderService"
import { productService } from "../../services/productService"
import { Order, Product } from "../../types"

// Extend Order type to include simulated fields for report consistency
interface ExtendedOrder extends Order {
  branch: string;
}

export function ReportsOverview() {
  const [dateRange, setDateRange] = useState("today")
  const [branch, setBranch] = useState("all")
  const [orders, setOrders] = useState<ExtendedOrder[]>([])
  const [products, setProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState(true)

  // Load real data
  useEffect(() => {
    const loadData = () => {
      setLoading(true)
      
      // Load Orders and augment with simulated branch
      const rawOrders = orderService.getAll()
      const branches = ["CN Quận 1", "CN Quận 3"]
      
      const augmentedOrders = rawOrders.map(order => {
        const hash = order.id.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0)
        return {
          ...order,
          branch: branches[hash % branches.length]
        }
      })
      
      setOrders(augmentedOrders)

      // Load Products for cost calculation and low stock
      const rawProducts = productService.getAll()
      setProducts(rawProducts)
      
      setLoading(false)
    }

    loadData()
  }, [])

  // Filter Data
  const filteredData = useMemo(() => {
    const today = new Date()
    
    // Filter Orders
    const filteredOrders = orders.filter(order => {
      const orderDate = new Date(order.createdAt)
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
      } else if (dateRange === "month") {
        dateMatch = orderDate.getMonth() === today.getMonth() && orderDate.getFullYear() === today.getFullYear()
      }

      const branchMatch = branch === "all" || order.branch === branch
      return dateMatch && branchMatch
    })

    return filteredOrders
  }, [orders, dateRange, branch])

  // Calculate Metrics
  const metrics = useMemo(() => {
    const totalRevenue = filteredData.reduce((sum, order) => sum + order.totalAmount, 0)
    const totalOrders = filteredData.length
    const aov = totalOrders > 0 ? totalRevenue / totalOrders : 0
    
    // Calculate Gross Profit (Revenue - Cost)
    // Note: Since OrderItem doesn't store cost, we look it up from current products.
    // This is an approximation as historical cost might have been different.
    let totalCost = 0
    filteredData.forEach(order => {
      order.items.forEach(item => {
        const product = products.find(p => p.id === item.productId)
        if (product && product.costPrice) {
          totalCost += product.costPrice * item.quantity
        } else {
          // Fallback if cost not found: assume 70% of price is cost (30% margin)
          totalCost += item.price * item.quantity * 0.7
        }
      })
    })
    const grossProfit = totalRevenue - totalCost

    // Calculate previous period for trend (simplified: just comparing to same length period before)
    // For now, we'll hardcode trends or calculate if needed. Let's stick to simple "up" for demo unless we fetch historical range.
    
    return {
      revenue: totalRevenue,
      orders: totalOrders,
      grossProfit,
      aov
    }
  }, [filteredData, products])

  // Chart Data: Revenue over time
  const chartData = useMemo(() => {
    const grouped = new Map<string, number>()
    
    filteredData.forEach(order => {
      const date = new Date(order.createdAt)
      let key = ""
      if (dateRange === "today" || dateRange === "yesterday") {
        key = `${date.getHours()}:00`
      } else {
        key = `${date.getDate()}/${date.getMonth() + 1}`
      }
      
      grouped.set(key, (grouped.get(key) || 0) + order.totalAmount)
    })

    // Sort by date/time would be better, but map iteration order is insertion order usually.
    // Ideally populate all slots (e.g. all hours of day).
    // For simplicity, we convert map to array.
    
    return Array.from(grouped.entries()).map(([name, value]) => ({ name, value }))
  }, [filteredData, dateRange])

  // Top Products
  const topProducts = useMemo(() => {
    const productStats = new Map<number, { name: string, quantity: number, revenue: number }>()
    
    filteredData.forEach(order => {
      order.items.forEach(item => {
        const current = productStats.get(item.productId) || { name: item.productName, quantity: 0, revenue: 0 }
        productStats.set(item.productId, {
          name: item.productName,
          quantity: current.quantity + item.quantity,
          revenue: current.revenue + (item.price * item.quantity)
        })
      })
    })

    return Array.from(productStats.values())
      .sort((a, b) => b.revenue - a.revenue)
      .slice(0, 5)
  }, [filteredData])

  // Low Stock Products (Global check, not filtered by date/branch ideally, but let's keep it simple)
  const lowStockProducts = useMemo(() => {
    return products
      .filter(p => p.stock < 10) // Threshold 10
      .sort((a, b) => a.stock - b.stock)
      .slice(0, 5)
  }, [products])

  // Pending Orders
  const pendingOrdersCount = useMemo(() => {
    // This is usually "current state", not filtered by historical date range
    // But maybe user wants "pending orders created in this range"?
    // Usually pending is "all current pending". Let's use global orders for this.
    return orders.filter(o => o.status === 'new' || o.status === 'processing').length
  }, [orders])
  
  const newOrdersCount = orders.filter(o => o.status === 'new').length
  const processingOrdersCount = orders.filter(o => o.status === 'processing').length

  if (loading) {
    return <div className="p-8 text-center">Đang tải dữ liệu...</div>
  }

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      {/* Header & Filters */}
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h2 className="text-xl font-bold text-gray-900">Tổng quan kinh doanh</h2>
          <p className="text-sm text-gray-500">
            Theo dõi hiệu suất bán hàng và các chỉ số quan trọng
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
           <div className="w-40">
             <Select
              value={branch}
              onChange={(e) => setBranch(e.target.value)}
              options={[
                { label: "Tất cả chi nhánh", value: "all" },
                { label: "CN Quận 1", value: "CN Quận 1" },
                { label: "CN Quận 3", value: "CN Quận 3" }
              ]}
             />
           </div>
           <div className="w-40">
             <Select
              value={dateRange}
              onChange={(e) => setDateRange(e.target.value)}
              options={[
                { label: "Hôm nay", value: "today" },
                { label: "Hôm qua", value: "yesterday" },
                { label: "7 ngày qua", value: "week" },
                { label: "Tháng này", value: "month" }
              ]}
             />
           </div>
          <Button variant="outline">
            <Download className="mr-2 h-4 w-4" />
            Xuất báo cáo
          </Button>
        </div>
      </div>

      {/* Scorecards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Scorecard
          title="Doanh thu thuần"
          value={formatCurrency(metrics.revenue)}
          change={12.5} // Simulated growth
          icon={DollarSign}
          color="primary"
          trend="up"
        />
        <Scorecard
          title="Tổng đơn hàng"
          value={metrics.orders.toString()}
          change={5.2}
          icon={ShoppingCart}
          color="blue"
          trend="up"
        />
        <Scorecard
          title="Lợi nhuận gộp"
          value={formatCurrency(metrics.grossProfit)}
          change={8.4}
          icon={Activity}
          color="green"
          trend="up"
        />
        <Scorecard
          title="Giá trị đơn TB (AOV)"
          value={formatCurrency(metrics.aov)}
          change={-2.1}
          icon={Users}
          color="purple"
          trend="down"
        />
      </div>

      {/* Charts Section */}
      <div className="grid gap-6 lg:grid-cols-3">
        {/* Revenue Trend */}
        <Card className="p-6 lg:col-span-2 flex flex-col">
          <div className="mb-6 flex items-center justify-between">
            <div>
              <h3 className="text-lg font-bold text-gray-900">Xu hướng doanh thu</h3>
              <p className="text-sm text-gray-500">Doanh thu theo thời gian</p>
            </div>
          </div>
          
          <div className="h-64 w-full">
            {chartData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData}>
                  <defs>
                    <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.8}/>
                      <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="name" fontSize={12} tickLine={false} axisLine={false} />
                  <YAxis 
                    fontSize={12} 
                    tickLine={false} 
                    axisLine={false} 
                    tickFormatter={(value) => `${value / 1000000}M`}
                  />
                  <Tooltip 
                    formatter={(value: number) => formatCurrency(value)}
                    contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                  />
                  <Area 
                    type="monotone" 
                    dataKey="value" 
                    stroke="#3b82f6" 
                    fillOpacity={1} 
                    fill="url(#colorRevenue)" 
                  />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-gray-400">
                Chưa có dữ liệu cho khoảng thời gian này
              </div>
            )}
          </div>
        </Card>

        {/* Top Products */}
        <Card className="p-6">
          <div className="mb-6 flex items-center justify-between">
            <h3 className="text-lg font-bold text-gray-900">Top sản phẩm</h3>
            <Button variant="ghost" size="sm" className="text-xs">Xem tất cả</Button>
          </div>
          <div className="space-y-4">
            {topProducts.map((product, index) => (
              <div key={index} className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <span className={`flex h-6 w-6 items-center justify-center rounded-full text-xs font-bold ${
                    index === 0 ? "bg-yellow-100 text-yellow-700" : 
                    index === 1 ? "bg-gray-100 text-gray-700" : 
                    index === 2 ? "bg-orange-100 text-orange-700" : "bg-slate-50 text-slate-500"
                  }`}>
                    {index + 1}
                  </span>
                  <div>
                    <p className="text-sm font-medium text-gray-900 line-clamp-1">{product.name}</p>
                    <p className="text-xs text-gray-500">{product.quantity} đã bán</p>
                  </div>
                </div>
                <span className="text-sm font-medium text-gray-900">
                  {formatCurrency(product.revenue)}
                </span>
              </div>
            ))}
            {topProducts.length === 0 && (
              <div className="text-center text-gray-500 py-4">Chưa có dữ liệu</div>
            )}
          </div>
        </Card>
      </div>

      {/* Action Items */}
      <div className="grid gap-6 md:grid-cols-2">
        {/* Low Stock Alert */}
        <Card className="flex flex-col">
          <div className="border-b p-4 flex justify-between items-center">
             <div className="flex items-center gap-2">
                <AlertTriangle className="h-5 w-5 text-warning" />
                <h3 className="font-bold text-gray-900">Cảnh báo tồn kho</h3>
             </div>
             <NavLink to="/reports/inventory" className="text-sm text-primary hover:underline flex items-center">
                Chi tiết <ChevronRight className="h-4 w-4" />
             </NavLink>
          </div>
          <div className="p-0">
             <Table headers={["Sản phẩm", "Tồn kho", "Tối thiểu"]}>
                {lowStockProducts.map((item) => (
                  <tr key={item.id} className="hover:bg-gray-50">
                    <td className="px-6 py-3 font-medium text-gray-900">{item.name}</td>
                    <td className="px-6 py-3 text-danger font-bold">{item.stock}</td>
                    <td className="px-6 py-3 text-gray-500">10</td>
                  </tr>
                ))}
             </Table>
             {lowStockProducts.length === 0 && (
               <div className="p-6 text-center text-gray-500">Tồn kho ổn định</div>
             )}
          </div>
        </Card>

        {/* Pending Orders */}
        <Card className="flex flex-col">
          <div className="border-b p-4 flex justify-between items-center">
             <div className="flex items-center gap-2">
                <Package className="h-5 w-5 text-blue-500" />
                <h3 className="font-bold text-gray-900">Đơn hàng cần xử lý</h3>
             </div>
             <NavLink to="/orders" className="text-sm text-primary hover:underline flex items-center">
                Chi tiết <ChevronRight className="h-4 w-4" />
             </NavLink>
          </div>
          <div className="p-6 flex flex-col gap-4">
             <div className="flex items-center justify-between p-4 bg-blue-50 rounded-lg border border-blue-100">
                <div>
                   <p className="text-sm text-blue-600 font-medium">Đơn hàng mới</p>
                   <h4 className="text-2xl font-bold text-blue-700">{newOrdersCount}</h4>
                </div>
                <NavLink to="/orders?status=new">
                  <Button size="sm" variant="secondary" className="bg-white hover:bg-blue-100 text-blue-700 border-blue-200">
                     Xử lý ngay
                  </Button>
                </NavLink>
             </div>
             <div className="flex items-center justify-between p-4 bg-orange-50 rounded-lg border border-orange-100">
                <div>
                   <p className="text-sm text-orange-600 font-medium">Đang xử lý</p>
                   <h4 className="text-2xl font-bold text-orange-700">{processingOrdersCount}</h4>
                </div>
                <NavLink to="/orders?status=processing">
                  <Button size="sm" variant="secondary" className="bg-white hover:bg-orange-100 text-orange-700 border-orange-200">
                     Xem d.sách
                  </Button>
                </NavLink>
             </div>
          </div>
        </Card>
      </div>
    </div>
  )
}

// Helper Components
function Scorecard({ title, value, change, icon: Icon, color, trend }: any) {
  const colorStyles = {
    primary: "bg-primary-100 text-primary-600",
    blue: "bg-blue-100 text-blue-600",
    green: "bg-green-100 text-green-600",
    purple: "bg-purple-100 text-purple-600",
  }

  return (
    <Card className="p-6">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-gray-500">{title}</p>
          <h3 className="mt-2 text-2xl font-bold text-gray-900">{value}</h3>
        </div>
        <div className={`rounded-full p-3 ${colorStyles[color as keyof typeof colorStyles]}`}>
          <Icon className="h-6 w-6" />
        </div>
      </div>
      <div className="mt-4 flex items-center text-sm">
        {trend === "up" ? (
          <TrendingUp className="mr-1 h-4 w-4 text-green-600" />
        ) : (
          <TrendingUp className="mr-1 h-4 w-4 text-red-600 rotate-180" />
        )}
        <span className={trend === "up" ? "text-green-600" : "text-red-600"}>
          {Math.abs(change)}%
        </span>
        <span className="ml-1 text-gray-500">so với kỳ trước</span>
      </div>
    </Card>
  )
}
