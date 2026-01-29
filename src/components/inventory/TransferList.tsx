import { useState, useEffect } from "react";
import { Plus, Check, X, Eye, ArrowRight } from "lucide-react";
import { Button } from "../common/Button";
import { Input } from "../common/Input";
import { Select } from "../common/Select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "../common/Table";
import { Badge } from "../common/Badge";
import { StockTransfer, Product, Warehouse } from "../../types";
import { inventoryService } from "../../services/inventoryService";
import { warehouseService } from "../../services/warehouseService";
import { productService } from "../../services/productService";
import { formatDate } from "../../lib/utils";

export function TransferList() {
  const [transfers, setTransfers] = useState<StockTransfer[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [viewTransfer, setViewTransfer] = useState<StockTransfer | null>(null);

  // Create Form State
  const [warehouses, setWarehouses] = useState<Warehouse[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [formData, setFormData] = useState<{
    sourceId: number;
    destId: number;
    note: string;
    items: { productId: number; variantId?: string; quantity: number }[];
  }>({
    sourceId: 0,
    destId: 0,
    note: "",
    items: [],
  });
  
  // Item Selection State
  const [selectedProduct, setSelectedProduct] = useState<string>("");
  const [selectedVariant, setSelectedVariant] = useState<string>("");
  const [qty, setQty] = useState<number>(1);

  const loadData = () => {
    setTransfers(inventoryService.getAllTransfers());
    setWarehouses(warehouseService.getAll());
    setProducts(productService.getAll());
  };
  
  const getSelectedProductVariants = () => {
      if (!selectedProduct) return [];
      const p = products.find(prod => prod.id === parseInt(selectedProduct));
      return p?.hasVariants && p.variants ? p.variants : [];
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleCreate = () => {
    if (formData.sourceId === 0 || formData.destId === 0 || formData.items.length === 0) {
        alert("Vui lòng chọn kho và ít nhất 1 sản phẩm");
        return;
    }
    if (formData.sourceId === formData.destId) {
        alert("Kho nhận phải khác kho xuất");
        return;
    }

    try {
        inventoryService.createTransferRequest({
            sourceWarehouseId: formData.sourceId,
            destWarehouseId: formData.destId,
            items: formData.items,
            note: formData.note,
            createdBy: "Admin", // Mock user
        });
        setIsModalOpen(false);
        setFormData({ sourceId: 0, destId: 0, note: "", items: [] });
        loadData();
    } catch (error: any) {
        alert(error.message);
    }
  };

  const handleApprove = (id: string) => {
    if (confirm("Xác nhận duyệt phiếu chuyển kho này? Tồn kho sẽ được cập nhật ngay lập tức.")) {
        inventoryService.approveTransfer(id, "Admin");
        loadData();
        setViewTransfer(null);
    }
  };

  const handleCancel = (id: string) => {
    if (confirm("Hủy phiếu yêu cầu này?")) {
        inventoryService.cancelTransfer(id);
        loadData();
        setViewTransfer(null);
    }
  };

  const addItem = () => {
      if (!selectedProduct || qty <= 0) return;
      const pid = parseInt(selectedProduct);
      const variants = getSelectedProductVariants();
      
      if (variants.length > 0 && !selectedVariant) {
          alert("Vui lòng chọn biến thể");
          return;
      }
      
      setFormData(prev => {
          // Check if item exists (match product AND variant)
          const exists = prev.items.find(i => i.productId === pid && i.variantId === selectedVariant);
          if (exists) {
              return {
                  ...prev,
                  items: prev.items.map(i => (i.productId === pid && i.variantId === selectedVariant) ? { ...i, quantity: i.quantity + qty } : i)
              };
          }
          return { ...prev, items: [...prev.items, { productId: pid, variantId: selectedVariant || undefined, quantity: qty }] };
      });
      // Reset selections
      // setSelectedProduct(""); // Keep product selected for faster entry? No, reset is better
      setQty(1);
      // Don't reset product if user wants to add another variant of same product? 
      // Let's reset for now.
      setSelectedProduct("");
      setSelectedVariant("");
  };

  const removeItem = (pid: number, vid?: string) => {
      setFormData(prev => ({
          ...prev,
          items: prev.items.filter(i => !(i.productId === pid && i.variantId === vid))
      }));
  };

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <Button onClick={() => setIsModalOpen(true)}>
          <Plus className="mr-2 h-4 w-4" />
          Tạo phiếu chuyển kho
        </Button>
      </div>

      <div className="rounded-md border bg-card shadow-sm overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Mã phiếu</TableHead>
              <TableHead>Ngày tạo</TableHead>
              <TableHead>Từ kho</TableHead>
              <TableHead>Đến kho</TableHead>
              <TableHead className="text-center">Số lượng SP</TableHead>
              <TableHead>Trạng thái</TableHead>
              <TableHead className="text-right">Hành động</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {transfers.length === 0 && (
                <TableRow>
                    <TableCell colSpan={7} className="text-center py-8 text-gray-500">Chưa có phiếu chuyển kho nào</TableCell>
                </TableRow>
            )}
            {transfers.map((t) => (
              <TableRow key={t.id} className="hover:bg-gray-50">
                <TableCell className="font-mono text-sm font-medium">{t.id}</TableCell>
                <TableCell className="text-sm text-gray-500">{formatDate(t.createdAt)}</TableCell>
                <TableCell>{t.sourceWarehouseName}</TableCell>
                <TableCell>{t.destWarehouseName}</TableCell>
                <TableCell className="text-center">{t.items.reduce((acc, i) => acc + i.quantity, 0)}</TableCell>
                <TableCell>
                  {t.status === 'completed' && <Badge variant="success">Đã hoàn thành</Badge>}
                  {t.status === 'pending' && <Badge variant="warning">Chờ duyệt</Badge>}
                  {t.status === 'cancelled' && <Badge variant="destructive">Đã hủy</Badge>}
                </TableCell>
                <TableCell className="text-right">
                   <Button variant="ghost" size="sm" onClick={() => setViewTransfer(t)}>
                       <Eye className="h-4 w-4 mr-1" /> Chi tiết
                   </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      {/* Create Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <div className="w-full max-w-2xl bg-white rounded-lg shadow-lg flex flex-col max-h-[90vh]">
            <div className="px-6 py-4 border-b flex justify-between items-center">
                 <h2 className="text-lg font-bold">Tạo phiếu chuyển kho</h2>
                 <button onClick={() => setIsModalOpen(false)}><X className="h-5 w-5 text-gray-500" /></button>
            </div>
            
            <div className="p-6 space-y-6 overflow-y-auto flex-1">
                <div className="flex items-center gap-4">
                    <div className="space-y-2 flex-1">
                        <label className="text-sm font-medium">Kho Xuất (Nguồn)</label>
                        <Select 
                            value={formData.sourceId}
                            onChange={(e) => setFormData({...formData, sourceId: parseInt(e.target.value)})}
                        >
                            <option value={0} disabled>-- Chọn kho xuất --</option>
                            {warehouses.map(w => <option key={w.id} value={w.id}>{w.name}</option>)}
                        </Select>
                    </div>
                    <div className="flex justify-center pt-6">
                        <ArrowRight className="text-gray-400" />
                    </div>
                    <div className="space-y-2 flex-1">
                        <label className="text-sm font-medium">Kho Nhập (Đích)</label>
                        <Select 
                            value={formData.destId}
                            onChange={(e) => setFormData({...formData, destId: parseInt(e.target.value)})}
                        >
                            <option value={0} disabled>-- Chọn kho nhập --</option>
                            {warehouses.map(w => <option key={w.id} value={w.id}>{w.name}</option>)}
                        </Select>
                    </div>
                </div>

                <div className="border-t pt-4">
                    <h3 className="text-sm font-medium mb-3">Thêm sản phẩm</h3>
                    <div className="grid gap-4 bg-gray-50 p-4 rounded-lg border">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <label className="text-sm font-medium text-gray-700">Chọn sản phẩm</label>
                                <select 
                                    className="w-full h-10 rounded-md border border-gray-300 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                                    value={selectedProduct}
                                    onChange={(e) => {
                                        setSelectedProduct(e.target.value);
                                        setSelectedVariant("");
                                    }}
                                >
                                    <option value="" disabled>-- Chọn sản phẩm --</option>
                                    {products.map(p => (
                                        <option key={p.id} value={String(p.id)}>{p.name} ({p.sku})</option>
                                    ))}
                                </select>
                            </div>
                            
                            {getSelectedProductVariants().length > 0 && (
                                <div className="space-y-2">
                                    <label className="text-sm font-medium text-gray-700">Chọn biến thể</label>
                                    <select 
                                        className="w-full h-10 rounded-md border border-gray-300 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                                        value={selectedVariant}
                                        onChange={(e) => setSelectedVariant(e.target.value)}
                                    >
                                        <option value="" disabled>-- Chọn biến thể --</option>
                                        {getSelectedProductVariants().map(v => (
                                            <option key={v.id} value={v.id}>{v.name} ({v.sku})</option>
                                        ))}
                                    </select>
                                </div>
                            )}
                        </div>

                        <div className="flex items-end gap-3">
                            <div className="space-y-2">
                                <label className="text-sm font-medium text-gray-700">Số lượng</label>
                                <Input 
                                    type="number" 
                                    min="1" 
                                    className="w-32 h-10 bg-white" 
                                    value={qty} 
                                    onChange={(e) => setQty(parseInt(e.target.value))} 
                                />
                            </div>
                            <Button className="h-10" onClick={addItem} disabled={!selectedProduct}>
                                <Plus className="mr-2 h-4 w-4" />
                                Thêm vào phiếu
                            </Button>
                        </div>
                    </div>
                </div>

                <div className="mt-4 border rounded-md overflow-hidden">
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Mã SKU</TableHead>
                                <TableHead>Tên sản phẩm</TableHead>
                                <TableHead>Phân loại</TableHead>
                                <TableHead className="text-center">Số lượng</TableHead>
                                <TableHead className="text-right">Hành động</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {formData.items.length === 0 ? (
                                <TableRow>
                                    <TableCell colSpan={5} className="text-center py-4 text-gray-500 italic">
                                        Chưa có sản phẩm nào được chọn
                                    </TableCell>
                                </TableRow>
                            ) : (
                                formData.items.map((item, idx) => {
                                    const p = products.find(prod => prod.id === item.productId);
                                    let variantName = "-";
                                    let sku = p?.sku;
                                    
                                    if (item.variantId && p?.variants) {
                                        const v = p.variants.find(vr => vr.id === item.variantId);
                                        if (v) {
                                            variantName = v.options?.join(" - ") || v.name;
                                            sku = v.sku;
                                        }
                                    }

                                    return (
                                        <TableRow key={idx}>
                                            <TableCell className="font-mono">{sku}</TableCell>
                                            <TableCell className="font-medium">{p?.name}</TableCell>
                                            <TableCell>{variantName}</TableCell>
                                            <TableCell className="text-center">{item.quantity}</TableCell>
                                            <TableCell className="text-right">
                                                <Button variant="ghost" size="sm" onClick={() => removeItem(item.productId, item.variantId)} className="text-red-500 hover:text-red-700 hover:bg-red-50">
                                                    <X className="h-4 w-4" />
                                                </Button>
                                            </TableCell>
                                        </TableRow>
                                    );
                                })
                            )}
                        </TableBody>
                    </Table>
                </div>

                <div className="space-y-2">
                    <label className="text-sm font-medium">Ghi chú</label>
                    <Input value={formData.note} onChange={(e) => setFormData({...formData, note: e.target.value})} placeholder="Lý do chuyển kho..." />
                </div>
            </div>

            <div className="px-6 py-4 border-t bg-gray-50 flex justify-end gap-2">
                <Button variant="outline" onClick={() => setIsModalOpen(false)}>Hủy bỏ</Button>
                <Button onClick={handleCreate}>Tạo phiếu yêu cầu</Button>
            </div>
          </div>
        </div>
      )}

      {/* Detail Modal */}
      {viewTransfer && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
            <div className="w-full max-w-lg bg-white rounded-lg shadow-lg p-6 space-y-6">
                <div className="flex justify-between items-start">
                    <div>
                        <h2 className="text-xl font-bold">{viewTransfer.id}</h2>
                        <p className="text-sm text-gray-500">Tạo bởi {viewTransfer.createdBy} lúc {formatDate(viewTransfer.createdAt)}</p>
                    </div>
                    <button onClick={() => setViewTransfer(null)}><X className="h-5 w-5 text-gray-500" /></button>
                </div>

                <div className="grid grid-cols-2 gap-4 bg-gray-50 p-4 rounded-lg">
                    <div>
                        <span className="text-xs text-gray-500 uppercase font-semibold">Từ kho</span>
                        <p className="font-medium">{viewTransfer.sourceWarehouseName}</p>
                    </div>
                    <div>
                        <span className="text-xs text-gray-500 uppercase font-semibold">Đến kho</span>
                        <p className="font-medium">{viewTransfer.destWarehouseName}</p>
                    </div>
                </div>

                <div>
                    <h3 className="text-sm font-medium mb-2">Danh sách sản phẩm</h3>
                    <div className="border rounded-md overflow-hidden">
                        <table className="w-full text-sm">
                            <thead className="bg-gray-100">
                                <tr>
                                    <th className="px-3 py-2 text-left">Sản phẩm</th>
                                    <th className="px-3 py-2 text-right">Số lượng</th>
                                </tr>
                            </thead>
                            <tbody>
                                {viewTransfer.items.map((item, idx) => (
                                    <tr key={idx} className="border-t">
                                        <td className="px-3 py-2">{item.productName} <span className="text-gray-400">({item.sku})</span></td>
                                        <td className="px-3 py-2 text-right font-medium">{item.quantity}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>

                {viewTransfer.note && (
                    <div className="text-sm">
                        <span className="font-medium">Ghi chú:</span> {viewTransfer.note}
                    </div>
                )}

                <div className="pt-4 border-t flex justify-end gap-2">
                    {viewTransfer.status === 'pending' ? (
                        <>
                            <Button variant="destructive" onClick={() => handleCancel(viewTransfer.id)}>Hủy phiếu</Button>
                            <Button variant="success" onClick={() => handleApprove(viewTransfer.id)}>
                                <Check className="mr-2 h-4 w-4" /> Duyệt chuyển kho
                            </Button>
                        </>
                    ) : (
                        <div className="w-full text-center text-gray-500 italic">
                            Phiếu đã {viewTransfer.status === 'completed' ? 'hoàn thành' : 'bị hủy'}
                        </div>
                    )}
                </div>
            </div>
        </div>
      )}
    </div>
  );
}
