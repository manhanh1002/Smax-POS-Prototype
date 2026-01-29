import { Search, AlertTriangle, PackageCheck, Info, ChevronDown, ChevronLeft, ChevronRight } from "lucide-react";
import { Badge } from "../common/Badge";
import { Button } from "../common/Button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "../common/Table";
import { formatCurrency } from "../../lib/utils";
import { Product, Warehouse, WarehouseStock } from "../../types";
import { warehouseService } from "../../services/warehouseService";
import { useState, useEffect, useRef } from "react";

interface InventoryListProps {
  products: Product[];
  loading: boolean;
  selectedWarehouseId: number | "all";
}

export function InventoryList({ products, loading, selectedWarehouseId }: InventoryListProps) {
  const [stocks, setStocks] = useState<WarehouseStock[]>([]);
  const [warehouses, setWarehouses] = useState<Warehouse[]>([]);
  
  // New States
  const [currentPage, setCurrentPage] = useState(1);
  const [openStockDropdown, setOpenStockDropdown] = useState<number | null>(null); // productId
  
  const ITEMS_PER_PAGE = 10;
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!loading) {
      setStocks(warehouseService.getAllStocks());
      setWarehouses(warehouseService.getAll());
    }
  }, [loading, products]);

  // Click outside to close dropdown
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setOpenStockDropdown(null);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  if (loading) {
    return <div className="p-8 text-center text-gray-500">Đang tải dữ liệu...</div>;
  }

  // Filter Logic
  const getProductStock = (product: Product) => {
    if (selectedWarehouseId === "all") {
      return product.stock;
    }
    const whId = typeof selectedWarehouseId === 'string' ? parseInt(selectedWarehouseId) : selectedWarehouseId;
    // Handle case where selectedWarehouseId is "all" string but passed as prop? 
    // The prop type is number | "all". "all" is string.
    // If it is "all", it returns above.
    // So here it must be number.
    
    const stockRecord = stocks.find(s => s.productId === product.id && s.warehouseId === whId);
    return stockRecord ? stockRecord.quantity : 0;
  };

  const filteredProducts = products; // Currently we only filter displayed stock, not rows. 
  // If user wants to "filter products by warehouse", usually it means "show products available in this warehouse".
  // But typically inventory list shows all products even if 0 stock.
  // Let's keep showing all products but update stock column.

  // Pagination Logic
  const totalPages = Math.ceil(filteredProducts.length / ITEMS_PER_PAGE);
  const paginatedProducts = filteredProducts.slice(
    (currentPage - 1) * ITEMS_PER_PAGE,
    currentPage * ITEMS_PER_PAGE
  );

  // Calculate totals based on current filter
  const totalStock = products.reduce((acc, p) => acc + getProductStock(p), 0);
  const totalValue = products.reduce((acc, p) => acc + (getProductStock(p) * (p.costPrice || 0)), 0);

  const getProductStockDetails = (productId: number) => {
    const productStocks = stocks.filter(s => s.productId === productId && s.quantity > 0);
    
    // If no specific records, assume all in Default Warehouse
    if (productStocks.length === 0) {
      const defaultWh = warehouses.find(w => w.isDefault);
      const product = products.find(p => p.id === productId);
      if (defaultWh && product && product.stock > 0) {
        return [{ warehouseName: defaultWh.name, quantity: product.stock }];
      }
      return [];
    }

    // Filter duplicates if any (though logic shouldn't produce them) and map
    // For simple products, we aggregate by warehouse.
    // But wait, if we have variants, this list includes ALL variant stocks.
    // If we want "Simple Product Stock Details", we should filter where variantId is undefined.
    
    const simpleStocks = productStocks.filter(s => !s.variantId);
    
    if (simpleStocks.length > 0) {
        return simpleStocks.map(s => {
          const wh = warehouses.find(w => w.id === s.warehouseId);
          return { warehouseName: wh?.name || "Unknown", quantity: s.quantity };
        });
    }
    
    return [];
  };

  const getVariantDetails = (product: Product) => {
      if (!product.hasVariants || !product.variants) return [];
      
      return product.variants.map(v => {
          // Get stocks for this variant
          const vStocks = stocks.filter(s => s.productId === product.id && s.variantId === v.id);
          const total = vStocks.reduce((sum, s) => sum + s.quantity, 0);
          
          const details = vStocks.length > 0 ? vStocks.map(s => {
               const wh = warehouses.find(w => w.id === s.warehouseId);
               return { warehouseName: wh?.name || "Unknown", quantity: s.quantity };
          }) : [];

          return {
              name: v.name,
              sku: v.sku,
              total,
              details
          };
      });
  };

  const handlePageChange = (newPage: number) => {
    if (newPage >= 1 && newPage <= totalPages) {
      setCurrentPage(newPage);
      setOpenStockDropdown(null); // Close dropdown on page change
    }
  };

  return (
    <div className="space-y-4">
      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white p-4 rounded-lg border shadow-sm">
          <div className="text-sm text-gray-500">Tổng sản phẩm</div>
          <div className="text-2xl font-bold">{products.length} <span className="text-sm font-normal text-gray-400">mã SKU</span></div>
        </div>
        <div className="bg-white p-4 rounded-lg border shadow-sm">
          <div className="text-sm text-gray-500">Tổng tồn kho</div>
          <div className="text-2xl font-bold text-blue-600">{totalStock} <span className="text-sm font-normal text-gray-400">đơn vị</span></div>
        </div>
        <div className="bg-white p-4 rounded-lg border shadow-sm">
          <div className="text-sm text-gray-500">Giá trị kho (Ước tính)</div>
          <div className="text-2xl font-bold text-green-600">{formatCurrency(totalValue)}</div>
        </div>
      </div>

      <div className="rounded-md border bg-card shadow-sm overflow-hidden min-h-[500px] flex flex-col">
        <div className="flex-1 overflow-auto">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Sản phẩm</TableHead>
              <TableHead>SKU</TableHead>
              <TableHead className="text-center">Biến thể</TableHead>
              <TableHead className="text-center">Tồn kho</TableHead>
              <TableHead className="text-right">Giá vốn</TableHead>
              <TableHead className="text-right">Giá trị tồn</TableHead>
              <TableHead>Trạng thái</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {paginatedProducts.map((product) => {
              const stockDetails = getProductStockDetails(product.id);
              const variantDetails = getVariantDetails(product);
              const displayStock = getProductStock(product);
              const isDropdownOpen = openStockDropdown === product.id;
              const hasVariants = product.hasVariants && product.variants && product.variants.length > 0;

              return (
                <TableRow key={product.id} className="hover:bg-gray-50 group">
                  <TableCell>
                    <div className="font-medium">{product.name}</div>
                    <div className="text-xs text-gray-500">{product.category}</div>
                  </TableCell>
                  <TableCell className="font-mono text-sm text-gray-500">
                    {product.sku}
                  </TableCell>
                  <TableCell className="text-center text-sm">
                    {hasVariants ? (
                        <span className="bg-purple-100 text-purple-700 px-2 py-1 rounded-full text-xs font-medium">
                            {product.variants?.length} biến thể
                        </span>
                    ) : (
                        <span className="text-gray-400">-</span>
                    )}
                  </TableCell>
                  <TableCell className="text-center">
                    <div className="flex items-center justify-center gap-1 relative">
                      <span className="font-medium text-base">{displayStock}</span>
                      
                      {/* Dropdown Toggle */}
                      <button 
                        onClick={(e) => {
                            e.stopPropagation();
                            setOpenStockDropdown(isDropdownOpen ? null : product.id);
                        }}
                        className="p-1 hover:bg-gray-100 rounded-full text-gray-400 hover:text-gray-600 transition-colors"
                        title="Xem chi tiết tồn kho"
                      >
                        <ChevronDown className="h-4 w-4" />
                      </button>

                      {/* Dropdown Content */}
                      {isDropdownOpen && (
                        <div 
                            ref={dropdownRef}
                            className="absolute top-full left-1/2 transform -translate-x-1/2 mt-1 min-w-[250px] w-max max-w-[400px] bg-white border rounded-md shadow-lg z-50 p-3 text-left"
                        >
                            <div className="text-xs font-semibold text-gray-500 mb-2 pb-1 border-b">Chi tiết tồn kho</div>
                            
                            {hasVariants ? (
                                <div className="space-y-3 max-h-[300px] overflow-y-auto">
                                    {variantDetails.map((v, idx) => (
                                        <div key={idx} className="text-sm">
                                            <div className="flex justify-between items-center font-medium bg-gray-50 p-1 rounded">
                                                <span>{v.name}</span>
                                                <span>{v.total}</span>
                                            </div>
                                            <div className="pl-2 mt-1 space-y-1">
                                                {v.details.length > 0 ? (
                                                    v.details.map((d, dIdx) => (
                                                        <div key={dIdx} className="flex justify-between text-xs text-gray-600">
                                                            <span>{d.warehouseName}</span>
                                                            <span>{d.quantity}</span>
                                                        </div>
                                                    ))
                                                ) : (
                                                    <div className="text-xs text-gray-400 italic">Chưa có tồn kho</div>
                                                )}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <div className="space-y-1">
                                    {stockDetails.length > 0 ? (
                                        stockDetails.map((detail, idx) => (
                                            <div key={idx} className="flex justify-between items-center px-2 py-1 hover:bg-gray-50 rounded text-sm">
                                                <span className="text-gray-600">{detail.warehouseName}</span>
                                                <span className="font-medium">{detail.quantity}</span>
                                            </div>
                                        ))
                                    ) : (
                                        <div className="px-2 py-1 text-xs text-gray-400 italic">Chưa có thông tin kho</div>
                                    )}
                                </div>
                            )}
                        </div>
                      )}
                    </div>
                  </TableCell>
                  <TableCell className="text-right text-gray-600">
                    {product.costPrice ? formatCurrency(product.costPrice) : "-"}
                  </TableCell>
                  <TableCell className="text-right font-medium">
                    {product.costPrice ? formatCurrency(product.stock * product.costPrice) : "-"}
                  </TableCell>
                  <TableCell>
                    {product.stock === 0 ? (
                      <Badge variant="destructive" className="flex w-fit items-center gap-1">
                        <AlertTriangle className="h-3 w-3" /> Hết hàng
                      </Badge>
                    ) : product.stock <= 10 ? (
                      <Badge variant="warning" className="flex w-fit items-center gap-1">
                        <AlertTriangle className="h-3 w-3" /> Sắp hết
                      </Badge>
                    ) : (
                      <Badge variant="success" className="flex w-fit items-center gap-1">
                        <PackageCheck className="h-3 w-3" /> Sẵn sàng
                      </Badge>
                    )}
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
        </div>
        
        {/* Pagination Controls */}
        <div className="flex items-center justify-between p-4 border-t bg-gray-50">
            <div className="text-sm text-gray-500">
                Hiển thị {paginatedProducts.length} / {filteredProducts.length} sản phẩm &bull; Trang {currentPage} / {totalPages}
            </div>
            <div className="flex gap-2">
                <Button 
                    variant="outline" 
                    size="sm" 
                    onClick={() => handlePageChange(currentPage - 1)}
                    disabled={currentPage === 1}
                >
                    <ChevronLeft className="h-4 w-4" /> Trước
                </Button>
                <Button 
                    variant="outline" 
                    size="sm" 
                    onClick={() => handlePageChange(currentPage + 1)}
                    disabled={currentPage === totalPages}
                >
                    Sau <ChevronRight className="h-4 w-4" />
                </Button>
            </div>
        </div>
      </div>
    </div>
  );
}
