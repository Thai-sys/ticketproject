"use client";

import { useRouter } from "next/navigation";

export default function CinemaIdTable({ showtimes }) {
  const router = useRouter();

  if (!showtimes || showtimes.length === 0) {
    return (
      <p className="text-gray-400 text-center mt-8 p-4 bg-gray-800 rounded-xl shadow-lg">
        Không có suất chiếu nào được tìm thấy.
      </p>
    );
  }

  // Nhóm suất chiếu theo phim
  const groupedByMovie = showtimes.reduce((acc, st) => {
    const movieId = st.movieId || "unknown_id";

    if (!acc[movieId]) {
      acc[movieId] = {
        movie: st.movie || {},
        showtimes: [],
      };
    }

    acc[movieId].showtimes.push(st);
    return acc;
  }, {});

  const formatTime = (timeString) => {
    if (!timeString) return "N/A";
    const date = new Date(timeString);
    return date.toLocaleTimeString("vi-VN", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    });
  };

  const getRatingTag = (rating) => {
    if (!rating) return null;
    return (
      <span className="bg-yellow-500 text-black text-xs font-bold px-1.5 py-0.5 rounded-sm">
        {rating.toUpperCase()}
      </span>
    );
  };

  return (
    <div className="space-y-12">
      {Object.values(groupedByMovie).map(({ movie, showtimes: movieShowtimes }, index) => {
        const movieKey = movie?.movieId || `unknown_${index}`;
        const sortedShowtimes = movieShowtimes.sort(
          (a, b) => new Date(a.timeSlot?.startTime) - new Date(b.timeSlot?.startTime)
        );

        // Lấy thông tin rạp từ suất chiếu đầu tiên
        const cinemaName = sortedShowtimes[0]?.room?.cinema?.name || "Rạp không rõ";
        const cinemaAddress = sortedShowtimes[0]?.room?.cinema?.address || "Địa chỉ không rõ";

        return (
          <div
            key={movieKey}
            className="flex flex-col md:flex-row gap-6 items-start bg-gray-900 rounded-xl p-6 border border-gray-700/50 shadow-2xl"
          >
            {/* Poster */}
            <div className="flex-shrink-0 w-full max-w-[150px] md:max-w-[180px]">
              <img
                src={
                  movie.poster
                    ? `http://localhost:5000/uploads/Poster/${movie.poster}`
                    : "/images/placeholder-poster.jpg"
                }
                alt={movie.title || "Poster phim"}
                className="w-full h-[200px] object-cover rounded-lg shadow-lg"
                onError={(e) => { e.target.onerror = null; e.target.src = "/images/placeholder-poster.jpg"; }}
              />
            </div>

            {/* Info */}
            <div className="flex-1 flex flex-col justify-center">
              <div className="flex items-center gap-2 mb-2">
                <h2 className="text-xl font-bold text-white uppercase">{movie.title || "Tên phim không rõ"}</h2>
                {getRatingTag(movie.rating || "T13")}
              </div>

              {/* Tên rạp + địa chỉ */}
              <p className="text-sm text-gray-400 italic mb-3">
                {cinemaName} - {cinemaAddress}
              </p>

              {/* Suất chiếu */}
              <div className="flex flex-wrap gap-2">
                {sortedShowtimes.map((st) => (
                  <button
                    key={st.showtimeId}
                    onClick={() => router.push(`/home/showtime/${st.showtimeId}`)}
                    className="text-sm font-semibold px-3 py-1.5 rounded-md border border-red-500 text-red-500 bg-black/50 transition hover:bg-red-500 hover:text-white active:scale-95"
                  >
                    {formatTime(st.timeSlot?.startTime)}
                  </button>
                ))}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
