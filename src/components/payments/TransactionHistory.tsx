import { useEffect, useState } from "react"
import { Search, Filter, CreditCard, ArrowUpRight, ArrowDownLeft, MoreHorizontal } from "lucide-react"
import { Button } from "../common/Button"
import { Input } from "../common/Input"
import { Card } from "../common/Card"
import { Table } from "../common/Table"
import { Badge } from "../common/Badge"
import { formatCurrency } from "../../lib/utils"
import { paymentService } from "../../services/paymentService"

export function TransactionHistory() {
  const [searchTerm, setSearchTerm] = useState("")
  const [filterStatus, setFilterStatus] = useState("all")
  const [transactions, setTransactions] = useState<Array<{
    id: string
    orderId: string
    customer: string
    amount: number
    method: string
    status: string
    date: string
  }>>([])
  const [currentPage, setCurrentPage] = useState(1)
  const ITEMS_PER_PAGE = 10

  useEffect(() => {
    const data = paymentService.getAllTransactions()
    setTransactions(data)
  }, [])

  const filteredTransactions = transactions.filter((trx) => {
    const matchesSearch =
      trx.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
      trx.customer.toLowerCase().includes(searchTerm.toLowerCase()) ||
      trx.orderId.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesStatus = filterStatus === "all" || trx.status === filterStatus
    return matchesSearch && matchesStatus
  })
  const totalPages = Math.ceil(filteredTransactions.length / ITEMS_PER_PAGE) || 1
  const paginatedTransactions = filteredTransactions.slice(
    (currentPage - 1) * ITEMS_PER_PAGE,
    currentPage * ITEMS_PER_PAGE
  )
  const goPrev = () => setCurrentPage(p => Math.max(1, p - 1))
  const goNext = () => setCurrentPage(p => Math.min(totalPages, p + 1))

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "completed":
        return <Badge variant="success">Thành công</Badge>
      case "pending":
        return <Badge variant="warning">Đang xử lý</Badge>
      case "failed":
        return <Badge variant="danger">Thất bại</Badge>
      default:
        return <Badge variant="outline">{status}</Badge>
    }
  }

  const getMethodLabel = (method: string) => {
    return paymentService.getMethodLabel(method)
  }

  return (
    <div className="space-y-6">
      <div className="grid gap-6 md:grid-cols-3">
        <Card className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-500">Tổng thu (Hôm nay)</p>
              <h3 className="mt-2 text-2xl font-bold text-gray-900">{formatCurrency(5000000)}</h3>
            </div>
            <div className="rounded-full bg-green-100 p-3 text-green-600">
              <ArrowDownLeft className="h-6 w-6" />
            </div>
          </div>
          <p className="mt-2 flex items-center text-sm text-green-600">
            <ArrowUpRight className="mr-1 h-4 w-4" />
            +12.5% so với hôm qua
          </p>
        </Card>
        <Card className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-500">Giao dịch thành công</p>
              <h3 className="mt-2 text-2xl font-bold text-gray-900">128</h3>
            </div>
            <div className="rounded-full bg-blue-100 p-3 text-blue-600">
              <CreditCard className="h-6 w-6" />
            </div>
          </div>
          <p className="mt-2 text-sm text-gray-500">Trong 24 giờ qua</p>
        </Card>
        <Card className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-500">Đang chờ xử lý</p>
              <h3 className="mt-2 text-2xl font-bold text-gray-900">5</h3>
            </div>
            <div className="rounded-full bg-orange-100 p-3 text-orange-600">
              <MoreHorizontal className="h-6 w-6" />
            </div>
          </div>
          <p className="mt-2 text-sm text-gray-500">Cần xác nhận</p>
        </Card>
      </div>

      <Card className="p-4">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative w-full sm:w-72">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
            <Input
              placeholder="Tìm kiếm mã GD, khách hàng..."
              className="pl-9"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <div className="flex gap-2">
            <Button
              variant="outline"
              onClick={() => setFilterStatus("all")}
              className={filterStatus === "all" ? "bg-gray-100" : ""}
            >
              Tất cả
            </Button>
            <Button
              variant="outline"
              onClick={() => setFilterStatus("completed")}
              className={filterStatus === "completed" ? "bg-green-50 text-green-600 border-green-200" : ""}
            >
              Thành công
            </Button>
            <Button
              variant="outline"
              onClick={() => setFilterStatus("pending")}
              className={filterStatus === "pending" ? "bg-orange-50 text-orange-600 border-orange-200" : ""}
            >
              Đang xử lý
            </Button>
            <Button
              variant="outline"
              onClick={() => setFilterStatus("failed")}
              className={filterStatus === "failed" ? "bg-red-50 text-red-600 border-red-200" : ""}
            >
              Thất bại
            </Button>
          </div>
        </div>
      </Card>

      <Card>
        <Table
          headers={[
            "Mã giao dịch",
            "Mã đơn hàng",
            "Khách hàng",
            "Số tiền",
            "Phương thức",
            "Thời gian",
            "Trạng thái",
            "Thao tác",
          ]}
        >
          {paginatedTransactions.map((trx) => (
            <tr key={trx.id} className="hover:bg-gray-50">
              <td className="px-6 py-4 font-medium text-gray-900">{trx.id}</td>
              <td className="px-6 py-4 text-blue-600 hover:underline cursor-pointer">{trx.orderId}</td>
              <td className="px-6 py-4 text-gray-900">{trx.customer}</td>
              <td className="px-6 py-4 font-medium text-gray-900">{formatCurrency(trx.amount)}</td>
              <td className="px-6 py-4 text-gray-600">{getMethodLabel(trx.method)}</td>
              <td className="px-6 py-4 text-gray-600">{trx.date}</td>
              <td className="px-6 py-4">{getStatusBadge(trx.status)}</td>
              <td className="px-6 py-4 text-right">
                <Button variant="ghost" size="sm">
                  <MoreHorizontal className="h-4 w-4" />
                </Button>
              </td>
            </tr>
          ))}
        </Table>
        {filteredTransactions.length === 0 && (
          <div className="flex flex-col items-center justify-center py-12 text-center">
            <div className="mb-4 rounded-full bg-gray-100 p-3">
              <Filter className="h-6 w-6 text-gray-400" />
            </div>
            <h3 className="text-lg font-medium text-gray-900">Không tìm thấy giao dịch</h3>
            <p className="text-gray-500">Thử thay đổi bộ lọc hoặc từ khóa tìm kiếm</p>
          </div>
        )}
        {filteredTransactions.length > 0 && (
          <div className="flex items-center justify-between px-6 py-4 border-t">
            <div className="text-sm text-gray-500">
              Trang {currentPage}/{totalPages} • {filteredTransactions.length} giao dịch
            </div>
            <div className="flex gap-2">
              <Button variant="outline" size="sm" onClick={goPrev} disabled={currentPage === 1}>Trước</Button>
              <Button variant="outline" size="sm" onClick={goNext} disabled={currentPage === totalPages}>Sau</Button>
            </div>
          </div>
        )}
      </Card>
    </div>
  )
}
