"use client";

import { useEffect } from "react";
import { useSearchParams, usePathname, useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";

export default function FilterStatusCombo() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();

  // Lấy trạng thái hiện tại từ URL
  const currentStatus = searchParams.get("isActive");

  // 👉 Nếu mới vô trang, chưa có isActive → mặc định true
  useEffect(() => {
    if (currentStatus === null) {
      const params = new URLSearchParams(searchParams.toString());
      params.set("isActive", "true");
      params.set("page", "1");
      router.replace(`${pathname}?${params.toString()}`);
    }
  }, [currentStatus, pathname, router, searchParams]);

  // Xử lý click filter
  const handleFilter = (status) => {
    const params = new URLSearchParams(searchParams.toString());
    params.set("isActive", status);
    params.set("page", "1"); // reset về trang đầu
    router.replace(`${pathname}?${params.toString()}`);
  };

  // Màu đỏ nhẹ – không chói
  const activeClass =
    "bg-red-500/20 text-red-400 border border-red-500/30 hover:bg-red-500/30";

  const normalClass =
    "bg-zinc-800 text-zinc-300 border border-zinc-700 hover:bg-zinc-700";

  // Nếu chưa có param thì coi như true
  const isActiveValue = currentStatus ?? "true";

  return (
    <div className="flex gap-2">
      {/* Hoạt động */}
      <Button
        variant="ghost"
        className={isActiveValue === "true" ? activeClass : normalClass}
        onClick={() => handleFilter("true")}
      >
        Hoạt động
      </Button>

      {/* Bị khóa */}
      <Button
        variant="ghost"
        className={isActiveValue === "false" ? activeClass : normalClass}
        onClick={() => handleFilter("false")}
      >
        Bị khóa
      </Button>
    </div>
  );
}
