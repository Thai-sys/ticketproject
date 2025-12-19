"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Input } from "@/components/ui/input";

export function FilterDate() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const currentDate = searchParams.get("date") || "";

  const [date, setDate] = useState(currentDate);

  const handleChange = (e) => {
    const value = e.target.value;
    setDate(value);

    const query = searchParams.get("query") || "";
    const page = 1; // reset page khi filter

    router.replace(
      `/admin/showtime?page=${page}&query=${encodeURIComponent(
        query
      )}&date=${encodeURIComponent(value)}`
    );
  };

  return (
    <div className="flex items-center gap-2">
      <label className="text-sm text-gray-400 whitespace-nowrap">
        Ngày chiếu:
      </label>
      <Input
        type="date"
        value={date}
        onChange={handleChange}
        className="w-[180px]" // chiều rộng cố định
      />
    </div>
  );
}
