import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom"
import { MainLayout } from "./components/layout/MainLayout"
import { Dashboard } from "./pages/Dashboard"
import { Orders } from "./pages/Orders"
import { Products } from "./pages/Products"
import { Inventory } from "./pages/Inventory"
import { Customers } from "./pages/Customers"
import { Shipping } from "./pages/Shipping"
import { Promotions } from "./pages/Promotions"
import { Payments } from "./pages/Payments"
import { Reports } from "./pages/Reports"
import { Settings } from "./pages/Settings"

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<MainLayout />}>
          <Route index element={<Dashboard />} />
          <Route path="orders" element={<Orders />} />
          <Route path="products" element={<Products />} />
          <Route path="inventory" element={<Inventory />} />
          <Route path="shipping" element={<Shipping />} />
          <Route path="customers" element={<Customers />} />
          <Route path="promotions" element={<Promotions />} />
          <Route path="payments" element={<Payments />} />
          <Route path="reports/*" element={<Reports />} />
          <Route path="settings/*" element={<Settings />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}

export default App
