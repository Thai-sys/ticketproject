"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { X, Save, Edit } from "lucide-react";
import { updateSeat, getSeatTypes } from "@/actions/seat-action";
import { useEffect } from "react";

export default function EditSeatForm({ seat, onClose, onUpdated }) {
  const [loading, setLoading] = useState(false);
  const [seatTypes, setSeatTypes] = useState([]);

  const [form, setForm] = useState({
    seatType: seat.seatType,
    row: seat.row || "",
    seatNumber: seat.seatNumber,
    isActive: seat.isActive,
  });

  useEffect(() => {
    getSeatTypes().then((res) => {
      if (res?.data) setSeatTypes(res.data);
    });
  }, []);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm({
      ...form,
      [name]: type === "checkbox" ? checked : value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    const res = await updateSeat(seat.seatId, {
      ...form,
      seatNumber: Number(form.seatNumber),
    });

    setLoading(false);

    if (res?.success) {
      onUpdated?.();
      onClose();
    } else {
      alert(res?.message || "Cập nhật ghế thất bại");
    }
  };

  return (
    <div className="bg-gray-900 border border-gray-700 rounded-xl p-6 w-full max-w-lg space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-bold text-white flex items-center gap-2">
          <Edit className="w-5 h-5 text-indigo-400" />
          Chỉnh sửa ghế
        </h3>
        <Button variant="ghost" size="icon" onClick={onClose}>
          <X className="w-4 h-4" />
        </Button>
      </div>

      {/* Info */}
      <div className="flex gap-2 text-sm">
        <Badge className="bg-indigo-600/70">
          {seat.cinemaName}
        </Badge>
        <Badge className="bg-yellow-600/70">
          {seat.roomName}
        </Badge>
      </div>

      {/* Form */}
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Seat type */}
        <div>
          <label className="block text-sm mb-1 text-gray-300">Loại ghế</label>
          <select
            name="seatType"
            value={form.seatType}
            onChange={handleChange}
            className="w-full rounded-md bg-gray-800 border border-gray-600 px-3 py-2 text-white"
            required
          >
            {seatTypes.map((type) => (
              <option key={type} value={type}>
                {type}
              </option>
            ))}
          </select>
        </div>

        {/* Row */}
        <div>
          <label className="block text-sm mb-1 text-gray-300">Hàng ghế</label>
          <input
            type="text"
            name="row"
            value={form.row}
            onChange={handleChange}
            className="w-full rounded-md bg-gray-800 border border-gray-600 px-3 py-2 text-white"
            placeholder="Ví dụ: A, B, C..."
          />
        </div>

        {/* Seat number */}
        <div>
          <label className="block text-sm mb-1 text-gray-300">Số ghế</label>
          <input
            type="number"
            name="seatNumber"
            value={form.seatNumber}
            onChange={handleChange}
            className="w-full rounded-md bg-gray-800 border border-gray-600 px-3 py-2 text-white"
            min={1}
            required
          />
        </div>

        {/* Active */}
        <div className="flex items-center gap-2">
          <input
            type="checkbox"
            name="isActive"
            checked={form.isActive}
            onChange={handleChange}
            className="w-4 h-4"
          />
          <span className="text-sm text-gray-300">Ghế đang hoạt động</span>
        </div>

        {/* Actions */}
        <div className="flex justify-end gap-3 pt-4">
          <Button type="button" variant="outline" onClick={onClose}>
            Hủy
          </Button>
          <Button type="submit" disabled={loading}>
            <Save className="w-4 h-4 mr-1" />
            {loading ? "Đang lưu..." : "Lưu thay đổi"}
          </Button>
        </div>
      </form>
    </div>
  );
}
