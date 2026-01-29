import { useState } from "react"
import { CreditCard, History, FileText, Receipt } from "lucide-react"
import { Button } from "../components/common/Button"
import { TransactionHistory } from "../components/payments/TransactionHistory"
import { PaymentGateways } from "../components/payments/PaymentGateways"
import { EInvoices } from "../components/payments/EInvoices"

type TabId = "history" | "gateways" | "invoices";

const TABS = [
  { id: "history", label: "Lịch sử giao dịch", icon: History },
  { id: "gateways", label: "Cổng thanh toán", icon: CreditCard },
  { id: "invoices", label: "Hóa đơn điện tử", icon: Receipt },
];

export function Payments() {
  const [activeTab, setActiveTab] = useState<TabId>("history");

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Thanh toán</h1>
          <p className="text-sm text-gray-500">Quản lý giao dịch, cổng thanh toán và hóa đơn</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="border-b border-gray-200">
        <nav className="-mb-px flex space-x-8" aria-label="Tabs">
          {TABS.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as TabId)}
                className={`
                  group inline-flex items-center border-b-2 py-4 px-1 text-sm font-medium
                  ${isActive
                    ? "border-primary text-primary"
                    : "border-transparent text-gray-500 hover:border-gray-300 hover:text-gray-700"
                  }
                `}
              >
                <Icon
                  className={`
                    -ml-0.5 mr-2 h-5 w-5
                    ${isActive ? "text-primary" : "text-gray-400 group-hover:text-gray-500"}
                  `}
                />
                {tab.label}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Content */}
      <div className="mt-6">
        {activeTab === "history" && <TransactionHistory />}
        {activeTab === "gateways" && <PaymentGateways />}
        {activeTab === "invoices" && <EInvoices />}
      </div>
    </div>
  )
}
