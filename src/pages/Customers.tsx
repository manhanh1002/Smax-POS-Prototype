import { useState, useEffect } from "react";
import {
  Plus,
  Filter,
  Search,
  RefreshCw,
  Phone,
  MapPin,
  Building2,
  Tag,
  Edit,
  MoreHorizontal
} from "lucide-react";
import { Button } from "../components/common/Button";
import { Input } from "../components/common/Input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "../components/common/Table";
import { Customer } from "../types";
import { customerService } from "../services/customerService";
import { formatDateTime } from "../lib/utils";
import { CustomerCreateModal } from "../components/customers/CustomerCreateModal";

export function Customers() {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [loading, setLoading] = useState(true);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [editingCustomer, setEditingCustomer] = useState<Customer | null>(null);

  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const ITEMS_PER_PAGE = 10;

  const loadData = () => {
    setLoading(true);
    // Simulate API delay
    setTimeout(() => {
        setCustomers(customerService.getAll());
        setLoading(false);
    }, 300);
  };

  useEffect(() => {
    loadData();
  }, []);

  const filteredCustomers = customers.filter(c => 
    c.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    c.phone.includes(searchTerm) ||
    c.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (c.company && c.company.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  // Pagination logic
  const totalPages = Math.ceil(filteredCustomers.length / ITEMS_PER_PAGE) || 1;
  const paginatedCustomers = filteredCustomers.slice(
    (currentPage - 1) * ITEMS_PER_PAGE,
    currentPage * ITEMS_PER_PAGE
  );

  const goPrev = () => setCurrentPage(p => Math.max(1, p - 1));
  const goNext = () => setCurrentPage(p => Math.min(totalPages, p + 1));

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <h1 className="text-2xl font-bold tracking-tight">Quản lý khách hàng</h1>
        <div className="flex gap-2">
            <Button onClick={() => {
                setEditingCustomer(null);
                setIsCreateModalOpen(true);
            }}>
                <Plus className="mr-2 h-4 w-4" /> Thêm khách hàng
            </Button>
        </div>
      </div>

      {/* Actions */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex gap-2 w-full max-w-lg">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
            <Input 
              placeholder="Tìm kiếm theo tên, SĐT, mã KH..." 
              className="pl-9"
              value={searchTerm}
              onChange={(e) => {
                  setSearchTerm(e.target.value);
                  setCurrentPage(1); // Reset page on search
              }}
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
              <TableHead>Mã KH</TableHead>
              <TableHead>Tên khách hàng</TableHead>
              <TableHead>Liên hệ</TableHead>
              <TableHead>Địa chỉ</TableHead>
              <TableHead>Công ty</TableHead>
              <TableHead>Ngày tạo</TableHead>
              <TableHead className="text-right">Hành động</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? (
                <TableRow>
                    <TableCell colSpan={7} className="text-center py-8">Đang tải dữ liệu...</TableCell>
                </TableRow>
            ) : filteredCustomers.length === 0 ? (
                <TableRow>
                    <TableCell colSpan={7} className="text-center py-8 text-gray-500">
                        Không tìm thấy khách hàng nào.
                    </TableCell>
                </TableRow>
            ) : (
                paginatedCustomers.map((customer) => (
                <TableRow key={customer.id} className="hover:bg-gray-50">
                    <TableCell className="font-medium">{customer.id}</TableCell>
                    <TableCell>
                        <div className="font-medium text-blue-600">{customer.name}</div>
                        {customer.customFields && Object.keys(customer.customFields).length > 0 && (
                            <div className="flex gap-1 mt-1 flex-wrap">
                                {Object.entries(customer.customFields).map(([k, v]) => (
                                    <span key={k} className="inline-flex items-center px-1.5 py-0.5 rounded text-xs font-medium bg-gray-100 text-gray-800 border">
                                        {k}: {v}
                                    </span>
                                ))}
                            </div>
                        )}
                    </TableCell>
                    <TableCell>
                        <div className="flex items-center gap-2 text-sm">
                             <Phone className="h-3 w-3 text-gray-400" /> {customer.phone}
                        </div>
                        {customer.email && (
                            <div className="text-xs text-gray-500 mt-1">{customer.email}</div>
                        )}
                    </TableCell>
                    <TableCell>
                        <div className="flex items-start gap-2 max-w-xs">
                             <MapPin className="h-3 w-3 text-gray-400 mt-1 shrink-0" />
                             <span className="text-sm text-gray-600 line-clamp-2">{customer.address || "Chưa cập nhật"}</span>
                        </div>
                    </TableCell>
                    <TableCell>
                         {customer.company ? (
                             <div className="flex items-center gap-2 text-sm text-gray-700">
                                 <Building2 className="h-3 w-3 text-gray-400" /> {customer.company}
                             </div>
                         ) : (
                             <span className="text-gray-400 text-xs">-</span>
                         )}
                    </TableCell>
                    <TableCell className="text-gray-500 text-sm">
                        {formatDateTime(customer.createdAt)}
                    </TableCell>
                    <TableCell className="text-right">
                        <Button 
                            variant="ghost" 
                            size="sm" 
                            onClick={() => {
                                setEditingCustomer(customer);
                                setIsCreateModalOpen(true);
                            }}
                        >
                            <Edit className="h-4 w-4 text-gray-500 hover:text-blue-600" />
                        </Button>
                    </TableCell>
                </TableRow>
                ))
            )}
          </TableBody>
        </Table>
      </div>

      {/* Pagination */}
      {filteredCustomers.length > 0 && (
        <div className="flex items-center justify-between px-4 py-3 border rounded-md bg-white">
          <div className="text-sm text-gray-500">
            Trang {currentPage}/{totalPages} • {filteredCustomers.length} khách hàng
          </div>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" onClick={goPrev} disabled={currentPage === 1}>Trước</Button>
            <Button variant="outline" size="sm" onClick={goNext} disabled={currentPage === totalPages}>Sau</Button>
          </div>
        </div>
      )}

      <CustomerCreateModal 
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        onSuccess={loadData}
        customerToEdit={editingCustomer}
      />
    </div>
  );
}
