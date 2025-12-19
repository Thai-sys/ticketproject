"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { getShowtimesByMovieId } from "@/actions/showtime-action";
import MovieShowtimeTable from "./_components/movie-showtime-table";
import DateSelector from "./_components/date-selector";

export default function MovieCinemaPage() {
  const { movieId } = useParams();
  const router = useRouter();

  const [showtimes, setShowtimes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedDate, setSelectedDate] = useState(() => {
    const today = new Date();
    return today.toISOString().split("T")[0];
  });

  useEffect(() => {
    if (!movieId) return;

    const fetchShowtimes = async () => {
      setLoading(true);
      try {
        // console.log("calll")
        // console.log(movieId)
        const res = await getShowtimesByMovieId(movieId, {
          date: selectedDate,
        });
        setShowtimes(res?.data || []);
      } catch (error) {
        console.error(error);
        setShowtimes([]);
      } finally {
        setLoading(false);
      }
    };

    fetchShowtimes();
  }, [movieId, selectedDate]);

  return (
    <div className="p-6 space-y-6">
      {/* <h1 className="text-2xl font-bold text-white">
        Suất chiếu phim {movieId}
      </h1> */}

      <DateSelector selectedDate={selectedDate} onDateChange={setSelectedDate} />

      {loading ? (
        <p className="text-gray-400">Đang tải danh sách suất chiếu...</p>
      ) : showtimes.length === 0 ? (
        <p className="text-gray-400">Không có suất chiếu phim bạn cần cho ngày này.</p>
      ) : (
        <MovieShowtimeTable data={showtimes} />
      )}
    </div>
  );
}
