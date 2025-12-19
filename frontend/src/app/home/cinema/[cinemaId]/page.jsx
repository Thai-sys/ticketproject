"use client";

import { useEffect, useState } from "react";
import { useRouter, useSearchParams, useParams } from "next/navigation";
import { getShowtimesByCinemaId } from "@/actions/showtime-action";
import CinemaIdTable from "./_components/cinema-table-id";
import SearchBar from "@/app/home/_components/search-bar";
import DateSelector from "./_components/date-selector";


export default function CinemaDetailPage() {
  const router = useRouter();
  const params = useParams();
  const { cinemaId } = params;

  const searchParams = useSearchParams();
  const [showtimes, setShowtimes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTitle, setSearchTitle] = useState(""); 
  const [selectedDate, setSelectedDate] = useState(() => {
    const today = new Date();
    return today.toISOString().split("T")[0];
  });

  //  Cập nhật searchTitle mỗi khi URL thay đổi
  useEffect(() => {
    const title = searchParams.get("title") || "";
    setSearchTitle(title);
  }, [searchParams]);

  // Lấy danh sách suất chiếu
  useEffect(() => {
    if (!cinemaId) return;

    const fetchShowtimes = async () => {
      setLoading(true);
      try {
        const res = await getShowtimesByCinemaId(cinemaId, {
          title: searchTitle,
          date: selectedDate,
        });
        setShowtimes(res?.data || []);
        // console.log(" Showtime data:", res);
      } catch (error) {
        console.error("Lỗi khi lấy danh sách suất chiếu:", error);
        setShowtimes([]);
      } finally {
        setLoading(false);
      }
    };

    fetchShowtimes();
  }, [cinemaId, searchTitle, selectedDate]);

  //  Cập nhật URL khi người dùng tìm kiếm
  const handleSearch = (value) => {
    const query = new URLSearchParams();
    if (value) query.set("title", value);
    router.replace(`?${query.toString()}`);
  };

  return (
    <div className="p-6 space-y-6">
      {/* <h1 className="text-2xl font-bold text-white">
        Suất chiếu của rạp {cinemaId}
      </h1> */}

      {/* Chọn ngày */}
      <DateSelector selectedDate={selectedDate} onDateChange={setSelectedDate} />

      {/* Thanh tìm kiếm */}
      <div className="max-w-md mb-4">
        <SearchBar
          placeholder="Tìm kiếm suất chiếu theo phim..."
          searchQuery={searchTitle}
          setSearchQuery={handleSearch}
        />
      </div>

      {loading ? (
        <p className="text-gray-400">Đang tải danh sách suất chiếu...</p>
      ) : showtimes.length === 0 ? (
        <p className="text-gray-400">
          {searchTitle
            ? `Không có suất chiếu nào cho phim "${searchTitle}" trong ngày này.`
            : "Hiện chưa có suất chiếu nào cho rạp này trong ngày này."}
        </p>
      ) : (
        <CinemaIdTable showtimes={showtimes} />
      )}
    </div>
  );
}
