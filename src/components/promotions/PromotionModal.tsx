import { useState, useEffect } from "react";
import { X, Calendar, DollarSign, Percent, Tag, Box, Layers, AlertCircle } from "lucide-react";
import { Button } from "../common/Button";
import { Input } from "../common/Input";
import { Select } from "../common/Select";
import { Promotion, DiscountType, DiscountScope } from "../../types";
import { formatCurrency } from "../../lib/utils";

interface PromotionModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: any) => void;
  initialData?: Promotion | null;
}

export function PromotionModal({ isOpen, onClose, onSubmit, initialData }: PromotionModalProps) {
  const [formData, setFormData] = useState<Partial<Promotion>>({
    title: "",
    code: "",
    type: "percentage",
    value: 0,
    scope: "order",
    minOrderValue: 0,
    minQuantity: 0,
    usageLimit: 0,
    startDate: new Date().toISOString().split('T')[0],
    endDate: "",
    status: "active",
  });

  const [minReqType, setMinReqType] = useState<"none" | "amount" | "quantity">("none");
  const [hasUsageLimit, setHasUsageLimit] = useState(false);
  const [hasEndDate, setHasEndDate] = useState(false);

  useEffect(() => {
    if (initialData) {
      setFormData({
        ...initialData,
        startDate: initialData.startDate.split('T')[0],
        endDate: initialData.endDate ? initialData.endDate.split('T')[0] : "",
      });
      
      if (initialData.minOrderValue && initialData.minOrderValue > 0) setMinReqType("amount");
      else if (initialData.minQuantity && initialData.minQuantity > 0) setMinReqType("quantity");
      else setMinReqType("none");

      setHasUsageLimit(!!initialData.usageLimit && initialData.usageLimit > 0);
      setHasEndDate(!!initialData.endDate);
    } else {
      // Reset
      setFormData({
        title: "",
        code: "",
        type: "percentage",
        value: 0,
        scope: "order",
        minOrderValue: 0,
        minQuantity: 0,
        usageLimit: 0,
        startDate: new Date().toISOString().split('T')[0],
        endDate: "",
        status: "active",
      });
      setMinReqType("none");
      setHasUsageLimit(false);
      setHasEndDate(false);
    }
  }, [initialData, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validate
    if (!formData.code || !formData.title) {
        alert("Vui lòng nhập tên và mã khuyến mãi");
        return;
    }

    const submission = {
        ...formData,
        code: formData.code.toUpperCase(),
        minOrderValue: minReqType === "amount" ? Number(formData.minOrderValue) : 0,
        minQuantity: minReqType === "quantity" ? Number(formData.minQuantity) : 0,
        usageLimit: hasUsageLimit ? Number(formData.usageLimit) : 0,
        endDate: hasEndDate ? formData.endDate : undefined,
        startDate: new Date(formData.startDate!).toISOString(),
        // If has end date, convert to ISO end of day? Or just simple date string for now.
        // Let's stick to simple ISO format for consistency.
    };
    if (hasEndDate && formData.endDate) {
        // Set to end of day
        const end = new Date(formData.endDate);
        end.setHours(23, 59, 59, 999);
        submission.endDate = end.toISOString();
    }

    onSubmit(submission);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
      <div className="w-full max-w-2xl max-h-[90vh] overflow-y-auto bg-white rounded-lg shadow-xl">
        <div className="flex items-center justify-between p-4 border-b">
          <h2 className="text-lg font-semibold">
            {initialData ? "Chỉnh sửa khuyến mãi" : "Tạo khuyến mãi mới"}
          </h2>
          <button onClick={onClose} className="text-gray-500 hover:text-gray-700">
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          {/* 1. Basic Info */}
          <div className="space-y-4">
            <h3 className="font-medium text-gray-900 border-b pb-2">Thông tin cơ bản</h3>
            <div className="grid grid-cols-2 gap-4">
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Mã giảm giá</label>
                    <Input 
                        placeholder="VD: SUMMER2024" 
                        value={formData.code}
                        onChange={(e) => setFormData({...formData, code: e.target.value.toUpperCase()})}
                        className="uppercase"
                    />
                    <p className="text-xs text-gray-500 mt-1">Khách hàng sẽ nhập mã này khi thanh toán</p>
                </div>
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Tên chương trình</label>
                    <Input 
                        placeholder="VD: Khuyến mãi mùa hè" 
                        value={formData.title}
                        onChange={(e) => setFormData({...formData, title: e.target.value})}
                    />
                </div>
            </div>
          </div>

          {/* 2. Value */}
          <div className="space-y-4">
            <h3 className="font-medium text-gray-900 border-b pb-2">Giá trị khuyến mãi</h3>
            <div className="space-y-3">
                <div className="flex gap-4">
                    <label className="flex items-center gap-2 cursor-pointer">
                        <input 
                            type="radio" 
                            name="type" 
                            value="percentage" 
                            checked={formData.type === "percentage"}
                            onChange={() => setFormData({...formData, type: "percentage"})}
                            className="text-blue-600"
                        />
                        <span>Phần trăm (%)</span>
                    </label>
                    <label className="flex items-center gap-2 cursor-pointer">
                        <input 
                            type="radio" 
                            name="type" 
                            value="fixed_amount" 
                            checked={formData.type === "fixed_amount"}
                            onChange={() => setFormData({...formData, type: "fixed_amount"})}
                            className="text-blue-600"
                        />
                        <span>Số tiền cố định</span>
                    </label>
                    <label className="flex items-center gap-2 cursor-pointer">
                        <input 
                            type="radio" 
                            name="type" 
                            value="free_shipping" 
                            checked={formData.type === "free_shipping"}
                            onChange={() => setFormData({...formData, type: "free_shipping", value: 0})}
                            className="text-blue-600"
                        />
                        <span>Miễn phí vận chuyển</span>
                    </label>
                </div>

                {formData.type !== "free_shipping" && (
                    <div className="w-48">
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                            {formData.type === "percentage" ? "Mức giảm (%)" : "Số tiền giảm (đ)"}
                        </label>
                        <div className="relative">
                            <Input 
                                type="number"
                                value={formData.value}
                                onChange={(e) => setFormData({...formData, value: Number(e.target.value)})}
                            />
                            <div className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500">
                                {formData.type === "percentage" ? <Percent className="h-4 w-4" /> : <DollarSign className="h-4 w-4" />}
                            </div>
                        </div>
                    </div>
                )}
            </div>
          </div>

          {/* 3. Scope */}
          <div className="space-y-4">
            <h3 className="font-medium text-gray-900 border-b pb-2">Áp dụng cho</h3>
            <div className="space-y-2">
                 <div className="flex gap-4">
                    <label className="flex items-center gap-2 cursor-pointer">
                        <input 
                            type="radio" 
                            name="scope" 
                            value="order" 
                            checked={formData.scope === "order"}
                            onChange={() => setFormData({...formData, scope: "order"})}
                        />
                        <span>Toàn bộ đơn hàng</span>
                    </label>
                    <label className="flex items-center gap-2 cursor-pointer">
                        <input 
                            type="radio" 
                            name="scope" 
                            value="products" 
                            checked={formData.scope === "products"}
                            onChange={() => setFormData({...formData, scope: "products"})}
                        />
                        <span>Sản phẩm cụ thể</span>
                    </label>
                    <label className="flex items-center gap-2 cursor-pointer">
                        <input 
                            type="radio" 
                            name="scope" 
                            value="categories" 
                            checked={formData.scope === "categories"}
                            onChange={() => setFormData({...formData, scope: "categories"})}
                        />
                        <span>Danh mục cụ thể</span>
                    </label>
                </div>
                
                {formData.scope !== "order" && (
                    <div className="p-3 bg-gray-50 rounded text-sm text-gray-500 flex items-center gap-2">
                        <AlertCircle className="h-4 w-4" />
                        <span>Chức năng chọn sản phẩm/danh mục chi tiết đang được phát triển. Hiện tại sẽ áp dụng demo.</span>
                    </div>
                )}
            </div>
          </div>

          {/* 4. Requirements */}
          <div className="space-y-4">
            <h3 className="font-medium text-gray-900 border-b pb-2">Điều kiện áp dụng tối thiểu</h3>
            <div className="space-y-3">
                 <div>
                    <label className="flex items-center gap-2 cursor-pointer mb-2">
                        <input 
                            type="radio" 
                            name="minReq" 
                            value="none" 
                            checked={minReqType === "none"}
                            onChange={() => setMinReqType("none")}
                        />
                        <span>Không có</span>
                    </label>
                    
                    <label className="flex items-center gap-2 cursor-pointer mb-2">
                        <input 
                            type="radio" 
                            name="minReq" 
                            value="amount" 
                            checked={minReqType === "amount"}
                            onChange={() => setMinReqType("amount")}
                        />
                        <span>Giá trị đơn hàng tối thiểu</span>
                    </label>
                    {minReqType === "amount" && (
                        <div className="ml-6 w-48 mb-2">
                             <Input 
                                type="number"
                                placeholder="đ 0"
                                value={formData.minOrderValue}
                                onChange={(e) => setFormData({...formData, minOrderValue: Number(e.target.value)})}
                            />
                        </div>
                    )}

                    <label className="flex items-center gap-2 cursor-pointer">
                        <input 
                            type="radio" 
                            name="minReq" 
                            value="quantity" 
                            checked={minReqType === "quantity"}
                            onChange={() => setMinReqType("quantity")}
                        />
                        <span>Số lượng sản phẩm tối thiểu</span>
                    </label>
                     {minReqType === "quantity" && (
                        <div className="ml-6 w-48">
                             <Input 
                                type="number"
                                placeholder="0"
                                value={formData.minQuantity}
                                onChange={(e) => setFormData({...formData, minQuantity: Number(e.target.value)})}
                            />
                        </div>
                    )}
                 </div>
            </div>
          </div>

          {/* 5. Limits */}
          <div className="space-y-4">
            <h3 className="font-medium text-gray-900 border-b pb-2">Giới hạn sử dụng</h3>
            <div className="space-y-2">
                <div className="flex items-center gap-2">
                    <input 
                        type="checkbox" 
                        id="limitUsage"
                        checked={hasUsageLimit}
                        onChange={(e) => setHasUsageLimit(e.target.checked)}
                        className="rounded border-gray-300"
                    />
                    <label htmlFor="limitUsage">Giới hạn số lần sử dụng mã này</label>
                </div>
                {hasUsageLimit && (
                     <div className="ml-6 w-48">
                        <Input 
                        type="number"
                        placeholder="Tổng số lần"
                        value={formData.usageLimit}
                        onChange={(e) => setFormData({...formData, usageLimit: Number(e.target.value)})}
                    />
                    </div>
                )}

                <div className="flex items-center gap-2">
                    <input 
                        type="checkbox" 
                        id="limitPerCustomer"
                        checked={formData.limitPerCustomer}
                        onChange={(e) => setFormData({...formData, limitPerCustomer: e.target.checked})}
                        className="rounded border-gray-300"
                    />
                    <label htmlFor="limitPerCustomer">Giới hạn mỗi khách hàng chỉ được dùng 1 lần</label>
                </div>
            </div>
          </div>

          {/* 6. Dates */}
          <div className="space-y-4">
            <h3 className="font-medium text-gray-900 border-b pb-2">Thời gian áp dụng</h3>
            <div className="grid grid-cols-2 gap-4">
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Ngày bắt đầu</label>
                    <div className="relative">
                        <Input 
                            type="date"
                            value={formData.startDate}
                            onChange={(e) => setFormData({...formData, startDate: e.target.value})}
                        />
                    </div>
                </div>
                <div>
                    <div className="flex items-center gap-2 mb-1 h-5">
                         <input 
                            type="checkbox" 
                            id="hasEndDate"
                            checked={hasEndDate}
                            onChange={(e) => setHasEndDate(e.target.checked)}
                            className="rounded border-gray-300"
                        />
                        <label htmlFor="hasEndDate" className="text-sm font-medium text-gray-700">Ngày kết thúc</label>
                    </div>
                    {hasEndDate && (
                        <div className="relative">
                             <Input 
                                type="date"
                                value={formData.endDate}
                                onChange={(e) => setFormData({...formData, endDate: e.target.value})}
                            />
                        </div>
                    )}
                </div>
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t">
            <Button variant="outline" type="button" onClick={onClose}>Hủy</Button>
            <Button type="submit">
                {initialData ? "Lưu thay đổi" : "Tạo khuyến mãi"}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
