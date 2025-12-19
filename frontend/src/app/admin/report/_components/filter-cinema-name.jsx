"use client";

import { useEffect, useState } from "react";
import { getCinemas } from "@/actions/cinema-action";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@/components/ui/select";

export function FilterCinemaName({ value, onChange }) {
  const [cinemas, setCinemas] = useState([]);
  const [loading, setLoading] = useState(false);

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
          if (data.length < 10) hasMore = false;
          else currentPage++;
        }

        const unique = Array.from(new Map(allCinemas.map(c => [c.cinemaId, c])).values());
        setCinemas(unique);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchAllCinemas();
  }, []);

  return (
    <Select value={value || "all"} onValueChange={val => onChange(val === "all" ? "" : val)}>
      <SelectTrigger className="bg-gray-800 border-gray-600 text-white w-full sm:w-60">
        <SelectValue placeholder={loading ? "Đang tải..." : "Chọn rạp chiếu"} />
      </SelectTrigger>
      <SelectContent className="bg-gray-800 text-white border-gray-600 max-h-60 overflow-y-auto">
        <SelectItem value="all">Tất cả rạp</SelectItem>
        {cinemas.map(c => (
          <SelectItem key={c.cinemaId} value={c.name}>{c.name}</SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
