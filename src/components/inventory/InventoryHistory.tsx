import { useState } from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "../common/Table";
import { Button } from "../common/Button";
import { formatCurrency, formatDate } from "../../lib/utils";
import { InventoryTransaction } from "../../types";
import { ArrowDownLeft, ArrowUpRight, CheckCircle, RotateCcw, ChevronLeft, ChevronRight } from "lucide-react";

interface InventoryHistoryProps {
  transactions: InventoryTransaction[];
  loading: boolean;
}

export function InventoryHistory({ transactions, loading }: InventoryHistoryProps) {
  const [currentPage, setCurrentPage] = useState(1);
  const ITEMS_PER_PAGE = 10;

  if (loading) {
    return <div className="p-8 text-center text-gray-500">Đang tải dữ liệu...</div>;
  }

  if (transactions.length === 0) {
    return <div className="p-8 text-center text-gray-500">Chưa có lịch sử giao dịch</div>;
  }

  // Pagination logic
  const totalPages = Math.ceil(transactions.length / ITEMS_PER_PAGE);
  const paginatedTransactions = transactions.slice(
    (currentPage - 1) * ITEMS_PER_PAGE,
    currentPage * ITEMS_PER_PAGE
  );

  const handlePageChange = (newPage: number) => {
    if (newPage >= 1 && newPage <= totalPages) {
      setCurrentPage(newPage);
    }
  };

  const getTypeBadge = (type: string) => {
    switch (type) {
      case 'import':
        return <span className="flex items-center gap-1 text-green-600 bg-green-50 px-2 py-1 rounded text-xs font-medium"><ArrowDownLeft className="h-3 w-3" /> Nhập hàng</span>;
      case 'sale':
        return <span className="flex items-center gap-1 text-blue-600 bg-blue-50 px-2 py-1 rounded text-xs font-medium"><ArrowUpRight className="h-3 w-3" /> Bán hàng</span>;
      case 'return':
        return <span className="flex items-center gap-1 text-orange-600 bg-orange-50 px-2 py-1 rounded text-xs font-medium"><RotateCcw className="h-3 w-3" /> Hoàn trả</span>;
      case 'adjustment':
        return <span className="flex items-center gap-1 text-gray-600 bg-gray-50 px-2 py-1 rounded text-xs font-medium"><CheckCircle className="h-3 w-3" /> Kiểm kho</span>;
      default:
        return <span className="text-gray-500">{type}</span>;
    }
  };

  return (
    <div className="space-y-4">
      <div className="rounded-md border bg-card shadow-sm overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Thời gian</TableHead>
              <TableHead>Loại giao dịch</TableHead>
              <TableHead>Sản phẩm</TableHead>
              <TableHead className="text-right">Thay đổi</TableHead>
              <TableHead className="text-right">Tồn sau GD</TableHead>
              <TableHead>Ghi chú / Lý do</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {paginatedTransactions.map((tx) => (
              <TableRow key={tx.id} className="hover:bg-gray-50">
                <TableCell className="text-gray-500 text-sm">
                  {formatDate(tx.createdAt)}
                </TableCell>
                <TableCell>{getTypeBadge(tx.type)}</TableCell>
                <TableCell>
                  <div className="font-medium text-sm">{tx.productName}</div>
                  <div className="text-xs text-gray-400">{tx.sku}</div>
                </TableCell>
                <TableCell className={`text-right font-medium ${tx.quantityChange > 0 ? 'text-green-600' : 'text-red-600'}`}>
                  {tx.quantityChange > 0 ? "+" : ""}{tx.quantityChange}
                </TableCell>
                <TableCell className="text-right font-mono text-sm">
                  {tx.newStock}
                </TableCell>
                <TableCell className="text-gray-600 text-sm max-w-[200px] truncate">
                  {tx.reason || "-"}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      {totalPages > 1 && (
        <div className="flex items-center justify-end space-x-2">
          <div className="text-sm text-gray-500 mr-4">
            Trang {currentPage} trên {totalPages}
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={() => handlePageChange(currentPage - 1)}
            disabled={currentPage === 1}
          >
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => handlePageChange(currentPage + 1)}
            disabled={currentPage === totalPages}
          >
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
      )}
    </div>
  );
}
