"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useState } from "react";
// Đảm bảo các component này đã được import đúng
import { BookingButton } from "@/app/home/_components/booking-button";
import { TrailerButton } from "@/app/home/_components/trailer-button";
import { TrailerModal } from "@/app/home/_components/trailer-modal";

export default function MovieTable({ movies }) {
  const router = useRouter();
  const [showTrailer, setShowTrailer] = useState(false);
  const [trailerUrl, setTrailerUrl] = useState("");

  if (!movies || movies.length === 0) {
    return <p className="text-gray-400 text-center mt-10">Không có kết quả</p>;
  }

  const openTrailer = (movie) => {
    let url = movie.video;
    if (url?.includes("youtube.com/watch?v=")) {
      url = url.replace("watch?v=", "embed/");
    }
    setTrailerUrl(url);
    setShowTrailer(true);
  };

  const maxGenres = 2;

  return (
    <>
      <div 
        // THAY ĐỔI 1: Điều chỉnh lại lưới. Tối đa 4 cột trên màn hình lớn.
        className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-4 gap-x-6 gap-y-10"
      >
        {movies.map((movie, index) => (
          <div
            key={movie.movieId || index}
            className="relative rounded-xl overflow-hidden shadow-xl 
                       group cursor-pointer bg-gray-900 
                       transform transition-all duration-300 ease-in-out 
                       hover:shadow-2xl hover:shadow-red-900/50 
                       group-hover:scale-[1.03] group-hover:z-10"
          >
            {/* Poster container */}
            <div 
              
                className="relative w-full aspect-[4/5] overflow-hidden" 
                onClick={() => router.push(`/home/moviedetails/${movie.movieId}`)}
            >
              {movie.poster ? (
                <Image
                  src={`http://localhost:5000/uploads/Poster/${movie.poster}`}
                  alt={movie.title}
                  fill
                 
                  className="object-cover 
                             transition-transform duration-500 ease-in-out 
                             group-hover:scale-110 group-hover:blur-[1px]"
                             
                  unoptimized
                  priority={true}
                />
              ) : (
                <div className="w-full h-full bg-gray-800 flex items-center justify-center text-gray-500"
                >
                  Không có poster
                </div>
              )}

              {/* Badges  */}
              <div className="absolute top-2 left-2 flex flex-col gap-1 z-20">
                {movie.rating && (
                  <span className="bg-yellow-500 text-black text-xs font-bold px-2 py-1 rounded-md shadow">
                    {movie.rating.toUpperCase()}
                  </span>
                )}
                {movie.status && (
                  <span className="bg-red-600 text-white text-xs font-medium px-2 py-1 rounded-md shadow">
                    {movie.status === "now" ? "Đang chiếu" : "Sắp chiếu"}
                  </span>
                )}
              </div>
              
              {/* Overlay) */}
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent 
                              opacity-0 group-hover:opacity-100 transition-opacity duration-300 
                              flex flex-col justify-end p-4 z-10">
                  
                  {/* Tiêu đề & Chi tiết */}
                  <h3
                    className="text-white font-extrabold text-lg leading-tight line-clamp-2 cursor-pointer mb-1 hover:text-red-400 transition"
                    onClick={() => router.push(`/home/moviedetails/${movie.movieId}`)}
                  >
                    {movie.title}
                  </h3>

                  <div className="flex gap-2 text-xs text-gray-300 mb-2">
                    {movie.duration && <span className="p-0.5 border border-gray-600/50 rounded">{movie.duration} phút</span>}
                    {movie.age && <span className="p-0.5 border border-red-600/50 rounded bg-red-800/20">{movie.age}</span>}
                  </div>

                  {/* Genres */}
                  <div className="flex flex-wrap gap-1 mb-3">
                    {Array.isArray(movie.genres) && movie.genres.length > 0 ? (
                      <>
                        {movie.genres.slice(0, maxGenres).map((g, i) => (
                          <span
                            key={i}
                            className="text-[10px] bg-red-700/50 border border-red-600/80 text-white px-2 py-[2px] rounded-full font-medium"
                            title={g.genre?.name || g.name}
                          >
                            {g.genre?.name || g.name}
                          </span>
                        ))}
                        {movie.genres.length > maxGenres && (
                          <span
                            className="text-[10px] bg-red-700/30 border border-red-600/50 text-red-300 px-2 py-[2px] rounded-full"
                            title={movie.genres.slice(maxGenres).map(g => g.genre?.name || g.name).join(", ")}
                          >
                            +{movie.genres.length - maxGenres}
                          </span>
                        )}
                      </>
                    ) : (
                      <span className="text-gray-400 text-xs">Chưa phân loại</span>
                    )}
                  </div>

                  {/* Action buttons */}
                 <div className="flex gap-2">
                    
                    <BookingButton 
                      movieId={movie.movieId} 
                      label="Đặt Vé" 
                    
                      className="flex-1 text-[10px] py-0.5 font-semibold" 
                    />
                 
                    <TrailerButton 
                      onClick={() => openTrailer(movie)} 
                    
                      className="flex-1 text-[10px] py-0.5 font-semibold"
                    >
                   
                      Trailer
                    </TrailerButton>
                  </div>

              </div>
            </div>
            
             {/* FOOTER */}
             {movie.showtime && (
                <div className="p-3 text-center bg-red-900/20 border-t border-red-900/40 transition duration-300">
                    <span className="text-red-400 font-bold text-xs block">
                      {movie.showtime.room?.cinema?.name} - {movie.showtime.room?.name}
                    </span>
                    <span className="text-white font-bold text-sm">
                      {movie.showtime.timeSlot?.startTime}
                    </span>
                </div>
            )}

            {!movie.showtime && (
              <div className="p-3 text-center transition duration-300">
                  <span className="text-white font-bold text-sm line-clamp-1 block"
                         onClick={() => router.push(`/home/moviedetails/${movie.movieId}`)}
                  >
                      {movie.title}
                  </span>
              </div>
            )}
            
          </div>
        ))}
      </div>

      {/* Trailer Modal */}
      {showTrailer && trailerUrl && (
        <TrailerModal videoUrl={trailerUrl} onClose={() => setShowTrailer(false)} />
      )}
    </>
  );
}