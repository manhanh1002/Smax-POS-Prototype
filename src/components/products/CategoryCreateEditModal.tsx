import { useState, useEffect } from "react";
import { X } from "lucide-react";
import { Button } from "../common/Button";
import { Input } from "../common/Input";
import { Category } from "../../types";

interface CategoryCreateEditModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: any) => void;
  initialData?: Category | null;
}

export function CategoryCreateEditModal({
  isOpen,
  onClose,
  onSubmit,
  initialData,
}: CategoryCreateEditModalProps) {
  const [formData, setFormData] = useState({
    name: "",
    slug: "",
    description: "",
  });

  useEffect(() => {
    if (initialData) {
      setFormData({
        name: initialData.name,
        slug: initialData.slug,
        description: initialData.description || "",
      });
    } else {
      setFormData({
        name: "",
        slug: "",
        description: "",
      });
    }
  }, [initialData, isOpen]);

  // Auto-generate slug from name if not manually edited
  const handleNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const name = e.target.value;
    if (!initialData) {
        const slug = name
            .toLowerCase()
            .normalize("NFD")
            .replace(/[\u0300-\u036f]/g, "")
            .replace(/[đĐ]/g, "d")
            .replace(/[^a-z0-9\s-]/g, "")
            .replace(/\s+/g, "-");
        setFormData(prev => ({ ...prev, name, slug }));
    } else {
        setFormData(prev => ({ ...prev, name }));
    }
  };

  if (!isOpen) return null;

  const handleSubmit = () => {
    if (!formData.name || !formData.slug) return;
    onSubmit(formData);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
      <div className="w-full max-w-md bg-white rounded-lg shadow-lg">
        <div className="flex items-center justify-between px-6 py-4 border-b">
          <h2 className="text-lg font-semibold">
            {initialData ? "Chỉnh sửa danh mục" : "Thêm danh mục mới"}
          </h2>
          <button onClick={onClose} className="text-gray-500 hover:text-gray-700">
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="p-6 space-y-4">
          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-700">
              Tên danh mục <span className="text-red-500">*</span>
            </label>
            <Input
              value={formData.name}
              onChange={handleNameChange}
              placeholder="Nhập tên danh mục"
            />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-700">
              Slug (Đường dẫn) <span className="text-red-500">*</span>
            </label>
            <Input
              value={formData.slug}
              onChange={(e) => setFormData({ ...formData, slug: e.target.value })}
              placeholder="tu-dong-tao-tu-ten"
            />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-700">Mô tả</label>
            <textarea
              className="w-full min-h-[100px] rounded-md border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/50"
              value={formData.description}
              onChange={(e) =>
                setFormData({ ...formData, description: e.target.value })
              }
              placeholder="Nhập mô tả danh mục..."
            />
          </div>
        </div>

        <div className="px-6 py-4 border-t bg-gray-50 flex justify-between items-center">
          <Button variant="outline" onClick={onClose}>
            Hủy
          </Button>
          <Button
            onClick={handleSubmit}
            disabled={!formData.name || !formData.slug}
          >
            {initialData ? "Lưu thay đổi" : "Tạo danh mục"}
          </Button>
        </div>
      </div>
    </div>
  );
}
