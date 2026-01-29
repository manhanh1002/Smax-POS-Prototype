import { Edit, Trash2, Box, PackagePlus } from "lucide-react";
import { Button } from "../common/Button";
import { Badge } from "../common/Badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "../common/Table";
import { formatCurrency, formatDate } from "../../lib/utils";
import { Bundle } from "../../types";

interface BundleListProps {
  bundles: Bundle[];
  loading: boolean;
  onEdit: (bundle: Bundle) => void;
  onDelete: (id: number) => void;
  selectedIds: number[];
  onToggleSelect: (id: number) => void;
  onToggleSelectAll: () => void;
}

export function BundleList({
  bundles,
  loading,
  onEdit,
  onDelete,
  selectedIds,
  onToggleSelect,
  onToggleSelectAll,
}: BundleListProps) {
  if (loading) {
    return <div className="p-8 text-center text-gray-500">Đang tải dữ liệu...</div>;
  }

  if (bundles.length === 0) {
    return <div className="p-8 text-center text-gray-500">Chưa có combo nào</div>;
  }

  return (
    <div className="rounded-md border bg-card shadow-sm overflow-hidden">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="w-[40px]">
              <input
                type="checkbox"
                className="rounded border-gray-300"
                checked={selectedIds.length === bundles.length && bundles.length > 0}
                onChange={onToggleSelectAll}
              />
            </TableHead>
            <TableHead>Tên Combo</TableHead>
            <TableHead>SKU</TableHead>
            <TableHead>Sản phẩm bao gồm</TableHead>
            <TableHead className="text-right">Giá bán</TableHead>
            <TableHead>Trạng thái</TableHead>
            <TableHead className="text-right">Thao tác</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {bundles.map((bundle) => (
            <TableRow key={bundle.id} className="hover:bg-gray-50">
              <TableCell>
                <input
                  type="checkbox"
                  className="rounded border-gray-300"
                  checked={selectedIds.includes(bundle.id)}
                  onChange={() => onToggleSelect(bundle.id)}
                />
              </TableCell>
              <TableCell>
                <div className="flex items-center gap-2">
                  <div className="h-10 w-10 rounded bg-purple-50 flex items-center justify-center text-purple-500">
                    <PackagePlus className="h-5 w-5" />
                  </div>
                  <div className="flex flex-col">
                    <span className="font-medium">{bundle.name}</span>
                    <span className="text-xs text-gray-500">{formatDate(bundle.createdAt)}</span>
                  </div>
                </div>
              </TableCell>
              <TableCell className="text-gray-500 font-mono text-sm">
                {bundle.sku}
              </TableCell>
              <TableCell>
                <div className="flex flex-col gap-1">
                   {bundle.items.map((item, idx) => (
                       <div key={idx} className="text-sm flex items-center gap-1">
                          <Box className="h-3 w-3 text-gray-400" />
                          <span>{item.productName}</span>
                          <span className="text-gray-500 text-xs">x{item.quantity}</span>
                       </div>
                   ))}
                </div>
              </TableCell>
              <TableCell className="text-right font-medium">
                {formatCurrency(bundle.price)}
              </TableCell>
              <TableCell>
                {bundle.status === 'active' ? (
                  <Badge className="bg-green-100 text-green-700 hover:bg-green-200 border-none">Đang bán</Badge>
                ) : (
                  <Badge className="bg-gray-100 text-gray-700 hover:bg-gray-200 border-none">Ngừng bán</Badge>
                )}
              </TableCell>
              <TableCell className="text-right">
                <div className="flex justify-end gap-2">
                  <Button variant="ghost" size="icon" onClick={() => onEdit(bundle)}>
                    <Edit className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="text-red-500 hover:text-red-600 hover:bg-red-50"
                    onClick={() => onDelete(bundle.id)}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
