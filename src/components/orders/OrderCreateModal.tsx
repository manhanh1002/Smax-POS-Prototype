import { useState, useEffect, useMemo } from "react";
import { X, Plus, Trash2, Search, UserPlus, Truck, Tag, CreditCard, Clock, Globe, Store as StoreIcon, Package } from "lucide-react";
import { Button } from "../common/Button";
import { Input } from "../common/Input";
import { OrderItem, Product, Warehouse as WarehouseType, Promotion, Carrier, Customer, Bundle } from "../../types";
import { Employee, Store } from "../../types/settings";
import { formatCurrency } from "../../lib/utils";
import { productService } from "../../services/productService";
import { warehouseService } from "../../services/warehouseService";
import { promotionService } from "../../services/promotionService";
import { shippingService } from "../../services/shippingService";
import { customerService } from "../../services/customerService";
import { bundleService } from "../../services/bundleService";
import { settingsService } from "../../services/settingsService";
import { CustomerCreateModal } from "../customers/CustomerCreateModal";

interface OrderCreateModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (order: any) => void;
}

export function OrderCreateModal({ isOpen, onClose, onSubmit }: OrderCreateModalProps) {
  // --- Data Loading ---
  const [products, setProducts] = useState<Product[]>([]);
  const [warehouses, setWarehouses] = useState<WarehouseType[]>([]);
  const [promotions, setPromotions] = useState<Promotion[]>([]);
  const [carriers, setCarriers] = useState<Carrier[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  
  // Settings Data
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [stores, setStores] = useState<Store[]>([]);

  // --- Form State ---
  // Order Info
  const [createdAt, setCreatedAt] = useState<string>(new Date().toISOString().slice(0, 16)); // datetime-local format
  const [saleStaffId, setSaleStaffId] = useState<string>("");
  const [fulfillmentStaffId, setFulfillmentStaffId] = useState<string>("");
  const [tags, setTags] = useState<string[]>([]);
  const [tagInput, setTagInput] = useState("");

  // Channel & Warehouse
  const [channelType, setChannelType] = useState<'online' | 'in_store'>('online');
  const [channelPlatform, setChannelPlatform] = useState<string>("");
  const [channelSourceId, setChannelSourceId] = useState<string>("");

  // Customer
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);
  const [isCustomerCreateModalOpen, setIsCustomerCreateModalOpen] = useState(false);
  const [customerSearchTerm, setCustomerSearchTerm] = useState("");

  // Warehouse
  const [selectedWarehouseId, setSelectedWarehouseId] = useState<number>(1);

  // Products / Cart
  const [cartItems, setCartItems] = useState<OrderItem[]>([]);
  
  // Product Selection (Local)
  const [bundles, setBundles] = useState<Bundle[]>([]);
  const [productSearchTerm, setProductSearchTerm] = useState("");
  const [isProductDropdownOpen, setIsProductDropdownOpen] = useState(false);

  const [selectedProductId, setSelectedProductId] = useState<number | "">("");
  const [selectedBundleId, setSelectedBundleId] = useState<number | "">("");

  const [selectedVariantId, setSelectedVariantId] = useState<string>("");
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [selectedBundle, setSelectedBundle] = useState<Bundle | null>(null);
  const [selectedVariant, setSelectedVariant] = useState<any | null>(null);
  const [currentStock, setCurrentStock] = useState<number>(0);
  const [addQty, setAddQty] = useState<number>(1);

  // Fulfillment
  const [selectedCarrierId, setSelectedCarrierId] = useState<string>("");
  const [shippingFee, setShippingFee] = useState<number>(0);
  const [packageDimensions, setPackageDimensions] = useState({ length: 0, width: 0, height: 0 });
  
  const [selectedPromoCode, setSelectedPromoCode] = useState<string>("");
  const [paymentMethod, setPaymentMethod] = useState<string>("cod"); // cod, transfer, cash
  const [note, setNote] = useState("");

  // --- Effects ---
  useEffect(() => {
    if (isOpen) {
      setProducts(productService.getAll());
      setBundles(bundleService.getAll().filter(b => b.status === 'active'));
      setWarehouses(warehouseService.getAll());
      setPromotions(promotionService.getAll().filter(p => p.status === 'active'));
      setCarriers(shippingService.getCarriers().filter(c => c.status === 'connected'));
      setCustomers(customerService.getAll());
      
      setEmployees(settingsService.getEmployees());
      setStores(settingsService.getStores());

      // Defaults
      resetForm();
    }
  }, [isOpen]);

  // Warehouse Selection Logic based on Channel
  useEffect(() => {
    if (channelType === 'online') {
        // Online always uses Main Warehouse (ID 1)
        const mainWarehouse = warehouses.find(w => w.id === 1);
        if (mainWarehouse && selectedWarehouseId !== 1) {
            setSelectedWarehouseId(1);
        }
    } else if (channelType === 'in_store') {
        // In-store uses warehouse linked to store
        if (channelSourceId) { // channelSourceId holds Store ID here
            const store = stores.find(s => s.id === channelSourceId);
            if (store) {
                const whId = Number(store.warehouseId);
                if (!isNaN(whId) && whId !== selectedWarehouseId) {
                    setSelectedWarehouseId(whId);
                }
            }
        }
    }
  }, [channelType, channelSourceId, warehouses, stores]);

  // Product Selection Logic
  useEffect(() => {
    if (selectedProductId !== "") {
      const p = products.find(prod => prod.id === Number(selectedProductId));
      setSelectedProduct(p || null);
      setSelectedBundle(null);
      setSelectedVariantId("");
      setSelectedVariant(null);
      
      if (p) {
        if (!p.variants || p.variants.length === 0) {
            // Check stock in selected warehouse
            const stock = warehouseService.getStock(selectedWarehouseId, p.id);
            setCurrentStock(stock);
        } else {
            setCurrentStock(0);
        }
      }
    } else if (selectedBundleId !== "") {
      const b = bundles.find(bun => bun.id === Number(selectedBundleId));
      setSelectedBundle(b || null);
      setSelectedProduct(null);
      setSelectedVariantId("");
      setSelectedVariant(null);
      setCurrentStock(100); // Assume available for bundles
    } else {
      setSelectedProduct(null);
      setSelectedBundle(null);
      setSelectedVariant(null);
      setCurrentStock(0);
    }
  }, [selectedProductId, selectedBundleId, selectedWarehouseId, products, bundles]);

  useEffect(() => {
    if (selectedProduct && selectedVariantId) {
      const v = selectedProduct.variants?.find(v => v.id === selectedVariantId);
      setSelectedVariant(v || null);
      if (v) {
        const stock = warehouseService.getStock(selectedWarehouseId, selectedProduct.id, v.id);
        setCurrentStock(stock);
      }
    }
  }, [selectedVariantId, selectedProduct, selectedWarehouseId]);

  // --- Handlers ---

  const resetForm = () => {
      setCartItems([]);
      setSelectedCustomer(null);
      setIsCustomerCreateModalOpen(false);
      setCustomerSearchTerm("");
      
      setCreatedAt(new Date().toISOString().slice(0, 16));
      setSaleStaffId("");
      setFulfillmentStaffId("");
      setTags([]);
      setTagInput("");
      setChannelType('online');
      setChannelPlatform("");
      setChannelSourceId("");

      setSelectedProductId("");
      setSelectedBundleId("");
      setSelectedProduct(null);
      setSelectedBundle(null);
      setProductSearchTerm("");
      setIsProductDropdownOpen(false);
      
      setSelectedVariantId("");
      setAddQty(1);
      setSelectedCarrierId("");
      setShippingFee(0);
      setPackageDimensions({ length: 0, width: 0, height: 0 });
      setSelectedPromoCode("");
      setPaymentMethod("cod");
      setNote("");
  };

  // Tag Handlers
  const handleAddTag = () => {
      if (tagInput.trim() && !tags.includes(tagInput.trim())) {
          setTags([...tags, tagInput.trim()]);
          setTagInput("");
      }
  };

  const handleRemoveTag = (tag: string) => {
      setTags(tags.filter(t => t !== tag));
  };

  const handleAddToCart = () => {
      if (!selectedProduct && !selectedBundle) return;
      if (addQty <= 0) return;
      
      if (selectedProduct) {
          if (selectedProduct.variants && selectedProduct.variants.length > 0 && !selectedVariant) return;
          if (addQty > currentStock) {
              alert("Số lượng tồn kho không đủ!");
              return;
          }

          const price = selectedVariant ? selectedVariant.price : selectedProduct.price;
          const productName = selectedProduct.name + (selectedVariant ? ` - ${selectedVariant.name}` : "");
          
          // Check if exists
          const existingIdx = cartItems.findIndex(i => 
              !i.isBundle &&
              i.productId === selectedProduct.id && 
              (selectedVariant ? i.variantId === selectedVariant.id : !i.variantId)
          );

          if (existingIdx > -1) {
              const newItems = [...cartItems];
              newItems[existingIdx].quantity += addQty;
              setCartItems(newItems);
          } else {
              setCartItems([...cartItems, {
                  productId: selectedProduct.id,
                  variantId: selectedVariant?.id,
                  productName,
                  quantity: addQty,
                  price,
                  isBundle: false
              }]);
          }
      } else if (selectedBundle) {
          // Bundle logic
          const price = selectedBundle.price;
          const productName = selectedBundle.name;
          
          // Calculate original price for discount display
          const originalPrice = selectedBundle.items.reduce((sum, item) => {
             const p = products.find(prod => prod.id === item.productId);
             return sum + (p ? p.price : 0) * item.quantity;
          }, 0);

          const existingIdx = cartItems.findIndex(i => 
              i.isBundle && i.productId === selectedBundle.id
          );

          if (existingIdx > -1) {
              const newItems = [...cartItems];
              newItems[existingIdx].quantity += addQty;
              setCartItems(newItems);
          } else {
              // Prepare bundle components tracking
              const bundleComponents = selectedBundle.items.map(bi => {
                  const p = products.find(prod => prod.id === bi.productId);
                  return {
                      productId: bi.productId,
                      productName: p ? p.name : bi.productName,
                      quantity: bi.quantity,
                      variantId: "" // User must select if variants exist
                  };
              });

              setCartItems([...cartItems, {
                  productId: selectedBundle.id,
                  productName,
                  quantity: addQty,
                  price,
                  isBundle: true,
                  originalPrice,
                  bundleComponents
              }]);
          }
      }

      // Reset selection
      setAddQty(1);
  };

  const handleUpdateBundleComponentVariant = (cartIndex: number, componentIndex: number, variantId: string) => {
      const newItems = [...cartItems];
      const item = newItems[cartIndex];
      if (item.bundleComponents) {
          item.bundleComponents[componentIndex].variantId = variantId;
          setCartItems(newItems);
      }
  };

  const handleRemoveItem = (index: number) => {
      setCartItems(cartItems.filter((_, i) => i !== index));
  };

  const handleCarrierChange = (carrierId: string) => {
      setSelectedCarrierId(carrierId);
      // Mock shipping fee calculation
      if (carrierId) {
          setShippingFee(30000); // Fixed for demo
      } else {
          setShippingFee(0);
      }
  };

  // --- Calculations ---
  const effectiveSubtotal = cartItems.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const originalSubtotal = cartItems.reduce((sum, item) => sum + (item.originalPrice || item.price) * item.quantity, 0);
  const comboSavings = originalSubtotal - effectiveSubtotal;
  
  const promoDiscount = useMemo(() => {
      if (!selectedPromoCode) return 0;
      const promo = promotions.find(p => p.code === selectedPromoCode);
      if (!promo) return 0;
      
      if (promo.minOrderValue && effectiveSubtotal < promo.minOrderValue) return 0;

      if (promo.type === 'percentage') {
          return (effectiveSubtotal * promo.value) / 100;
      } else if (promo.type === 'fixed_amount') {
          return promo.value;
      } else if (promo.type === 'free_shipping') {
          return shippingFee; // Discount equals shipping fee
      }
      return 0;
  }, [selectedPromoCode, effectiveSubtotal, shippingFee, promotions]);

  const discountAmount = comboSavings + promoDiscount;
  const subtotal = originalSubtotal; // For display compatibility
  const totalAmount = Math.max(0, effectiveSubtotal + shippingFee - promoDiscount);

  const handleSubmit = () => {
      // Validate
      if (cartItems.length === 0) {
          alert("Vui lòng thêm sản phẩm vào đơn hàng");
          return;
      }
      
      // Check for missing bundle variants
      for (const item of cartItems) {
          if (item.isBundle && item.bundleComponents) {
              for (const comp of item.bundleComponents) {
                  const product = products.find(p => p.id === comp.productId);
                  if (product?.variants && product.variants.length > 0 && !comp.variantId) {
                      alert(`Vui lòng chọn biến thể cho sản phẩm "${comp.productName}" trong combo "${item.productName}"`);
                      return;
                  }
              }
          }
      }

      let finalCustomer = selectedCustomer;
      if (!finalCustomer) {
          alert("Vui lòng chọn hoặc tạo khách hàng");
          return;
      }

      // Build Order Object
      const orderData = {
          customerId: finalCustomer.id,
          customerName: finalCustomer.name,
          customerPhone: finalCustomer.phone,
          shippingAddress: finalCustomer.address || "Tại cửa hàng",
          items: cartItems,
          totalAmount,
          status: 'new',
          paymentStatus: 'pending', // Default
          // Additional fields to be handled by service
          warehouseId: selectedWarehouseId,
          carrierId: selectedCarrierId,
          shippingFee,
          discountAmount,
          promoCode: selectedPromoCode, // Pass promo code
          paymentMethod,
          note,
          
          // New Fields
          createdAt: new Date(createdAt).toISOString(),
          saleStaffId,
          fulfillmentStaffId,
          tags,
          channelType,
          channelPlatform: channelType === 'online' ? channelPlatform : undefined,
          channelSourceId,
          packageDimensions
      };

      onSubmit(orderData);
      onClose();
  };

  const filteredCustomers = useMemo(() => {
      if (!customerSearchTerm) return [];
      return customerService.search(customerSearchTerm);
  }, [customerSearchTerm, customers]);

  const filteredProductOptions = useMemo(() => {
      const term = productSearchTerm.toLowerCase();
      // Filter products by stock in selected warehouse
      const availableProductIds = new Set<number>();
      
      // Get stocks for current warehouse
      const warehouseStocks = warehouseService.getAllStocks()
          .filter(s => s.warehouseId === selectedWarehouseId && s.quantity > 0);
      
      warehouseStocks.forEach(s => availableProductIds.add(s.productId));

      const bundleOptions = bundles
        .filter(b => b.name.toLowerCase().includes(term) || b.sku.toLowerCase().includes(term))
        .map(b => ({ type: 'bundle' as const, data: b }));
        
      const prodOptions = products
        .filter(p => (p.name.toLowerCase().includes(term) || p.sku.toLowerCase().includes(term)) && availableProductIds.has(p.id))
        .map(p => ({ type: 'product' as const, data: p }));
        
      return [...bundleOptions, ...prodOptions];
  }, [productSearchTerm, bundles, products, selectedWarehouseId]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-6xl max-h-[90vh] overflow-hidden flex flex-col">
        {/* Header */}
        <div className="px-6 py-4 border-b flex items-center justify-between bg-gray-50">
          <div className="flex items-center gap-2">
              <Plus className="w-5 h-5 text-blue-600" />
              <h2 className="text-xl font-bold text-gray-800">Tạo đơn hàng mới</h2>
          </div>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
            <X className="w-6 h-6" />
          </button>
        </div>

        <div className="flex-1 overflow-hidden flex flex-col md:flex-row">
            {/* LEFT COLUMN: Customer & Products */}
            <div className="flex-1 overflow-y-auto p-6 border-r space-y-6">
                
                {/* 0. Order Info (New) */}
                <div className="bg-white border rounded-lg p-4 shadow-sm space-y-4">
                    <h3 className="font-semibold text-gray-700 flex items-center gap-2">
                        <Clock className="w-4 h-4" /> Thông tin tạo đơn
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                        <div>
                            <label className="text-xs font-medium text-gray-500 mb-1 block">Thời gian</label>
                            <Input 
                                type="datetime-local"
                                value={createdAt}
                                onChange={(e) => setCreatedAt(e.target.value)}
                            />
                        </div>
                        <div>
                            <label className="text-xs font-medium text-gray-500 mb-1 block">NV Bán hàng</label>
                            <select 
                                className="w-full text-sm border rounded-md px-3 py-2 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                                value={saleStaffId}
                                onChange={(e) => setSaleStaffId(e.target.value)}
                            >
                                <option value="">Chọn nhân viên</option>
                                {employees.filter(e => e.isSales).map(e => (
                                    <option key={e.id} value={e.id}>{e.name}</option>
                                ))}
                            </select>
                        </div>
                        <div>
                            <label className="text-xs font-medium text-gray-500 mb-1 block">NV Xử lý đơn</label>
                            <select 
                                className="w-full text-sm border rounded-md px-3 py-2 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                                value={fulfillmentStaffId}
                                onChange={(e) => setFulfillmentStaffId(e.target.value)}
                            >
                                <option value="">Chọn nhân viên</option>
                                {employees.filter(e => e.isFulfillment).map(e => (
                                    <option key={e.id} value={e.id}>{e.name}</option>
                                ))}
                            </select>
                        </div>
                    </div>
                    <div>
                        <label className="text-xs font-medium text-gray-500 mb-1 block">Tags</label>
                        <div className="flex items-center gap-2 mb-2">
                             <Input 
                                placeholder="Nhập tag và ấn Enter..."
                                value={tagInput}
                                onChange={(e) => setTagInput(e.target.value)}
                                onKeyDown={(e) => e.key === 'Enter' && handleAddTag()}
                            />
                            <Button type="button" variant="secondary" size="sm" onClick={handleAddTag}>
                                <Plus className="w-4 h-4" />
                            </Button>
                        </div>
                        <div className="flex flex-wrap gap-2">
                            {tags.map(tag => (
                                <span key={tag} className="inline-flex items-center px-2 py-1 rounded bg-blue-50 text-blue-700 text-xs">
                                    {tag}
                                    <button onClick={() => handleRemoveTag(tag)} className="ml-1 hover:text-red-500"><X className="w-3 h-3" /></button>
                                </span>
                            ))}
                        </div>
                    </div>
                </div>

                {/* 1. Channel & Warehouse Section */}
                <div className="bg-white border rounded-lg p-4 shadow-sm space-y-3">
                    <h3 className="font-semibold text-gray-700 flex items-center gap-2">
                        <StoreIcon className="w-4 h-4" /> Kênh bán & Kho
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        <div className="col-span-2 md:col-span-1">
                            <label className="text-xs font-medium text-gray-500 mb-1 block">Loại kênh bán</label>
                            <div className="flex bg-gray-100 p-1 rounded-md">
                                <button 
                                    className={`flex-1 flex items-center justify-center gap-2 py-1.5 text-sm font-medium rounded ${channelType === 'online' ? 'bg-white text-blue-600 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
                                    onClick={() => setChannelType('online')}
                                >
                                    <Globe className="w-3 h-3" /> Online
                                </button>
                                <button 
                                    className={`flex-1 flex items-center justify-center gap-2 py-1.5 text-sm font-medium rounded ${channelType === 'in_store' ? 'bg-white text-blue-600 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
                                    onClick={() => setChannelType('in_store')}
                                >
                                    <StoreIcon className="w-3 h-3" /> Tại quầy
                                </button>
                            </div>
                        </div>

                        <div>
                             <label className="text-xs font-medium text-gray-500 mb-1 block">Kho xuất hàng</label>
                             <select 
                                className="w-full text-sm border rounded-md px-3 py-2 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                                value={selectedWarehouseId}
                                onChange={(e) => setSelectedWarehouseId(Number(e.target.value))}
                            >
                                {warehouses.map(w => (
                                    <option key={w.id} value={w.id}>{w.name}</option>
                                ))}
                            </select>
                        </div>

                        {channelType === 'online' ? (
                            <div className="col-span-2">
                                <label className="text-xs font-medium text-gray-500 mb-1 block">Nền tảng / Sàn</label>
                                <div className="flex flex-wrap gap-2">
                                    {['Facebook', 'Instagram', 'Zalo', 'Website', 'Shopee', 'Lazada', 'Tiktok'].map(platform => (
                                        <button 
                                            key={platform}
                                            onClick={() => setChannelPlatform(platform)}
                                            className={`px-3 py-1.5 rounded text-sm border ${channelPlatform === platform ? 'bg-blue-50 border-blue-200 text-blue-700 font-medium' : 'bg-white border-gray-200 text-gray-600 hover:border-gray-300'}`}
                                        >
                                            {platform}
                                        </button>
                                    ))}
                                </div>
                            </div>
                        ) : (
                            <div className="col-span-2">
                                 <label className="text-xs font-medium text-gray-500 mb-1 block">Cửa hàng</label>
                                 <select 
                                    className="w-full text-sm border rounded-md px-3 py-2 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                                    value={channelSourceId}
                                    onChange={(e) => setChannelSourceId(e.target.value)}
                                >
                                    <option value="">Chọn cửa hàng</option>
                                    {stores.map(s => (
                                        <option key={s.id} value={s.id}>{s.name}</option>
                                    ))}
                                </select>
                            </div>
                        )}
                    </div>
                </div>

                {/* 2. Customer Section */}
                <div className="bg-white border rounded-lg p-4 shadow-sm">
                    <h3 className="font-semibold text-gray-700 mb-3 flex items-center gap-2">
                        <UserPlus className="w-4 h-4" /> Thông tin khách hàng
                    </h3>
                    
                    <div className="space-y-3">
                        <div className="relative">
                            <Search className="absolute left-3 top-2.5 h-4 w-4 text-gray-400" />
                            <Input 
                                placeholder="Tìm kiếm khách hàng (Tên, SĐT)..." 
                                className="pl-9"
                                value={customerSearchTerm}
                                onChange={(e) => setCustomerSearchTerm(e.target.value)}
                            />
                            {customerSearchTerm && !selectedCustomer && (
                                <div className="absolute z-10 w-full bg-white border rounded-md shadow-lg mt-1 max-h-40 overflow-y-auto">
                                    {filteredCustomers.length > 0 ? (
                                        filteredCustomers.map(c => (
                                            <div 
                                                key={c.id} 
                                                className="p-2 hover:bg-gray-100 cursor-pointer text-sm"
                                                onClick={() => {
                                                    setSelectedCustomer(c);
                                                    setCustomerSearchTerm("");
                                                }}
                                            >
                                                <div className="font-medium">{c.name}</div>
                                                <div className="text-xs text-gray-500">{c.phone}</div>
                                            </div>
                                        ))
                                    ) : (
                                        <div className="p-2 text-sm text-gray-500">Không tìm thấy</div>
                                    )}
                                </div>
                            )}
                        </div>

                        {selectedCustomer ? (
                            <div className="p-3 bg-blue-50 rounded-md border border-blue-100 relative">
                                <button onClick={() => setSelectedCustomer(null)} className="absolute top-2 right-2 text-gray-400 hover:text-red-500">
                                    <X className="w-4 h-4" />
                                </button>
                                <p className="font-medium text-blue-800">{selectedCustomer.name}</p>
                                <p className="text-sm text-blue-600">{selectedCustomer.phone}</p>
                                <p className="text-sm text-gray-600">{selectedCustomer.address}</p>
                            </div>
                        ) : (
                            <div className="text-center">
                                <span className="text-sm text-gray-500">hoặc </span>
                                <button 
                                    onClick={() => setIsCustomerCreateModalOpen(true)}
                                    className="text-sm text-blue-600 font-medium hover:underline"
                                >
                                    Tạo khách hàng mới
                                </button>
                            </div>
                        )}
                    </div>
                </div>

                {/* 3. Product Selection */}
                <div className="bg-white border rounded-lg p-4 shadow-sm space-y-4">
                    <div className="flex items-center justify-between">
                        <h3 className="font-semibold text-gray-700 flex items-center gap-2">
                            <Package className="w-4 h-4" /> Chọn sản phẩm
                        </h3>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        <div className="col-span-2 md:col-span-1 relative">
                            <label className="text-xs font-medium text-gray-500 mb-1 block">Sản phẩm / Combo</label>
                            <div className="relative">
                                <Search className="absolute left-3 top-2.5 h-4 w-4 text-gray-400" />
                                <Input
                                    placeholder="Tìm sản phẩm hoặc combo..."
                                    className="pl-9"
                                    value={selectedProduct ? selectedProduct.name : (selectedBundle ? selectedBundle.name : productSearchTerm)}
                                    onChange={(e) => {
                                        setProductSearchTerm(e.target.value);
                                        setSelectedProduct(null);
                                        setSelectedBundle(null);
                                        setSelectedProductId("");
                                        setSelectedBundleId("");
                                        setIsProductDropdownOpen(true);
                                    }}
                                    onFocus={() => setIsProductDropdownOpen(true)}
                                />
                                {isProductDropdownOpen && (
                                    <div className="absolute z-20 w-full bg-white border rounded-md shadow-lg mt-1 max-h-60 overflow-y-auto">
                                        {filteredProductOptions.length > 0 ? (
                                            filteredProductOptions.map((opt) => (
                                                <div 
                                                    key={`${opt.type}-${opt.data.id}`}
                                                    className="p-2 hover:bg-gray-100 cursor-pointer text-sm border-b last:border-0"
                                                    onClick={() => {
                                                        if (opt.type === 'bundle') {
                                                            setSelectedBundleId(opt.data.id);
                                                            setSelectedProductId("");
                                                            setProductSearchTerm(""); 
                                                        } else {
                                                            setSelectedProductId(opt.data.id);
                                                            setSelectedBundleId("");
                                                            setProductSearchTerm("");
                                                        }
                                                        setIsProductDropdownOpen(false);
                                                    }}
                                                >
                                                    <div className="font-medium flex items-center justify-between">
                                                        <span>
                                                            {opt.type === 'bundle' && <span className="bg-purple-100 text-purple-800 text-[10px] px-1 rounded mr-2">COMBO</span>}
                                                            {opt.data.name}
                                                        </span>
                                                        <span className="font-bold text-blue-600">{formatCurrency(opt.data.price)}</span>
                                                    </div>
                                                    <div className="text-xs text-gray-500">SKU: {opt.data.sku} | Tồn: {opt.type === 'product' ? (opt.data as Product).stock : '∞'}</div>
                                                </div>
                                            ))
                                        ) : (
                                            <div className="p-2 text-sm text-gray-500">Không tìm thấy sản phẩm</div>
                                        )}
                                    </div>
                                )}
                            </div>
                            {isProductDropdownOpen && (
                                <div className="fixed inset-0 z-10" onClick={() => setIsProductDropdownOpen(false)}></div>
                            )}
                        </div>
                        
                        {selectedProduct && selectedProduct.variants && selectedProduct.variants.length > 0 && (
                            <div className="col-span-2 md:col-span-1">
                                <label className="text-xs font-medium text-gray-500 mb-1 block">Biến thể</label>
                                <select 
                                    className="w-full border rounded-md h-10 px-3 text-sm"
                                    value={selectedVariantId}
                                    onChange={(e) => setSelectedVariantId(e.target.value)}
                                >
                                    <option value="">-- Chọn biến thể --</option>
                                    {selectedProduct.variants.map(v => (
                                        <option key={v.id} value={v.id}>{v.name}</option>
                                    ))}
                                </select>
                            </div>
                        )}
                        
                        <div className="col-span-2 flex items-end gap-3">
                             <div className="w-24">
                                <label className="text-xs font-medium text-gray-500 mb-1 block">SL</label>
                                <Input 
                                    type="number" 
                                    min="1" 
                                    value={addQty} 
                                    onChange={(e) => setAddQty(Number(e.target.value))} 
                                />
                             </div>
                             <div className="flex-1 pb-2 text-sm text-gray-600">
                                {selectedProduct ? (
                                    <>Giá: <span className="font-bold text-blue-600">
                                        {formatCurrency(selectedVariant ? selectedVariant.price : selectedProduct.price)}
                                    </span> | Tồn: <span className={`font-bold ${currentStock > 0 ? 'text-green-600' : 'text-red-600'}`}>{currentStock}</span></>
                                ) : selectedBundle ? (
                                    <>Giá: <span className="font-bold text-blue-600">
                                        {formatCurrency(selectedBundle.price)}
                                    </span> | Tồn: <span className="font-bold text-green-600">Sẵn sàng</span></>
                                ) : (
                                    <span>&nbsp;</span>
                                )}
                             </div>
                             <Button onClick={handleAddToCart} disabled={(!selectedProduct && !selectedBundle) || (selectedProduct && currentStock <= 0) || (selectedProduct && selectedProduct.variants && selectedProduct.variants.length > 0 && !selectedVariant)}>
                                <Plus className="w-4 h-4 mr-1" /> Thêm
                             </Button>
                        </div>
                    </div>

                    {/* Cart List */}
                    <div className="mt-4 border rounded-md overflow-hidden">
                        <table className="w-full text-sm">
                            <thead className="bg-gray-100">
                                <tr>
                                    <th className="px-3 py-2 text-left">Sản phẩm</th>
                                    <th className="px-3 py-2 text-center">SL</th>
                                    <th className="px-3 py-2 text-right">Thành tiền</th>
                                    <th className="px-3 py-2 w-10"></th>
                                </tr>
                            </thead>
                            <tbody className="divide-y">
                                {cartItems.map((item, idx) => (
                                    <>
                                        <tr key={`${idx}-main`} className={item.isBundle ? "bg-blue-50/50" : "hover:bg-gray-50"}>
                                            <td className="px-3 py-2">
                                                <div className="font-medium flex items-center">
                                                    {item.isBundle && <span className="bg-purple-100 text-purple-800 text-[10px] px-1 rounded mr-2">COMBO</span>}
                                                    {item.productName}
                                                </div>
                                            </td>
                                            <td className="px-3 py-2 text-center">{item.quantity}</td>
                                            <td className="px-3 py-2 text-right">{formatCurrency(item.price * item.quantity)}</td>
                                            <td className="px-3 py-2 text-center">
                                                <button onClick={() => handleRemoveItem(idx)} className="text-red-500 hover:text-red-700">
                                                    <Trash2 className="w-4 h-4" />
                                                </button>
                                            </td>
                                        </tr>
                                        {item.isBundle && item.bundleComponents && item.bundleComponents.map((comp, cIdx) => {
                                             const product = products.find(p => p.id === comp.productId);
                                             const hasVariants = product?.variants && product.variants.length > 0;
                                             
                                             return (
                                                 <tr key={`${idx}-sub-${cIdx}`} className="bg-gray-50 border-b-0">
                                                     <td className="px-3 py-1 pl-8" colSpan={3}>
                                                         <div className="flex items-center gap-3 text-sm text-gray-600">
                                                             <span className="w-4 h-4 border-l-2 border-b-2 border-gray-300 rounded-bl-md inline-block -mt-2"></span>
                                                             <span>{comp.quantity}x {comp.productName}</span>
                                                             {hasVariants && (
                                                                 <select 
                                                                     className={`border rounded px-2 py-1 text-xs outline-none ${!comp.variantId ? 'border-red-400 bg-red-50 ring-1 ring-red-200' : 'border-gray-300'}`}
                                                                     value={comp.variantId || ""}
                                                                     onChange={(e) => handleUpdateBundleComponentVariant(idx, cIdx, e.target.value)}
                                                                     required
                                                                 >
                                                                     <option value="">-- Chọn biến thể --</option>
                                                                     {product?.variants?.map(v => (
                                                                         <option key={v.id} value={v.id}>
                                                                            {v.name} ({v.options.join(", ")})
                                                                         </option>
                                                                     ))}
                                                                 </select>
                                                             )}
                                                         </div>
                                                     </td>
                                                     <td></td>
                                                 </tr>
                                             );
                                        })}
                                    </>
                                ))}
                                {cartItems.length === 0 && (
                                    <tr>
                                        <td colSpan={4} className="px-3 py-8 text-center text-gray-500 italic">Chưa có sản phẩm</td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>

            {/* RIGHT COLUMN: Fulfillment & Totals */}
            <div className="w-full md:w-1/3 bg-gray-50 p-6 border-l overflow-y-auto space-y-6">
                
                {/* Shipping */}
                <div className="bg-white p-4 rounded-lg shadow-sm space-y-3">
                     <h3 className="font-semibold text-gray-700 flex items-center gap-2">
                        <Truck className="w-4 h-4" /> Vận chuyển
                    </h3>
                    
                    <div className="space-y-3">
                        <div>
                             <label className="text-xs font-medium text-gray-500 mb-1 block">Đơn vị vận chuyển</label>
                             <select 
                                className="w-full text-sm border rounded px-3 py-2"
                                value={selectedCarrierId}
                                onChange={(e) => handleCarrierChange(e.target.value)}
                             >
                                 <option value="">Chọn đơn vị vận chuyển</option>
                                 {carriers.map(c => (
                                     <option key={c.id} value={c.id}>{c.name}</option>
                                 ))}
                             </select>
                        </div>
                        
                        <div className="grid grid-cols-3 gap-2">
                            <div className="col-span-3">
                                <label className="text-xs font-medium text-gray-500 mb-1 block">Kích thước (D x R x C) cm</label>
                            </div>
                            <Input 
                                placeholder="Dài"
                                type="number"
                                value={packageDimensions.length || ''}
                                onChange={(e) => setPackageDimensions({...packageDimensions, length: Number(e.target.value)})}
                            />
                            <Input 
                                placeholder="Rộng"
                                type="number"
                                value={packageDimensions.width || ''}
                                onChange={(e) => setPackageDimensions({...packageDimensions, width: Number(e.target.value)})}
                            />
                            <Input 
                                placeholder="Cao"
                                type="number"
                                value={packageDimensions.height || ''}
                                onChange={(e) => setPackageDimensions({...packageDimensions, height: Number(e.target.value)})}
                            />
                        </div>

                        <div>
                            <label className="text-xs font-medium text-gray-500 mb-1 block">Phí ship (VNĐ)</label>
                            <Input 
                                type="number"
                                value={shippingFee}
                                onChange={(e) => setShippingFee(Number(e.target.value))}
                                className="text-right font-medium"
                            />
                        </div>
                    </div>
                </div>

                {/* Promotion */}
                <div className="bg-white p-4 rounded-lg shadow-sm space-y-3">
                     <h3 className="font-semibold text-gray-700 flex items-center gap-2">
                        <Tag className="w-4 h-4" /> Khuyến mãi
                    </h3>
                    <select 
                        className="w-full border rounded-md h-10 px-3 text-sm"
                        value={selectedPromoCode}
                        onChange={(e) => setSelectedPromoCode(e.target.value)}
                    >
                        <option value="">-- Chọn mã giảm giá --</option>
                        {promotions.map(p => (
                            <option key={p.id} value={p.code}>{p.code} - {p.title}</option>
                        ))}
                    </select>
                </div>

                {/* Payment */}
                <div className="bg-white p-4 rounded-lg shadow-sm space-y-3">
                     <h3 className="font-semibold text-gray-700 flex items-center gap-2">
                        <CreditCard className="w-4 h-4" /> Thanh toán
                    </h3>
                    <div className="flex flex-col gap-2">
                        <label className="flex items-center gap-2 text-sm cursor-pointer">
                            <input type="radio" name="payment" value="cod" checked={paymentMethod === 'cod'} onChange={() => setPaymentMethod('cod')} />
                            Thu hộ (COD)
                        </label>
                        <label className="flex items-center gap-2 text-sm cursor-pointer">
                            <input type="radio" name="payment" value="transfer" checked={paymentMethod === 'transfer'} onChange={() => setPaymentMethod('transfer')} />
                            Chuyển khoản ngân hàng
                        </label>
                        <label className="flex items-center gap-2 text-sm cursor-pointer">
                            <input type="radio" name="payment" value="cash" checked={paymentMethod === 'cash'} onChange={() => setPaymentMethod('cash')} />
                            Tiền mặt
                        </label>
                    </div>
                </div>

                 {/* Note */}
                 <div className="bg-white p-4 rounded-lg shadow-sm space-y-2">
                     <h3 className="font-semibold text-gray-700 text-sm">Ghi chú đơn hàng</h3>
                     <textarea 
                        className="w-full border rounded-md p-2 text-sm h-20 resize-none"
                        placeholder="Ghi chú cho vận đơn/kho..."
                        value={note}
                        onChange={(e) => setNote(e.target.value)}
                     />
                 </div>

                {/* Summary */}
                <div className="bg-white p-4 rounded-lg shadow-sm space-y-3 border-t-4 border-t-blue-500">
                    <div className="flex justify-between text-sm">
                        <span className="text-gray-600">Tạm tính:</span>
                        <span className="font-medium">{formatCurrency(subtotal)}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                        <span className="text-gray-600">Vận chuyển:</span>
                        <span className="font-medium">{formatCurrency(shippingFee)}</span>
                    </div>
                    <div className="flex justify-between text-sm text-green-600">
                        <span>Giảm giá:</span>
                        <span>-{formatCurrency(discountAmount)}</span>
                    </div>
                    <div className="pt-3 border-t flex justify-between items-end">
                        <span className="font-bold text-gray-800">Tổng cộng:</span>
                        <span className="text-xl font-bold text-blue-600">{formatCurrency(totalAmount)}</span>
                    </div>
                </div>

                <Button className="w-full py-3 text-lg" onClick={handleSubmit}>
                    Tạo đơn hàng
                </Button>
            </div>
        </div>
      </div>

      <CustomerCreateModal 
        isOpen={isCustomerCreateModalOpen}
        onClose={() => setIsCustomerCreateModalOpen(false)}
        onSuccess={(customer) => {
            setCustomers(customerService.getAll());
            if (customer) {
                setSelectedCustomer(customer);
            }
        }}
      />
    </div>
  );
}
