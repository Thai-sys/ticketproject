"use client";

import { useState, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@/components/ui/select";

export default function FilterUsable({ initialUsable = "true" }) {
  const router = useRouter();
  const searchParams = useSearchParams();

  const usableQuery = searchParams.get("usable");
  const [usable, setUsable] = useState(usableQuery || initialUsable);

  // Khi mount lần đầu, nếu chưa có query, set mặc định true
  useEffect(() => {
    if (!usableQuery) {
      const params = new URLSearchParams(searchParams.toString());
      params.set("usable", initialUsable);
      params.set("page", "1");
      router.replace(`/admin/coupon?${params.toString()}`);
    }
  }, []);

  // Đồng bộ state khi query thay đổi (back/forward)
  useEffect(() => {
    setUsable(usableQuery || initialUsable);
  }, [usableQuery]);

  const handleChange = (val) => {
    const params = new URLSearchParams(searchParams.toString());
    params.set("page", "1");
    if (val && val !== "all") params.set("usable", val);
    else params.delete("usable");

    router.replace(`/admin/coupon?${params.toString()}`);
    setUsable(val);
  };

  return (
    <Select value={usable} onValueChange={handleChange}>
      <SelectTrigger className="bg-gray-800 border-gray-600 text-white w-full sm:w-60">
        <SelectValue placeholder="Tất cả trạng thái" />
      </SelectTrigger>
      <SelectContent className="bg-gray-800 text-white border-gray-600 max-h-60 overflow-y-auto">
       
        <SelectItem value="true">Còn hiệu lực</SelectItem>
        <SelectItem value="false">Hết hạn</SelectItem>
      </SelectContent>
    </Select>
  );
}
