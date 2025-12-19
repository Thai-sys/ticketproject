"use client";

import { useState, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from "@/components/ui/select";

export default function FilterActive({ initialActive = "true" }) {
  const router = useRouter();
  const searchParams = useSearchParams();

  // Lấy query hiện tại hoặc fallback về initialActive
  const activeParam = searchParams.get("isActive") || initialActive;
  const [isActive, setIsActive] = useState(activeParam);

  useEffect(() => {
    setIsActive(activeParam);
  }, [activeParam]);

  const handleChange = (val) => {
    const params = new URLSearchParams(searchParams.toString());
    params.set("page", "1"); // reset page khi đổi filter

    if (val && val !== "all") {
      params.set("isActive", val);
    } else {
      params.delete("isActive");
    }

    router.replace(`/admin/coupon?${params.toString()}`);
    setIsActive(val);
  };

  return (
    <Select value={isActive} onValueChange={handleChange}>
      <SelectTrigger className="bg-gray-800 border-gray-600 text-white w-full sm:w-60">
        <SelectValue placeholder="Tất cả trạng thái hoạt động" />
      </SelectTrigger>
      <SelectContent className="bg-gray-800 text-white border-gray-600 max-h-60 overflow-y-auto">
    
        <SelectItem value="true">Đang hoạt động</SelectItem>
        <SelectItem value="false">Đã khóa</SelectItem>
      </SelectContent>
    </Select>
  );
}
