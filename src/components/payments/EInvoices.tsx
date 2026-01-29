import { useEffect, useState } from "react";
import { Download, Eye, Plus, Settings } from "lucide-react";
import { Button } from "../common/Button";
import { Card } from "../common/Card";
import { Table } from "../common/Table";
import { Badge } from "../common/Badge";
import { Invoice, InvoiceTemplate } from "../../types";
import { formatCurrency } from "../../lib/utils";
import { InvoiceSettingsModal } from "./InvoiceSettingsModal";
import { orderService } from "../../services/orderService";

const MOCK_TEMPLATE: InvoiceTemplate = {
  id: "tpl_default",
  companyName: "SMAXAI Store",
  taxId: "0101234567",
  address: "123 Đường ABC, Quận 1, TP.HCM",
  phone: "0909000111",
  email: "contact@smaxai.store",
  headerNote: "HÓA ĐƠN BÁN HÀNG",
  footerNote: "Cảm ơn quý khách đã mua hàng!",
  templateColor: "#000000",
};

export function EInvoices() {
  const [template, setTemplate] = useState<InvoiceTemplate>(MOCK_TEMPLATE);
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const ITEMS_PER_PAGE = 10;

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "issued": return <Badge variant="success">Đã xuất</Badge>;
      case "draft": return <Badge variant="secondary">Nháp</Badge>;
      case "cancelled": return <Badge variant="destructive">Đã hủy</Badge>;
      default: return <Badge variant="outline">{status}</Badge>;
    }
  };

  useEffect(() => {
    const orders = orderService.getAll();
    // Generate one invoice per order to keep counts in sync with orders/transactions
    const generated: Invoice[] = orders.map((o) => {
      const issued = o.paymentStatus === "paid";
      const id = `INV-${o.id.replace("ORD-", "")}`;
      const transactionId = `TRX-${o.id.replace("ORD-", "")}`;
      return {
        id,
        transactionId,
        orderId: o.id,
        customerName: o.customerName,
        amount: o.totalAmount,
        issuedDate: issued ? new Date(o.updatedAt).toLocaleString("vi-VN") : "",
        status: (issued ? "issued" : "draft") as Invoice["status"],
      };
    }).sort((a, b) => a.id < b.id ? 1 : -1);
    setInvoices(generated);
  }, []);
 
  return (
    <div className="space-y-6">
      {/* Invoice List */}
      <Card>
        <div className="p-4 flex justify-between items-center border-b">
          <h3 className="font-semibold text-gray-900">Danh sách hóa đơn</h3>
          <div className="flex gap-2">
            <Button variant="outline" onClick={() => setIsSettingsOpen(true)}>
              <Settings className="mr-2 h-4 w-4" />
              Tùy chỉnh hóa đơn
            </Button>
            <Button size="sm">
              <Plus className="mr-2 h-4 w-4" />
              Tạo hóa đơn mới
            </Button>
          </div>
        </div>
        <Table
          headers={[
            "Mã hóa đơn",
            "Mã giao dịch",
            "Khách hàng",
            "Tổng tiền",
            "Ngày xuất",
            "Trạng thái",
            "Thao tác",
          ]}
        >
          {invoices
            .slice((currentPage - 1) * ITEMS_PER_PAGE, currentPage * ITEMS_PER_PAGE)
            .map((inv) => (
            <tr key={inv.id} className="hover:bg-gray-50">
              <td className="px-6 py-4 font-medium text-gray-900">{inv.id}</td>
              <td className="px-6 py-4 text-gray-600">{inv.transactionId}</td>
              <td className="px-6 py-4 text-gray-900">{inv.customerName}</td>
              <td className="px-6 py-4 font-medium text-gray-900">{formatCurrency(inv.amount)}</td>
              <td className="px-6 py-4 text-gray-600">{inv.issuedDate || "-"}</td>
              <td className="px-6 py-4">{getStatusBadge(inv.status)}</td>
              <td className="px-6 py-4 text-right">
                <div className="flex justify-end gap-2">
                  <Button variant="ghost" size="icon" title="Xem">
                    <Eye className="h-4 w-4" />
                  </Button>
                  <Button variant="ghost" size="icon" title="Tải xuống">
                    <Download className="h-4 w-4" />
                  </Button>
                </div>
              </td>
            </tr>
          ))}
        </Table>
        {invoices.length > 0 && (
          <div className="flex items-center justify-between px-6 py-4 border-t">
            <div className="text-sm text-gray-500">
              Trang {currentPage}/{Math.ceil(invoices.length / ITEMS_PER_PAGE)} • {invoices.length} hóa đơn
            </div>
            <div className="flex gap-2">
              <Button 
                variant="outline" 
                size="sm" 
                onClick={() => setCurrentPage(p => Math.max(1, p - 1))} 
                disabled={currentPage === 1}
              >
                Trước
              </Button>
              <Button 
                variant="outline" 
                size="sm" 
                onClick={() => setCurrentPage(p => Math.min(Math.ceil(invoices.length / ITEMS_PER_PAGE), p + 1))} 
                disabled={currentPage === Math.ceil(invoices.length / ITEMS_PER_PAGE)}
              >
                Sau
              </Button>
            </div>
          </div>
        )}
      </Card>

      <InvoiceSettingsModal 
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        template={template}
        onUpdateTemplate={setTemplate}
      />
    </div>
  );
}
