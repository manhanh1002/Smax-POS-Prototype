import { X, Printer, Truck, MapPin, User, Calendar, FileText, Box, Warehouse as WarehouseIcon, UserCheck } from "lucide-react";
import { Button } from "../common/Button";
import { Badge } from "../common/Badge";
import { Shipment, ShipmentStatus } from "../../types";
import { formatCurrency, formatDateTime } from "../../lib/utils";
import { settingsService } from "../../services/settingsService";
import { warehouseService } from "../../services/warehouseService";
import { useMemo } from "react";

interface ShipmentDetailModalProps {
  isOpen: boolean;
  onClose: () => void;
  shipment: Shipment | null;
}

export function ShipmentDetailModal({ isOpen, onClose, shipment }: ShipmentDetailModalProps) {
  const employees = useMemo(() => settingsService.getEmployees(), []);
  const warehouses = useMemo(() => warehouseService.getAll(), []);

  if (!isOpen || !shipment) return null;

  const getStatusBadge = (status: ShipmentStatus) => {
    switch (status) {
      case 'pending': return <Badge variant="secondary">Chờ đẩy đơn</Badge>;
      case 'ready_to_pick': return <Badge variant="warning">Chờ lấy hàng</Badge>;
      case 'picking': return <Badge variant="warning">Đang lấy hàng</Badge>;
      case 'delivering': return <Badge variant="default" className="bg-blue-500 hover:bg-blue-600">Đang giao</Badge>;
      case 'delivered': return <Badge variant="success">Giao thành công</Badge>;
      case 'returned': return <Badge variant="destructive">Đã hoàn hàng</Badge>;
      case 'cancelled': return <Badge variant="destructive">Đã hủy</Badge>;
      default: return <Badge variant="outline">{status}</Badge>;
    }
  };

  const getEmployeeName = (id?: string) => employees.find(e => e.id === id)?.name || id || "---";
  const getWarehouseName = (id?: number) => warehouses.find(w => w.id === id)?.name || id || "---";

  const handlePrint = () => {
    alert(`In vận đơn: ${shipment.trackingCode}`);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4 animate-in fade-in duration-200">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-3xl max-h-[90vh] overflow-hidden flex flex-col animate-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="px-6 py-4 border-b flex items-center justify-between bg-gray-50">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-blue-100 rounded-lg">
                <Truck className="w-5 h-5 text-blue-600" />
            </div>
            <div>
                <h2 className="text-lg font-bold text-gray-800">Chi tiết vận đơn</h2>
                <div className="text-sm text-gray-500 font-mono">{shipment.trackingCode}</div>
            </div>
          </div>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 transition-colors">
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6">
            
            {/* Top Stats */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                <div className="bg-blue-50 p-4 rounded-lg border border-blue-100">
                    <span className="text-xs font-medium text-gray-500 uppercase">Trạng thái</span>
                    <div className="mt-1">{getStatusBadge(shipment.status)}</div>
                </div>
                <div className="bg-gray-50 p-4 rounded-lg border border-gray-100">
                    <span className="text-xs font-medium text-gray-500 uppercase">Tiền thu hộ (COD)</span>
                    <div className="mt-1 text-lg font-bold text-gray-800">{formatCurrency(shipment.codAmount)}</div>
                </div>
                <div className="bg-gray-50 p-4 rounded-lg border border-gray-100">
                    <span className="text-xs font-medium text-gray-500 uppercase">Phí vận chuyển</span>
                    <div className="mt-1 text-lg font-bold text-gray-800">{formatCurrency(shipment.shippingFee)}</div>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {/* Left Column: Info */}
                <div className="space-y-6">
                    {/* Customer Info */}
                    <div>
                        <h3 className="font-semibold text-gray-800 mb-3 flex items-center gap-2">
                            <User className="w-4 h-4 text-gray-500" /> Thông tin người nhận
                        </h3>
                        <div className="bg-white border rounded-lg p-4 space-y-3 shadow-sm">
                            <div className="flex justify-between">
                                <span className="text-sm text-gray-500">Họ tên:</span>
                                <span className="text-sm font-medium">{shipment.customerName}</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-sm text-gray-500">Số điện thoại:</span>
                                <span className="text-sm font-medium">{shipment.customerPhone}</span>
                            </div>
                            <div className="flex flex-col gap-1">
                                <span className="text-sm text-gray-500 flex items-center gap-1">
                                    <MapPin className="w-3 h-3" /> Địa chỉ:
                                </span>
                                <span className="text-sm font-medium pl-4">{shipment.customerAddress}</span>
                            </div>
                        </div>
                    </div>

                    {/* Shipment Info */}
                    <div>
                        <h3 className="font-semibold text-gray-800 mb-3 flex items-center gap-2">
                            <FileText className="w-4 h-4 text-gray-500" /> Thông tin đơn hàng
                        </h3>
                        <div className="bg-white border rounded-lg p-4 space-y-3 shadow-sm">
                            <div className="flex justify-between">
                                <span className="text-sm text-gray-500">Mã đơn hàng:</span>
                                <span className="text-sm font-medium text-blue-600">{shipment.orderId}</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-sm text-gray-500">Đơn vị vận chuyển:</span>
                                <span className="text-sm font-medium">{shipment.carrierName}</span>
                            </div>
                             <div className="flex justify-between">
                                <span className="text-sm text-gray-500">Ngày tạo:</span>
                                <span className="text-sm font-medium">{formatDateTime(shipment.createdAt)}</span>
                            </div>
                        </div>
                    </div>

                    {/* Additional Info (New) */}
                    <div>
                        <h3 className="font-semibold text-gray-800 mb-3 flex items-center gap-2">
                            <Box className="w-4 h-4 text-gray-500" /> Thông tin bổ sung
                        </h3>
                        <div className="bg-white border rounded-lg p-4 space-y-3 shadow-sm">
                            <div className="flex justify-between">
                                <span className="text-sm text-gray-500 flex items-center gap-1"><UserCheck className="w-3 h-3"/> Người xử lý:</span>
                                <span className="text-sm font-medium">{getEmployeeName(shipment.fulfillmentStaffId)}</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-sm text-gray-500 flex items-center gap-1"><WarehouseIcon className="w-3 h-3"/> Kho lấy hàng:</span>
                                <span className="text-sm font-medium">{getWarehouseName(shipment.warehouseId)}</span>
                            </div>
                             <div className="flex justify-between">
                                <span className="text-sm text-gray-500 flex items-center gap-1"><Truck className="w-3 h-3"/> Kích thước:</span>
                                <span className="text-sm font-medium">
                                    {shipment.packageDimensions 
                                        ? `${shipment.packageDimensions.length}x${shipment.packageDimensions.width}x${shipment.packageDimensions.height} cm`
                                        : '---'}
                                </span>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Right Column: Timeline */}
                <div>
                    <h3 className="font-semibold text-gray-800 mb-3 flex items-center gap-2">
                        <Calendar className="w-4 h-4 text-gray-500" /> Hành trình đơn hàng
                    </h3>
                    <div className="bg-white border rounded-lg p-4 shadow-sm relative">
                        {/* Timeline line */}
                        <div className="absolute left-6 top-6 bottom-6 w-0.5 bg-gray-200"></div>

                        <div className="space-y-6 relative">
                            {shipment.history && shipment.history.length > 0 ? (
                                shipment.history.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()).map((event, idx) => (
                                    <div key={idx} className="flex gap-4">
                                        <div className={`relative z-10 w-4 h-4 rounded-full mt-1 shrink-0 ${idx === 0 ? 'bg-blue-500 ring-4 ring-blue-100' : 'bg-gray-300'}`}></div>
                                        <div>
                                            <div className="text-sm font-medium text-gray-800">{event.description}</div>
                                            <div className="text-xs text-gray-500 mt-1">{formatDateTime(event.timestamp)}</div>
                                            <div className="mt-1">
                                                {getStatusBadge(event.status)}
                                            </div>
                                        </div>
                                    </div>
                                ))
                            ) : (
                                <div className="text-center py-4 text-gray-500 text-sm">Chưa có lịch sử hành trình</div>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t bg-gray-50 flex justify-end gap-3">
          <Button variant="outline" onClick={handlePrint}>
            <Printer className="w-4 h-4 mr-2" /> In vận đơn
          </Button>
          <Button onClick={onClose}>
            Đóng
          </Button>
        </div>
      </div>
    </div>
  );
}
