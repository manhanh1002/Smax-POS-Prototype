import { useEffect, useState, useMemo } from "react"
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, 
  PieChart, Pie, Cell 
} from "recharts"
import { 
  Tag, TrendingUp, Users, Search, Calendar 
} from "lucide-react"
import { Card } from "../../components/common/Card"
import { Button } from "../../components/common/Button"
import { Input } from "../../components/common/Input"
import { Badge } from "../../components/common/Badge"
import { formatCurrency } from "../../lib/utils"
import { promotionService } from "../../services/promotionService"
import { Promotion } from "../../types"

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884d8']

export function PromotionReport() {
  const [promotions, setPromotions] = useState<Promotion[]>([])
  const [searchTerm, setSearchTerm] = useState("")
  const [filterType, setFilterType] = useState("all")
  const [filterStatus, setFilterStatus] = useState("all")

  useEffect(() => {
    const data = promotionService.getAll()
    setPromotions(data)
  }, [])

  // Filter Data
  const filteredPromotions = useMemo(() => {
    return promotions.filter(promo => {
      const matchesSearch = 
        promo.code.toLowerCase().includes(searchTerm.toLowerCase()) ||
        promo.title.toLowerCase().includes(searchTerm.toLowerCase())
      
      const matchesType = filterType === "all" || promo.type === filterType
      const matchesStatus = filterStatus === "all" || promo.status === filterStatus

      return matchesSearch && matchesType && matchesStatus
    })
  }, [promotions, searchTerm, filterType, filterStatus])

  // Metrics
  const metrics = useMemo(() => {
    const totalPromotions = filteredPromotions.length
    const activePromotions = filteredPromotions.filter(p => p.status === 'active').length
    const totalUsage = filteredPromotions.reduce((sum, p) => sum + (p.usageCount || 0), 0)
    
    // Estimate total discount value based on usage
    // For percentage, we assume an average order value of 500k for calculation estimation
    // For fixed/free_ship, we use the actual value
    const estimatedDiscountValue = filteredPromotions.reduce((sum, p) => {
      let valuePerUse = 0
      if (p.type === 'percentage') {
        valuePerUse = 500000 * (p.value / 100) // Mock Avg Order Value 500k
      } else if (p.type === 'fixed_amount') {
        valuePerUse = p.value
      } else {
        valuePerUse = 30000 // Mock Shipping Fee 30k
      }
      return sum + (valuePerUse * (p.usageCount || 0))
    }, 0)

    return { totalPromotions, activePromotions, totalUsage, estimatedDiscountValue }
  }, [filteredPromotions])

  // Chart Data: Usage by Type
  const usageByTypeData = useMemo(() => {
    const grouped = new Map<string, number>()
    filteredPromotions.forEach(p => {
      const typeLabel = p.type === 'percentage' ? 'Theo %' : 
                        p.type === 'fixed_amount' ? 'Số tiền' : 'Freeship'
      grouped.set(typeLabel, (grouped.get(typeLabel) || 0) + (p.usageCount || 0))
    })
    
    return Array.from(grouped.entries()).map(([name, value]) => ({ name, value }))
  }, [filteredPromotions])

  // Chart Data: Top Performing Promotions
  const topPromotionsData = useMemo(() => {
    return [...filteredPromotions]
      .sort((a, b) => (b.usageCount || 0) - (a.usageCount || 0))
      .slice(0, 5)
      .map(p => ({
        name: p.code,
        usage: p.usageCount || 0
      }))
  }, [filteredPromotions])

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <h1 className="text-2xl font-bold text-gray-900">Báo cáo khuyến mãi</h1>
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
              placeholder="Tìm kiếm chương trình..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-9"
            />
          </div>
          <div className="flex gap-2">
            <select
              className="h-10 rounded-md border border-gray-300 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              value={filterType}
              onChange={(e) => setFilterType(e.target.value)}
            >
              <option value="all">Tất cả loại</option>
              <option value="percentage">Theo phần trăm</option>
              <option value="fixed_amount">Số tiền cố định</option>
              <option value="free_shipping">Miễn phí vận chuyển</option>
            </select>
            <select
              className="h-10 rounded-md border border-gray-300 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
            >
              <option value="all">Tất cả trạng thái</option>
              <option value="active">Đang chạy</option>
              <option value="scheduled">Sắp chạy</option>
              <option value="expired">Đã kết thúc</option>
              <option value="disabled">Đã tắt</option>
            </select>
          </div>
        </div>
      </Card>

      {/* Scorecards */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        <Card className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-500">Tổng chương trình</p>
              <h3 className="mt-2 text-2xl font-bold text-gray-900">{metrics.totalPromotions}</h3>
            </div>
            <div className="rounded-full bg-blue-100 p-3 text-blue-600">
              <Tag className="h-6 w-6" />
            </div>
          </div>
        </Card>
        <Card className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-500">Đang hoạt động</p>
              <h3 className="mt-2 text-2xl font-bold text-gray-900">{metrics.activePromotions}</h3>
            </div>
            <div className="rounded-full bg-green-100 p-3 text-green-600">
              <ActivityIcon className="h-6 w-6" />
            </div>
          </div>
        </Card>
        <Card className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-500">Tổng lượt sử dụng</p>
              <h3 className="mt-2 text-2xl font-bold text-gray-900">{metrics.totalUsage}</h3>
            </div>
            <div className="rounded-full bg-purple-100 p-3 text-purple-600">
              <Users className="h-6 w-6" />
            </div>
          </div>
        </Card>
        <Card className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-500">Tổng tiền giảm (ước tính)</p>
              <h3 className="mt-2 text-2xl font-bold text-gray-900">{formatCurrency(metrics.estimatedDiscountValue)}</h3>
            </div>
            <div className="rounded-full bg-orange-100 p-3 text-orange-600">
              <TrendingUp className="h-6 w-6" />
            </div>
          </div>
        </Card>
      </div>

      {/* Charts */}
      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="p-6">
          <h3 className="mb-4 text-lg font-medium text-gray-900">Top 5 chương trình hiệu quả nhất</h3>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={topPromotionsData} layout="vertical" margin={{ left: 20 }}>
                <CartesianGrid strokeDasharray="3 3" horizontal={false} />
                <XAxis type="number" />
                <YAxis dataKey="name" type="category" width={100} />
                <Tooltip />
                <Bar dataKey="usage" fill="#0088FE" name="Lượt sử dụng" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card className="p-6">
          <h3 className="mb-4 text-lg font-medium text-gray-900">Phân bố lượt dùng theo loại</h3>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={usageByTypeData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={100}
                  fill="#8884d8"
                  paddingAngle={5}
                  dataKey="value"
                  label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                >
                  {usageByTypeData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>

      {/* Detailed List */}
      <Card className="overflow-hidden">
        <div className="border-b border-gray-200 bg-gray-50 px-6 py-4">
          <h3 className="font-medium text-gray-900">Chi tiết chương trình khuyến mãi</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-gray-50 text-gray-500">
              <tr>
                <th className="px-6 py-3 font-medium">Mã KM</th>
                <th className="px-6 py-3 font-medium">Tên chương trình</th>
                <th className="px-6 py-3 font-medium">Loại</th>
                <th className="px-6 py-3 font-medium">Giá trị</th>
                <th className="px-6 py-3 font-medium">Lượt dùng</th>
                <th className="px-6 py-3 font-medium">Trạng thái</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {filteredPromotions.map((promo) => (
                <tr key={promo.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 font-medium text-gray-900">{promo.code}</td>
                  <td className="px-6 py-4 text-gray-600">{promo.title}</td>
                  <td className="px-6 py-4 text-gray-600">
                    {promo.type === 'percentage' ? 'Phần trăm' : 
                     promo.type === 'fixed_amount' ? 'Tiền mặt' : 'Freeship'}
                  </td>
                  <td className="px-6 py-4 font-medium text-gray-900">
                    {promo.type === 'percentage' ? `${promo.value}%` : formatCurrency(promo.value)}
                  </td>
                  <td className="px-6 py-4 text-gray-600">
                    {promo.usageCount} / {promo.usageLimit || '∞'}
                  </td>
                  <td className="px-6 py-4">
                    <Badge variant={
                      promo.status === 'active' ? 'success' : 
                      promo.status === 'scheduled' ? 'warning' : 
                      promo.status === 'expired' ? 'secondary' : 'default'
                    }>
                      {promo.status === 'active' ? 'Đang chạy' : 
                       promo.status === 'scheduled' ? 'Sắp chạy' : 
                       promo.status === 'expired' ? 'Kết thúc' : 'Đã tắt'}
                    </Badge>
                  </td>
                </tr>
              ))}
              {filteredPromotions.length === 0 && (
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

function ActivityIcon(props: any) {
  return (
    <svg
      {...props}
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M22 12h-4l-3 9L9 3l-3 9H2" />
    </svg>
  )
}
