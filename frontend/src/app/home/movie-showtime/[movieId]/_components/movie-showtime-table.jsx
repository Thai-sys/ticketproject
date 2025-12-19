"use client";

import { useRouter } from "next/navigation";
import { useMemo } from "react";

// Icon bản đồ
const MapPinIcon = () => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    className="h-5 w-5 text-red-500"
    viewBox="0 0 20 20"
    fill="currentColor"
  >
    <path
      fillRule="evenodd"
      d="M5.05 4.05a7 7 0 119.9 9.9L10 18.9l-4.95-4.95a7 7 0 010-9.9zM10 11a2 2 0 100-4 2 2 0 000 4z"
      clipRule="evenodd"
    />
  </svg>
);

export default function MovieShowtimeTable({ data }) {
  const router = useRouter();

  if (!data || data.length === 0)
    return (
      <p className="text-gray-400 text-center mt-8 p-4 bg-gray-800 rounded-xl shadow-lg">
        Không có suất chiếu nào cho ngày này.
      </p>
    );

  const formatTime = (timeString) => {
    if (!timeString) return "N/A";
    const date = new Date(timeString);
    return date.toLocaleTimeString("vi-VN", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    });
  };

  const groupedData = useMemo(() => {
    return data.map((cinema) => {
      const moviesMap = new Map();

      cinema.showtimes.forEach((st) => {
        const movieId = st.movie?.movieId;
        if (!movieId) return;

        if (!moviesMap.has(movieId)) {
          moviesMap.set(movieId, {
            movieId,
            title: st.movie?.title || "Tên phim không rõ",
            poster: st.movie?.poster,
            showtimes: [],
          });
        }

        moviesMap.get(movieId).showtimes.push({
          showtimeId: st.showtimeId,
          startTime: st.timeSlot?.startTime,
        });
      });

      moviesMap.forEach((movie) =>
        movie.showtimes.sort((a, b) => new Date(a.startTime) - new Date(b.startTime))
      );

      return {
        cinemaId: cinema.cinemaId,
        cinemaName: cinema.cinemaName,
        address: cinema.address,
        movies: Array.from(moviesMap.values()),
      };
    });
  }, [data]);

  return (
    <div className="space-y-12">
      {groupedData.map((cinema) => (
        <div
          key={cinema.cinemaId}
          className="bg-gray-900 rounded-2xl shadow-2xl p-6 border border-red-700/40"
        >
          {/* Tên & địa chỉ rạp */}
          <div className="mb-6 pb-4 border-b border-red-700/50">
            <h2 className="text-3xl font-extrabold text-white-400 tracking-tight">
              {cinema.cinemaName}
            </h2>
            <div className="flex items-center mt-1 text-gray-300">
              <MapPinIcon />
              <p className="ml-2 text-sm italic">{cinema.address}</p>
            </div>
          </div>

          {/* Danh sách phim + suất chiếu */}
          <div className="space-y-8">
            {cinema.movies.map((movie) => (
              <div key={movie.movieId} className="flex gap-4 sm:gap-6 bg-gray-900 p-4 rounded-lg shadow-lg">
                {/* Poster */}
                <div className="flex-shrink-0 w-24 h-32">
                  <img
                    src={
                      movie.poster
                        ? `http://localhost:5000/uploads/Poster/${movie.poster}`
                        : "/images/placeholder-poster.jpg"
                    }
                    alt={movie.title}
                    className="w-full h-full object-cover rounded-md shadow-md"
                    onError={(e) => {
                      e.target.onerror = null;
                      e.target.src = "/images/placeholder-poster.jpg";
                    }}
                  />
                </div>

                {/* Tên phim + giờ chiếu */}
                <div className="flex-1 min-w-0">
                  <h3 className="text-lg sm:text-xl font-bold text-white mb-3 leading-tight">
                    {movie.title}
                  </h3>
                  <div className="flex flex-wrap gap-2 sm:gap-3">
                    {movie.showtimes.map((st) => (
                      <button
                        key={st.showtimeId}
                        onClick={() => router.push(`/home/showtime/${st.showtimeId}`)}
                        className="text-sm font-semibold px-3 py-1.5 rounded-md border border-red-500 text-red-400 transition-all duration-200 hover:bg-red-500 hover:text-white hover:shadow-lg"
                      >
                        {formatTime(st.startTime)}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
