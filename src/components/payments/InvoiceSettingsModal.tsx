import { useState } from "react";
import { X, FileText, Settings, Link as LinkIcon, Save, Check } from "lucide-react";
import { Button } from "../common/Button";
import { Input } from "../common/Input";
import { InvoiceTemplate } from "../../types";

interface InvoiceSettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  template: InvoiceTemplate;
  onUpdateTemplate: (template: InvoiceTemplate) => void;
}

type TabId = 'template' | 'settings' | 'integrations';

export function InvoiceSettingsModal({ isOpen, onClose, template, onUpdateTemplate }: InvoiceSettingsModalProps) {
  const [activeTab, setActiveTab] = useState<TabId>('template');
  const [localTemplate, setLocalTemplate] = useState(template);
  const [issueMode, setIssueMode] = useState<'manual' | 'automatic'>('manual');
  const [autoTrigger, setAutoTrigger] = useState<'payment_success' | 'order_completed'>('payment_success');
  const [activeProvider, setActiveProvider] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleSave = () => {
    onUpdateTemplate(localTemplate);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
      <div className="w-full max-w-4xl rounded-lg bg-white shadow-xl max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between border-b px-6 py-4">
          <h2 className="text-xl font-bold text-gray-900">Cấu hình Hóa đơn điện tử</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-500">
            <X className="h-6 w-6" />
          </button>
        </div>

        {/* Body */}
        <div className="flex flex-1 overflow-hidden">
          {/* Sidebar Tabs */}
          <div className="w-64 border-r bg-gray-50">
            <nav className="space-y-1 p-4">
              <button
                onClick={() => setActiveTab('template')}
                className={`flex w-full items-center gap-3 rounded-md px-3 py-2 text-sm font-medium ${
                  activeTab === 'template' ? 'bg-white text-primary shadow' : 'text-gray-700 hover:bg-gray-100'
                }`}
              >
                <FileText className="h-4 w-4" />
                Mẫu hóa đơn
              </button>
              <button
                onClick={() => setActiveTab('settings')}
                className={`flex w-full items-center gap-3 rounded-md px-3 py-2 text-sm font-medium ${
                  activeTab === 'settings' ? 'bg-white text-primary shadow' : 'text-gray-700 hover:bg-gray-100'
                }`}
              >
                <Settings className="h-4 w-4" />
                Tùy chỉnh chung
              </button>
              <button
                onClick={() => setActiveTab('integrations')}
                className={`flex w-full items-center gap-3 rounded-md px-3 py-2 text-sm font-medium ${
                  activeTab === 'integrations' ? 'bg-white text-primary shadow' : 'text-gray-700 hover:bg-gray-100'
                }`}
              >
                <LinkIcon className="h-4 w-4" />
                Tích hợp
              </button>
            </nav>
          </div>

          {/* Content Area */}
          <div className="flex-1 overflow-y-auto p-6">
            {activeTab === 'template' && (
              <div className="space-y-6">
                <div className="grid gap-4 md:grid-cols-2">
                  <Input 
                    label="Tên doanh nghiệp" 
                    value={localTemplate.companyName}
                    onChange={(e) => setLocalTemplate({...localTemplate, companyName: e.target.value})}
                  />
                  <Input 
                    label="Mã số thuế" 
                    value={localTemplate.taxId}
                    onChange={(e) => setLocalTemplate({...localTemplate, taxId: e.target.value})}
                  />
                  <Input 
                    label="Địa chỉ" 
                    value={localTemplate.address}
                    onChange={(e) => setLocalTemplate({...localTemplate, address: e.target.value})}
                  />
                  <Input 
                    label="Số điện thoại" 
                    value={localTemplate.phone}
                    onChange={(e) => setLocalTemplate({...localTemplate, phone: e.target.value})}
                  />
                  <Input 
                    label="Tiêu đề hóa đơn" 
                    value={localTemplate.headerNote}
                    onChange={(e) => setLocalTemplate({...localTemplate, headerNote: e.target.value})}
                  />
                  <Input 
                    label="Ghi chú chân trang" 
                    value={localTemplate.footerNote}
                    onChange={(e) => setLocalTemplate({...localTemplate, footerNote: e.target.value})}
                  />
                </div>
                
                <div className="mt-6 rounded-lg border bg-gray-50 p-6 text-sm">
                  <div className="text-center mb-6">
                    <h4 className="text-xl font-bold uppercase">{localTemplate.companyName}</h4>
                    <p>{localTemplate.address}</p>
                    <p>MST: {localTemplate.taxId} - Hotline: {localTemplate.phone}</p>
                  </div>
                  <div className="text-center mb-6">
                    <h2 className="text-2xl font-bold uppercase text-blue-600">{localTemplate.headerNote}</h2>
                    <p className="italic text-gray-500">Ngày ... tháng ... năm ...</p>
                  </div>
                  <div className="border-t border-b py-4 my-4 text-center text-gray-400">
                    [Chi tiết đơn hàng sẽ hiển thị tại đây]
                  </div>
                  <div className="text-center mt-6 italic">
                    {localTemplate.footerNote}
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'settings' && (
              <div className="space-y-6">
                <div>
                  <h3 className="text-lg font-medium text-gray-900 mb-4">Quy trình xuất hóa đơn</h3>
                  <div className="space-y-4">
                    <div className="flex items-start gap-3">
                      <div className="flex h-5 items-center">
                        <input
                          id="manual"
                          name="issueMode"
                          type="radio"
                          checked={issueMode === 'manual'}
                          onChange={() => setIssueMode('manual')}
                          className="h-4 w-4 border-gray-300 text-primary focus:ring-primary"
                        />
                      </div>
                      <div className="text-sm">
                        <label htmlFor="manual" className="font-medium text-gray-900">Xuất thủ công (Manual)</label>
                        <p className="text-gray-500">Nhân viên cần bấm nút "Xuất hóa đơn" cho từng giao dịch.</p>
                      </div>
                    </div>
                    <div className="flex items-start gap-3">
                      <div className="flex h-5 items-center">
                        <input
                          id="automatic"
                          name="issueMode"
                          type="radio"
                          checked={issueMode === 'automatic'}
                          onChange={() => setIssueMode('automatic')}
                          className="h-4 w-4 border-gray-300 text-primary focus:ring-primary"
                        />
                      </div>
                      <div className="text-sm">
                        <label htmlFor="automatic" className="font-medium text-gray-900">Xuất tự động (Automatic)</label>
                        <p className="text-gray-500">Hệ thống tự động xuất hóa đơn khi thỏa mãn điều kiện.</p>
                      </div>
                    </div>
                  </div>
                </div>

                {issueMode === 'automatic' && (
                  <div className="pl-7 border-l-2 border-gray-200 ml-2">
                    <h4 className="text-sm font-medium text-gray-900 mb-3">Thời điểm xuất tự động</h4>
                    <div className="space-y-2">
                      <div className="flex items-center gap-2">
                        <input
                          id="trigger_payment"
                          name="autoTrigger"
                          type="radio"
                          checked={autoTrigger === 'payment_success'}
                          onChange={() => setAutoTrigger('payment_success')}
                          className="h-4 w-4 border-gray-300 text-primary focus:ring-primary"
                        />
                        <label htmlFor="trigger_payment" className="text-sm text-gray-700">Khi thanh toán thành công</label>
                      </div>
                      <div className="flex items-center gap-2">
                        <input
                          id="trigger_completed"
                          name="autoTrigger"
                          type="radio"
                          checked={autoTrigger === 'order_completed'}
                          onChange={() => setAutoTrigger('order_completed')}
                          className="h-4 w-4 border-gray-300 text-primary focus:ring-primary"
                        />
                        <label htmlFor="trigger_completed" className="text-sm text-gray-700">Khi đơn hàng hoàn thành (Đã giao)</label>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}

            {activeTab === 'integrations' && (
              <div className="space-y-6">
                <p className="text-sm text-gray-500">Kết nối với nhà cung cấp Hóa đơn điện tử để đồng bộ dữ liệu.</p>
                
                <div className="grid gap-4">
                  {/* Viettel Invoice */}
                  <div className={`rounded-lg border p-4 ${activeProvider === 'viettel' ? 'border-primary bg-blue-50' : 'border-gray-200'}`}>
                    <div className="flex items-center justify-between mb-4">
                      <div className="flex items-center gap-3">
                        <div className="h-10 w-10 rounded bg-red-600 flex items-center justify-center text-white font-bold text-xs">
                          Viettel
                        </div>
                        <div>
                          <h4 className="font-bold text-gray-900">Viettel Invoice</h4>
                          <p className="text-xs text-gray-500">S-Invoice</p>
                        </div>
                      </div>
                      <Button 
                        size="sm" 
                        variant={activeProvider === 'viettel' ? "default" : "outline"}
                        onClick={() => setActiveProvider(activeProvider === 'viettel' ? null : 'viettel')}
                      >
                        {activeProvider === 'viettel' ? <Check className="mr-1 h-3 w-3" /> : null}
                        {activeProvider === 'viettel' ? "Đang kết nối" : "Kết nối"}
                      </Button>
                    </div>
                    
                    {activeProvider === 'viettel' && (
                      <div className="mt-4 grid gap-3 border-t border-blue-200 pt-4">
                        <Input label="Mã số thuế" placeholder="Nhập MST doanh nghiệp" />
                        <Input label="Tài khoản (Username)" placeholder="Tài khoản đăng nhập S-Invoice" />
                        <Input label="Mật khẩu (Password)" type="password" placeholder="Mật khẩu S-Invoice" />
                        <div className="flex justify-end gap-2 mt-2">
                          <Button variant="outline" size="sm">Kiểm tra kết nối</Button>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Misa Meinvoice */}
                  <div className={`rounded-lg border p-4 ${activeProvider === 'misa' ? 'border-primary bg-blue-50' : 'border-gray-200'}`}>
                    <div className="flex items-center justify-between mb-4">
                      <div className="flex items-center gap-3">
                        <div className="h-10 w-10 rounded bg-blue-600 flex items-center justify-center text-white font-bold text-xs">
                          MISA
                        </div>
                        <div>
                          <h4 className="font-bold text-gray-900">MISA meInvoice</h4>
                          <p className="text-xs text-gray-500">Hóa đơn điện tử MISA</p>
                        </div>
                      </div>
                      <Button 
                        size="sm" 
                        variant={activeProvider === 'misa' ? "default" : "outline"}
                        onClick={() => setActiveProvider(activeProvider === 'misa' ? null : 'misa')}
                      >
                        {activeProvider === 'misa' ? <Check className="mr-1 h-3 w-3" /> : null}
                        {activeProvider === 'misa' ? "Đang kết nối" : "Kết nối"}
                      </Button>
                    </div>
                    
                    {activeProvider === 'misa' && (
                      <div className="mt-4 grid gap-3 border-t border-blue-200 pt-4">
                        <Input label="App ID" placeholder="Nhập App ID từ MISA" />
                        <Input label="Secret Key" type="password" placeholder="Nhập Secret Key" />
                        <div className="flex justify-end gap-2 mt-2">
                          <Button variant="outline" size="sm">Kiểm tra kết nối</Button>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end gap-3 border-t px-6 py-4 bg-gray-50 rounded-b-lg">
          <Button variant="outline" onClick={onClose}>Hủy</Button>
          <Button onClick={handleSave}>
            <Save className="mr-2 h-4 w-4" />
            Lưu cấu hình
          </Button>
        </div>
      </div>
    </div>
  );
}
