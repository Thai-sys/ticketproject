"use client";

import { useEffect, useState } from "react";
import { getCinemas } from "@/actions/cinema-action";
import CinemaTable from "./_components/cinema-table";

export default function CinemasPage() {
  const [cinemas, setCinemas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchAllCinemas = async () => {
    setLoading(true);
    try {
    let allCinemas = [];
    let currentPage = 1;
    let hasMore = true;
    const LIMIT = 10; // đảm bảo khớp với limit backend


    while (hasMore) {
      const res = await getCinemas({ page: currentPage });
      const data = res?.data?.data || res?.data || [];
      allCinemas = [...allCinemas, ...data];

      // Nếu dữ liệu nhận được ít hơn limit => hết trang
      if (data.length < LIMIT) {
        hasMore = false;
      } else {
        currentPage++;
      }
    }

    // Loại trùng (nếu backend trả dư)
    const uniqueCinemas = Array.from(
      new Map(allCinemas.map((c) => [c.cinemaId, c])).values()
    );

    setCinemas(uniqueCinemas);


    } catch (err) {
    console.error("Lỗi khi tải danh sách rạp:", err);
    setError("Không thể tải danh sách rạp.");
    } finally {
    setLoading(false);
    }
    };


  useEffect(() => {
    fetchAllCinemas();
  }, []);

  if (loading)
    return <p className="text-white text-center mt-10">Đang tải danh sách rạp...</p>;
  if (error)
    return <p className="text-red-500 text-center mt-10">{error}</p>;

  return (
    <div className="max-w-7xl mx-auto p-6 flex flex-col gap-4">
      {/* Thay đổi tiêu đề thành CTU CINEMAS */}
      <div className="text-center py-8">
        <h1 className="text-4xl sm:text-5xl font-extrabold text-white tracking-widest uppercase">
          CTU CINEMAS
        </h1>
        <p className="text-sm text-gray-400 mt-2">
          Hệ thống rạp chiếu phim chất lượng cao
        </p>
      </div>

      {/* Sử dụng component CinemaTable để hiển thị danh sách rạp */}
      <CinemaTable cinemas={cinemas} />
    </div>
  );
}