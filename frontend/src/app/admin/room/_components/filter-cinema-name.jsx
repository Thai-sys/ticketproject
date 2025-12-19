"use client";

import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { getCinemas } from "@/actions/cinema-action";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@/components/ui/select";

export function FilterCinemaName() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [cinemas, setCinemas] = useState([]);
  const [loading, setLoading] = useState(false);

  const page = searchParams.get("page") || "1";
  const query = searchParams.get("query") || "";
  const cinemaName = searchParams.get("cinemaName") || "";

  useEffect(() => {
    const fetchAllCinemas = async () => {
      try {
        setLoading(true);
        let allCinemas = [];
        let currentPage = 1;
        let hasMore = true;

        while (hasMore) {
          const res = await getCinemas({ page: currentPage, search: "" });
          const data = res?.data || [];
          allCinemas = [...allCinemas, ...data];

          // nếu ít hơn 10 => hết trang
          if (data.length < 10) {
            hasMore = false;
          } else {
            currentPage++;
          }
        }

        // loại trùng (phòng trường hợp API trả dữ liệu cũ)
        const unique = Array.from(
          new Map(allCinemas.map((c) => [c.cinemaId, c])).values()
        );

        setCinemas(unique);
      } catch (error) {
        console.error("Lỗi khi tải danh sách rạp:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchAllCinemas();
  }, []);

  const handleChange = (val) => {
  const params = new URLSearchParams(searchParams);

  // đặt page = 1 khi đổi filter
  params.set("page", "1");

  if (val && val !== "all") {
    params.set("cinemaName", val);
  } else {
    params.delete("cinemaName");
  }

  router.replace(`/admin/room?${params.toString()}`);
};


  const safeValue = cinemaName || "all";

  return (
    <Select value={safeValue} onValueChange={handleChange}>
      <SelectTrigger className="bg-gray-800 border-gray-600 text-white w-full sm:w-60">
        <SelectValue placeholder={loading ? "Đang tải..." : "Chọn rạp chiếu"} />
      </SelectTrigger>
      <SelectContent className="bg-gray-800 text-white border-gray-600 max-h-60 overflow-y-auto">
        <SelectItem value="all">Tất cả rạp</SelectItem>
        {cinemas.map((cinema) => (
          <SelectItem key={cinema.cinemaId} value={cinema.name}>
            {cinema.name}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
