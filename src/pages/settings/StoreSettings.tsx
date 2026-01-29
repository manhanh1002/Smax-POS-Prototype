import { useState, useEffect } from "react";
import { Card } from "../../components/common/Card";
import { Table } from "../../components/common/Table";
import { Button } from "../../components/common/Button";
import { Input } from "../../components/common/Input";
import { Badge } from "../../components/common/Badge";
import { settingsService } from "../../services/settingsService";
import { warehouseService } from "../../services/warehouseService";
import { Store } from "../../types/settings";
import { Warehouse } from "../../types";
import { Plus, Store as StoreIcon, Trash2, MapPin } from "lucide-react";

export function StoreSettings() {
  const [stores, setStores] = useState<Store[]>([]);
  const [warehouses, setWarehouses] = useState<Warehouse[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  
  // Form State
  const [formData, setFormData] = useState({
      name: '',
      address: '',
      phone: '',
      warehouseId: '',
      isDefault: false
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = () => {
    setStores(settingsService.getStores());
    setWarehouses(warehouseService.getAll());
  };

  const handleDelete = (id: string) => {
      if (confirm('Bạn có chắc chắn muốn xóa cửa hàng này?')) {
          settingsService.deleteStore(id);
          loadData();
      }
  };

  const handleSubmit = (e: React.FormEvent) => {
      e.preventDefault();
      if (!formData.warehouseId) {
          alert('Vui lòng chọn kho hàng liên kết');
          return;
      }
      
      settingsService.createStore(formData);
      setIsModalOpen(false);
      setFormData({ name: '', address: '', phone: '', warehouseId: '', isDefault: false });
      loadData();
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
            <h2 className="text-lg font-medium text-gray-900">Cấu hình cửa hàng</h2>
            <p className="text-sm text-gray-500">Quản lý danh sách cửa hàng và liên kết kho hàng</p>
        </div>
        <Button onClick={() => setIsModalOpen(true)}>
            <Plus className="w-4 h-4 mr-2" />
            Thêm cửa hàng
        </Button>
      </div>

      <Card>
        <Table
          headers={["Tên cửa hàng", "Địa chỉ / SĐT", "Kho liên kết", "Trạng thái", "Thao tác"]}
        >
          {stores.map((store) => {
            const linkedWarehouse = warehouses.find(w => String(w.id) === store.warehouseId);
            return (
                <tr key={store.id} className="hover:bg-gray-50">
                <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                        <div className="p-2 bg-blue-50 rounded-lg text-blue-600">
                            <StoreIcon className="w-5 h-5" />
                        </div>
                        <span className="font-medium text-gray-900">{store.name}</span>
                    </div>
                </td>
                <td className="px-6 py-4">
                    <div className="flex flex-col text-sm">
                        <span className="flex items-center gap-1 text-gray-700">
                            <MapPin className="w-3 h-3" /> {store.address}
                        </span>
                        <span className="text-gray-500 mt-1">{store.phone}</span>
                    </div>
                </td>
                <td className="px-6 py-4">
                    {linkedWarehouse ? (
                        <Badge variant="outline" className="bg-gray-50">
                            {linkedWarehouse.name}
                        </Badge>
                    ) : (
                        <span className="text-red-500 text-sm">Chưa liên kết</span>
                    )}
                </td>
                <td className="px-6 py-4">
                    {store.isDefault && <Badge variant="success">Mặc định</Badge>}
                </td>
                <td className="px-6 py-4">
                    {!store.isDefault && (
                        <button 
                            onClick={() => handleDelete(store.id)}
                            className="text-red-500 hover:text-red-700 p-2"
                        >
                            <Trash2 className="w-4 h-4" />
                        </button>
                    )}
                </td>
                </tr>
            );
          })}
        </Table>
      </Card>

      {/* Create Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
            <div className="bg-white rounded-lg shadow-xl w-full max-w-md">
                <div className="px-6 py-4 border-b flex justify-between items-center">
                    <h3 className="text-lg font-bold">Thêm cửa hàng mới</h3>
                    <button onClick={() => setIsModalOpen(false)} className="text-gray-400 hover:text-gray-600">✕</button>
                </div>
                <form onSubmit={handleSubmit} className="p-6 space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Tên cửa hàng</label>
                        <Input 
                            required 
                            value={formData.name}
                            onChange={e => setFormData({...formData, name: e.target.value})}
                            placeholder="VD: Cửa hàng Quận 1"
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Địa chỉ</label>
                        <Input 
                            required 
                            value={formData.address}
                            onChange={e => setFormData({...formData, address: e.target.value})}
                            placeholder="Số nhà, đường, phường, quận..."
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Số điện thoại</label>
                        <Input 
                            required 
                            value={formData.phone}
                            onChange={e => setFormData({...formData, phone: e.target.value})}
                            placeholder="028..."
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Kho hàng liên kết</label>
                        <select 
                            className="w-full border rounded-md h-10 px-3 text-sm"
                            required
                            value={formData.warehouseId}
                            onChange={e => setFormData({...formData, warehouseId: e.target.value})}
                        >
                            <option value="">-- Chọn kho hàng --</option>
                            {warehouses.map(w => (
                                <option key={w.id} value={w.id}>{w.name} - {w.address || 'Chưa cập nhật'}</option>
                            ))}
                        </select>
                        <p className="text-xs text-gray-500 mt-1">Tồn kho của cửa hàng sẽ được đồng bộ từ kho này.</p>
                    </div>
                    <div className="flex items-center gap-2">
                        <input 
                            type="checkbox" 
                            id="isDefault"
                            checked={formData.isDefault}
                            onChange={e => setFormData({...formData, isDefault: e.target.checked})}
                            className="rounded border-gray-300"
                        />
                        <label htmlFor="isDefault" className="text-sm text-gray-700">Đặt làm cửa hàng mặc định</label>
                    </div>
                    <div className="flex justify-end gap-3 pt-4">
                        <Button type="button" variant="outline" onClick={() => setIsModalOpen(false)}>Hủy</Button>
                        <Button type="submit">Lưu cửa hàng</Button>
                    </div>
                </form>
            </div>
        </div>
      )}
    </div>
  );
}
