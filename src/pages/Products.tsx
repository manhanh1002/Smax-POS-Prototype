import { useState, useEffect } from "react";
import { Plus, Upload, RefreshCw } from "lucide-react";
import { Button } from "../components/common/Button";
import { Product, Category, Bundle } from "../types";
import { productService } from "../services/productService";
import { categoryService } from "../services/categoryService";
import { bundleService } from "../services/bundleService";
import { ProductList } from "../components/products/ProductList";
import { CategoryList } from "../components/products/CategoryList";
import { BundleList } from "../components/products/BundleList";
import { ProductCreateEditModal } from "../components/products/ProductCreateEditModal";
import { CategoryCreateEditModal } from "../components/products/CategoryCreateEditModal";
import { BundleCreateEditModal } from "../components/products/BundleCreateEditModal";

type MainTab = "products" | "categories" | "bundles";

export function Products() {
  const [activeTab, setActiveTab] = useState<MainTab>("products");
  const [loading, setLoading] = useState(true);

  // Data States
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [bundles, setBundles] = useState<Bundle[]>([]);

  // Selection States (for bulk actions, passing to lists)
  const [selectedIds, setSelectedIds] = useState<number[]>([]);

  // Modal States
  const [isProductModalOpen, setIsProductModalOpen] = useState(false);
  const [isCategoryModalOpen, setIsCategoryModalOpen] = useState(false);
  const [isBundleModalOpen, setIsBundleModalOpen] = useState(false);

  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [editingBundle, setEditingBundle] = useState<Bundle | null>(null);

  // Load Data
  const loadData = () => {
    setLoading(true);
    // Simulate network delay for "real app" feel
    setTimeout(() => {
      if (activeTab === "products") {
        setProducts(productService.getAll());
      } else if (activeTab === "categories") {
        setCategories(categoryService.getAll());
      } else if (activeTab === "bundles") {
        setBundles(bundleService.getAll());
      }
      setLoading(false);
    }, 300);
  };

  useEffect(() => {
    loadData();
    setSelectedIds([]); // Reset selection on tab change
  }, [activeTab]);

  // --- Product Handlers ---
  const handleCreateProduct = (data: any) => {
    productService.create(data);
    loadData();
  };
  const handleUpdateProduct = (data: any) => {
    if (editingProduct) {
      productService.update(editingProduct.id, data);
      loadData();
      setEditingProduct(null);
    }
  };
  const handleDeleteProduct = (id: number) => {
    if (window.confirm("Bạn có chắc chắn muốn xóa sản phẩm này?")) {
      productService.delete(id);
      loadData();
    }
  };
  const openCreateProductModal = () => {
    setEditingProduct(null);
    setIsProductModalOpen(true);
  };
  const openEditProductModal = (product: Product) => {
    setEditingProduct(product);
    setIsProductModalOpen(true);
  };

  // --- Category Handlers ---
  const handleCreateCategory = (data: any) => {
    categoryService.create(data);
    loadData();
  };
  const handleUpdateCategory = (data: any) => {
    if (editingCategory) {
      categoryService.update(editingCategory.id, data);
      loadData();
      setEditingCategory(null);
    }
  };
  const handleDeleteCategory = (id: number) => {
    if (window.confirm("Bạn có chắc chắn muốn xóa danh mục này?")) {
      categoryService.delete(id);
      loadData();
    }
  };
  const openCreateCategoryModal = () => {
    setEditingCategory(null);
    setIsCategoryModalOpen(true);
  };
  const openEditCategoryModal = (category: Category) => {
    setEditingCategory(category);
    setIsCategoryModalOpen(true);
  };

  // --- Bundle Handlers ---
  const handleCreateBundle = (data: any) => {
    bundleService.create(data);
    loadData();
  };
  const handleUpdateBundle = (data: any) => {
    if (editingBundle) {
      bundleService.update(editingBundle.id, data);
      loadData();
      setEditingBundle(null);
    }
  };
  const handleDeleteBundle = (id: number) => {
    if (window.confirm("Bạn có chắc chắn muốn xóa combo này?")) {
      bundleService.delete(id);
      loadData();
    }
  };
  const openCreateBundleModal = () => {
    setEditingBundle(null);
    setIsBundleModalOpen(true);
  };
  const openEditBundleModal = (bundle: Bundle) => {
    setEditingBundle(bundle);
    setIsBundleModalOpen(true);
  };

  // --- Common Handlers ---
  const handleSyncMeta = () => {
    alert("Đang đồng bộ với Meta Catalogs... (Tính năng giả lập)");
  };

  const handleToggleSelect = (id: number) => {
    if (selectedIds.includes(id)) {
      setSelectedIds(selectedIds.filter((sid) => sid !== id));
    } else {
      setSelectedIds([...selectedIds, id]);
    }
  };

  const handleToggleSelectAll = () => {
    // Determine current list length
    let currentLength = 0;
    if (activeTab === "products") currentLength = products.length;
    if (activeTab === "categories") currentLength = categories.length;
    if (activeTab === "bundles") currentLength = bundles.length;

    if (selectedIds.length === currentLength && currentLength > 0) {
      setSelectedIds([]);
    } else {
      if (activeTab === "products") setSelectedIds(products.map((p) => p.id));
      if (activeTab === "categories") setSelectedIds(categories.map((c) => c.id));
      if (activeTab === "bundles") setSelectedIds(bundles.map((b) => b.id));
    }
  };

  const getAddButtonText = () => {
    if (activeTab === "products") return "Thêm sản phẩm";
    if (activeTab === "categories") return "Thêm danh mục";
    if (activeTab === "bundles") return "Thêm combo";
    return "Thêm mới";
  };

  const handleAddClick = () => {
    if (activeTab === "products") openCreateProductModal();
    if (activeTab === "categories") openCreateCategoryModal();
    if (activeTab === "bundles") openCreateBundleModal();
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-text-primary">Sản phẩm</h1>
          <p className="text-sm text-text-secondary">
            Quản lý sản phẩm, danh mục và combo khuyến mãi
          </p>
        </div>
        <div className="flex items-center space-x-2">
          <Button variant="outline" onClick={handleSyncMeta}>
            <RefreshCw className="mr-2 h-4 w-4" />
            Đồng bộ Meta Catalogs
          </Button>
          <Button variant="outline">
            <Upload className="mr-2 h-4 w-4" />
            Nhập Excel
          </Button>
          <Button onClick={handleAddClick}>
            <Plus className="mr-2 h-4 w-4" />
            {getAddButtonText()}
          </Button>
        </div>
      </div>

      {/* Main Tabs */}
      <div className="border-b border-gray-200">
        <nav className="-mb-px flex space-x-8" aria-label="Tabs">
          <button
            onClick={() => setActiveTab("products")}
            className={`
              whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm
              ${
                activeTab === "products"
                  ? "border-blue-500 text-blue-600"
                  : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
              }
            `}
          >
            Danh sách sản phẩm
          </button>
          <button
            onClick={() => setActiveTab("categories")}
            className={`
              whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm
              ${
                activeTab === "categories"
                  ? "border-blue-500 text-blue-600"
                  : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
              }
            `}
          >
            Danh mục
          </button>
          <button
            onClick={() => setActiveTab("bundles")}
            className={`
              whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm
              ${
                activeTab === "bundles"
                  ? "border-blue-500 text-blue-600"
                  : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
              }
            `}
          >
            Combo khuyến mãi
          </button>
        </nav>
      </div>

      {/* Content Area */}
      <div>
        {activeTab === "products" && (
          <ProductList
            products={products}
            loading={loading}
            onEdit={openEditProductModal}
            onDelete={handleDeleteProduct}
            onRefresh={loadData}
          />
        )}
        {activeTab === "categories" && (
          <CategoryList
            categories={categories}
            loading={loading}
            onEdit={openEditCategoryModal}
            onDelete={handleDeleteCategory}
            selectedIds={selectedIds}
            onToggleSelect={handleToggleSelect}
            onToggleSelectAll={handleToggleSelectAll}
          />
        )}
        {activeTab === "bundles" && (
          <BundleList
            bundles={bundles}
            loading={loading}
            onEdit={openEditBundleModal}
            onDelete={handleDeleteBundle}
            selectedIds={selectedIds}
            onToggleSelect={handleToggleSelect}
            onToggleSelectAll={handleToggleSelectAll}
          />
        )}
      </div>

      {/* Modals */}
      <ProductCreateEditModal
        isOpen={isProductModalOpen}
        onClose={() => setIsProductModalOpen(false)}
        onSubmit={editingProduct ? handleUpdateProduct : handleCreateProduct}
        initialData={editingProduct}
      />
      <CategoryCreateEditModal
        isOpen={isCategoryModalOpen}
        onClose={() => setIsCategoryModalOpen(false)}
        onSubmit={editingCategory ? handleUpdateCategory : handleCreateCategory}
        initialData={editingCategory}
      />
      <BundleCreateEditModal
        isOpen={isBundleModalOpen}
        onClose={() => setIsBundleModalOpen(false)}
        onSubmit={editingBundle ? handleUpdateBundle : handleCreateBundle}
        initialData={editingBundle}
      />
    </div>
  );
}
