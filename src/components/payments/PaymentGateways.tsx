import { useState } from "react";
import { CreditCard, Banknote, QrCode, Truck, Settings, ToggleLeft, ToggleRight, Save } from "lucide-react";
import { Button } from "../common/Button";
import { Card } from "../common/Card";
import { Input } from "../common/Input";
import { PaymentMethod } from "../../types";

const MOCK_METHODS: PaymentMethod[] = [
  {
    id: "cash",
    name: "Tiền mặt",
    type: "cash",
    status: "active",
    icon: "cash",
  },
  {
    id: "bank_transfer",
    name: "Chuyển khoản ngân hàng",
    type: "bank_transfer",
    status: "active",
    config: {
      bankName: "Vietcombank",
      accountNumber: "1234567890",
      accountName: "NGUYEN VAN A",
      qrTemplate: "compact",
    },
    icon: "bank",
  },
  {
    id: "momo",
    name: "Ví Momo",
    type: "wallet",
    status: "inactive",
    config: {
      apiKey: "****************",
    },
    icon: "momo",
  },
  {
    id: "cod",
    name: "Thu hộ (COD)",
    type: "cod",
    status: "active",
    config: {
      fee: 0,
    },
    icon: "cod",
  },
];

export function PaymentGateways() {
  const [methods, setMethods] = useState<PaymentMethod[]>(MOCK_METHODS);
  const [editingId, setEditingId] = useState<string | null>(null);

  const toggleStatus = (id: string) => {
    setMethods(methods.map(m => 
      m.id === id ? { ...m, status: m.status === 'active' ? 'inactive' : 'active' } : m
    ));
  };

  const handleSaveConfig = (id: string) => {
    setEditingId(null);
    // Logic to save config would go here
  };

  const renderIcon = (type: string) => {
    switch (type) {
      case 'cash': return <Banknote className="h-6 w-6 text-green-600" />;
      case 'bank_transfer': return <CreditCard className="h-6 w-6 text-blue-600" />;
      case 'wallet': return <QrCode className="h-6 w-6 text-pink-600" />;
      case 'cod': return <Truck className="h-6 w-6 text-orange-600" />;
      default: return <CreditCard className="h-6 w-6" />;
    }
  };

  return (
    <div className="space-y-6">
      <div className="grid gap-6">
        {methods.map((method) => (
          <Card key={method.id} className="p-6">
            <div className="flex items-start justify-between">
              <div className="flex gap-4">
                <div className="rounded-lg bg-gray-100 p-3">
                  {renderIcon(method.type)}
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-gray-900">{method.name}</h3>
                  <p className="text-sm text-gray-500">
                    {method.status === 'active' ? 'Đang hoạt động' : 'Đang tắt'}
                  </p>
                  
                  {method.type === 'bank_transfer' && method.status === 'active' && (
                    <div className="mt-2 text-sm text-gray-600">
                      <p>Ngân hàng: {method.config?.bankName}</p>
                      <p>STK: {method.config?.accountNumber}</p>
                    </div>
                  )}
                </div>
              </div>

              <div className="flex items-center gap-2">
                <Button 
                  variant="ghost" 
                  size="sm"
                  onClick={() => setEditingId(editingId === method.id ? null : method.id)}
                >
                  <Settings className="h-4 w-4 mr-1" />
                  Cấu hình
                </Button>
                <button 
                  onClick={() => toggleStatus(method.id)}
                  className="text-gray-400 hover:text-primary transition-colors"
                >
                  {method.status === 'active' ? (
                    <ToggleRight className="h-8 w-8 text-green-500" />
                  ) : (
                    <ToggleLeft className="h-8 w-8" />
                  )}
                </button>
              </div>
            </div>

            {editingId === method.id && (
              <div className="mt-6 border-t pt-4">
                <div className="grid gap-4 md:grid-cols-2">
                  {method.type === 'bank_transfer' && (
                    <>
                      <Input label="Tên ngân hàng" defaultValue={method.config?.bankName} />
                      <Input label="Số tài khoản" defaultValue={method.config?.accountNumber} />
                      <Input label="Chủ tài khoản" defaultValue={method.config?.accountName} />
                      <Input label="Mẫu QR (VietQR)" defaultValue={method.config?.qrTemplate} />
                    </>
                  )}
                  {method.type === 'wallet' && (
                    <Input label="API Key" type="password" defaultValue={method.config?.apiKey} />
                  )}
                  {method.type === 'cod' && (
                    <Input label="Phí thu hộ mặc định" type="number" defaultValue={method.config?.fee?.toString()} />
                  )}
                  {method.type === 'cash' && (
                    <p className="text-sm text-gray-500 italic">Không có cấu hình bổ sung cho tiền mặt.</p>
                  )}
                </div>
                <div className="mt-4 flex justify-end">
                  <Button onClick={() => handleSaveConfig(method.id)}>
                    <Save className="h-4 w-4 mr-2" />
                    Lưu cấu hình
                  </Button>
                </div>
              </div>
            )}
          </Card>
        ))}
      </div>
    </div>
  );
}
