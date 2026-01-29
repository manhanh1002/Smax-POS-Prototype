import { useState, useMemo, useEffect } from "react"
import { Link } from "react-router-dom"
import {
  RefreshCw,
  Plus,
  TrendingUp,
  ShoppingBag,
  CheckCircle,
  DollarSign,
  ArrowUpRight,
  ArrowDownRight,
  Package,
  Calendar
} from "lucide-react"
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend
} from "recharts"
import { Button } from "../components/common/Button"
import { Card, CardContent, CardHeader, CardTitle } from "../components/common/Card"
import { Badge } from "../components/common/Badge"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "../components/common/Table"
import { formatCurrency } from "../lib/utils"
import { orderService } from "../services/orderService"
import { Order, OrderStatus } from "../types"
import { startOfDay, subDays, isAfter, format, startOfMonth, subMonths } from "date-fns"
import { vi } from "date-fns/locale"

// Define status colors for charts
const STATUS_COLORS: Record<string, string> = {
  new: "#3b82f6", // blue-500
  processing: "#eab308", // yellow-500
  shipped: "#8b5cf6", // violet-500
  delivered: "#10b981", // emerald-500
  cancelled: "#ef4444", // red-500
}

const STATUS_LABELS: Record<string, string> = {
  new: "Mới",
  processing: "Đang xử lý",
  shipped: "Đang giao",
  delivered: "Hoàn thành",
  cancelled: "Đã hủy",
}

export function Dashboard() {
  const [dateFilter, setDateFilter] = useState("7days")
  const [orders, setOrders] = useState<Order[]>([])
  const [loading, setLoading] = useState(true)

  // Fetch orders on mount
  useEffect(() => {
    const fetchData = () => {
      setLoading(true)
      const allOrders = orderService.getAll()
      setOrders(allOrders)
      setLoading(false)
    }
    fetchData()
  }, [])

  // Calculate Date Range
  const dateRange = useMemo(() => {
    const now = new Date()
    let start = startOfDay(now)
    let previousStart = startOfDay(subDays(now, 1)) // Default to yesterday comparison

    switch (dateFilter) {
      case "today":
        start = startOfDay(now)
        previousStart = startOfDay(subDays(now, 1))
        break
      case "7days":
        start = startOfDay(subDays(now, 6))
        previousStart = startOfDay(subDays(now, 13))
        break
      case "30days":
        start = startOfDay(subDays(now, 29))
        previousStart = startOfDay(subDays(now, 59))
        break
      case "month":
        start = startOfMonth(now)
        previousStart = startOfMonth(subMonths(now, 1))
        break
    }
    return { start, previousStart, end: now }
  }, [dateFilter])

  // Filter Orders for Current Period
  const currentPeriodOrders = useMemo(() => {
    return orders.filter(order => 
      isAfter(new Date(order.createdAt), dateRange.start)
    ).sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
  }, [orders, dateRange])

  // Filter Orders for Previous Period (for comparison)
  const previousPeriodOrders = useMemo(() => {
    return orders.filter(order => 
      isAfter(new Date(order.createdAt), dateRange.previousStart) && 
      !isAfter(new Date(order.createdAt), dateRange.start)
    )
  }, [orders, dateRange])

  // Calculate Metrics
  const metrics = useMemo(() => {
    const calculate = (data: Order[]) => {
      const validOrders = data.filter(o => o.status !== 'cancelled')
      const totalRevenue = validOrders.reduce((sum, o) => sum + o.totalAmount, 0)
      const totalOrders = data.length
      const deliveredOrders = data.filter(o => o.status === 'delivered' || o.status === 'shipped').length
      const successRate = totalOrders > 0 ? (deliveredOrders / totalOrders) * 100 : 0
      const aov = validOrders.length > 0 ? totalRevenue / validOrders.length : 0
      
      return { totalRevenue, totalOrders, successRate, aov }
    }

    const current = calculate(currentPeriodOrders)
    const previous = calculate(previousPeriodOrders)

    const growth = {
      revenue: previous.totalRevenue > 0 ? ((current.totalRevenue - previous.totalRevenue) / previous.totalRevenue) * 100 : 0,
      orders: previous.totalOrders > 0 ? ((current.totalOrders - previous.totalOrders) / previous.totalOrders) * 100 : 0,
      successRate: current.successRate - previous.successRate, // absolute difference for %
      aov: previous.aov > 0 ? ((current.aov - previous.aov) / previous.aov) * 100 : 0,
    }

    return { current, growth }
  }, [currentPeriodOrders, previousPeriodOrders])

  // Prepare Chart Data
  const chartData = useMemo(() => {
    // Group by Date for Line Chart
    const revenueByDate: Record<string, number> = {}
    // Initialize map with all dates in range
    let currentDate = new Date(dateRange.start)
    while (currentDate <= dateRange.end) {
        const dateKey = format(currentDate, 'dd/MM')
        revenueByDate[dateKey] = 0
        currentDate.setDate(currentDate.getDate() + 1)
    }

    currentPeriodOrders.forEach(order => {
      if (order.status !== 'cancelled') {
        const dateKey = format(new Date(order.createdAt), 'dd/MM')
        if (revenueByDate[dateKey] !== undefined) {
             revenueByDate[dateKey] += order.totalAmount
        }
      }
    })

    const lineData = Object.entries(revenueByDate).map(([date, value]) => ({
      date,
      value
    }))

    // Group by Status for Pie Chart
    const statusCounts: Record<string, number> = {}
    currentPeriodOrders.forEach(order => {
      statusCounts[order.status] = (statusCounts[order.status] || 0) + 1
    })
    
    const pieData = Object.entries(statusCounts).map(([status, count]) => ({
      name: STATUS_LABELS[status] || status,
      value: count,
      color: STATUS_COLORS[status] || '#94a3b8'
    }))

    return { lineData, pieData }
  }, [currentPeriodOrders, dateRange])

  // Top Products
  const topProducts = useMemo(() => {
    const productMap: Record<string, { name: string, quantity: number, revenue: number }> = {}
    
    currentPeriodOrders.forEach(order => {
      if (order.status !== 'cancelled') {
        order.items.forEach(item => {
          if (!productMap[item.productId]) {
            productMap[item.productId] = { name: item.productName, quantity: 0, revenue: 0 }
          }
          productMap[item.productId].quantity += item.quantity
          productMap[item.productId].revenue += item.quantity * item.price
        })
      }
    })

    return Object.values(productMap)
      .sort((a, b) => b.quantity - a.quantity)
      .slice(0, 5)
  }, [currentPeriodOrders])

  const renderGrowth = (value: number, type: 'percent' | 'absolute' = 'percent') => {
    if (value === 0) return <span className="text-text-secondary text-xs">--</span>
    const isPositive = value > 0
    const Icon = isPositive ? ArrowUpRight : ArrowDownRight
    const colorClass = isPositive ? "text-success" : "text-destructive"
    
    return (
      <div className={`flex items-center text-xs ${colorClass}`}>
        <Icon className="h-3 w-3 mr-1" />
        {Math.abs(value).toFixed(1)}{type === 'percent' ? '%' : '% pts'}
      </div>
    )
  }

  return (
    <div className="space-y-6 pb-8">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-brand-dark">Tổng quan kinh doanh</h1>
          <p className="text-text-secondary text-sm">Theo dõi hiệu quả kinh doanh của cửa hàng</p>
        </div>
        
        <div className="flex items-center space-x-3 bg-white p-1 rounded-lg border shadow-sm">
           <div className="flex items-center px-3 border-r">
               <Calendar className="w-4 h-4 text-text-secondary mr-2"/>
               <select
                className="text-sm font-medium bg-transparent border-none focus:ring-0 text-text-primary cursor-pointer outline-none"
                value={dateFilter}
                onChange={(e) => setDateFilter(e.target.value)}
              >
                <option value="today">Hôm nay</option>
                <option value="7days">7 ngày qua</option>
                <option value="30days">30 ngày qua</option>
                <option value="month">Tháng này</option>
              </select>
           </div>
           <Button variant="ghost" size="icon" onClick={() => window.location.reload()} title="Làm mới">
             <RefreshCw className="h-4 w-4" />
           </Button>
           <Link to="/orders/new">
             <Button className="bg-brand-dark hover:bg-brand-dark/90">
               <Plus className="mr-2 h-4 w-4" />
               Tạo đơn
             </Button>
           </Link>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Revenue */}
        <Card className="border-none shadow-md bg-white hover:shadow-lg transition-shadow">
          <CardContent className="p-6">
            <div className="flex items-center justify-between space-y-0 pb-2">
              <p className="text-sm font-medium text-text-secondary">Doanh thu thuần</p>
              <div className="p-2 bg-blue-50 rounded-full">
                 <DollarSign className="h-4 w-4 text-blue-600" />
              </div>
            </div>
            <div className="flex flex-col gap-1">
              <h2 className="text-2xl font-bold text-brand-dark">{formatCurrency(metrics.current.totalRevenue)}</h2>
              <div className="flex items-center justify-between">
                 {renderGrowth(metrics.growth.revenue)}
                 <span className="text-xs text-text-secondary">so với kỳ trước</span>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Orders */}
        <Card className="border-none shadow-md bg-white hover:shadow-lg transition-shadow">
          <CardContent className="p-6">
            <div className="flex items-center justify-between space-y-0 pb-2">
              <p className="text-sm font-medium text-text-secondary">Số lượng đơn hàng</p>
              <div className="p-2 bg-purple-50 rounded-full">
                 <ShoppingBag className="h-4 w-4 text-purple-600" />
              </div>
            </div>
             <div className="flex flex-col gap-1">
              <h2 className="text-2xl font-bold text-brand-dark">{metrics.current.totalOrders}</h2>
              <div className="flex items-center justify-between">
                 {renderGrowth(metrics.growth.orders)}
                 <span className="text-xs text-text-secondary">so với kỳ trước</span>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Success Rate */}
        <Card className="border-none shadow-md bg-white hover:shadow-lg transition-shadow">
          <CardContent className="p-6">
            <div className="flex items-center justify-between space-y-0 pb-2">
              <p className="text-sm font-medium text-text-secondary">Tỷ lệ thành công</p>
              <div className="p-2 bg-emerald-50 rounded-full">
                 <CheckCircle className="h-4 w-4 text-emerald-600" />
              </div>
            </div>
             <div className="flex flex-col gap-1">
              <h2 className="text-2xl font-bold text-brand-dark">{metrics.current.successRate.toFixed(1)}%</h2>
              <div className="flex items-center justify-between">
                 {renderGrowth(metrics.growth.successRate, 'absolute')}
                 <span className="text-xs text-text-secondary">so với kỳ trước</span>
              </div>
            </div>
          </CardContent>
        </Card>

         {/* AOV */}
         <Card className="border-none shadow-md bg-white hover:shadow-lg transition-shadow">
          <CardContent className="p-6">
            <div className="flex items-center justify-between space-y-0 pb-2">
              <p className="text-sm font-medium text-text-secondary">Giá trị trung bình</p>
              <div className="p-2 bg-orange-50 rounded-full">
                 <TrendingUp className="h-4 w-4 text-orange-600" />
              </div>
            </div>
             <div className="flex flex-col gap-1">
              <h2 className="text-2xl font-bold text-brand-dark">{formatCurrency(metrics.current.aov)}</h2>
              <div className="flex items-center justify-between">
                 {renderGrowth(metrics.growth.aov)}
                 <span className="text-xs text-text-secondary">so với kỳ trước</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Revenue Chart */}
        <Card className="col-span-2 border-none shadow-md">
           <CardHeader>
             <CardTitle>Biểu đồ doanh thu</CardTitle>
           </CardHeader>
           <CardContent className="pl-0">
             <div className="h-[300px] w-full">
               <ResponsiveContainer width="100%" height="100%">
                 <LineChart data={chartData.lineData}>
                   <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                   <XAxis 
                      dataKey="date" 
                      axisLine={false} 
                      tickLine={false} 
                      tick={{fill: '#64748b', fontSize: 12}}
                      dy={10}
                   />
                   <YAxis 
                      axisLine={false} 
                      tickLine={false} 
                      tick={{fill: '#64748b', fontSize: 12}}
                      tickFormatter={(value) => `${value / 1000000}M`}
                   />
                   <Tooltip 
                      formatter={(value: number) => formatCurrency(value)}
                      contentStyle={{borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)'}}
                   />
                   <Line 
                      type="monotone" 
                      dataKey="value" 
                      stroke="#0f1835" 
                      strokeWidth={3} 
                      dot={{r: 4, fill: '#0f1835', strokeWidth: 2, stroke: '#fff'}}
                      activeDot={{r: 6}} 
                    />
                 </LineChart>
               </ResponsiveContainer>
             </div>
           </CardContent>
        </Card>

        {/* Status Distribution */}
        <Card className="col-span-1 border-none shadow-md">
           <CardHeader>
             <CardTitle>Trạng thái đơn hàng</CardTitle>
           </CardHeader>
           <CardContent>
             <div className="h-[300px] w-full flex items-center justify-center">
               {chartData.pieData.length > 0 ? (
                 <ResponsiveContainer width="100%" height="100%">
                   <PieChart>
                     <Pie
                       data={chartData.pieData}
                       cx="50%"
                       cy="50%"
                       innerRadius={60}
                       outerRadius={80}
                       paddingAngle={5}
                       dataKey="value"
                     >
                       {chartData.pieData.map((entry, index) => (
                         <Cell key={`cell-${index}`} fill={entry.color} />
                       ))}
                     </Pie>
                     <Tooltip />
                     <Legend verticalAlign="bottom" height={36}/>
                   </PieChart>
                 </ResponsiveContainer>
               ) : (
                 <div className="text-center text-text-secondary">Chưa có dữ liệu</div>
               )}
             </div>
           </CardContent>
        </Card>
      </div>

      {/* Bottom Section: Recent Orders & Top Products */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent Orders */}
        <Card className="col-span-2 border-none shadow-md">
           <CardHeader className="flex flex-row items-center justify-between">
             <CardTitle>Đơn hàng gần đây</CardTitle>
             <Link to="/orders" className="text-sm text-brand-accent hover:underline">Xem tất cả</Link>
           </CardHeader>
           <CardContent className="p-0">
             <Table>
               <TableHeader>
                 <TableRow>
                   <TableHead>Mã đơn</TableHead>
                   <TableHead>Khách hàng</TableHead>
                   <TableHead>Ngày tạo</TableHead>
                   <TableHead className="text-right">Tổng tiền</TableHead>
                   <TableHead className="text-center">Trạng thái</TableHead>
                 </TableRow>
               </TableHeader>
               <TableBody>
                 {currentPeriodOrders.slice(0, 5).map((order) => (
                   <TableRow key={order.id}>
                     <TableCell className="font-medium">{order.id}</TableCell>
                     <TableCell>{order.customerName}</TableCell>
                     <TableCell>{format(new Date(order.createdAt), 'dd/MM/yyyy HH:mm')}</TableCell>
                     <TableCell className="text-right font-medium">{formatCurrency(order.totalAmount)}</TableCell>
                     <TableCell className="text-center">
                       <Badge 
                         className="capitalize"
                         variant={
                           order.status === 'delivered' ? 'success' :
                           order.status === 'cancelled' ? 'destructive' :
                           order.status === 'new' ? 'default' : 'secondary'
                         }
                       >
                         {STATUS_LABELS[order.status]}
                       </Badge>
                     </TableCell>
                   </TableRow>
                 ))}
                 {currentPeriodOrders.length === 0 && (
                   <TableRow>
                     <TableCell colSpan={5} className="text-center py-8 text-text-secondary">
                       Không có đơn hàng nào trong khoảng thời gian này
                     </TableCell>
                   </TableRow>
                 )}
               </TableBody>
             </Table>
           </CardContent>
        </Card>

        {/* Top Products */}
        <Card className="col-span-1 border-none shadow-md">
           <CardHeader>
             <CardTitle>Top sản phẩm bán chạy</CardTitle>
           </CardHeader>
           <CardContent>
             <div className="space-y-4">
               {topProducts.map((product, index) => (
                 <div key={index} className="flex items-center space-x-4">
                   <div className="flex-shrink-0 bg-gray-100 p-2 rounded-lg">
                      <Package className="h-5 w-5 text-gray-500" />
                   </div>
                   <div className="flex-1 min-w-0">
                     <p className="text-sm font-medium text-gray-900 truncate">
                       {product.name}
                     </p>
                     <p className="text-xs text-text-secondary">
                       {formatCurrency(product.revenue)}
                     </p>
                   </div>
                   <div className="inline-flex items-center text-sm font-semibold text-gray-900">
                     {product.quantity}
                   </div>
                 </div>
               ))}
               {topProducts.length === 0 && (
                 <div className="text-center py-8 text-text-secondary">
                   Chưa có dữ liệu
                 </div>
               )}
             </div>
           </CardContent>
        </Card>
      </div>
    </div>
  )
}
