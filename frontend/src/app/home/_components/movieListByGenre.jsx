"use client";

import { useEffect, useState, useRef } from "react";
import { getMovies } from "@/actions/movie-action";
import Image from "next/image";
import { useRouter } from "next/navigation";

export const MovieListByGenre = ({ genre, limit = 10, itemsPerPage = 3 }) => {
  const router = useRouter();
  const [movies, setMovies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [currentIndex, setCurrentIndex] = useState(0);
  const containerRef = useRef(null);
  const [itemWidth, setItemWidth] = useState(0);

  useEffect(() => {
    const fetchMovies = async () => {
      setLoading(true);
      try {
        const res = await getMovies({ genres: genre, page: 1 });
        const data = res?.data?.data || res?.data || [];
        setMovies(data.slice(0, limit));
      } catch (err) {
        console.error("Lỗi khi lấy danh sách phim:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchMovies();
  }, [genre, limit]);

  // Tính item width động
  useEffect(() => {
    if (containerRef.current) {
      const width = containerRef.current.offsetWidth;
      setItemWidth(width / Math.min(itemsPerPage, movies.length));
    }
  }, [containerRef.current, movies.length, itemsPerPage]);

  if (loading) return null;
  if (!movies.length)
    return <p className="text-white">Không tìm thấy phim cho thể loại "{genre}"</p>;

  const maxIndex = Math.max(0, movies.length - itemsPerPage);

  const movieSlideStyle = {
    transform: `translateX(-${currentIndex * itemWidth}px)`,
    transition: "transform 0.6s ease-in-out",
  };

  return (
    <div className="relative w-full">
      <h2 className="text-xl font-bold text-white mb-4">Phim {genre}</h2>

      {/* Slide container */}
      <div ref={containerRef} className="overflow-hidden w-full">
        <div className="flex transition-transform duration-500 ease-in-out" style={movieSlideStyle}>
          {movies.map((movie, index) => (
            <div key={movie.movieId || index} style={{ width: itemWidth }} className="flex-shrink-0 p-1">
              <div
                className="bg-gray-800 rounded-lg overflow-hidden shadow-md relative group h-[320px] cursor-pointer"
                onClick={() => router.push(`/home/moviedetails/${movie.movieId}`)}
              >
                <Image
                  src={movie.poster ? `http://localhost:5000/uploads/Poster/${movie.poster}` : "/no-poster.png"}
                  alt={movie.title}
                  fill
                  className="object-cover transition-transform duration-500 ease-in-out group-hover:scale-110"
                  unoptimized
                  priority
                />
              </div>
              <div className="p-2">
                <h3 className="text-white font-bold text-sm line-clamp-2">{movie.title}</h3>
                <p className="text-gray-300 text-xs line-clamp-3">{movie.description}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Navigation */}
      {currentIndex > 0 && (
        <button
          onClick={() => setCurrentIndex(prev => Math.max(prev - 1, 0))}
          className="absolute left-0 top-1/2 -translate-y-1/2 z-10 bg-black/60 text-white px-3 py-2 rounded-full hover:bg-black"
        >
          ❮
        </button>
      )}
      {currentIndex < maxIndex && (
        <button
          onClick={() => setCurrentIndex(prev => Math.min(prev + 1, maxIndex))}
          className="absolute right-0 top-1/2 -translate-y-1/2 z-10 bg-black/60 text-white px-3 py-2 rounded-full hover:bg-black"
        >
          ❯
        </button>
      )}
    </div>
  );
};
