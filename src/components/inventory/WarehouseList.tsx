import { useState, useEffect } from "react";
import { Plus, Edit2, Trash2, Home, Link as LinkIcon, AlertCircle } from "lucide-react";
import { Button } from "../common/Button";
import { Input } from "../common/Input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "../common/Table";
import { Badge } from "../common/Badge";
import { Warehouse, SalesChannel } from "../../types";
import { warehouseService } from "../../services/warehouseService";

export function WarehouseList() {
  const [warehouses, setWarehouses] = useState<Warehouse[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);

  // Form State
  const [formData, setFormData] = useState<{
    name: string;
    code: string;
    address: string;
    manager: string;
    linkedChannels: SalesChannel[];
  }>({
    name: "",
    code: "",
    address: "",
    manager: "",
    linkedChannels: [],
  });

  const loadData = () => {
    setWarehouses(warehouseService.getAll());
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleOpenModal = (warehouse?: Warehouse) => {
    if (warehouse) {
      setEditingId(warehouse.id);
      setFormData({
        name: warehouse.name,
        code: warehouse.code,
        address: warehouse.address || "",
        manager: warehouse.manager || "",
        linkedChannels: warehouse.linkedChannels || [],
      });
    } else {
      setEditingId(null);
      setFormData({
        name: "",
        code: "",
        address: "",
        manager: "",
        linkedChannels: [],
      });
    }
    setIsModalOpen(true);
  };

  const handleSubmit = () => {
    if (!formData.name || !formData.code) return;

    if (editingId) {
      warehouseService.update(editingId, formData);
    } else {
      warehouseService.create({
        ...formData,
        isDefault: false, // Only default created via init
      });
    }
    setIsModalOpen(false);
    loadData();
  };

  const handleDelete = (id: number) => {
    if (confirm("Bạn có chắc chắn muốn xóa kho này?")) {
      const success = warehouseService.delete(id);
      if (!success) {
        alert("Không thể xóa kho mặc định!");
      } else {
        loadData();
      }
    }
  };

  const toggleChannel = (channel: SalesChannel) => {
    setFormData((prev) => {
      const channels = prev.linkedChannels.includes(channel)
        ? prev.linkedChannels.filter((c) => c !== channel)
        : [...prev.linkedChannels, channel];
      return { ...prev, linkedChannels: channels };
    });
  };

  const ALL_CHANNELS: SalesChannel[] = ['POS', 'Facebook', 'Shopee', 'Lazada', 'Tiktok', 'Website'];

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <Button onClick={() => handleOpenModal()}>
          <Plus className="mr-2 h-4 w-4" />
          Thêm kho mới
        </Button>
      </div>

      <div className="rounded-md border bg-card shadow-sm overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Mã kho</TableHead>
              <TableHead>Tên kho</TableHead>
              <TableHead>Địa chỉ</TableHead>
              <TableHead>Quản lý</TableHead>
              <TableHead>Kênh bán hàng</TableHead>
              <TableHead className="text-right">Hành động</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {warehouses.map((wh) => (
              <TableRow key={wh.id}>
                <TableCell className="font-mono text-sm">{wh.code}</TableCell>
                <TableCell>
                  <div className="font-medium flex items-center gap-2">
                    {wh.name}
                    {wh.isDefault && (
                      <Badge variant="secondary" className="text-xs">
                        <Home className="h-3 w-3 mr-1" /> Mặc định
                      </Badge>
                    )}
                  </div>
                </TableCell>
                <TableCell className="text-gray-500">{wh.address || "-"}</TableCell>
                <TableCell>{wh.manager || "-"}</TableCell>
                <TableCell>
                  <div className="flex flex-wrap gap-1">
                    {wh.linkedChannels?.map(ch => (
                      <Badge key={ch} variant="outline" className="text-xs">
                        {ch}
                      </Badge>
                    ))}
                    {(!wh.linkedChannels || wh.linkedChannels.length === 0) && (
                      <span className="text-gray-400 text-xs italic">Chưa liên kết</span>
                    )}
                  </div>
                </TableCell>
                <TableCell className="text-right">
                  <div className="flex justify-end gap-2">
                    <Button variant="ghost" size="icon" onClick={() => handleOpenModal(wh)}>
                      <Edit2 className="h-4 w-4 text-blue-500" />
                    </Button>
                    {!wh.isDefault && (
                      <Button variant="ghost" size="icon" onClick={() => handleDelete(wh.id)}>
                        <Trash2 className="h-4 w-4 text-red-500" />
                      </Button>
                    )}
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      {/* Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <div className="w-full max-w-lg bg-white rounded-lg shadow-lg p-6 space-y-4">
            <h2 className="text-lg font-bold">{editingId ? "Cập nhật kho" : "Thêm kho mới"}</h2>
            
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">Tên kho <span className="text-red-500">*</span></label>
                <Input value={formData.name} onChange={(e) => setFormData({...formData, name: e.target.value})} placeholder="VD: Kho Quận 1" />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Mã kho <span className="text-red-500">*</span></label>
                <Input value={formData.code} onChange={(e) => setFormData({...formData, code: e.target.value.toUpperCase()})} placeholder="VD: HCM01" />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">Địa chỉ</label>
              <Input value={formData.address} onChange={(e) => setFormData({...formData, address: e.target.value})} placeholder="Địa chỉ chi tiết" />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">Người quản lý</label>
              <Input value={formData.manager} onChange={(e) => setFormData({...formData, manager: e.target.value})} placeholder="Tên người quản lý" />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium block mb-2">Kênh bán hàng liên kết</label>
              <div className="grid grid-cols-3 gap-2">
                {ALL_CHANNELS.map(ch => (
                  <button
                    key={ch}
                    onClick={() => toggleChannel(ch)}
                    className={`flex items-center justify-center px-3 py-2 text-sm rounded-md border transition-colors ${
                      formData.linkedChannels.includes(ch)
                        ? "bg-blue-50 border-blue-200 text-blue-700 font-medium"
                        : "bg-white border-gray-200 text-gray-600 hover:bg-gray-50"
                    }`}
                  >
                    {formData.linkedChannels.includes(ch) && <LinkIcon className="h-3 w-3 mr-1" />}
                    {ch}
                  </button>
                ))}
              </div>
              <p className="text-xs text-gray-500 mt-1 flex items-center">
                <AlertCircle className="h-3 w-3 mr-1" />
                Đơn hàng từ kênh này sẽ tự động trừ tồn kho tại đây.
              </p>
            </div>

            <div className="flex justify-end gap-2 pt-4 border-t">
              <Button variant="outline" onClick={() => setIsModalOpen(false)}>Hủy</Button>
              <Button onClick={handleSubmit}>Lưu thông tin</Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
