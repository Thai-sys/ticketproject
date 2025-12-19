"use client";

import { useState, useEffect } from "react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

export default function FilterPaymentStatus({ value, placeholder = "Lọc theo trạng thái", onChange }) {
  const [selected, setSelected] = useState(value || "SUCCESS");

  useEffect(() => {
    setSelected(value || "SUCCESS");
  }, [value]);

  const handleChange = (v) => {
    setSelected(v);
    onChange(v);
  };

  // Map trạng thái → màu sắc
  const statusColors = {
    SUCCESS: "text-green-600",
    PENDING: "text-yellow-600",
    FAILED: "text-red-600",
    REFUNDED: "text-blue-600",
    PRINTED: "text-purple-600",
  };

  const statusLabels = {
    SUCCESS: "Đã thanh toán",
    PENDING: "Chờ thanh toán",
    FAILED: "Thất bại",
    REFUNDED: "Đã hoàn tiền",
    PRINTED: "Đã in",
  };

  return (
    <Select value={selected} onValueChange={handleChange}>
      <SelectTrigger className="w-[200px]">
        <SelectValue placeholder={placeholder} />
      </SelectTrigger>
      <SelectContent>
        {Object.entries(statusLabels).map(([key, label]) => (
          <SelectItem key={key} value={key}>
            <span className={statusColors[key]}>{label}</span>
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
