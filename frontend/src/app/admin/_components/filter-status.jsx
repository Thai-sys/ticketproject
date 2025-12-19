"use client";

import { useSearchParams, usePathname, useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";

export default function FilterStatus() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();

  const currentStatus = searchParams.get("isActive");

  const handleFilter = (status) => {
    const params = new URLSearchParams(searchParams);
    if (status === "all") {
      params.delete("isActive");
    } else {
      params.set("isActive", status);
    }
    params.set("page", "1");
    router.replace(`${pathname}?${params.toString()}`);
  };

  // 🔴 đỏ nhẹ – không chói
  const activeClass =
    "bg-red-500/20 text-red-400 border border-red-500/30 hover:bg-red-500/30";

  const normalClass =
    "bg-zinc-800 text-zinc-300 border border-zinc-700 hover:bg-zinc-700";

  return (
    <div className="flex gap-2">
      <Button
        variant="ghost"
        className={currentStatus === null ? activeClass : normalClass}
        onClick={() => handleFilter("all")}
      >
        Tất cả
      </Button>

      <Button
        variant="ghost"
        className={currentStatus === "true" ? activeClass : normalClass}
        onClick={() => handleFilter("true")}
      >
        Hoạt động
      </Button>

      <Button
        variant="ghost"
        className={currentStatus === "false" ? activeClass : normalClass}
        onClick={() => handleFilter("false")}
      >
        Ngưng hoạt động
      </Button>
    </div>
  );
}
