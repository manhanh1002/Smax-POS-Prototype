import { useState, useEffect } from "react";
import { X, Save, Plus, Trash2 } from "lucide-react";
import { Button } from "../common/Button";
import { Input } from "../common/Input";
import { Customer } from "../../types";
import { customerService } from "../../services/customerService";

interface CustomerCreateModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (customer?: Customer) => void;
  customerToEdit?: Customer | null;
}

export function CustomerCreateModal({ isOpen, onClose, onSuccess, customerToEdit }: CustomerCreateModalProps) {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [company, setCompany] = useState("");
  
  // Address
  const [province, setProvince] = useState("");
  const [district, setDistrict] = useState("");
  const [ward, setWard] = useState("");
  const [specificAddress, setSpecificAddress] = useState("");

  // Custom Fields
  const [customFields, setCustomFields] = useState<{key: string, value: string}[]>([]);

  useEffect(() => {
    if (isOpen) {
      if (customerToEdit) {
        setName(customerToEdit.name);
        setPhone(customerToEdit.phone);
        setEmail(customerToEdit.email || "");
        setCompany(customerToEdit.company || "");
        setProvince(customerToEdit.province || "");
        setDistrict(customerToEdit.district || "");
        setWard(customerToEdit.ward || "");
        setSpecificAddress(customerToEdit.specificAddress || "");
        
        if (customerToEdit.customFields) {
             setCustomFields(Object.entries(customerToEdit.customFields).map(([key, value]) => ({ key, value })));
        } else {
             setCustomFields([]);
        }
      } else {
        resetForm();
      }
    }
  }, [isOpen, customerToEdit]);

  const resetForm = () => {
    setName("");
    setPhone("");
    setEmail("");
    setCompany("");
    setProvince("");
    setDistrict("");
    setWard("");
    setSpecificAddress("");
    setCustomFields([]);
  };

  const handleAddCustomField = () => {
    setCustomFields([...customFields, { key: "", value: "" }]);
  };

  const handleRemoveCustomField = (index: number) => {
    setCustomFields(customFields.filter((_, i) => i !== index));
  };

  const handleCustomFieldChange = (index: number, field: 'key' | 'value', val: string) => {
    const newFields = [...customFields];
    newFields[index][field] = val;
    setCustomFields(newFields);
  };

  const handleSubmit = () => {
    if (!name || !phone) {
      alert("Vui lòng nhập tên và số điện thoại");
      return;
    }

    const customFieldsObj: Record<string, string> = {};
    customFields.forEach(f => {
      if (f.key) customFieldsObj[f.key] = f.value;
    });

    let resultCustomer: Customer | null;

    if (customerToEdit) {
        resultCustomer = customerService.update(customerToEdit.id, {
            name,
            phone,
            email,
            company,
            province,
            district,
            ward,
            specificAddress,
            customFields: customFieldsObj
        });
    } else {
        resultCustomer = customerService.create({
            name,
            phone,
            email,
            company,
            province,
            district,
            ward,
            specificAddress,
            customFields: customFieldsObj
        });
    }

    onSuccess(resultCustomer || undefined);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4 animate-in fade-in duration-200">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-2xl max-h-[90vh] overflow-hidden flex flex-col animate-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="px-6 py-4 border-b flex items-center justify-between bg-gray-50">
          <h2 className="text-lg font-bold text-gray-800">{customerToEdit ? "Cập nhật khách hàng" : "Thêm khách hàng mới"}</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {/* General Info */}
          <div>
            <h3 className="text-sm font-semibold text-gray-900 mb-3 uppercase tracking-wide">Thông tin chung</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-sm font-medium text-gray-700">Tên khách hàng <span className="text-red-500">*</span></label>
                <Input placeholder="Nhập tên khách hàng" value={name} onChange={e => setName(e.target.value)} />
              </div>
              <div className="space-y-1">
                <label className="text-sm font-medium text-gray-700">Số điện thoại <span className="text-red-500">*</span></label>
                <Input placeholder="Nhập số điện thoại" value={phone} onChange={e => setPhone(e.target.value)} />
              </div>
              <div className="space-y-1">
                <label className="text-sm font-medium text-gray-700">Email</label>
                <Input placeholder="Nhập email" value={email} onChange={e => setEmail(e.target.value)} />
              </div>
              <div className="space-y-1">
                <label className="text-sm font-medium text-gray-700">Công ty</label>
                <Input placeholder="Nhập tên công ty" value={company} onChange={e => setCompany(e.target.value)} />
              </div>
            </div>
          </div>

          <hr />

          {/* Address Info */}
          <div>
            <h3 className="text-sm font-semibold text-gray-900 mb-3 uppercase tracking-wide">Địa chỉ</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
              <div className="space-y-1">
                <label className="text-sm font-medium text-gray-700">Tỉnh/Thành phố</label>
                <Input placeholder="Nhập Tỉnh/TP" value={province} onChange={e => setProvince(e.target.value)} />
              </div>
              <div className="space-y-1">
                <label className="text-sm font-medium text-gray-700">Quận/Huyện</label>
                <Input placeholder="Nhập Quận/Huyện" value={district} onChange={e => setDistrict(e.target.value)} />
              </div>
              <div className="space-y-1">
                <label className="text-sm font-medium text-gray-700">Phường/Xã</label>
                <Input placeholder="Nhập Phường/Xã" value={ward} onChange={e => setWard(e.target.value)} />
              </div>
            </div>
            <div className="space-y-1">
              <label className="text-sm font-medium text-gray-700">Địa chỉ cụ thể</label>
              <Input placeholder="Số nhà, tên đường..." value={specificAddress} onChange={e => setSpecificAddress(e.target.value)} />
            </div>
          </div>

          <hr />

          {/* Custom Fields */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-semibold text-gray-900 uppercase tracking-wide">Trường tùy chỉnh</h3>
              <Button size="sm" variant="outline" onClick={handleAddCustomField}>
                <Plus className="w-4 h-4 mr-1" /> Thêm trường
              </Button>
            </div>
            
            <div className="space-y-3">
              {customFields.map((field, idx) => (
                <div key={idx} className="flex gap-3 items-center">
                  <Input 
                    placeholder="Tên trường (VD: Ngày sinh)" 
                    value={field.key} 
                    onChange={e => handleCustomFieldChange(idx, 'key', e.target.value)}
                    className="flex-1"
                  />
                  <Input 
                    placeholder="Giá trị" 
                    value={field.value} 
                    onChange={e => handleCustomFieldChange(idx, 'value', e.target.value)}
                    className="flex-1"
                  />
                  <button onClick={() => handleRemoveCustomField(idx)} className="text-red-500 hover:bg-red-50 p-2 rounded-full">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
              {customFields.length === 0 && (
                <div className="text-sm text-gray-500 italic">Chưa có trường tùy chỉnh nào.</div>
              )}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t bg-gray-50 flex justify-end gap-3">
          <Button variant="outline" onClick={onClose}>Hủy bỏ</Button>
          <Button onClick={handleSubmit}>
            <Save className="w-4 h-4 mr-2" /> {customerToEdit ? "Lưu thay đổi" : "Lưu khách hàng"}
          </Button>
        </div>
      </div>
    </div>
  );
}
