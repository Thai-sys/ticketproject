"use client";

import Image from "next/image";
import { useState } from "react";
import { BookingButton } from "@/app/home/_components/booking-button";
import { TrailerButton } from "@/app/home/_components/trailer-button";
import { TrailerModal } from "@/app/home/_components/trailer-modal";

export default function MovieDetailTable({ movie }) {
  const [showTrailer, setShowTrailer] = useState(false);
  const [trailerUrl, setTrailerUrl] = useState("");
  const [expandedDesc, setExpandedDesc] = useState(false);

  if (!movie) {
    return <p className="text-gray-400 text-center">Không tìm thấy thông tin phim.</p>;
  }

  // Xử lý URL trailer nếu là YouTube
  const handleShowTrailer = () => {
    let url = movie.video;
    if (url?.includes("youtube.com/watch?v=")) {
      url = url.replace("watch?v=", "embed/");
    }
    setTrailerUrl(url);
    setShowTrailer(true);
  };

  // Format ngày phát hành
  const formattedReleaseDate = movie.releaseDate
    ? new Date(movie.releaseDate).toLocaleDateString("vi-VN", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
      })
    : "Không rõ";

  // Truncate nội dung nếu > 400 ký tự
  const description = movie.description || "Chưa có mô tả.";
  const isLongDesc = description.length > 400;
  const displayedDesc = !isLongDesc
    ? description
    : expandedDesc
    ? description
    : description.slice(0, 350) + "...";

  return (
    <>
      <div className="bg-gray-800 p-6 rounded-2xl shadow-lg flex flex-col md:flex-row gap-6">
        {/* Poster */}
        <div className="relative w-full max-w-[390px] h-[320px] h-96 rounded-lg overflow-hidden">
          <Image
            src={
              movie.poster
                ? `http://localhost:5000/uploads/Poster/${movie.poster}`
                : "/no-poster.png"
            }
            alt={movie.title}
            fill
            className="object-cover"
            unoptimized
            priority
          />
        </div>

        {/* Thông tin phim */}
        <div className="flex-1 text-white flex flex-col justify-between">
          <div className="space-y-3">
            <p>
              <span className="font-semibold text-gray-300">Nội dung:</span>{" "}
              {displayedDesc}{" "}
              {isLongDesc && (
                <button
                  onClick={() => setExpandedDesc(!expandedDesc)}
                  className="text-red-400 font-semibold ml-1 hover:underline"
                >
                  {expandedDesc ? "Thu gọn" : "Xem thêm"}
                </button>
              )}
            </p>
            <p>
              <span className="font-semibold text-gray-300">Thời lượng:</span>{" "}
              {movie.duration ? `${movie.duration} phút` : "Không rõ"}
            </p>
            <p>
              <span className="font-semibold text-gray-300">Ngày phát hành:</span>{" "}
              {formattedReleaseDate}
            </p>
            <p>
              <span className="font-semibold text-gray-300">Đạo diễn:</span> {movie.directors}.
            </p>
            <p>
              <span className="font-semibold text-gray-300">Diễn viên:</span> {movie.actors}.
            </p>
            <div>
              <span className="font-semibold text-gray-300">Thể loại:</span>{" "}
              {Array.isArray(movie.genres) && movie.genres.length > 0 ? (
                movie.genres.map((g, i) => (
                  <span
                    key={i}
                    className="text-[11px] bg-red-700/30 border border-red-600/50 text-red-300 px-2 py-[2px] rounded-full mr-1"
                  >
                    {g.genre?.name || g.name}
                  </span>
                ))
              ) : (
                <span className="text-gray-400">Chưa phân loại</span>
              )}
               {/* Điểm đánh giá */}
  {movie.reviewCount > 0 ? (
    <p>
      <span className="font-semibold text-gray-300">Đánh giá:</span>{" "}
      <span className="text-yellow-400">{movie.averageRating} </span>{" "}
      <span className="text-gray-400 text-sm">({movie.reviewCount} đánh giá)</span>
    </p>
  ) : (
    <p>
      <span className="font-semibold text-gray-300">Đánh giá:</span>{" "}
      <span className="text-gray-400">Chưa có đánh giá</span>
    </p>
  )}
            </div>
          </div>

          {/* Nút hành động */}
          <div className="flex gap-4 mt-6">
            <BookingButton movieId={movie.movieId} label="Đặt Vé" />
            {movie.video && (
              <TrailerButton onClick={handleShowTrailer}>Xem Trailer</TrailerButton>
            )}
          </div>
        </div>
      </div>

      {/* Trailer Modal */}
      {showTrailer && trailerUrl && (
        <TrailerModal videoUrl={trailerUrl} onClose={() => setShowTrailer(false)} />
      )}
    </>
  );
}
