"use client";

import { useEffect, useState } from "react";
import { getMovies } from "@/actions/movie-action";
import Image from "next/image";
import { BookingButton } from "./booking-button";
import { TrailerButton } from "./trailer-button";
import { TrailerModal } from "./trailer-modal";
import { useRouter } from "next/navigation";

export const MovieShowCase = ({ limit = 10 }) => {
  const router = useRouter();
  const [movies, setMovies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [fade, setFade] = useState(false);
  const [showTrailer, setShowTrailer] = useState(false);
  const [paused, setPaused] = useState(false);

  const maxDots = 5;

  useEffect(() => {
    const fetchMovies = async () => {
      setLoading(true);
      try {
        const res = await getMovies({ page: 1 });
        const data = res?.data?.data || res?.data || [];
        setMovies(data.slice(0, limit));
      } catch (err) {
        console.error("Lỗi khi lấy danh sách phim:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchMovies();
  }, [limit]);

  useEffect(() => {
    if (!movies.length || paused) return;
    const interval = setInterval(() => {
      setFade(true);
      setTimeout(() => {
        setCurrentIndex((prev) => (prev + 1) % movies.length);
        setFade(false);
      }, 300);
    }, 10000);

    return () => clearInterval(interval);
  }, [movies, paused]);

  if (loading) return null;
  if (!movies.length) return <p className="text-white">Hiện chưa có phim nào</p>;

  const currentMovie = movies[currentIndex];

  const totalMovies = movies.length;
  let startIndex = 0;
  if (totalMovies > maxDots) {
    const middle = Math.floor(maxDots / 2);
    if (currentIndex <= middle) startIndex = 0;
    else if (currentIndex >= totalMovies - middle - 1)
      startIndex = totalMovies - maxDots;
    else startIndex = currentIndex - middle;
  }
  const dotsToRender = movies.slice(
    startIndex,
    startIndex + Math.min(maxDots, totalMovies)
  );

  const trailerUrl = currentMovie.video?.includes("youtube.com/embed")
    ? currentMovie.video
    : currentMovie.video?.replace("watch?v=", "embed/");

  return (
    <div
      className="flex flex-col gap-6 relative w-full"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      {/* Banner chính */}
      <div
        className="relative w-full max-w-[1450px] h-[600px] rounded-2xl overflow-hidden shadow-2xl cursor-pointer group"
        onClick={() => router.push(`/home/moviedetails/${currentMovie.movieId}`)}
      >
        {currentMovie.poster && (
          <Image
            src={`http://localhost:5000/uploads/Poster/${currentMovie.poster}`}
            alt={currentMovie.title}
            fill
            className={`object-cover transition-all duration-500 ease-in-out 
              opacity-100 
              group-hover:scale-105 
              group-hover:brightness-105
            `}
            unoptimized
            priority={true}
          />
        )}

        {/* Overlay thông tin */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent flex flex-col justify-end p-8 gap-3 transition-all duration-300 group-hover:bg-black/30">
          <h2 className="text-3xl font-extrabold drop-shadow-lg">{currentMovie.title}</h2>

          {currentMovie.directors && (
            <p className="text-gray-200 text-sm">Đạo diễn: {currentMovie.directors}</p>
          )}
          {currentMovie.description && (
            <p className="text-gray-300 text-sm line-clamp-2 max-w-[90%]">
              {currentMovie.description}
            </p>
          )}

          {/* Nút hành động */}
          <div className="flex gap-4 mt-4">
            {/* Ngăn bubbling để click button không trigger banner click */}
            <div onClick={(e) => e.stopPropagation()}>
              <BookingButton movieId={currentMovie.movieId} label="Đặt Vé" />
            </div>

            <div onClick={(e) => e.stopPropagation()}>
              <TrailerButton onClick={() => setShowTrailer(true)}>Trailer</TrailerButton>
            </div>
          </div>
        </div>

        {/* Thanh chấm chuyển phim */}
        <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 flex gap-2">
          {dotsToRender.map((_, i) => {
            const index = startIndex + i;
            return (
              <button
                key={index}
                onClick={(e) => {
                  e.stopPropagation();
                  setFade(true);
                  setTimeout(() => {
                    setCurrentIndex(index);
                    setFade(false);
                  }, 300);
                }}
                className={`w-3 h-3 rounded-full transition-all duration-300 ${
                  currentIndex === index
                    ? "bg-white scale-110"
                    : "bg-gray-500 hover:bg-gray-400"
                }`}
              />
            );
          })}
        </div>
      </div>

      {/* Trailer Modal */}
      {showTrailer && trailerUrl && (
        <TrailerModal
          videoUrl={trailerUrl}
          onClose={() => setShowTrailer(false)}
        />
      )}
    </div>
  );
};
