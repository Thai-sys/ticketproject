"use client";

import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from "@/components/ui/select";

export default function FilterRating({ value, onChange, placeholder = "Chọn đánh giá..." }) {
  const ratings = [1, 2, 3, 4, 5];

  const handleChange = (val) => {
    // Nếu chọn "all", trả về rỗng để clear filter
    if (val === "all") onChange("");
    else onChange(val);
  };

  return (
    <Select value={value || "all"} onValueChange={handleChange}>
      <SelectTrigger className="w-[150px]">
        <SelectValue placeholder={placeholder} />
      </SelectTrigger>
      <SelectContent>
        {/* Tùy chọn "Tất cả" dùng value đặc biệt "all" */}
        <SelectItem value="all">Tất cả</SelectItem>

        {ratings.map((r) => (
          <SelectItem key={r} value={String(r)}>
            {r}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
