"use client";

import { useState } from "react";
import { addSeatPrice, updateSeatPrice } from "@/actions/seat-action";
import { toast } from "sonner";

export default function SeatPriceForm({ seatTypes, initialData, onSuccess, onClose }) {
  const [form, setForm] = useState(
    initialData || { seatType: seatTypes[0] || "", dayOfWeek: 0, price: "" }
  );
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
  e.preventDefault();
  setLoading(true);

  const payload = {
    ...form,
    dayOfWeek: Number(form.dayOfWeek),
    price: Number(form.price),
  };

  const action = initialData ? updateSeatPrice : addSeatPrice;
  const res = await action(payload);

  setLoading(false);
  if (res.ok) {
    toast.success(res.message || "Thành công");
    onSuccess();
  } else {
    toast.error(res.error || "Đã tồn tại giá vé cho loại ghế này");
  }
};


  return (
   <form onSubmit={handleSubmit} className="space-y-6">
  {/* Loại ghế */}
  <div>
    <label className="block text-sm font-medium text-gray-300 mb-2">
      Loại ghế
    </label>
    <select
      name="seatType"
      value={form.seatType}
      onChange={handleChange}
      className="w-full bg-gray-800 text-white border border-gray-700 rounded-md px-3 py-2 text-sm"
      disabled={!!initialData}
    >
      {seatTypes.map((type) => (
        <option key={type} value={type}>
          {type}
        </option>
      ))}
    </select>
  </div>

  {/* Ngày trong tuần */}
  <div>
    <label className="block text-sm font-medium text-gray-300 mb-2">
      Ngày trong tuần
    </label>
    <select
      name="dayOfWeek"
      value={form.dayOfWeek}
      onChange={handleChange}
      className="w-full bg-gray-800 text-white border border-gray-700 rounded-md px-3 py-2 text-sm"
      disabled={!!initialData}
    >
      {["Chủ nhật","Thứ 2","Thứ 3","Thứ 4","Thứ 5","Thứ 6","Thứ 7"].map((d, i) => (
        <option key={i} value={i}>
          {d}
        </option>
      ))}
    </select>
  </div>

  {/* Giá vé */}
  <div>
    <label className="block text-sm font-medium text-gray-300 mb-2">
      Giá (VND)
    </label>
    <input
      type="number"
      name="price"
      value={form.price}
      onChange={handleChange}
      className="w-full bg-gray-800 text-white border border-gray-700 rounded-md px-3 py-2 text-sm"
      required
    />
  </div>

  {/* Buttons */}
  <div className="flex justify-end gap-3 pt-4 border-t border-gray-700 mt-4">
    <button
      type="button"
      onClick={onClose}
      className="px-4 py-2 border border-red-600 text-red-400 rounded-lg hover:bg-red-700/30 transition"
    >
      Hủy
    </button>
   <button
  type="submit"
  disabled={loading}
  className="px-4 py-2 bg-white text-gray-900 font-semibold rounded-lg disabled:opacity-50 transition hover:bg-gray-100"
>
  {loading ? "Đang lưu..." : initialData ? "Cập nhật" : "Thêm mới"}
</button>

  </div>
</form>

  );
}
