import { useEffect, useState, useMemo } from "react"
import { 
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, 
  PieChart, Pie, Cell, AreaChart, Area 
} from "recharts"
import { 
  CreditCard, DollarSign, Activity, TrendingUp, Search, Calendar 
} from "lucide-react"
import { Card } from "../../components/common/Card"
import { Button } from "../../components/common/Button"
import { Input } from "../../components/common/Input"
import { Badge } from "../../components/common/Badge"
import { formatCurrency } from "../../lib/utils"
import { paymentService, Transaction } from "../../services/paymentService"

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884d8']

export function PaymentReport() {
  const [transactions, setTransactions] = useState<Transaction[]>([])
  const [searchTerm, setSearchTerm] = useState("")
  const [filterMethod, setFilterMethod] = useState("all")
  const [filterStatus, setFilterStatus] = useState("all")

  useEffect(() => {
    // Load data from service
    const data = paymentService.getAllTransactions()
    setTransactions(data)
  }, [])

  // Filter Data
  const filteredTransactions = useMemo(() => {
    return transactions.filter(trx => {
      const matchesSearch = 
        trx.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
        trx.customer.toLowerCase().includes(searchTerm.toLowerCase()) ||
        trx.orderId.toLowerCase().includes(searchTerm.toLowerCase())
      
      const matchesMethod = filterMethod === "all" || trx.method === filterMethod
      const matchesStatus = filterStatus === "all" || trx.status === filterStatus

      return matchesSearch && matchesMethod && matchesStatus
    })
  }, [transactions, searchTerm, filterMethod, filterStatus])

  // Metrics
  const metrics = useMemo(() => {
    const totalRevenue = filteredTransactions
      .filter(t => t.status === 'completed')
      .reduce((sum, t) => sum + t.amount, 0)
    
    const totalTransactions = filteredTransactions.length
    const completedTransactions = filteredTransactions.filter(t => t.status === 'completed').length
    const successRate = totalTransactions > 0 ? (completedTransactions / totalTransactions) * 100 : 0
    const avgTransactionValue = completedTransactions > 0 ? totalRevenue / completedTransactions : 0

    return { totalRevenue, totalTransactions, successRate, avgTransactionValue }
  }, [filteredTransactions])

  // Chart Data: Revenue Trend (Last 14 days or grouped by date)
  const revenueTrendData = useMemo(() => {
    const grouped = new Map<string, number>()
    // Initialize last 14 days
    for (let i = 13; i >= 0; i--) {
      const d = new Date()
      d.setDate(d.getDate() - i)
      const key = d.toISOString().split('T')[0]
      grouped.set(key, 0)
    }

    filteredTransactions.forEach(trx => {
      if (trx.status !== 'completed') return
      const date = trx.createdAt ? trx.createdAt.split('T')[0] : new Date().toISOString().split('T')[0]
      if (grouped.has(date)) {
        grouped.set(date, (grouped.get(date) || 0) + trx.amount)
      }
    })

    return Array.from(grouped.entries()).map(([date, amount]) => ({
      date: date.split('-').slice(1).join('/'), // MM/DD
      amount
    }))
  }, [filteredTransactions])

  // Chart Data: Payment Methods
  const methodDistributionData = useMemo(() => {
    const grouped = new Map<string, number>()
    filteredTransactions.forEach(trx => {
      const label = paymentService.getMethodLabel(trx.method)
      grouped.set(label, (grouped.get(label) || 0) + 1)
    })
    
    return Array.from(grouped.entries()).map(([name, value]) => ({ name, value }))
  }, [filteredTransactions])

  // Top Transactions
  const topTransactions = useMemo(() => {
    return [...filteredTransactions]
      .sort((a, b) => b.amount - a.amount)
      .slice(0, 5)
  }, [filteredTransactions])

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <h1 className="text-2xl font-bold text-gray-900">Báo cáo thanh toán</h1>
        <div className="flex gap-2">
          <Button variant="outline">
            <Calendar className="mr-2 h-4 w-4" />
            Tháng này
          </Button>
          <Button>Xuất báo cáo</Button>
        </div>
      </div>

      {/* Filters */}
      <Card className="p-4">
        <div className="flex flex-col gap-4 md:flex-row md:items-center">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
            <Input
              placeholder="Tìm kiếm giao dịch..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-9"
            />
          </div>
          <div className="flex gap-2">
            <select
              className="h-10 rounded-md border border-gray-300 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              value={filterMethod}
              onChange={(e) => setFilterMethod(e.target.value)}
            >
              <option value="all">Tất cả phương thức</option>
              <option value="credit_card">Thẻ tín dụng</option>
              <option value="bank_transfer">Chuyển khoản</option>
              <option value="cash">Tiền mặt</option>
              <option value="e_wallet">Ví điện tử</option>
            </select>
            <select
              className="h-10 rounded-md border border-gray-300 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
            >
              <option value="all">Tất cả trạng thái</option>
              <option value="completed">Thành công</option>
              <option value="pending">Đang xử lý</option>
              <option value="failed">Thất bại</option>
            </select>
          </div>
        </div>
      </Card>

      {/* Scorecards */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        <Card className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-500">Tổng doanh thu</p>
              <h3 className="mt-2 text-2xl font-bold text-gray-900">{formatCurrency(metrics.totalRevenue)}</h3>
            </div>
            <div className="rounded-full bg-blue-100 p-3 text-blue-600">
              <DollarSign className="h-6 w-6" />
            </div>
          </div>
        </Card>
        <Card className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-500">Số lượng giao dịch</p>
              <h3 className="mt-2 text-2xl font-bold text-gray-900">{metrics.totalTransactions}</h3>
            </div>
            <div className="rounded-full bg-purple-100 p-3 text-purple-600">
              <CreditCard className="h-6 w-6" />
            </div>
          </div>
        </Card>
        <Card className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-500">Giá trị trung bình</p>
              <h3 className="mt-2 text-2xl font-bold text-gray-900">{formatCurrency(metrics.avgTransactionValue)}</h3>
            </div>
            <div className="rounded-full bg-green-100 p-3 text-green-600">
              <TrendingUp className="h-6 w-6" />
            </div>
          </div>
        </Card>
        <Card className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-500">Tỷ lệ thành công</p>
              <h3 className="mt-2 text-2xl font-bold text-gray-900">{metrics.successRate.toFixed(1)}%</h3>
            </div>
            <div className="rounded-full bg-orange-100 p-3 text-orange-600">
              <Activity className="h-6 w-6" />
            </div>
          </div>
        </Card>
      </div>

      {/* Charts */}
      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="p-6">
          <h3 className="mb-4 text-lg font-medium text-gray-900">Xu hướng doanh thu (14 ngày)</h3>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={revenueTrendData}>
                <defs>
                  <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#0088FE" stopOpacity={0.8}/>
                    <stop offset="95%" stopColor="#0088FE" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="date" />
                <YAxis tickFormatter={(value) => `${value / 1000000}M`} />
                <Tooltip 
                  formatter={(value: number) => formatCurrency(value)}
                  labelStyle={{ color: '#111827' }}
                />
                <Area 
                  type="monotone" 
                  dataKey="amount" 
                  stroke="#0088FE" 
                  fillOpacity={1} 
                  fill="url(#colorRevenue)" 
                  name="Doanh thu"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card className="p-6">
          <h3 className="mb-4 text-lg font-medium text-gray-900">Phân bố phương thức thanh toán</h3>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={methodDistributionData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={100}
                  fill="#8884d8"
                  paddingAngle={5}
                  dataKey="value"
                  label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                >
                  {methodDistributionData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>

      {/* Top Transactions Table */}
      <Card className="overflow-hidden">
        <div className="border-b border-gray-200 bg-gray-50 px-6 py-4">
          <h3 className="font-medium text-gray-900">Giao dịch giá trị cao nhất</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-gray-50 text-gray-500">
              <tr>
                <th className="px-6 py-3 font-medium">Mã GD</th>
                <th className="px-6 py-3 font-medium">Khách hàng</th>
                <th className="px-6 py-3 font-medium">Phương thức</th>
                <th className="px-6 py-3 font-medium">Số tiền</th>
                <th className="px-6 py-3 font-medium">Trạng thái</th>
                <th className="px-6 py-3 font-medium">Ngày</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {topTransactions.map((trx) => (
                <tr key={trx.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 font-medium text-gray-900">{trx.id}</td>
                  <td className="px-6 py-4 text-gray-600">{trx.customer}</td>
                  <td className="px-6 py-4 text-gray-600">{paymentService.getMethodLabel(trx.method)}</td>
                  <td className="px-6 py-4 font-medium text-gray-900">{formatCurrency(trx.amount)}</td>
                  <td className="px-6 py-4">
                    <Badge variant={
                      trx.status === 'completed' ? 'success' : 
                      trx.status === 'pending' ? 'warning' : 'danger'
                    }>
                      {trx.status === 'completed' ? 'Thành công' : 
                       trx.status === 'pending' ? 'Đang xử lý' : 'Thất bại'}
                    </Badge>
                  </td>
                  <td className="px-6 py-4 text-gray-500">{trx.date}</td>
                </tr>
              ))}
              {topTransactions.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-6 py-8 text-center text-gray-500">
                    Không có dữ liệu
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  )
}
