import { useState, useEffect } from "react";
import { Plus, Search, Filter, Tag, Calendar, MoreHorizontal, Edit, Trash2 } from "lucide-react";
import { Button } from "../components/common/Button";
import { Input } from "../components/common/Input";
import { Card } from "../components/common/Card";
import { Table } from "../components/common/Table";
import { Badge } from "../components/common/Badge";
import { formatCurrency, formatDate } from "../lib/utils";
import { Promotion } from "../types";
import { promotionService } from "../services/promotionService";
import { PromotionModal } from "../components/promotions/PromotionModal";

export function Promotions() {
  const [promotions, setPromotions] = useState<Promotion[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterStatus, setFilterStatus] = useState("all");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingPromo, setEditingPromo] = useState<Promotion | null>(null);

  // Load promotions
  useEffect(() => {
    loadPromotions();
  }, []);

  const loadPromotions = () => {
    const data = promotionService.getAll();
    setPromotions(data);
  };

  const handleCreate = (data: any) => {
    promotionService.create(data);
    loadPromotions();
  };

  const handleUpdate = (data: any) => {
    if (editingPromo) {
      promotionService.update(editingPromo.id, data);
      loadPromotions();
      setEditingPromo(null);
    }
  };

  const handleDelete = (id: string) => {
    if (confirm("Bạn có chắc chắn muốn xóa khuyến mãi này?")) {
      promotionService.delete(id);
      loadPromotions();
    }
  };

  const openEdit = (promo: Promotion) => {
    setEditingPromo(promo);
    setIsModalOpen(true);
  };

  const openCreate = () => {
    setEditingPromo(null);
    setIsModalOpen(true);
  };

  const filteredPromotions = promotions.filter((promo) => {
    const matchesSearch =
      promo.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      promo.code.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = filterStatus === "all" || promo.status === filterStatus;
    return matchesSearch && matchesStatus;
  });

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "active":
        return <Badge variant="success">Đang diễn ra</Badge>;
      case "scheduled":
        return <Badge variant="info">Sắp diễn ra</Badge>;
      case "expired":
        return <Badge variant="secondary">Đã kết thúc</Badge>;
      case "disabled":
        return <Badge variant="destructive">Đã ẩn</Badge>;
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  const getTypeLabel = (type: string) => {
    switch (type) {
        case "percentage": return "Phần trăm";
        case "fixed_amount": return "Số tiền cố định";
        case "free_shipping": return "Miễn phí vận chuyển";
        default: return type;
    }
  };

  const getValueLabel = (promo: Promotion) => {
    if (promo.type === "free_shipping") return "Freeship";
    return promo.type === "percentage" ? `${promo.value}%` : formatCurrency(promo.value);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Khuyến mãi</h1>
          <p className="text-sm text-gray-500">Quản lý các chương trình khuyến mãi và mã giảm giá</p>
        </div>
        <Button onClick={openCreate}>
          <Plus className="mr-2 h-4 w-4" />
          Tạo khuyến mãi
        </Button>
      </div>

      <Card className="p-4">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative w-full sm:w-72">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
            <Input
              placeholder="Tìm kiếm theo tên, mã..."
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
              onClick={() => setFilterStatus("active")}
              className={filterStatus === "active" ? "bg-primary-50 text-primary-600 border-primary-200" : ""}
            >
              Đang diễn ra
            </Button>
            <Button
              variant="outline"
              onClick={() => setFilterStatus("scheduled")}
              className={filterStatus === "scheduled" ? "bg-blue-50 text-blue-600 border-blue-200" : ""}
            >
              Sắp diễn ra
            </Button>
            <Button
              variant="outline"
              onClick={() => setFilterStatus("expired")}
              className={filterStatus === "expired" ? "bg-gray-100 text-gray-600" : ""}
            >
              Đã kết thúc
            </Button>
          </div>
        </div>
      </Card>

      <Card>
        <Table
          headers={[
            "Tên chương trình",
            "Mã giảm giá",
            "Loại",
            "Giá trị",
            "Thời gian",
            "Lượt sử dụng",
            "Trạng thái",
            "Thao tác",
          ]}
        >
          {filteredPromotions.map((promo) => (
            <tr key={promo.id} className="hover:bg-gray-50">
              <td className="px-6 py-4">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary-100 text-primary-600">
                    <Tag className="h-5 w-5" />
                  </div>
                  <span className="font-medium text-gray-900">{promo.title}</span>
                </div>
              </td>
              <td className="px-6 py-4">
                <code className="rounded bg-gray-100 px-2 py-1 text-sm font-semibold text-gray-700">
                  {promo.code}
                </code>
              </td>
              <td className="px-6 py-4 text-gray-600">{getTypeLabel(promo.type)}</td>
              <td className="px-6 py-4 font-medium text-gray-900">{getValueLabel(promo)}</td>
              <td className="px-6 py-4">
                <div className="flex flex-col text-sm text-gray-600">
                  <span className="flex items-center gap-1">
                    <Calendar className="h-3 w-3" /> {formatDate(promo.startDate)}
                  </span>
                  {promo.endDate && (
                     <span className="text-xs text-gray-400">đến {formatDate(promo.endDate)}</span>
                  )}
                </div>
              </td>
              <td className="px-6 py-4 text-gray-600">
                  {promo.usageCount}
                  {promo.usageLimit ? ` / ${promo.usageLimit}` : ""}
              </td>
              <td className="px-6 py-4">{getStatusBadge(promo.status)}</td>
              <td className="px-6 py-4 text-right">
                <div className="flex justify-end gap-2">
                    <Button variant="ghost" size="icon" onClick={() => openEdit(promo)}>
                        <Edit className="h-4 w-4" />
                    </Button>
                    <Button variant="ghost" size="icon" className="text-red-500 hover:text-red-700" onClick={() => handleDelete(promo.id)}>
                        <Trash2 className="h-4 w-4" />
                    </Button>
                </div>
              </td>
            </tr>
          ))}
        </Table>
        {filteredPromotions.length === 0 && (
          <div className="flex flex-col items-center justify-center py-12 text-center">
            <div className="mb-4 rounded-full bg-gray-100 p-3">
              <Filter className="h-6 w-6 text-gray-400" />
            </div>
            <h3 className="text-lg font-medium text-gray-900">Không tìm thấy khuyến mãi</h3>
            <p className="text-gray-500">Thử thay đổi bộ lọc hoặc từ khóa tìm kiếm</p>
          </div>
        )}
      </Card>

      <PromotionModal 
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSubmit={editingPromo ? handleUpdate : handleCreate}
        initialData={editingPromo}
      />
    </div>
  );
}
