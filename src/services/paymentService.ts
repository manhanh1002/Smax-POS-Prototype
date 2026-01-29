import { orderService } from "./orderService"

export interface Transaction {
  id: string
  orderId: string
  customer: string
  amount: number
  method: 'credit_card' | 'bank_transfer' | 'cash' | 'e_wallet'
  status: 'completed' | 'pending' | 'failed'
  date: string
  createdAt: string
}

export const paymentService = {
  getAllTransactions(): Transaction[] {
    const orders = orderService.getAll()
    const methods: Transaction['method'][] = ["credit_card", "bank_transfer", "cash", "e_wallet"]
    
    return orders.map((o, idx) => {
      const paid = o.paymentStatus === "paid"
      // Deterministic status based on order ID hash or simple logic
      // If paid, it's completed. If pending, it's pending.
      // To keep it interesting but consistent, we can use idx for failed cases if not paid
      
      let status: Transaction['status'] = 'pending'
      if (paid) {
        status = 'completed'
      } else {
        // Deterministic pseudo-random for non-paid orders
        // Use last char of ID to decide
        const lastChar = o.id.charCodeAt(o.id.length - 1)
        status = lastChar % 5 === 0 ? 'failed' : 'pending'
      }

      // Use stored payment method if available, otherwise mock it
      let method = o.paymentMethod as Transaction['method'];
      if (!method || !methods.includes(method)) {
          // Map common codes to valid methods
          if (o.paymentMethod === 'cod') method = 'cash';
          else if (o.paymentMethod === 'transfer') method = 'bank_transfer';
          else method = methods[idx % methods.length];
      }

      return {
        id: `TRX-${o.id.replace("ORD-", "")}`,
        orderId: o.id,
        customer: o.customerName,
        amount: o.totalAmount,
        method,
        status,
        date: new Date(o.updatedAt).toLocaleString("vi-VN"), // Display format
        createdAt: o.createdAt // ISO format for sorting/charts
      }
    }).sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
  },

  getMethodLabel(method: string) {
    switch (method) {
      case "credit_card": return "Thẻ tín dụng"
      case "bank_transfer": return "Chuyển khoản"
      case "cash": return "Tiền mặt"
      case "e_wallet": return "Ví điện tử"
      default: return method
    }
  }
}
