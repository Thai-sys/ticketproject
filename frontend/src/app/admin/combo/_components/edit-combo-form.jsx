"use client";

import { useState, useMemo } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import { updateCombo } from "@/actions/combo-action";

export default function EditComboForm({ combo, onClose, onSaved }) {
  const originalData = useMemo(
    () => ({
      name: combo?.name || "",
      price: combo?.price,
      description: combo?.description || "",
    }),
    [combo]
  );

  const [formData, setFormData] = useState(originalData);
  const [loading, setLoading] = useState(false);

  // Kiểm tra xem dữ liệu có thay đổi không
  const isChanged =
    formData.name !== originalData.name ||
    formData.price !== originalData.price ||
    formData.description !== originalData.description;

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: name === "price" ? Number(value) : value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!isChanged) {
      toast.info("Không có thay đổi nào để cập nhật!");
      return;
    }

    setLoading(true);
    const res = await updateCombo(combo.comboId, formData);
    setLoading(false);

    if (res?.ok) {
      toast.success("Cập nhật combo thành công!");
      onSaved?.();
    } else {
      toast.error(res?.message || "Cập nhật combo thất bại!");
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-6 bg-gray-900 p-6 rounded-xl border border-gray-700"
    >
      <h2 className="text-xl font-bold text-white border-b border-gray-700 pb-3">
        Chỉnh sửa Combo
      </h2>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-gray-300 mb-1">Tên Combo</label>
          <Input
            name="name"
            value={formData.name}
            onChange={handleChange}
            placeholder="Nhập tên combo..."
            required
          />
        </div>

        <div>
          <label className="block text-gray-300 mb-1">Giá (VNĐ)</label>
          <Input
            name="price"
            type="number"
            value={formData.price}
            onChange={handleChange}
            min="0"
            required
          />
        </div>
      </div>

      <div>
        <label className="block text-gray-300 mb-1">Mô tả</label>
        <Textarea
          name="description"
          value={formData.description}
          onChange={handleChange}
          placeholder="Nhập mô tả combo..."
          rows={3}
        />
      </div>

      <div className="flex justify-end gap-3 pt-3 border-t border-gray-700">
        <Button type="button" variant="secondary" onClick={onClose}>
          Hủy
        </Button>
        <Button
          type="submit"
          disabled={loading || !isChanged}
          variant="yellow"
        >
          {loading ? "Đang lưu..." : isChanged ? "Lưu thay đổi" : "Không có thay đổi"}
        </Button>
      </div>
    </form>
  );
}
