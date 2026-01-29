import { useState } from "react";
import { Truck, Settings, Receipt, Package } from "lucide-react";
import { ShippingList } from "../components/shipping/ShippingList";
import { CarrierConfig } from "../components/shipping/CarrierConfig";
import { CODReconciliation } from "../components/shipping/CODReconciliation";

const TABS = [
  { id: "shipments", label: "Danh sách vận đơn", icon: Package },
  { id: "cod", label: "Đối soát COD", icon: Receipt },
  { id: "carriers", label: "Cấu hình vận chuyển", icon: Settings },
];

export function Shipping() {
  const [activeTab, setActiveTab] = useState("shipments");

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-text-primary">Vận chuyển</h1>
        <p className="text-sm text-text-secondary">
          Quản lý vận đơn, đối soát COD và kết nối hãng vận chuyển
        </p>
      </div>

      {/* Tabs */}
      <div className="border-b border-gray-200">
        <nav className="-mb-px flex space-x-8" aria-label="Tabs">
          {TABS.map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`
                  whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm flex items-center gap-2
                  ${
                    activeTab === tab.id
                      ? "border-blue-500 text-blue-600"
                      : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
                  }
                `}
              >
                <Icon className="h-4 w-4" />
                {tab.label}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Content */}
      <div className="min-h-[400px]">
        {activeTab === "shipments" && <ShippingList />}
        
        {activeTab === "cod" && <CODReconciliation />}

        {activeTab === "carriers" && <CarrierConfig />}
      </div>
    </div>
  );
}
