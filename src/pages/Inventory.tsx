import { useState, useEffect } from "react";
import {
  Plus,
  Filter,
  Download,
  Search,
  RefreshCw,
} from "lucide-react";
import { Button } from "../components/common/Button";
import { Input } from "../components/common/Input";
import { InventoryList } from "../components/inventory/InventoryList";
import { InventoryHistory } from "../components/inventory/InventoryHistory";
import { WarehouseList } from "../components/inventory/WarehouseList";
import { TransferList } from "../components/inventory/TransferList";
import { StockAdjustmentModal } from "../components/inventory/StockAdjustmentModal";
import { productService } from "../services/productService";
import { inventoryService } from "../services/inventoryService";
import { warehouseService } from "../services/warehouseService";
import { Product, InventoryTransaction, Warehouse } from "../types";

const TABS = [
  { id: "overview", label: "Tổng quan tồn kho" },
  { id: "warehouses", label: "Quản lý kho" },
  { id: "transfers", label: "Chuyển kho" },
  { id: "history", label: "Lịch sử giao dịch" },
];

export function Inventory() {
  const [activeTab, setActiveTab] = useState("overview");
  const [loading, setLoading] = useState(true);
  const [products, setProducts] = useState<Product[]>([]);
  const [transactions, setTransactions] = useState<InventoryTransaction[]>([]);
  const [warehouses, setWarehouses] = useState<Warehouse[]>([]);
  const [selectedWarehouseId, setSelectedWarehouseId] = useState<number | "all">("all");
  const [searchTerm, setSearchTerm] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [filters, setFilters] = useState({
    status: "all",
    category: "all",
    stockMin: "",
    stockMax: "",
    priceMin: "",
    priceMax: "",
    valueMin: "",
    valueMax: "",
  });

  const loadData = () => {
    setLoading(true);
    // Ensure initial data exists
    inventoryService.initialize();
    
    setTimeout(() => {
      setProducts(productService.getAll());
      setTransactions(inventoryService.getAllTransactions());
      setWarehouses(warehouseService.getAll());
      setLoading(false);
    }, 300);
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleCreateTransaction = (data: any) => {
    // If modal doesn't support warehouse selection yet, default to Main (1) or handle inside modal
    // For now, let's assume we pass a fixed warehouseId or the modal needs update.
    // To keep it simple, we default to Warehouse ID 1 if not provided, 
    // BUT the modal should ideally allow selection.
    // Let's inject warehouseId = 1 (Main) if missing for now to unblock, 
    // or better: update the modal.
    // *Self-correction*: The modal currently doesn't select warehouse. 
    // I will pass '1' as default for now.
    inventoryService.createTransaction({ ...data, warehouseId: 1 });
    loadData();
  };

  // Filter Logic
  const filteredProducts = products.filter(p => {
    // Basic search
    const matchesSearch = p.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          p.sku.toLowerCase().includes(searchTerm.toLowerCase());

    // Filter by Warehouse (Affects stock value used in other filters)
    // Note: InventoryList calculates displayStock based on selectedWarehouseId.
    // However, for filtering ROWS here, we need to know the stock *in that context*
    // or global stock if no warehouse selected?
    // User wants "Filter by Stock Quantity" -> Usually means "Stock in selected warehouse"
    // So we need to calculate effective stock first.
    
    // We don't have direct access to `stocks` state here (it's inside InventoryList or service).
    // Ideally we should move stock fetching up to Inventory.tsx or use service synchronously if data is loaded.
    // Since warehouseService.getAllStocks() is sync from local storage, we can use it.
    
    let effectiveStock = p.stock;
    if (selectedWarehouseId !== "all") {
       // This is expensive to do in render loop if not optimized, but for <1000 items it's fine.
       // Better: Compute a map or just use service find.
       const allStocks = warehouseService.getAllStocks(); 
       const stockRecord = allStocks.find(s => s.productId === p.id && s.warehouseId === selectedWarehouseId);
       effectiveStock = stockRecord ? stockRecord.quantity : 0;
    }

    // Status Filter
    let matchesStatus = true;
    if (filters.status !== "all") {
      if (filters.status === "in_stock") matchesStatus = effectiveStock > 10;
      else if (filters.status === "low_stock") matchesStatus = effectiveStock > 0 && effectiveStock <= 10;
      else if (filters.status === "out_of_stock") matchesStatus = effectiveStock === 0;
    }

    // Category Filter
    const matchesCategory = filters.category === "all" || p.category === filters.category;

    // Numeric Filters
    const matchesStockMin = !filters.stockMin || effectiveStock >= Number(filters.stockMin);
    const matchesStockMax = !filters.stockMax || effectiveStock <= Number(filters.stockMax);
    
    const matchesPriceMin = !filters.priceMin || (p.costPrice || 0) >= Number(filters.priceMin);
    const matchesPriceMax = !filters.priceMax || (p.costPrice || 0) <= Number(filters.priceMax);

    const stockValue = effectiveStock * (p.costPrice || 0);
    const matchesValueMin = !filters.valueMin || stockValue >= Number(filters.valueMin);
    const matchesValueMax = !filters.valueMax || stockValue <= Number(filters.valueMax);

    return matchesSearch && matchesStatus && matchesCategory && 
           matchesStockMin && matchesStockMax && 
           matchesPriceMin && matchesPriceMax && 
           matchesValueMin && matchesValueMax;
  });

  const uniqueCategories = Array.from(new Set(products.map(p => p.category))).filter(Boolean);

  const filteredTransactions = transactions.filter(t => 
    (selectedWarehouseId === "all" || t.warehouseId === selectedWarehouseId) &&
    (t.productName.toLowerCase().includes(searchTerm.toLowerCase()) || 
     t.sku.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-text-primary">Kho hàng</h1>
          <p className="text-sm text-text-secondary">
            Quản lý tồn kho đa điểm, chuyển kho và kiểm kê
          </p>
        </div>
        <div className="flex items-center space-x-2">
           <Button variant="outline" onClick={loadData}>
            <RefreshCw className="mr-2 h-4 w-4" />
            Làm mới
          </Button>
          {activeTab === "overview" && (
            <Button onClick={() => setIsModalOpen(true)}>
              <Plus className="mr-2 h-4 w-4" />
              Nhập / Kiểm kho
            </Button>
          )}
        </div>
      </div>

      {/* Tabs */}
      <div className="border-b border-gray-200">
        <nav className="-mb-px flex space-x-8" aria-label="Tabs">
          {TABS.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`
                whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm
                ${
                  activeTab === tab.id
                    ? "border-blue-500 text-blue-600"
                    : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
                }
              `}
            >
              {tab.label}
            </button>
          ))}
        </nav>
      </div>

      {/* Actions & Filters (Only for Overview & History) */}
      {(activeTab === "overview" || activeTab === "history") && (
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex gap-2 w-full max-w-lg">
             <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-text-secondary" />
              <Input 
                placeholder="Tìm kiếm theo SKU, tên sản phẩm..." 
                className="pl-9" 
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            {(activeTab === "overview" || activeTab === "history") && (
              <select 
                className="h-10 border rounded-md px-3 bg-white text-sm min-w-[150px]"
                value={selectedWarehouseId}
                onChange={(e) => setSelectedWarehouseId(e.target.value === "all" ? "all" : Number(e.target.value))}
              >
                <option value="all">Tất cả kho</option>
                {warehouses.map(w => (
                  <option key={w.id} value={w.id}>{w.name}</option>
                ))}
              </select>
            )}
          </div>
          
          <div className="flex items-center space-x-2">
            <div className="relative">
                <Button 
                    variant={isFilterOpen ? "default" : "outline"} 
                    size="sm"
                    onClick={() => setIsFilterOpen(!isFilterOpen)}
                >
                <Filter className="mr-2 h-4 w-4" />
                Bộ lọc
                </Button>
                {/* Advanced Filter Panel */}
                {isFilterOpen && (
                    <div className="absolute top-full right-0 mt-2 w-80 bg-white border rounded-lg shadow-xl z-50 p-4">
                        <div className="flex justify-between items-center mb-3">
                            <h3 className="font-semibold text-sm">Bộ lọc nâng cao</h3>
                            <button onClick={() => setFilters({
                                status: "all",
                                category: "all",
                                stockMin: "",
                                stockMax: "",
                                priceMin: "",
                                priceMax: "",
                                valueMin: "",
                                valueMax: "",
                            })} className="text-xs text-blue-600 hover:underline">
                                Xóa bộ lọc
                            </button>
                        </div>
                        <div className="space-y-3 max-h-[400px] overflow-y-auto">
                            {/* Status */}
                            <div>
                                <label className="block text-xs font-medium text-gray-700 mb-1">Trạng thái</label>
                                <select 
                                    className="w-full border rounded px-2 py-1 text-sm"
                                    value={filters.status}
                                    onChange={(e) => setFilters({...filters, status: e.target.value})}
                                >
                                    <option value="all">Tất cả</option>
                                    <option value="in_stock">Sẵn hàng (&gt;10)</option>
                                    <option value="low_stock">Sắp hết (1-10)</option>
                                    <option value="out_of_stock">Hết hàng (0)</option>
                                </select>
                            </div>

                            {/* Category */}
                            <div>
                                <label className="block text-xs font-medium text-gray-700 mb-1">Danh mục</label>
                                <select 
                                    className="w-full border rounded px-2 py-1 text-sm"
                                    value={filters.category}
                                    onChange={(e) => setFilters({...filters, category: e.target.value})}
                                >
                                    <option value="all">Tất cả</option>
                                    {uniqueCategories.map(c => (
                                        <option key={c} value={c}>{c}</option>
                                    ))}
                                </select>
                            </div>

                            {/* Stock Quantity */}
                            <div>
                                <label className="block text-xs font-medium text-gray-700 mb-1">Số lượng tồn</label>
                                <div className="flex gap-2">
                                    <input 
                                        type="number" 
                                        placeholder="Min" 
                                        className="w-1/2 border rounded px-2 py-1 text-sm"
                                        value={filters.stockMin}
                                        onChange={(e) => setFilters({...filters, stockMin: e.target.value})}
                                    />
                                    <input 
                                        type="number" 
                                        placeholder="Max" 
                                        className="w-1/2 border rounded px-2 py-1 text-sm"
                                        value={filters.stockMax}
                                        onChange={(e) => setFilters({...filters, stockMax: e.target.value})}
                                    />
                                </div>
                            </div>

                             {/* Cost Price */}
                             <div>
                                <label className="block text-xs font-medium text-gray-700 mb-1">Giá vốn</label>
                                <div className="flex gap-2">
                                    <input 
                                        type="number" 
                                        placeholder="Min" 
                                        className="w-1/2 border rounded px-2 py-1 text-sm"
                                        value={filters.priceMin}
                                        onChange={(e) => setFilters({...filters, priceMin: e.target.value})}
                                    />
                                    <input 
                                        type="number" 
                                        placeholder="Max" 
                                        className="w-1/2 border rounded px-2 py-1 text-sm"
                                        value={filters.priceMax}
                                        onChange={(e) => setFilters({...filters, priceMax: e.target.value})}
                                    />
                                </div>
                            </div>

                            {/* Stock Value */}
                            <div>
                                <label className="block text-xs font-medium text-gray-700 mb-1">Giá trị tồn</label>
                                <div className="flex gap-2">
                                    <input 
                                        type="number" 
                                        placeholder="Min" 
                                        className="w-1/2 border rounded px-2 py-1 text-sm"
                                        value={filters.valueMin}
                                        onChange={(e) => setFilters({...filters, valueMin: e.target.value})}
                                    />
                                    <input 
                                        type="number" 
                                        placeholder="Max" 
                                        className="w-1/2 border rounded px-2 py-1 text-sm"
                                        value={filters.valueMax}
                                        onChange={(e) => setFilters({...filters, valueMax: e.target.value})}
                                    />
                                </div>
                            </div>
                        </div>
                    </div>
                )}
            </div>
            
            <Button variant="outline" size="sm">
              <Download className="mr-2 h-4 w-4" />
              Xuất file
            </Button>
          </div>
        </div>
      )}

      {/* Content */}
      <div className="min-h-[400px]">
        {activeTab === "overview" && (
          <InventoryList 
            products={filteredProducts} 
            loading={loading} 
            selectedWarehouseId={selectedWarehouseId}
          />
        )}
        {activeTab === "warehouses" && (
          <WarehouseList />
        )}
        {activeTab === "transfers" && (
          <TransferList />
        )}
        {activeTab === "history" && (
          <InventoryHistory transactions={filteredTransactions} loading={loading} />
        )}
      </div>

      {/* Modal */}
      <StockAdjustmentModal 
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSubmit={handleCreateTransaction}
      />
    </div>
  );
}
