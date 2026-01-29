import { X, Printer, Package, MapPin, User, Tag, Store, Calendar } from "lucide-react";
import { Button } from "../common/Button";
import { Badge } from "../common/Badge";
import { Order, OrderStatus } from "../../types";
import { formatCurrency, formatDate } from "../../lib/utils";
import { settingsService } from "../../services/settingsService";
import { warehouseService } from "../../services/warehouseService";
import { useMemo } from "react";

interface OrderDetailModalProps {
  order: Order | null;
  isOpen: boolean;
  onClose: () => void;
  onUpdateStatus: (id: string, status: OrderStatus) => void;
}

export function OrderDetailModal({ order, isOpen, onClose, onUpdateStatus }: OrderDetailModalProps) {
  const employees = useMemo(() => settingsService.getEmployees(), []);
  const warehouses = useMemo(() => warehouseService.getAll(), []);
  
  if (!isOpen || !order) return null;

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "new": return <Badge variant="warning">Mới</Badge>;
      case "processing": return <Badge variant="default">Đang xử lý</Badge>;
      case "shipped": return <Badge className="bg-cyan-500">Đã gửi</Badge>;
      case "delivered": return <Badge variant="success">Đã giao</Badge>;
      case "cancelled": return <Badge variant="destructive">Đã hủy</Badge>;
      default: return <Badge variant="secondary">{status}</Badge>;
    }
  };

  const getEmployeeName = (id?: string) => employees.find(e => e.id === id)?.name || id || "---";
  const getWarehouseName = (id?: number) => warehouses.find(w => w.id === id)?.name || id || "---";

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-3xl max-h-[90vh] overflow-hidden flex flex-col animate-in fade-in zoom-in-95 duration-200">
        
        {/* Header */}
        <div className="px-6 py-4 border-b flex items-center justify-between bg-gray-50">
          <div>
            <div className="flex items-center gap-3">
              <h2 className="text-xl font-bold text-gray-900">{order.id}</h2>
              {getStatusBadge(order.status)}
            </div>
            <p className="text-sm text-gray-500 mt-1">
              Ngày tạo: {formatDate(order.createdAt)}
            </p>
          </div>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 transition-colors">
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 overflow-y-auto flex-1">
          {/* Top Info Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
             {/* Order Creation Info */}
             <div className="bg-purple-50/50 p-4 rounded-lg border border-purple-100">
              <h3 className="font-semibold text-purple-900 flex items-center gap-2 mb-3">
                <Calendar className="w-4 h-4" /> Thông tin tạo đơn
              </h3>
              <div className="space-y-2 text-sm">
                <p><span className="text-gray-500">Ngày tạo:</span> <span className="font-medium">{formatDate(order.createdAt)}</span></p>
                <p><span className="text-gray-500">NV Bán hàng:</span> <span className="font-medium">{getEmployeeName(order.saleStaffId)}</span></p>
                <p><span className="text-gray-500">NV Xử lý:</span> <span className="font-medium">{getEmployeeName(order.fulfillmentStaffId)}</span></p>
                {order.tags && order.tags.length > 0 && (
                  <div className="flex items-start gap-2 mt-2">
                    <Tag className="w-4 h-4 text-gray-400 mt-0.5" />
                    <div className="flex flex-wrap gap-1">
                      {order.tags.map(tag => (
                        <span key={tag} className="px-2 py-0.5 bg-white border border-purple-200 text-purple-700 rounded text-xs">
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Sales Channel & Warehouse */}
            <div className="bg-orange-50/50 p-4 rounded-lg border border-orange-100">
              <h3 className="font-semibold text-orange-900 flex items-center gap-2 mb-3">
                <Store className="w-4 h-4" /> Kênh bán & Kho
              </h3>
              <div className="space-y-2 text-sm">
                <p><span className="text-gray-500">Kênh bán:</span> <span className="font-medium capitalize">{order.channelType === 'online' ? 'Online' : 'Tại quầy'}</span></p>
                {order.channelType === 'online' && (
                   <p><span className="text-gray-500">Platform:</span> <span className="font-medium capitalize">{order.channelPlatform || '---'}</span></p>
                )}
                {order.channelType === 'in_store' && (
                   <p><span className="text-gray-500">Cửa hàng:</span> <span className="font-medium">{order.channelSourceId || '---'}</span></p>
                )}
                <p><span className="text-gray-500">Kho xuất:</span> <span className="font-medium">{getWarehouseName(order.warehouseId)}</span></p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
            {/* Customer Info */}
            <div className="bg-blue-50/50 p-4 rounded-lg border border-blue-100">
              <h3 className="font-semibold text-blue-900 flex items-center gap-2 mb-3">
                <User className="w-4 h-4" /> Thông tin khách hàng
              </h3>
              <div className="space-y-2 text-sm">
                <p><span className="text-gray-500">Tên:</span> <span className="font-medium">{order.customerName}</span></p>
                <p><span className="text-gray-500">SĐT:</span> <span className="font-medium">{order.customerPhone}</span></p>
              </div>
            </div>

            {/* Shipping Info */}
            <div className="bg-gray-50 p-4 rounded-lg border border-gray-100">
              <h3 className="font-semibold text-gray-900 flex items-center gap-2 mb-3">
                <MapPin className="w-4 h-4" /> Địa chỉ giao hàng
              </h3>
              <p className="text-sm text-gray-600 leading-relaxed">
                {order.shippingAddress || "Chưa cập nhật địa chỉ"}
              </p>
              {order.packageDimensions && (
                <div className="mt-3 pt-3 border-t border-gray-200">
                  <p className="text-xs text-gray-500 mb-1">Kích thước đóng gói:</p>
                  <p className="text-sm font-medium">
                    {order.packageDimensions.length}x{order.packageDimensions.width}x{order.packageDimensions.height} cm
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Order Items */}
          <div className="mb-6">
            <h3 className="font-semibold text-gray-900 flex items-center gap-2 mb-4">
              <Package className="w-4 h-4" /> Chi tiết đơn hàng
            </h3>
            <div className="border rounded-lg overflow-hidden">
              <table className="w-full text-sm text-left">
                <thead className="bg-gray-50 text-gray-600 font-medium">
                  <tr>
                    <th className="px-4 py-3">Sản phẩm</th>
                    <th className="px-4 py-3 text-center">SL</th>
                    <th className="px-4 py-3 text-right">Đơn giá</th>
                    <th className="px-4 py-3 text-right">Thành tiền</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {order.items.map((item, index) => (
                    <tr key={index}>
                      <td className="px-4 py-3 font-medium text-gray-900">{item.productName}</td>
                      <td className="px-4 py-3 text-center">{item.quantity}</td>
                      <td className="px-4 py-3 text-right">{formatCurrency(item.price)}</td>
                      <td className="px-4 py-3 text-right font-medium text-gray-900">
                        {formatCurrency(item.price * item.quantity)}
                      </td>
                    </tr>
                  ))}
                </tbody>
                <tfoot className="bg-gray-50 font-semibold text-gray-900">
                  <tr>
                    <td colSpan={3} className="px-4 py-3 text-right">Tổng cộng</td>
                    <td className="px-4 py-3 text-right text-blue-600 text-base">
                      {formatCurrency(order.totalAmount)}
                    </td>
                  </tr>
                </tfoot>
              </table>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t bg-gray-50 flex justify-between items-center">
          <Button variant="outline" onClick={() => alert("Chức năng in đang phát triển")}>
            <Printer className="w-4 h-4 mr-2" /> In hóa đơn
          </Button>
          
          <div className="flex gap-3">
            {order.status === 'new' && (
              <Button onClick={() => onUpdateStatus(order.id, 'processing')}>
                Xác nhận đơn
              </Button>
            )}
            {order.status === 'processing' && (
              <Button className="bg-cyan-600 hover:bg-cyan-700" onClick={() => onUpdateStatus(order.id, 'shipped')}>
                Gửi hàng
              </Button>
            )}
             {order.status === 'shipped' && (
              <Button variant="success" onClick={() => onUpdateStatus(order.id, 'delivered')}>
                Hoàn tất
              </Button>
            )}
            {(order.status === 'new' || order.status === 'processing') && (
              <Button variant="destructive" onClick={() => onUpdateStatus(order.id, 'cancelled')}>
                Hủy đơn
              </Button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
