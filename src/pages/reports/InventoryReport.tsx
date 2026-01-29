import { useState, useEffect, useMemo } from "react"
import {
  Package,
  AlertTriangle,
  Search,
  Download,
  DollarSign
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
  Legend
} from "recharts"
import { Button } from "../../components/common/Button"
import { Card } from "../../components/common/Card"
import { Table } from "../../components/common/Table"
import { Select } from "../../components/common/Select"
import { Input } from "../../components/common/Input"
import { Badge } from "../../components/common/Badge"
import { formatCurrency } from "../../lib/utils"
import { productService } from "../../services/productService"
import { warehouseService } from "../../services/warehouseService"
import { Product, Warehouse as WarehouseType, WarehouseStock } from "../../types"

export function InventoryReport() {
  const [products, setProducts] = useState<Product[]>([])
  const [warehouses, setWarehouses] = useState<WarehouseType[]>([])
  const [stocks, setStocks] = useState<WarehouseStock[]>([])
  const [loading, setLoading] = useState(true)

  const [selectedWarehouse, setSelectedWarehouse] = useState<string>("all")
  const [selectedCategory, setSelectedCategory] = useState<string>("all")
  const [stockStatus, setStockStatus] = useState<string>("all")
  const [searchTerm, setSearchTerm] = useState("")

  // Load Data
  useEffect(() => {
    const loadData = () => {
      setLoading(true)
      const allProducts = productService.getAll()
      const allWarehouses = warehouseService.getAll()
      
      // Ensure stocks are initialized
      warehouseService.initializeStocks(allProducts)
      const allStocks = warehouseService.getAllStocks()

      setProducts(allProducts)
      setWarehouses(allWarehouses)
      setStocks(allStocks)
      setLoading(false)
    }
    loadData()
  }, [])

  // Process Data
  const reportData = useMemo(() => {
    // 1. Map stocks to products for easier filtering
    let processedProducts = products.map(product => {
      // Calculate total stock based on selected warehouse
      let currentStock = 0
      
      if (selectedWarehouse === "all") {
        currentStock = product.stock // Global stock
      } else {
        const warehouseId = parseInt(selectedWarehouse)
        // Find stock for this product in specific warehouse
        // Note: Product might have variants. We need to sum up variant stocks for this warehouse
        const productStocks = stocks.filter(s => 
          s.warehouseId === warehouseId && 
          s.productId === product.id
        )
        currentStock = productStocks.reduce((sum, s) => sum + s.quantity, 0)
      }

      // Determine status
      let status: 'in_stock' | 'low_stock' | 'out_of_stock' = 'in_stock'
      if (currentStock === 0) status = 'out_of_stock'
      else if (currentStock < 10) status = 'low_stock'

      return {
        ...product,
        currentStock,
        stockStatus: status,
        totalValue: currentStock * (product.costPrice || product.price * 0.7) // Estimate cost if missing
      }
    })

    // 2. Apply Filters
    if (selectedCategory !== "all") {
      processedProducts = processedProducts.filter(p => p.category === selectedCategory)
    }

    if (stockStatus !== "all") {
      processedProducts = processedProducts.filter(p => p.stockStatus === stockStatus)
    }

    if (searchTerm) {
      const lowerTerm = searchTerm.toLowerCase()
      processedProducts = processedProducts.filter(p => 
        p.name.toLowerCase().includes(lowerTerm) || 
        p.sku.toLowerCase().includes(lowerTerm)
      )
    }

    return processedProducts
  }, [products, stocks, selectedWarehouse, selectedCategory, stockStatus, searchTerm])

  // Calculate Metrics
  const metrics = useMemo(() => {
    const totalValue = reportData.reduce((sum, p) => sum + p.totalValue, 0)
    const totalStock = reportData.reduce((sum, p) => sum + p.currentStock, 0)
    const lowStockCount = reportData.filter(p => p.stockStatus === 'low_stock').length
    const outOfStockCount = reportData.filter(p => p.stockStatus === 'out_of_stock').length

    return {
      totalValue,
      totalStock,
      lowStockCount,
      outOfStockCount,
      skuCount: reportData.length
    }
  }, [reportData])

  // Chart Data: Stock Value by Category
  const categoryChartData = useMemo(() => {
    const categoryStats = new Map<string, number>()
    
    reportData.forEach(p => {
      categoryStats.set(p.category, (categoryStats.get(p.category) || 0) + p.totalValue)
    })

    return Array.from(categoryStats.entries())
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value)
  }, [reportData])

  // Chart Data: Stock Status Distribution
  const statusChartData = [
    { name: 'Còn hàng', value: reportData.filter(p => p.stockStatus === 'in_stock').length, color: '#22c55e' }, // green-500
    { name: 'Sắp hết', value: reportData.filter(p => p.stockStatus === 'low_stock').length, color: '#eab308' }, // yellow-500
    { name: 'Hết hàng', value: reportData.filter(p => p.stockStatus === 'out_of_stock').length, color: '#fa6e5b' }, // red-500
  ].filter(item => item.value > 0)

  // Chart Data: Stock Quantity by Category
  const categoryQuantityChartData = useMemo(() => {
    const categoryStats = new Map<string, number>()
    
    reportData.forEach(p => {
      categoryStats.set(p.category, (categoryStats.get(p.category) || 0) + p.currentStock)
    })

    return Array.from(categoryStats.entries())
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value)
  }, [reportData])

  // Chart Data: Warehouse Stock Distribution
  const warehouseStockData = useMemo(() => {
    const warehouseStats = new Map<number, number>()
    const productIds = new Set(reportData.map(p => p.id))
    
    stocks.forEach(stock => {
      if (productIds.has(stock.productId)) {
        warehouseStats.set(stock.warehouseId, (warehouseStats.get(stock.warehouseId) || 0) + stock.quantity)
      }
    })

    const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#fa6e5b', '#8b5cf6', '#ec4899', '#06b6d4']

    return warehouses.map((w, index) => ({
      name: w.name,
      value: warehouseStats.get(w.id) || 0,
      color: COLORS[index % COLORS.length]
    })).filter(item => item.value > 0)
  }, [reportData, stocks, warehouses])

  // Top 5 Products
  const top5HighStock = useMemo(() => {
    return [...reportData].sort((a, b) => b.currentStock - a.currentStock).slice(0, 5)
  }, [reportData])

  const top5LowStock = useMemo(() => {
    return [...reportData].sort((a, b) => a.currentStock - b.currentStock).slice(0, 5)
  }, [reportData])

  // Get unique categories for filter
  const categories = useMemo(() => 
    Array.from(new Set(products.map(p => p.category))), 
    [products]
  )

  if (loading) return <div className="p-8 text-center">Đang tải dữ liệu...</div>

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h2 className="text-xl font-bold text-gray-900">Báo cáo tồn kho</h2>
          <p className="text-sm text-gray-500">Theo dõi giá trị và biến động hàng tồn kho</p>
        </div>
        <div className="flex flex-wrap gap-2">
           <Button variant="outline">
            <Download className="mr-2 h-4 w-4" />
            Xuất Excel
          </Button>
        </div>
      </div>

      {/* Scorecards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-500">Tổng giá trị tồn kho</p>
              <h3 className="mt-2 text-2xl font-bold text-gray-900">{formatCurrency(metrics.totalValue)}</h3>
            </div>
            <div className="rounded-full bg-blue-100 p-3 text-blue-600">
              <DollarSign className="h-6 w-6" />
            </div>
          </div>
        </Card>
        
        <Card className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-500">Tổng sản phẩm (SKU)</p>
              <h3 className="mt-2 text-2xl font-bold text-gray-900">{metrics.skuCount}</h3>
            </div>
            <div className="rounded-full bg-primary-100 p-3 text-primary-600">
              <Package className="h-6 w-6" />
            </div>
          </div>
        </Card>

        <Card className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-500">Sắp hết hàng</p>
              <h3 className="mt-2 text-2xl font-bold text-warning">{metrics.lowStockCount}</h3>
            </div>
            <div className="rounded-full bg-yellow-100 p-3 text-yellow-600">
              <AlertTriangle className="h-6 w-6" />
            </div>
          </div>
        </Card>

        <Card className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-500">Hết hàng</p>
              <h3 className="mt-2 text-2xl font-bold text-danger">{metrics.outOfStockCount}</h3>
            </div>
            <div className="rounded-full bg-red-100 p-3 text-red-600">
              <AlertTriangle className="h-6 w-6" />
            </div>
          </div>
        </Card>
      </div>

      {/* Filters */}
      <Card className="p-4">
        <div className="flex flex-col gap-4 md:flex-row md:items-end">
          <div className="flex-1">
            <label className="text-sm font-medium mb-1 block">Tìm kiếm</label>
            <div className="relative">
              <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-gray-500" />
              <Input
                placeholder="Tên sản phẩm, mã SKU..."
                className="pl-9"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
          </div>
          <div className="w-full md:w-48">
             <Select
              label="Kho hàng"
              value={selectedWarehouse}
              onChange={(e) => setSelectedWarehouse(e.target.value)}
              options={[
                { label: "Tất cả kho", value: "all" },
                ...warehouses.map(w => ({ label: w.name, value: w.id.toString() }))
              ]}
             />
          </div>
          <div className="w-full md:w-48">
             <Select
              label="Danh mục"
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              options={[
                { label: "Tất cả danh mục", value: "all" },
                ...categories.map(c => ({ label: c, value: c }))
              ]}
             />
          </div>
          <div className="w-full md:w-48">
             <Select
              label="Trạng thái kho"
              value={stockStatus}
              onChange={(e) => setStockStatus(e.target.value)}
              options={[
                { label: "Tất cả", value: "all" },
                { label: "Còn hàng", value: "in_stock" },
                { label: "Sắp hết", value: "low_stock" },
                { label: "Hết hàng", value: "out_of_stock" }
              ]}
             />
          </div>
        </div>
      </Card>

      {/* Charts */}
      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="p-6 flex flex-col">
          <h3 className="text-lg font-bold text-gray-900 mb-6">Giá trị tồn kho theo danh mục</h3>
          <div className="h-80 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={categoryChartData} layout="vertical" margin={{ left: 20 }}>
                <CartesianGrid strokeDasharray="3 3" horizontal={false} />
                <XAxis type="number" hide />
                <YAxis dataKey="name" type="category" width={100} fontSize={12} tickLine={false} axisLine={false} />
                <Tooltip 
                  formatter={(value: number) => formatCurrency(value)}
                  cursor={{ fill: '#f1f5f9' }}
                />
                <Bar dataKey="value" fill="#3b82f6" radius={[0, 4, 4, 0]} barSize={20} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card className="p-6 flex flex-col">
          <h3 className="text-lg font-bold text-gray-900 mb-6">Số lượng tồn kho theo danh mục</h3>
          <div className="h-80 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={categoryQuantityChartData} layout="vertical" margin={{ left: 20 }}>
                <CartesianGrid strokeDasharray="3 3" horizontal={false} />
                <XAxis type="number" hide />
                <YAxis dataKey="name" type="category" width={100} fontSize={12} tickLine={false} axisLine={false} />
                <Tooltip 
                  cursor={{ fill: '#f1f5f9' }}
                />
                <Bar dataKey="value" fill="#10b981" radius={[0, 4, 4, 0]} barSize={20} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card className="p-6 flex flex-col">
          <h3 className="text-lg font-bold text-gray-900 mb-6">Trạng thái tồn kho</h3>
          <div className="h-80 w-full flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={statusChartData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={100}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {statusChartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend verticalAlign="bottom" height={36}/>
              </PieChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card className="p-6 flex flex-col">
          <h3 className="text-lg font-bold text-gray-900 mb-6">Tỉ trọng theo kho</h3>
          <div className="h-80 w-full flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={warehouseStockData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={100}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {warehouseStockData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend verticalAlign="bottom" height={36}/>
              </PieChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Top 5 High Stock */}
        <Card className="overflow-hidden">
          <div className="p-6 border-b">
            <h3 className="text-lg font-bold text-gray-900">Top 5 tồn kho nhiều nhất</h3>
          </div>
          <div className="overflow-x-auto">
            <Table headers={["Sản phẩm", "Tồn kho", "Giá trị"]}>
              {top5HighStock.map((product) => (
                <tr key={product.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4">
                    <div className="flex flex-col">
                      <span className="font-medium text-gray-900">{product.name}</span>
                      <span className="text-xs text-gray-500">{product.sku}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4 font-bold text-success">{product.currentStock}</td>
                  <td className="px-6 py-4 text-gray-900">{formatCurrency(product.totalValue)}</td>
                </tr>
              ))}
            </Table>
          </div>
        </Card>

        {/* Top 5 Low Stock */}
        <Card className="overflow-hidden">
          <div className="p-6 border-b">
            <h3 className="text-lg font-bold text-gray-900">Top 5 tồn kho ít nhất</h3>
          </div>
          <div className="overflow-x-auto">
            <Table headers={["Sản phẩm", "Tồn kho", "Giá trị"]}>
              {top5LowStock.map((product) => (
                <tr key={product.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4">
                    <div className="flex flex-col">
                      <span className="font-medium text-gray-900">{product.name}</span>
                      <span className="text-xs text-gray-500">{product.sku}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4 font-bold text-danger">{product.currentStock}</td>
                  <td className="px-6 py-4 text-gray-900">{formatCurrency(product.totalValue)}</td>
                </tr>
              ))}
            </Table>
          </div>
        </Card>
      </div>
    </div>
  )
}
