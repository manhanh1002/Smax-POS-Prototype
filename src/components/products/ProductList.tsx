import { useState, useMemo } from "react";
import {
  Filter,
  Search,
  Edit,
  Trash2,
  RefreshCw,
  ChevronLeft,
  ChevronRight,
  Package,
  ChevronDown,
  ChevronUp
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
import { formatCurrency } from "../../lib/utils";
import { Product } from "../../types";

const TABS = [
  { id: "all", label: "Tất cả sản phẩm" },
  { id: "active", label: "Đang bán" },
  { id: "inactive", label: "Ngừng bán" },
  { id: "low_stock", label: "Sắp hết hàng" },
];

interface ProductListProps {
  products: Product[];
  loading: boolean;
  onEdit: (product: Product) => void;
  onDelete: (id: number) => void;
  onRefresh: () => void;
}

export function ProductList({
  products,
  loading,
  onEdit,
  onDelete,
  onRefresh,
}: ProductListProps) {
  const [activeTab, setActiveTab] = useState("all");
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedProducts, setSelectedProducts] = useState<number[]>([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [expandedProducts, setExpandedProducts] = useState<number[]>([]);
  const itemsPerPage = 10;

  // Filter Logic
  const filteredProducts = useMemo(() => {
    return products.filter(product => {
      let matchesTab = true;
      if (activeTab === 'active') matchesTab = product.status === 'active';
      if (activeTab === 'inactive') matchesTab = product.status === 'inactive';
      if (activeTab === 'low_stock') matchesTab = product.stock <= 10;

      const matchesSearch = 
        product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        product.sku.toLowerCase().includes(searchTerm.toLowerCase()) ||
        product.category.toLowerCase().includes(searchTerm.toLowerCase());
      
      return matchesTab && matchesSearch;
    });
  }, [products, activeTab, searchTerm]);

  // Pagination Logic
  const totalPages = Math.ceil(filteredProducts.length / itemsPerPage);
  const paginatedProducts = filteredProducts.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  const toggleSelectAll = () => {
    if (selectedProducts.length === paginatedProducts.length && paginatedProducts.length > 0) {
      setSelectedProducts([]);
    } else {
      setSelectedProducts(paginatedProducts.map((p) => p.id));
    }
  };

  const toggleSelectProduct = (id: number) => {
    if (selectedProducts.includes(id)) {
      setSelectedProducts(selectedProducts.filter((pid) => pid !== id));
    } else {
      setSelectedProducts([...selectedProducts, id]);
    }
  };

  const toggleExpand = (id: number) => {
    if (expandedProducts.includes(id)) {
      setExpandedProducts(expandedProducts.filter(pid => pid !== id));
    } else {
      setExpandedProducts([...expandedProducts, id]);
    }
  };

  const getStockBadge = (stock: number) => {
    if (stock === 0) return <Badge variant="destructive">Hết hàng</Badge>;
    if (stock <= 10) return <Badge variant="warning">Sắp hết ({stock})</Badge>;
    return <span className="text-gray-600">{stock}</span>;
  };

  return (
    <div className="space-y-4">
      {/* Controls */}
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between bg-white p-4 rounded-lg border shadow-sm">
        <div className="w-full md:w-72">
          <div className="relative">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-gray-500" />
            <Input
              placeholder="Tìm kiếm theo tên, SKU..."
              className="pl-9"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>
        <div className="flex items-center gap-2">
           <Button variant="outline" size="sm" onClick={onRefresh} disabled={loading}>
            <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
          </Button>
          <Button variant="outline" size="sm">
            <Filter className="mr-2 h-4 w-4" />
            Bộ lọc
          </Button>
        </div>
      </div>

      {/* Tabs */}
      <div className="border-b overflow-x-auto">
        <div className="flex space-x-6 min-w-max">
          {TABS.map((tab) => {
             // Calculate count for each tab
            let count = 0;
            if (tab.id === 'all') count = products.length;
            else if (tab.id === 'active') count = products.filter(p => p.status === 'active').length;
            else if (tab.id === 'inactive') count = products.filter(p => p.status === 'inactive').length;
            else if (tab.id === 'low_stock') count = products.filter(p => p.stock <= 10).length;

            return (
              <button
                key={tab.id}
                onClick={() => { setActiveTab(tab.id); setCurrentPage(1); }}
                className={`
                  pb-4 text-sm font-medium transition-colors border-b-2 flex items-center gap-2
                  ${
                    activeTab === tab.id
                      ? "border-primary text-primary"
                      : "border-transparent text-text-secondary hover:text-text-primary"
                  }
                `}
              >
                {tab.label}
                <span className={`px-2 py-0.5 rounded-full text-xs ${
                   activeTab === tab.id ? "bg-blue-100 text-blue-700" : "bg-gray-100 text-gray-600"
                }`}>
                  {count}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Table */}
      <div className="rounded-md border bg-card shadow-sm overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-[40px]">
                <input
                  type="checkbox"
                  className="rounded border-gray-300"
                  checked={selectedProducts.length === paginatedProducts.length && paginatedProducts.length > 0}
                  onChange={toggleSelectAll}
                />
              </TableHead>
              <TableHead>Sản phẩm</TableHead>
              <TableHead>SKU</TableHead>
              <TableHead>Danh mục</TableHead>
              <TableHead className="text-right">Giá bán</TableHead>
              <TableHead className="text-right">Giá vốn</TableHead>
              <TableHead className="text-center">Biến thể</TableHead>
              <TableHead className="text-center">Tồn kho</TableHead>
              <TableHead>Trạng thái</TableHead>
              <TableHead className="text-right">Thao tác</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? (
              <TableRow>
                <TableCell colSpan={10} className="h-24 text-center">
                  <div className="flex items-center justify-center gap-2">
                    <RefreshCw className="h-4 w-4 animate-spin" />
                    Đang tải dữ liệu...
                  </div>
                </TableCell>
              </TableRow>
            ) : paginatedProducts.length === 0 ? (
              <TableRow>
                <TableCell colSpan={10} className="h-32 text-center text-gray-500">
                  Không tìm thấy sản phẩm nào
                </TableCell>
              </TableRow>
            ) : (
              paginatedProducts.map((product) => (
                <>
                  <TableRow key={product.id} className="cursor-pointer hover:bg-gray-50" onClick={() => onEdit(product)}>
                    <TableCell onClick={(e) => e.stopPropagation()}>
                      <input
                        type="checkbox"
                        className="rounded border-gray-300"
                        checked={selectedProducts.includes(product.id)}
                        onChange={() => toggleSelectProduct(product.id)}
                      />
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <div className="h-10 w-10 rounded bg-gray-100 flex items-center justify-center text-gray-400 overflow-hidden">
                          {product.images && product.images.length > 0 ? (
                            <img src={product.images[0]} alt={product.name} className="w-full h-full object-cover" />
                          ) : (
                            <Package className="h-5 w-5" />
                          )}
                        </div>
                        <div className="font-medium text-gray-900 line-clamp-2 max-w-[200px]" title={product.name}>
                          {product.name}
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className="text-gray-500 font-mono text-xs">
                      {product.sku}
                    </TableCell>
                    <TableCell>
                      <Badge variant="secondary">{product.category}</Badge>
                    </TableCell>
                    <TableCell className="text-right font-medium">
                      {product.hasVariants 
                        ? (
                            <span className="text-xs text-gray-500">
                               {product.variants && product.variants.length > 0 
                                 ? `${formatCurrency(Math.min(...product.variants.map(v => v.price)))} - ${formatCurrency(Math.max(...product.variants.map(v => v.price)))}`
                                 : formatCurrency(product.price)}
                            </span>
                          )
                        : formatCurrency(product.price)
                      }
                    </TableCell>
                    <TableCell className="text-right text-gray-500">
                      {product.costPrice ? formatCurrency(product.costPrice) : "-"}
                    </TableCell>
                    <TableCell className="text-center">
                      {product.hasVariants ? (
                        <Button 
                          variant="ghost" 
                          size="sm" 
                          className="h-8 gap-1 text-blue-600"
                          onClick={(e) => {
                            e.stopPropagation();
                            toggleExpand(product.id);
                          }}
                        >
                          {product.variants?.length || 0}
                          {expandedProducts.includes(product.id) ? (
                            <ChevronUp className="h-3 w-3" />
                          ) : (
                            <ChevronDown className="h-3 w-3" />
                          )}
                        </Button>
                      ) : (
                        <span className="text-gray-400">-</span>
                      )}
                    </TableCell>
                    <TableCell className="text-center">
                      {getStockBadge(product.stock)}
                    </TableCell>
                    <TableCell>
                      {product.status === 'active' ? (
                        <Badge className="bg-green-100 text-green-700 hover:bg-green-200 border-none">Đang bán</Badge>
                      ) : (
                        <Badge className="bg-gray-100 text-gray-700 hover:bg-gray-200 border-none">Ngừng bán</Badge>
                      )}
                    </TableCell>
                    <TableCell className="text-right" onClick={(e) => e.stopPropagation()}>
                      <div className="flex justify-end gap-2">
                        <Button variant="ghost" size="icon" onClick={() => onEdit(product)}>
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button variant="ghost" size="icon" className="text-red-500 hover:text-red-600 hover:bg-red-50" onClick={() => onDelete(product.id)}>
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                  
                  {/* Expanded Variants Row */}
                  {expandedProducts.includes(product.id) && product.variants && (
                    <TableRow className="bg-blue-50/50 hover:bg-blue-50/50">
                      <TableCell colSpan={10} className="p-0 border-b">
                        <div className="py-3 px-12">
                          <div className="text-xs font-semibold text-gray-500 mb-2 uppercase tracking-wider">Danh sách biến thể</div>
                          <div className="bg-white rounded border overflow-hidden">
                            <table className="w-full text-sm">
                              <thead className="bg-gray-50 text-xs text-gray-500">
                                <tr>
                                  <th className="px-4 py-2 text-left">SKU</th>
                                  <th className="px-4 py-2 text-left">Tên biến thể</th>
                                  <th className="px-4 py-2 text-right">Giá bán</th>
                                  <th className="px-4 py-2 text-right">Giá vốn</th>
                                  <th className="px-4 py-2 text-center">Tồn kho</th>
                                </tr>
                              </thead>
                              <tbody className="divide-y">
                                {product.variants.map((variant) => (
                                  <tr key={variant.id}>
                                    <td className="px-4 py-2 font-mono text-xs">{variant.sku}</td>
                                    <td className="px-4 py-2">{variant.name}</td>
                                    <td className="px-4 py-2 text-right">{formatCurrency(variant.price)}</td>
                                    <td className="px-4 py-2 text-right text-gray-500">{variant.costPrice ? formatCurrency(variant.costPrice) : "-"}</td>
                                    <td className="px-4 py-2 text-center">{variant.stock}</td>
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </div>
                        </div>
                      </TableCell>
                    </TableRow>
                  )}
                </>
              ))
            )}
          </TableBody>
        </Table>

        {/* Pagination Footer */}
        {!loading && filteredProducts.length > 0 && (
          <div className="px-4 py-3 border-t flex items-center justify-between">
            <div className="text-sm text-gray-500">
              Hiển thị {((currentPage - 1) * itemsPerPage) + 1} - {Math.min(currentPage * itemsPerPage, filteredProducts.length)} trong tổng số {filteredProducts.length} sản phẩm
            </div>
            <div className="flex items-center gap-2">
              <Button 
                variant="outline" 
                size="sm" 
                disabled={currentPage === 1}
                onClick={() => setCurrentPage(p => p - 1)}
              >
                <ChevronLeft className="h-4 w-4" />
              </Button>
              {Array.from({ length: totalPages }).map((_, i) => (
                <Button
                  key={i}
                  variant={currentPage === i + 1 ? "default" : "outline"}
                  size="sm"
                  className="w-8 h-8 p-0"
                  onClick={() => setCurrentPage(i + 1)}
                >
                  {i + 1}
                </Button>
              ))}
              <Button 
                variant="outline" 
                size="sm" 
                disabled={currentPage === totalPages}
                onClick={() => setCurrentPage(p => p + 1)}
              >
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
