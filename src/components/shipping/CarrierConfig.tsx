import { useState, useEffect } from "react";
import { Truck, CheckCircle2, XCircle, Link, Unlink, Settings } from "lucide-react";
import { Button } from "../common/Button";
import { Input } from "../common/Input";
import { Badge } from "../common/Badge";
import { Carrier } from "../../types";
import { shippingService } from "../../services/shippingService";

export function CarrierConfig() {
  const [carriers, setCarriers] = useState<Carrier[]>([]);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [token, setToken] = useState("");

  useEffect(() => {
    setCarriers(shippingService.getCarriers());
  }, []);

  const handleConnect = (id: string) => {
    if (!token) return alert("Vui lòng nhập Token/API Key");
    shippingService.updateCarrierConfig(id, { token });
    setCarriers(shippingService.getCarriers());
    setEditingId(null);
    setToken("");
  };

  const handleDisconnect = (id: string) => {
    if (confirm("Bạn có chắc muốn ngắt kết nối?")) {
      shippingService.disconnectCarrier(id);
      setCarriers(shippingService.getCarriers());
    }
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {carriers.map((carrier) => (
        <div key={carrier.id} className="bg-white rounded-lg border p-6 flex flex-col gap-4">
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center">
                <Truck className="h-6 w-6 text-gray-500" />
              </div>
              <div>
                <h3 className="font-semibold text-lg">{carrier.name}</h3>
                <Badge variant={carrier.status === 'connected' ? 'success' : 'secondary'}>
                  {carrier.status === 'connected' ? 'Đã kết nối' : 'Chưa kết nối'}
                </Badge>
              </div>
            </div>
          </div>

          <div className="flex-1">
            {carrier.status === 'connected' ? (
              <div className="text-sm text-gray-600 bg-gray-50 p-3 rounded-md">
                <div className="flex items-center gap-2 mb-1">
                    <CheckCircle2 className="h-4 w-4 text-green-500" />
                    <span className="font-medium">Kết nối ổn định</span>
                </div>
                <p className="truncate">Token: {carrier.config?.token.substring(0, 10)}...</p>
              </div>
            ) : (
              <p className="text-sm text-gray-500">
                Kết nối để tự động đẩy đơn và lấy mã vận đơn.
              </p>
            )}
          </div>

          <div className="mt-auto pt-4 border-t">
            {editingId === carrier.id ? (
              <div className="space-y-3">
                <Input 
                  placeholder="Nhập API Token..." 
                  value={token}
                  onChange={(e) => setToken(e.target.value)}
                  autoFocus
                />
                <div className="flex gap-2">
                  <Button size="sm" onClick={() => handleConnect(carrier.id)}>Lưu</Button>
                  <Button size="sm" variant="ghost" onClick={() => setEditingId(null)}>Hủy</Button>
                </div>
              </div>
            ) : (
              <>
                {carrier.status === 'connected' ? (
                  <div className="flex gap-2">
                     <Button variant="outline" className="w-full" onClick={() => setEditingId(carrier.id)}>
                        <Settings className="h-4 w-4 mr-2" /> Cấu hình
                     </Button>
                     <Button variant="destructive" className="w-full" onClick={() => handleDisconnect(carrier.id)}>
                        <Unlink className="h-4 w-4 mr-2" /> Ngắt kết nối
                     </Button>
                  </div>
                ) : (
                  <Button className="w-full" onClick={() => setEditingId(carrier.id)}>
                    <Link className="h-4 w-4 mr-2" /> Kết nối ngay
                  </Button>
                )}
              </>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}
