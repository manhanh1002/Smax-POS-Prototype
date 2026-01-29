import { Edit, Trash2, Package } from "lucide-react";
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
import { formatDate } from "../../lib/utils";
import { Category } from "../../types";

interface CategoryListProps {
  categories: Category[];
  loading: boolean;
  onEdit: (category: Category) => void;
  onDelete: (id: number) => void;
  selectedIds: number[];
  onToggleSelect: (id: number) => void;
  onToggleSelectAll: () => void;
}

export function CategoryList({
  categories,
  loading,
  onEdit,
  onDelete,
  selectedIds,
  onToggleSelect,
  onToggleSelectAll,
}: CategoryListProps) {
  if (loading) {
    return <div className="p-8 text-center text-gray-500">Đang tải dữ liệu...</div>;
  }

  if (categories.length === 0) {
    return <div className="p-8 text-center text-gray-500">Chưa có danh mục nào</div>;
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
                checked={selectedIds.length === categories.length && categories.length > 0}
                onChange={onToggleSelectAll}
              />
            </TableHead>
            <TableHead>Tên danh mục</TableHead>
            <TableHead>Slug</TableHead>
            <TableHead>Mô tả</TableHead>
            <TableHead className="text-center">Số sản phẩm</TableHead>
            <TableHead>Ngày tạo</TableHead>
            <TableHead className="text-right">Thao tác</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {categories.map((category) => (
            <TableRow key={category.id} className="hover:bg-gray-50">
              <TableCell>
                <input
                  type="checkbox"
                  className="rounded border-gray-300"
                  checked={selectedIds.includes(category.id)}
                  onChange={() => onToggleSelect(category.id)}
                />
              </TableCell>
              <TableCell>
                <div className="flex items-center gap-2">
                  <div className="h-8 w-8 rounded bg-blue-50 flex items-center justify-center text-blue-500">
                    <Package className="h-4 w-4" />
                  </div>
                  <span className="font-medium">{category.name}</span>
                </div>
              </TableCell>
              <TableCell className="text-gray-500 text-sm font-mono">
                {category.slug}
              </TableCell>
              <TableCell className="max-w-[300px] truncate text-gray-600">
                {category.description || "-"}
              </TableCell>
              <TableCell className="text-center">
                <Badge variant="secondary">{category.productCount} SP</Badge>
              </TableCell>
              <TableCell className="text-gray-500 text-sm">
                {formatDate(category.createdAt)}
              </TableCell>
              <TableCell className="text-right">
                <div className="flex justify-end gap-2">
                  <Button variant="ghost" size="icon" onClick={() => onEdit(category)}>
                    <Edit className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="text-red-500 hover:text-red-600 hover:bg-red-50"
                    onClick={() => onDelete(category.id)}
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
