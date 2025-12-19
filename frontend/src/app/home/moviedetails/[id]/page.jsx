"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { getMovieById } from "@/actions/movie-action";
import MovieDetailTable from "./_components/movie-details-table";
import ReviewTable from "./_components/review-table"; 

export default function MovieDetailsPage() {
  const { id } = useParams();

  const [movie, setMovie] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchMovie = async (movieId) => {
    try {
      const res = await getMovieById(movieId);
      if (res?.data) {
        setMovie(res.data.data || res.data || null);
      } else {
        setError("Không tìm thấy thông tin phim.");
      }
    } catch (err) {
      console.error("Lỗi khi tải phim:", err);
      setError("Không thể tải thông tin phim.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (id) fetchMovie(id);
  }, [id]);

  if (loading)
    return <p className="text-white text-center mt-10">Đang tải thông tin phim...</p>;

  if (error)
    return <p className="text-red-500 text-center mt-10">{error}</p>;

  if (!movie)
    return <p className="text-gray-400 text-center mt-10">Không có dữ liệu phim.</p>;

  return (
    <div className="max-w-5xl mx-auto p-6">
      <h1 className="text-3xl font-bold text-white mb-6">{movie.title}</h1>
      <MovieDetailTable movie={movie} />

      {/* 🔹 Thêm review-table */}
      <ReviewTable movieId={movie.movieId} />
    </div>
  );
}
