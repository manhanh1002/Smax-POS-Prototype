import { useState, useEffect } from "react";
import { 
  Search, Filter, Printer, Truck, 
  ArrowRight, RefreshCw, Eye 
} from "lucide-react";
import { Button } from "../common/Button";
import { Input } from "../common/Input";
import { Badge } from "../common/Badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "../common/Table";
import { Shipment, ShipmentStatus } from "../../types";
import { shippingService } from "../../services/shippingService";
import { formatCurrency, formatDate, formatDateTime } from "../../lib/utils";
import { ShipmentDetailModal } from "./ShipmentDetailModal";

export function ShippingList() {
  const [shipments, setShipments] = useState<Shipment[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedShipment, setSelectedShipment] = useState<Shipment | null>(null);
  const ITEMS_PER_PAGE = 10;

  const loadData = () => {
    setTimeout(() => {
        setShipments(shippingService.getAllShipments());
    }, 500);
  };

  useEffect(() => {
    loadData();
  }, []);

  // Mock function to simulate status movement

  const handlePrint = (code: string) => {
      alert(`In vận đơn: ${code}`);
  };

  const handleSimulateMovement = (id: string) => {
      shippingService.mockSimulateMovement(id);
      loadData();
  };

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

  const filtered = shipments.filter(s => {
    const term = searchTerm.toLowerCase();
    return (
      s.trackingCode.toLowerCase().includes(term) ||
      s.customerName.toLowerCase().includes(term) ||
      s.customerPhone.toLowerCase().includes(term) ||
      s.carrierName.toLowerCase().includes(term)
    );
  });
  const totalPages = Math.ceil(filtered.length / ITEMS_PER_PAGE) || 1;
  const paginated = filtered.slice(
    (currentPage - 1) * ITEMS_PER_PAGE,
    currentPage * ITEMS_PER_PAGE
  );
  const goPrev = () => setCurrentPage(p => Math.max(1, p - 1));
  const goNext = () => setCurrentPage(p => Math.min(totalPages, p + 1));

  return (
    <div className="space-y-4">
      {/* Actions */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex gap-2 w-full max-w-lg">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-text-secondary" />
            <Input 
              placeholder="Tìm mã vận đơn, SĐT khách hàng..." 
              className="pl-9"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <Button variant="outline" size="sm">
            <Filter className="mr-2 h-4 w-4" /> Bộ lọc
          </Button>
        </div>
        <Button variant="outline" onClick={loadData}>
            <RefreshCw className="mr-2 h-4 w-4" /> Làm mới
        </Button>
      </div>

      {/* Table */}
      <div className="rounded-md border bg-card shadow-sm overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Mã vận đơn</TableHead>
              <TableHead>Khách hàng</TableHead>
              <TableHead>ĐVVC</TableHead>
              <TableHead className="text-right">Tiền thu hộ (COD)</TableHead>
              <TableHead className="text-right">Phí Ship</TableHead>
              <TableHead>Trạng thái</TableHead>
              <TableHead className="text-right">Hành động</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filtered.length === 0 ? (
                <TableRow>
                    <TableCell colSpan={7} className="text-center py-8 text-gray-500">
                        Chưa có vận đơn nào. Hãy tạo đơn hàng và chọn giao hàng.
                    </TableCell>
                </TableRow>
            ) : (
                paginated.map((shipment) => (
                <TableRow key={shipment.id} className="hover:bg-gray-50">
                    <TableCell>
                        <div className="font-mono font-medium text-blue-600">{shipment.trackingCode}</div>
                        <div className="text-xs text-gray-400">{formatDateTime(shipment.createdAt)}</div>
                    </TableCell>
                    <TableCell>
                        <div className="font-medium">{shipment.customerName}</div>
                        <div className="text-xs text-gray-500">{shipment.customerPhone}</div>
                    </TableCell>
                    <TableCell>
                        <div className="flex items-center gap-2">
                             <Truck className="h-4 w-4 text-gray-400" />
                             {shipment.carrierName}
                        </div>
                    </TableCell>
                    <TableCell className="text-right font-medium">
                        {formatCurrency(shipment.codAmount)}
                    </TableCell>
                    <TableCell className="text-right text-gray-600">
                        {formatCurrency(shipment.shippingFee)}
                    </TableCell>
                    <TableCell>
                        {getStatusBadge(shipment.status)}
                    </TableCell>
                    <TableCell className="text-right">
                        <div className="flex justify-end gap-2">
                            {shipment.status !== 'pending' && (
                                <Button variant="ghost" size="sm" onClick={() => handlePrint(shipment.trackingCode)}>
                                    <Printer className="h-4 w-4" />
                                </Button>
                            )}
                            
                            {/* Simulation Button for Demo */}
                            {['ready_to_pick', 'picking', 'delivering'].includes(shipment.status) && (
                                <Button variant="ghost" size="sm" onClick={() => handleSimulateMovement(shipment.id)} title="Mô phỏng hành trình">
                                    <ArrowRight className="h-4 w-4 text-blue-500" />
                                </Button>
                            )}

                             <Button variant="ghost" size="sm" onClick={() => setSelectedShipment(shipment)}>
                                <Eye className="h-4 w-4" />
                            </Button>
                        </div>
                    </TableCell>
                </TableRow>
                ))
            )}
          </TableBody>
        </Table>
      </div>
      {filtered.length > 0 && (
        <div className="flex items-center justify-between px-4 py-3 border rounded-md bg-white">
          <div className="text-sm text-gray-500">
            Trang {currentPage}/{totalPages} • {filtered.length} vận đơn
          </div>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" onClick={goPrev} disabled={currentPage === 1}>Trước</Button>
            <Button variant="outline" size="sm" onClick={goNext} disabled={currentPage === totalPages}>Sau</Button>
          </div>
        </div>
      )}
      
      <ShipmentDetailModal 
        isOpen={!!selectedShipment}
        onClose={() => setSelectedShipment(null)}
        shipment={selectedShipment}
      />
    </div>
  );
}
