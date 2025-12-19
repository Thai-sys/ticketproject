"use client";

import { useState } from "react";
import { addCombo } from "@/actions/combo-action";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";

export function CreateComboForm({ onClose, onSaved }) {
  const [values, setValues] = useState({ name: "", description: "", price: "" });
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setValues({ ...values, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    const res = await addCombo({
      ...values,
      price: Number(values.price),
    });

    setLoading(false);
    if (res?.ok) {
      toast.success("Thêm combo thành công!");
      onSaved?.();
    } else {
      toast.error(res?.message || "Lỗi khi thêm combo");
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <h2 className="text-xl font-semibold mb-4">Thêm Combo Mới</h2>

      <div>
        <label className="block text-sm text-gray-400 mb-1">Tên combo</label>
        <Input
          name="name"
          value={values.name}
          onChange={handleChange}
          placeholder="VD: Combo Bắp + Nước"
          required
        />
      </div>

      <div>
        <label className="block text-sm text-gray-400 mb-1">Mô tả</label>
        <Input
          name="description"
          value={values.description}
          onChange={handleChange}
          placeholder="VD: 1 bắp lớn + 2 nước ngọt"
        />
      </div>

      <div>
        <label className="block text-sm text-gray-400 mb-1">Giá (VNĐ)</label>
        <Input
          name="price"
          type="number"
          value={values.price}
          onChange={handleChange}
          placeholder="VD: 80000"
          min={0}
          required
        />
      </div>

      <div className="flex justify-end gap-3 mt-6">
        <Button type="button" variant="secondary" onClick={onClose}>
          Hủy
        </Button>
        <Button type="submit" disabled={loading}>
          {loading ? "Đang lưu..." : "Lưu"}
        </Button>
      </div>
    </form>
  );
}
