import { useState, useEffect } from "react";
import { 
  Receipt, CheckCircle2, AlertCircle, FileText, 
  ArrowRight, RefreshCw, Calendar 
} from "lucide-react";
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
import { CODSession, CODStatus } from "../../types";
import { shippingService } from "../../services/shippingService";
import { formatCurrency, formatDate } from "../../lib/utils";

export function CODReconciliation() {
  const [sessions, setSessions] = useState<CODSession[]>([]);
  const [loading, setLoading] = useState(true);

  const loadData = () => {
    setLoading(true);
    setTimeout(() => {
        setSessions(shippingService.getCODSessions());
        setLoading(false);
    }, 500);
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleConfirm = (id: string) => {
      if (confirm("Xác nhận đã nhận tiền đối soát từ ĐVVC?")) {
          shippingService.confirmCODSession(id);
          loadData();
      }
  };

  const getStatusBadge = (status: CODStatus) => {
    switch (status) {
      case 'paid': return <Badge variant="success">Đã thanh toán</Badge>;
      case 'confirmed': return <Badge variant="success">Đã đối soát</Badge>;
      case 'pending': return <Badge variant="warning">Chờ đối soát</Badge>;
      default: return <Badge variant="outline">{status}</Badge>;
    }
  };

  return (
    <div className="space-y-4">
      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white p-4 rounded-lg border shadow-sm">
            <div className="flex items-center justify-between pb-2">
                <h3 className="text-sm font-medium text-gray-500">Tổng COD chờ thu</h3>
                <Receipt className="h-4 w-4 text-gray-400" />
            </div>
            <div className="text-2xl font-bold text-blue-600">
                {formatCurrency(sessions.filter(s => s.status === 'pending').reduce((sum, s) => sum + s.netAmount, 0))}
            </div>
        </div>
        <div className="bg-white p-4 rounded-lg border shadow-sm">
            <div className="flex items-center justify-between pb-2">
                <h3 className="text-sm font-medium text-gray-500">Đã thu trong tháng</h3>
                <CheckCircle2 className="h-4 w-4 text-green-500" />
            </div>
            <div className="text-2xl font-bold text-green-600">
                {formatCurrency(sessions.filter(s => s.status === 'paid' || s.status === 'confirmed').reduce((sum, s) => sum + s.netAmount, 0))}
            </div>
        </div>
        <div className="bg-white p-4 rounded-lg border shadow-sm">
            <div className="flex items-center justify-between pb-2">
                <h3 className="text-sm font-medium text-gray-500">Phiên lệch/Cảnh báo</h3>
                <AlertCircle className="h-4 w-4 text-red-500" />
            </div>
            <div className="text-2xl font-bold text-red-600">0</div>
        </div>
      </div>

      {/* Actions */}
      <div className="flex justify-between items-center">
        <h2 className="text-lg font-semibold">Danh sách phiên đối soát</h2>
        <Button variant="outline" onClick={loadData}>
            <RefreshCw className="mr-2 h-4 w-4" /> Làm mới
        </Button>
      </div>

      {/* Table */}
      <div className="rounded-md border bg-card shadow-sm overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Mã phiên</TableHead>
              <TableHead>ĐVVC</TableHead>
              <TableHead>Kỳ đối soát</TableHead>
              <TableHead className="text-right">Tổng COD</TableHead>
              <TableHead className="text-right">Phí vận chuyển</TableHead>
              <TableHead className="text-right">Thực nhận</TableHead>
              <TableHead>Trạng thái</TableHead>
              <TableHead className="text-right">Hành động</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {sessions.length === 0 ? (
                <TableRow>
                    <TableCell colSpan={8} className="text-center py-8 text-gray-500">
                        Chưa có phiên đối soát nào.
                    </TableCell>
                </TableRow>
            ) : (
                sessions.map((session) => (
                <TableRow key={session.id} className="hover:bg-gray-50">
                    <TableCell>
                        <div className="font-mono font-medium">{session.id}</div>
                        <div className="text-xs text-gray-400">{formatDate(session.createdAt)}</div>
                    </TableCell>
                    <TableCell>
                        <div className="font-medium">{session.carrierName}</div>
                        <div className="text-xs text-gray-500">{session.shipmentCount} vận đơn</div>
                    </TableCell>
                    <TableCell>
                         <div className="flex items-center gap-1 text-xs text-gray-600">
                            <Calendar className="h-3 w-3" />
                            {formatDate(session.startDate)} - {formatDate(session.endDate)}
                         </div>
                    </TableCell>
                    <TableCell className="text-right font-medium text-gray-600">
                        {formatCurrency(session.totalCod)}
                    </TableCell>
                    <TableCell className="text-right text-red-500">
                        -{formatCurrency(session.totalFee)}
                    </TableCell>
                    <TableCell className="text-right font-bold text-blue-600">
                        {formatCurrency(session.netAmount)}
                    </TableCell>
                    <TableCell>
                        {getStatusBadge(session.status)}
                    </TableCell>
                    <TableCell className="text-right">
                        <div className="flex justify-end gap-2">
                             <Button variant="ghost" size="sm" title="Xem chi tiết">
                                <FileText className="h-4 w-4" />
                            </Button>
                            {session.status === 'pending' && (
                                <Button variant="ghost" size="sm" onClick={() => handleConfirm(session.id)} title="Xác nhận thanh toán">
                                    <CheckCircle2 className="h-4 w-4 text-green-500" />
                                </Button>
                            )}
                        </div>
                    </TableCell>
                </TableRow>
                ))
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
