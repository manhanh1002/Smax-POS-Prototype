import { useState, useEffect } from "react";
import { X, Plus, Trash2 } from "lucide-react";
import { Button } from "../common/Button";
import { Input } from "../common/Input";
import { Bundle, BundleItem, Product } from "../../types";
import { productService } from "../../services/productService";
import { formatCurrency } from "../../lib/utils";

interface BundleCreateEditModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: any) => void;
  initialData?: Bundle | null;
}

export function BundleCreateEditModal({
  isOpen,
  onClose,
  onSubmit,
  initialData,
}: BundleCreateEditModalProps) {
  const [formData, setFormData] = useState<{
    name: string;
    sku: string;
    price: number;
    description: string;
    status: 'active' | 'inactive';
    items: BundleItem[];
  }>({
    name: "",
    sku: "",
    price: 0,
    description: "",
    status: 'active',
    items: [],
  });

  const [products, setProducts] = useState<Product[]>([]);
  const [selectedProductId, setSelectedProductId] = useState<number | "">("");

  useEffect(() => {
    // Load products for selection
    const allProducts = productService.getAll();
    setProducts(allProducts);
  }, [isOpen]);

  useEffect(() => {
    if (initialData) {
      setFormData({
        name: initialData.name,
        sku: initialData.sku,
        price: initialData.price,
        description: initialData.description || "",
        status: initialData.status,
        items: initialData.items,
      });
    } else {
      setFormData({
        name: "",
        sku: "",
        price: 0,
        description: "",
        status: 'active',
        items: [],
      });
    }
  }, [initialData, isOpen]);

  const handleAddItem = () => {
    if (!selectedProductId) return;
    const product = products.find((p) => p.id === Number(selectedProductId));
    if (!product) return;

    // Check if already added
    if (formData.items.find((item) => item.productId === product.id)) {
      alert("Sản phẩm này đã có trong combo");
      return;
    }

    const newItem: BundleItem = {
      productId: product.id,
      productName: product.name,
      quantity: 1,
    };

    setFormData((prev) => ({
      ...prev,
      items: [...prev.items, newItem],
    }));
    setSelectedProductId("");
  };

  const handleRemoveItem = (productId: number) => {
    setFormData((prev) => ({
      ...prev,
      items: prev.items.filter((item) => item.productId !== productId),
    }));
  };

  const handleQuantityChange = (productId: number, qty: number) => {
    if (qty < 1) return;
    setFormData((prev) => ({
      ...prev,
      items: prev.items.map((item) =>
        item.productId === productId ? { ...item, quantity: qty } : item
      ),
    }));
  };

  // Auto calculate price suggestion based on items
  const suggestPrice = () => {
    const total = formData.items.reduce((sum, item) => {
      const product = products.find((p) => p.id === item.productId);
      return sum + (product ? product.price * item.quantity : 0);
    }, 0);
    setFormData((prev) => ({ ...prev, price: total }));
  };

  const handleSubmit = () => {
    if (!formData.name || !formData.sku || formData.items.length === 0) return;
    onSubmit(formData);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 overflow-y-auto py-10">
      <div className="w-full max-w-2xl bg-white rounded-lg shadow-lg my-auto">
        <div className="flex items-center justify-between px-6 py-4 border-b">
          <h2 className="text-lg font-semibold">
            {initialData ? "Chỉnh sửa Combo" : "Thêm Combo mới"}
          </h2>
          <button onClick={onClose} className="text-gray-500 hover:text-gray-700">
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="p-6 space-y-6">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-700">
                Tên Combo <span className="text-red-500">*</span>
              </label>
              <Input
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder="Nhập tên combo"
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-700">
                Mã SKU <span className="text-red-500">*</span>
              </label>
              <Input
                value={formData.sku}
                onChange={(e) => setFormData({ ...formData, sku: e.target.value })}
                placeholder="VD: CB-SUMMER-01"
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-700">
              Sản phẩm trong combo <span className="text-red-500">*</span>
            </label>
            <div className="flex gap-2">
              <select
                className="flex h-10 w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/50"
                value={selectedProductId}
                onChange={(e) => setSelectedProductId(Number(e.target.value))}
              >
                <option value="">Chọn sản phẩm thêm vào combo...</option>
                {products.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} - {formatCurrency(p.price)}
                  </option>
                ))}
              </select>
              <Button onClick={handleAddItem} disabled={!selectedProductId} type="button">
                <Plus className="h-4 w-4" />
              </Button>
            </div>

            {/* Selected Items List */}
            <div className="border rounded-md mt-2 overflow-hidden">
              <table className="w-full text-sm">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-4 py-2 text-left">Sản phẩm</th>
                    <th className="px-4 py-2 text-center w-24">SL</th>
                    <th className="px-4 py-2 text-right">Đơn giá</th>
                    <th className="px-4 py-2 w-10"></th>
                  </tr>
                </thead>
                <tbody>
                  {formData.items.length === 0 ? (
                    <tr>
                      <td colSpan={4} className="px-4 py-4 text-center text-gray-500">
                        Chưa có sản phẩm nào
                      </td>
                    </tr>
                  ) : (
                    formData.items.map((item) => {
                      const product = products.find(p => p.id === item.productId);
                      return (
                        <tr key={item.productId} className="border-t">
                          <td className="px-4 py-2">{item.productName}</td>
                          <td className="px-4 py-2 text-center">
                            <input
                              type="number"
                              min="1"
                              className="w-16 text-center border rounded px-1 py-0.5"
                              value={item.quantity}
                              onChange={(e) =>
                                handleQuantityChange(item.productId, Number(e.target.value))
                              }
                            />
                          </td>
                          <td className="px-4 py-2 text-right text-gray-500">
                            {product ? formatCurrency(product.price) : "-"}
                          </td>
                          <td className="px-4 py-2 text-center">
                            <button
                              onClick={() => handleRemoveItem(item.productId)}
                              className="text-red-500 hover:text-red-700"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
                {formData.items.length > 0 && (
                   <tfoot className="bg-gray-50 font-medium">
                      <tr>
                        <td colSpan={2} className="px-4 py-2 text-right">Tổng giá trị thực:</td>
                        <td className="px-4 py-2 text-right">
                           {formatCurrency(formData.items.reduce((sum, item) => {
                              const product = products.find(p => p.id === item.productId);
                              return sum + (product ? product.price * item.quantity : 0);
                           }, 0))}
                        </td>
                        <td></td>
                      </tr>
                   </tfoot>
                )}
              </table>
            </div>
            {formData.items.length > 0 && (
                <div className="text-right">
                    <Button variant="ghost" size="sm" onClick={suggestPrice} className="text-blue-600 hover:text-blue-700 text-xs">
                        Áp dụng tổng giá trị làm giá bán
                    </Button>
                </div>
            )}
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-700">
                Giá bán Combo <span className="text-red-500">*</span>
              </label>
              <Input
                type="number"
                value={formData.price}
                onChange={(e) => setFormData({ ...formData, price: Number(e.target.value) })}
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-700">Trạng thái</label>
              <select
                className="flex h-10 w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/50"
                value={formData.status}
                onChange={(e) => setFormData({ ...formData, status: e.target.value as 'active' | 'inactive' })}
              >
                <option value="active">Đang bán</option>
                <option value="inactive">Ngừng bán</option>
              </select>
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-700">Mô tả</label>
            <textarea
              className="w-full min-h-[80px] rounded-md border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/50"
              value={formData.description}
              onChange={(e) =>
                setFormData({ ...formData, description: e.target.value })
              }
              placeholder="Nhập mô tả combo..."
            />
          </div>
        </div>

        <div className="px-6 py-4 border-t bg-gray-50 flex justify-between items-center">
          <Button variant="outline" onClick={onClose}>
            Hủy
          </Button>
          <Button
            onClick={handleSubmit}
            disabled={!formData.name || !formData.sku || formData.items.length === 0}
          >
            {initialData ? "Lưu thay đổi" : "Tạo Combo"}
          </Button>
        </div>
      </div>
    </div>
  );
}
