import { useState, useEffect } from "react";
import { X, Plus, Trash, Image as ImageIcon, Video, Package, Info, Upload } from "lucide-react";
import { Button } from "../common/Button";
import { Input } from "../common/Input";
import { Product, ProductAttribute, ProductVariant } from "../../types";
import { v4 as uuidv4 } from 'uuid';

interface ProductCreateEditModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (product: any) => void;
  initialData?: Product | null;
}

type Tab = 'info' | 'media' | 'variants';

export function ProductCreateEditModal({ isOpen, onClose, onSubmit, initialData }: ProductCreateEditModalProps) {
  const [activeTab, setActiveTab] = useState<Tab>('info');
  const [formData, setFormData] = useState<Partial<Product>>({
    name: "",
    sku: "",
    price: 0,
    costPrice: 0,
    stock: 0,
    category: "",
    status: "active",
    description: "",
    hasVariants: false,
    variantType: "regular",
    attributes: [],
    variants: [],
    images: [],
    video: ""
  });

  // State for variant generation
  const [attributes, setAttributes] = useState<ProductAttribute[]>([]);
  
  useEffect(() => {
    if (initialData) {
      setFormData({
        ...initialData,
        price: Number(initialData.price),
        costPrice: Number(initialData.costPrice || 0),
        stock: Number(initialData.stock),
      });
      setAttributes(initialData.attributes || []);
    } else {
      resetForm();
    }
  }, [initialData, isOpen]);

  const resetForm = () => {
    setFormData({
      name: "",
      sku: "",
      price: 0,
      costPrice: 0,
      stock: 0,
      category: "",
      status: "active",
      description: "",
      hasVariants: false,
      variantType: "regular",
      attributes: [],
      variants: [],
      images: [],
      video: ""
    });
    setAttributes([]);
    setActiveTab('info');
  };

  const handleChange = (field: keyof Product, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  // --- Variant Logic ---

  const addAttribute = () => {
    setAttributes([...attributes, { id: uuidv4(), name: "", values: [] }]);
  };

  const updateAttributeName = (index: number, name: string) => {
    const newAttrs = [...attributes];
    newAttrs[index].name = name;
    setAttributes(newAttrs);
    generateVariants(newAttrs);
  };

  const addAttributeValue = (index: number, value: string) => {
    if (!value.trim()) return;
    const newAttrs = [...attributes];
    if (!newAttrs[index].values.includes(value)) {
      newAttrs[index].values.push(value);
      setAttributes(newAttrs);
      generateVariants(newAttrs);
    }
  };

  const removeAttributeValue = (attrIndex: number, valIndex: number) => {
    const newAttrs = [...attributes];
    newAttrs[attrIndex].values.splice(valIndex, 1);
    setAttributes(newAttrs);
    generateVariants(newAttrs);
  };

  const removeAttribute = (index: number) => {
    const newAttrs = [...attributes];
    newAttrs.splice(index, 1);
    setAttributes(newAttrs);
    generateVariants(newAttrs);
  };

  const generateVariants = (attrs: ProductAttribute[]) => {
    // Cartesian product to generate variants
    if (attrs.length === 0 || attrs.some(a => a.values.length === 0)) {
      setFormData(prev => ({ ...prev, variants: [] }));
      return;
    }

    // @ts-ignore
    const cartesian = (...a: any[][]) => a.reduce((a, b) => a.flatMap(d => b.map(e => [d, e].flat())));
    
    // attrs[0].values, attrs[1].values, ...
    const valueArrays = attrs.map(a => a.values);
    
    // If only one attribute, cartesian logic above might need adjustment or simpler handling
    let combinations: string[][] = [];
    if (valueArrays.length === 1) {
      combinations = valueArrays[0].map(v => [v]);
    } else {
      // @ts-ignore
      combinations = cartesian(...valueArrays);
    }

    const newVariants: ProductVariant[] = combinations.map(combo => {
      // Check if variant already exists to preserve price/stock
      // Simplified matching logic
      const options = combo;
      const existing = formData.variants?.find(v => JSON.stringify(v.options) === JSON.stringify(options));
      
      if (existing) return existing;

      return {
        id: uuidv4(),
        sku: `${formData.sku || 'SKU'}-${combo.join('-').toUpperCase()}`,
        name: `${formData.name} - ${combo.join(' - ')}`,
        options: combo,
        price: formData.price || 0,
        costPrice: formData.costPrice || 0,
        stock: 0
      };
    });

    setFormData(prev => ({ ...prev, variants: newVariants }));
  };

  const updateVariant = (index: number, field: keyof ProductVariant, value: any) => {
    const newVars = [...(formData.variants || [])];
    // @ts-ignore
    newVars[index][field] = value;
    setFormData(prev => ({ ...prev, variants: newVars }));
  };

  // --- Media Logic ---
  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      // Mock upload: Create object URL
      const url = URL.createObjectURL(file);
      setFormData(prev => ({
        ...prev,
        images: [...(prev.images || []), url]
      }));
    }
  };

  const handleSubmit = () => {
    if (!formData.name) return;
    
    const submissionData = {
      ...formData,
      attributes: formData.hasVariants ? attributes : [],
      variants: formData.hasVariants ? formData.variants : [],
      // Ensure numeric types
      price: Number(formData.price),
      costPrice: Number(formData.costPrice),
      stock: formData.hasVariants 
        ? (formData.variants?.reduce((sum, v) => sum + Number(v.stock), 0) || 0)
        : Number(formData.stock)
    };
    
    onSubmit(submissionData);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-4xl max-h-[90vh] overflow-hidden flex flex-col">
        {/* Header */}
        <div className="px-6 py-4 border-b flex items-center justify-between bg-gray-50">
          <div>
            <h2 className="text-xl font-bold text-gray-900">
              {initialData ? "Chỉnh sửa sản phẩm" : "Thêm sản phẩm mới"}
            </h2>
            <p className="text-sm text-gray-500">Quản lý thông tin, giá bán và biến thể</p>
          </div>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Tabs */}
        <div className="flex border-b px-6">
          <button
            className={`py-3 px-4 text-sm font-medium border-b-2 ${activeTab === 'info' ? 'border-blue-600 text-blue-600' : 'border-transparent text-gray-500 hover:text-gray-700'}`}
            onClick={() => setActiveTab('info')}
          >
            <Info className="w-4 h-4 inline-block mr-2" />
            Thông tin chung
          </button>
          <button
            className={`py-3 px-4 text-sm font-medium border-b-2 ${activeTab === 'media' ? 'border-blue-600 text-blue-600' : 'border-transparent text-gray-500 hover:text-gray-700'}`}
            onClick={() => setActiveTab('media')}
          >
            <ImageIcon className="w-4 h-4 inline-block mr-2" />
            Hình ảnh & Video
          </button>
          <button
            className={`py-3 px-4 text-sm font-medium border-b-2 ${activeTab === 'variants' ? 'border-blue-600 text-blue-600' : 'border-transparent text-gray-500 hover:text-gray-700'}`}
            onClick={() => setActiveTab('variants')}
          >
            <Package className="w-4 h-4 inline-block mr-2" />
            Biến thể
          </button>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto flex-1 bg-gray-50">
          {activeTab === 'info' && (
            <div className="space-y-6 bg-white p-6 rounded-lg border shadow-sm">
              <div className="grid grid-cols-2 gap-6">
                <div className="col-span-2">
                  <Input 
                    label="Tên sản phẩm *"
                    value={formData.name || ""} 
                    onChange={(e) => handleChange("name", e.target.value)} 
                    placeholder="Nhập tên sản phẩm" 
                  />
                </div>
                <Input 
                  label="Mã SKU"
                  value={formData.sku || ""} 
                  onChange={(e) => handleChange("sku", e.target.value)} 
                  placeholder="Nhập mã SKU (tự sinh nếu để trống)" 
                />
                <Input 
                  label="Danh mục"
                  value={formData.category || ""} 
                  onChange={(e) => handleChange("category", e.target.value)} 
                  placeholder="Chọn danh mục" 
                />
              </div>

              {!formData.hasVariants && (
                <div className="grid grid-cols-3 gap-6 pt-4 border-t">
                  <Input 
                    label="Giá bán"
                    type="number"
                    value={formData.price?.toString() || ""} 
                    onChange={(e) => handleChange("price", e.target.value)} 
                  />
                  <Input 
                    label="Giá vốn"
                    type="number"
                    value={formData.costPrice?.toString() || ""} 
                    onChange={(e) => handleChange("costPrice", e.target.value)} 
                  />
                  <Input 
                    label="Tồn kho"
                    type="number"
                    value={formData.stock?.toString() || ""} 
                    onChange={(e) => handleChange("stock", e.target.value)} 
                  />
                </div>
              )}

              <div className="col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-1">Mô tả</label>
                <textarea
                  className="w-full rounded-md border border-gray-300 p-2 focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                  rows={4}
                  value={formData.description || ""}
                  onChange={(e) => handleChange("description", e.target.value)}
                />
              </div>

              <div className="flex items-center gap-3 p-4 bg-blue-50 rounded-lg border border-blue-100">
                <div className="flex items-center h-5">
                  <input
                    id="hasVariants"
                    type="checkbox"
                    checked={formData.hasVariants}
                    onChange={(e) => {
                      handleChange("hasVariants", e.target.checked);
                      if (e.target.checked && attributes.length === 0) {
                        // Init one attribute if enabling
                        setAttributes([{ id: uuidv4(), name: "Màu sắc", values: [] }]);
                      }
                    }}
                    className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                  />
                </div>
                <div className="ml-3 text-sm">
                  <label htmlFor="hasVariants" className="font-medium text-gray-900">Sản phẩm này có nhiều biến thể</label>
                  <p className="text-gray-500">Ví dụ: Kích thước, màu sắc, chất liệu...</p>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'media' && (
            <div className="space-y-6 bg-white p-6 rounded-lg border shadow-sm">
              <div>
                <h3 className="text-sm font-medium text-gray-900 mb-3">Hình ảnh sản phẩm</h3>
                <div className="grid grid-cols-4 gap-4">
                  {formData.images?.map((img, idx) => (
                    <div key={idx} className="relative aspect-square rounded-lg border overflow-hidden group">
                      <img src={img} alt={`Product ${idx}`} className="w-full h-full object-cover" />
                      <button 
                        onClick={() => {
                          const newImages = [...(formData.images || [])];
                          newImages.splice(idx, 1);
                          handleChange("images", newImages);
                        }}
                        className="absolute top-1 right-1 bg-red-500 text-white p-1 rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </div>
                  ))}
                  <label className="border-2 border-dashed border-gray-300 rounded-lg aspect-square flex flex-col items-center justify-center cursor-pointer hover:border-blue-500 hover:bg-blue-50 transition-colors">
                    <Upload className="w-6 h-6 text-gray-400 mb-2" />
                    <span className="text-xs text-gray-500">Thêm ảnh</span>
                    <input type="file" accept="image/*" className="hidden" onChange={handleImageUpload} />
                  </label>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Video URL (Youtube/Vimeo)</label>
                <div className="flex gap-2">
                  <div className="relative flex-1">
                    <Video className="absolute left-3 top-2.5 h-4 w-4 text-gray-400" />
                    <Input 
                      className="pl-9" 
                      value={formData.video || ""}
                      onChange={(e) => handleChange("video", e.target.value)}
                      placeholder="https://youtube.com/..."
                    />
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'variants' && (
            <div className="space-y-6">
              {!formData.hasVariants ? (
                <div className="text-center py-10 bg-white rounded-lg border border-dashed">
                  <Package className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                  <p className="text-gray-500 mb-4">Bạn chưa bật tính năng biến thể cho sản phẩm này.</p>
                  <Button onClick={() => {
                    handleChange("hasVariants", true);
                    setAttributes([{ id: uuidv4(), name: "Màu sắc", values: [] }]);
                  }}>
                    Bật tính năng biến thể
                  </Button>
                </div>
              ) : (
                <>
                  {/* Configuration */}
                  <div className="bg-white p-6 rounded-lg border shadow-sm space-y-4">
                    <div className="flex items-center gap-4 mb-4">
                       <span className="text-sm font-medium text-gray-700">Loại biến thể:</span>
                       <div className="flex items-center gap-4">
                         <label className="flex items-center gap-2 cursor-pointer">
                           <input 
                              type="radio" 
                              name="variantType" 
                              checked={formData.variantType === 'regular'}
                              onChange={() => handleChange("variantType", "regular")}
                              className="text-blue-600"
                            />
                           <span className="text-sm">Biến thể thường (Regular)</span>
                         </label>
                         <label className="flex items-center gap-2 cursor-pointer">
                           <input 
                              type="radio" 
                              name="variantType" 
                              checked={formData.variantType === 'food'}
                              onChange={() => handleChange("variantType", "food")}
                              className="text-blue-600"
                            />
                           <span className="text-sm">Topping (F&B)</span>
                         </label>
                       </div>
                    </div>

                    {attributes.map((attr, idx) => (
                      <div key={attr.id} className="p-4 bg-gray-50 rounded border relative">
                        <button 
                          onClick={() => removeAttribute(idx)}
                          className="absolute top-2 right-2 text-gray-400 hover:text-red-500"
                        >
                          <Trash className="w-4 h-4" />
                        </button>
                        <div className="grid grid-cols-12 gap-4">
                          <div className="col-span-3">
                            <label className="block text-xs font-medium text-gray-500 mb-1">Tên thuộc tính</label>
                            <Input 
                              value={attr.name}
                              onChange={(e) => updateAttributeName(idx, e.target.value)}
                              placeholder="Ví dụ: Màu sắc"
                            />
                          </div>
                          <div className="col-span-9">
                            <label className="block text-xs font-medium text-gray-500 mb-1">Giá trị (Nhấn Enter để thêm)</label>
                            <div className="flex flex-wrap gap-2 items-center">
                              {attr.values.map((val, vIdx) => (
                                <span key={vIdx} className="bg-blue-100 text-blue-800 text-xs px-2 py-1 rounded-full flex items-center">
                                  {val}
                                  <button onClick={() => removeAttributeValue(idx, vIdx)} className="ml-1 hover:text-red-600">
                                    <X className="w-3 h-3" />
                                  </button>
                                </span>
                              ))}
                              <input
                                className="border-none bg-transparent text-sm focus:ring-0 placeholder-gray-400 min-w-[100px]"
                                placeholder="Nhập giá trị..."
                                onKeyDown={(e) => {
                                  if (e.key === 'Enter') {
                                    e.preventDefault();
                                    addAttributeValue(idx, e.currentTarget.value);
                                    e.currentTarget.value = "";
                                  }
                                }}
                              />
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}

                    <Button variant="outline" size="sm" onClick={addAttribute}>
                      <Plus className="w-4 h-4 mr-2" />
                      Thêm thuộc tính khác
                    </Button>
                  </div>

                  {/* Generated Variants Table */}
                  <div className="bg-white rounded-lg border shadow-sm overflow-hidden">
                    <div className="px-6 py-4 border-b bg-gray-50 flex justify-between items-center">
                      <h3 className="font-medium text-gray-900">Danh sách biến thể ({formData.variants?.length})</h3>
                    </div>
                    <div className="overflow-x-auto">
                      <table className="w-full text-sm text-left">
                        <thead className="text-xs text-gray-700 uppercase bg-gray-50">
                          <tr>
                            <th className="px-4 py-3">Tên biến thể</th>
                            <th className="px-4 py-3 w-48">SKU</th>
                            <th className="px-4 py-3 w-32">Giá bán</th>
                            <th className="px-4 py-3 w-32">Giá vốn</th>
                            <th className="px-4 py-3 w-32">Tồn kho</th>
                          </tr>
                        </thead>
                        <tbody>
                          {formData.variants?.map((variant, idx) => (
                            <tr key={idx} className="border-b hover:bg-gray-50">
                              <td className="px-4 py-3 font-medium">{variant.name}</td>
                              <td className="px-4 py-3">
                                <Input 
                                  value={variant.sku}
                                  onChange={(e) => updateVariant(idx, 'sku', e.target.value)}
                                />
                              </td>
                              <td className="px-4 py-3">
                                <Input 
                                  type="number"
                                  value={variant.price.toString()}
                                  onChange={(e) => updateVariant(idx, 'price', Number(e.target.value))}
                                />
                              </td>
                              <td className="px-4 py-3">
                                <Input 
                                  type="number"
                                  value={variant.costPrice?.toString() || ""}
                                  onChange={(e) => updateVariant(idx, 'costPrice', Number(e.target.value))}
                                />
                              </td>
                              <td className="px-4 py-3">
                                <Input 
                                  type="number"
                                  value={variant.stock.toString()}
                                  onChange={(e) => updateVariant(idx, 'stock', Number(e.target.value))}
                                />
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </>
              )}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t bg-gray-50 flex justify-end gap-3">
          <Button variant="outline" onClick={onClose}>Hủy bỏ</Button>
          <Button onClick={handleSubmit}>
            {initialData ? "Lưu thay đổi" : "Tạo sản phẩm"}
          </Button>
        </div>
      </div>
    </div>
  );
}
