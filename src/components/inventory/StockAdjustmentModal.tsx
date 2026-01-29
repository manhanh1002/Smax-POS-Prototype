import { useState, useEffect } from "react";
import { X } from "lucide-react";
import { Button } from "../common/Button";
import { Input } from "../common/Input";
import { Product } from "../../types";
import { productService } from "../../services/productService";

interface StockAdjustmentModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: any) => void;
}

type Mode = "import" | "adjustment";

export function StockAdjustmentModal({
  isOpen,
  onClose,
  onSubmit,
}: StockAdjustmentModalProps) {
  const [mode, setMode] = useState<Mode>("import");
  const [products, setProducts] = useState<Product[]>([]);
  
  // Selection state
  const [selectedProductId, setSelectedProductId] = useState<number | "">("");
  const [selectedVariantId, setSelectedVariantId] = useState<string>("");

  // Derived state
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [selectedVariant, setSelectedVariant] = useState<any | null>(null);

  // Form States
  const [quantity, setQuantity] = useState<number>(0); // For import
  const [actualStock, setActualStock] = useState<number>(0); // For adjustment
  const [costPrice, setCostPrice] = useState<number>(0);
  const [reason, setReason] = useState("");

  useEffect(() => {
    if (isOpen) {
      setProducts(productService.getAll());
      // Reset form
      setSelectedProductId("");
      setSelectedVariantId("");
      setSelectedProduct(null);
      setSelectedVariant(null);
      setQuantity(0);
      setActualStock(0);
      setCostPrice(0);
      setReason("");
      setMode("import");
    }
  }, [isOpen]);

  // Handle Product Selection
  useEffect(() => {
    if (selectedProductId !== "") {
      const p = products.find(prod => prod.id === Number(selectedProductId));
      setSelectedProduct(p || null);
      
      // Reset variant when product changes
      setSelectedVariantId("");
      setSelectedVariant(null);

      if (p) {
        // If product has no variants, set stock/price immediately
        if (!p.variants || p.variants.length === 0) {
          setActualStock(p.stock);
          setCostPrice(p.costPrice || p.price * 0.7);
        } else {
           // Wait for variant selection
           setActualStock(0);
           setCostPrice(0);
        }
      }
    } else {
      setSelectedProduct(null);
      setSelectedVariant(null);
      setActualStock(0);
      setCostPrice(0);
    }
  }, [selectedProductId, products]);

  // Handle Variant Selection
  useEffect(() => {
    if (selectedProduct && selectedVariantId) {
      const v = selectedProduct.variants?.find(v => v.id === selectedVariantId);
      setSelectedVariant(v || null);
      
      if (v) {
        setActualStock(v.stock);
        setCostPrice(v.costPrice || v.price * 0.7);
      }
    } else {
      setSelectedVariant(null);
      // If product has variants but none selected, we clear stock display
      // If product has NO variants, logic is handled in product effect
      if (selectedProduct && selectedProduct.variants && selectedProduct.variants.length > 0) {
          setActualStock(0);
          setCostPrice(0);
      }
    }
  }, [selectedVariantId, selectedProduct]);

  const handleSubmit = () => {
    if (!selectedProduct) return;
    // If product has variants, variant must be selected
    if (selectedProduct.variants && selectedProduct.variants.length > 0 && !selectedVariant) return;

    const currentStock = selectedVariant ? selectedVariant.stock : selectedProduct.stock;
    const variantId = selectedVariant ? selectedVariant.id : undefined;

    if (mode === "import") {
      if (quantity <= 0) return;
      onSubmit({
        productId: selectedProduct.id,
        variantId,
        type: "import",
        quantityChange: quantity,
        costPrice: costPrice,
        reason: reason || "Nhập hàng",
      });
    } else {
      // Adjustment
      const diff = actualStock - currentStock;
      if (diff === 0) return;
      onSubmit({
        productId: selectedProduct.id,
        variantId,
        type: "adjustment",
        quantityChange: diff, // Can be negative
        reason: reason || "Kiểm kho",
      });
    }
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
      <div className="w-full max-w-lg bg-white rounded-lg shadow-lg">
        <div className="flex items-center justify-between px-6 py-4 border-b">
          <h2 className="text-lg font-semibold">Điều chỉnh kho hàng</h2>
          <button onClick={onClose} className="text-gray-500 hover:text-gray-700">
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="p-6 space-y-6">
          {/* Mode Switcher */}
          <div className="flex p-1 bg-gray-100 rounded-lg">
            <button
              className={`flex-1 py-2 text-sm font-medium rounded-md transition-colors ${
                mode === "import"
                  ? "bg-white shadow text-primary"
                  : "text-gray-500 hover:text-gray-700"
              }`}
              onClick={() => setMode("import")}
            >
              Nhập hàng
            </button>
            <button
              className={`flex-1 py-2 text-sm font-medium rounded-md transition-colors ${
                mode === "adjustment"
                  ? "bg-white shadow text-primary"
                  : "text-gray-500 hover:text-gray-700"
              }`}
              onClick={() => setMode("adjustment")}
            >
              Kiểm kho
            </button>
          </div>

          {/* Product Selection */}
          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-700">
              Chọn sản phẩm <span className="text-red-500">*</span>
            </label>
            <select
              className="flex h-10 w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/50"
              value={selectedProductId}
              onChange={(e) => setSelectedProductId(e.target.value ? Number(e.target.value) : "")}
            >
              <option value="">-- Chọn sản phẩm --</option>
              {products.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name} (SKU: {p.sku})
                </option>
              ))}
            </select>
          </div>

          {/* Variant Selection (Conditional) */}
          {selectedProduct && selectedProduct.variants && selectedProduct.variants.length > 0 && (
            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-700">
                Chọn biến thể <span className="text-red-500">*</span>
              </label>
              <select
                className="flex h-10 w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/50"
                value={selectedVariantId}
                onChange={(e) => setSelectedVariantId(e.target.value)}
              >
                <option value="">-- Chọn biến thể --</option>
                {selectedProduct.variants.map((v: any) => (
                  <option key={v.id} value={v.id}>
                    {v.name} (SKU: {v.sku}) - Tồn: {v.stock}
                  </option>
                ))}
              </select>
            </div>
          )}

          {selectedProduct && (
            <div className="p-4 bg-blue-50 rounded-md text-sm text-blue-700">
               <p>
                  Tồn kho hiện tại: <span className="font-bold">
                    {selectedProduct.variants && selectedProduct.variants.length > 0 
                      ? (selectedVariant ? selectedVariant.stock : "---")
                      : selectedProduct.stock}
                  </span>
               </p>
            </div>
          )}

          {/* Dynamic Fields based on Mode */}
          {mode === "import" ? (
            <>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-700">
                    Số lượng nhập <span className="text-red-500">*</span>
                  </label>
                  <Input
                    type="number"
                    min="1"
                    value={quantity}
                    onChange={(e) => setQuantity(Number(e.target.value))}
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-700">
                    Giá vốn đơn vị
                  </label>
                  <Input
                    type="number"
                    value={costPrice}
                    onChange={(e) => setCostPrice(Number(e.target.value))}
                  />
                </div>
              </div>
            </>
          ) : (
            <>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-700">
                    Thực tế kiểm đếm <span className="text-red-500">*</span>
                  </label>
                  <Input
                    type="number"
                    min="0"
                    value={actualStock}
                    onChange={(e) => setActualStock(Number(e.target.value))}
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-700">
                    Chênh lệch
                  </label>
                  <div className={`flex h-10 w-full items-center rounded-md border px-3 text-sm font-medium ${
                     (actualStock - ((selectedVariant ? selectedVariant.stock : selectedProduct?.stock) || 0)) < 0 ? "text-red-600 bg-red-50 border-red-200" : 
                     (actualStock - ((selectedVariant ? selectedVariant.stock : selectedProduct?.stock) || 0)) > 0 ? "text-green-600 bg-green-50 border-green-200" : 
                     "bg-gray-50 text-gray-500"
                  }`}>
                    {selectedProduct ? 
                        (selectedProduct.variants && selectedProduct.variants.length > 0 && !selectedVariant 
                            ? 0 
                            : (actualStock - (selectedVariant ? selectedVariant.stock : selectedProduct.stock) > 0 ? "+" : "") + (actualStock - (selectedVariant ? selectedVariant.stock : selectedProduct.stock))) 
                        : 0}
                  </div>
                </div>
              </div>
            </>
          )}

          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-700">
              Lý do / Ghi chú
            </label>
            <Input
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder={mode === 'import' ? "Nhập hàng từ NCC..." : "Hư hỏng, mất mát..."}
            />
          </div>
        </div>

        <div className="px-6 py-4 border-t bg-gray-50 flex justify-between items-center">
          <Button variant="outline" onClick={onClose}>
            Hủy
          </Button>
          <Button
            onClick={handleSubmit}
            disabled={!selectedProductId || (selectedProduct?.variants && selectedProduct.variants.length > 0 && !selectedVariantId) || (mode === 'import' && quantity <= 0)}
          >
            {mode === "import" ? "Xác nhận nhập" : "Cân bằng kho"}
          </Button>
        </div>
      </div>
    </div>
  );
}
