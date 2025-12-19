"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

import { Edit } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import { NavPagination } from "@/components/nav-pagination";
import { SearchBar } from "@/components/search-bar";

import EditReviewForm from "./edit-review-form";
import { DeleteReviewButton } from "./delete-review-button";
import MovieDropDown from "@/app/_components/movie-dropdown";
import FilterRating from "./filter-rating"; 

export default function ReviewTable({ reviews = [], totalPage = 0 }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const query = searchParams.get("query") || "";
  const movieTitle = searchParams.get("movieTitle") || "all"; 
  const page = Number(searchParams.get("page")) || 1;

  const [editingReview, setEditingReview] = useState(null);
  const [ratingFilter, setRatingFilter] = useState("");

  const truncateText = (text, maxLength = 25) => {
    if (!text) return "—";
    return text.length > maxLength ? text.slice(0, maxLength) + "..." : text;
  };

  const handleRefresh = () => {
    const params = new URLSearchParams(searchParams);
    params.set("page", page);
    if (query) params.set("query", query);
    if (movieTitle && movieTitle !== "all") params.set("movieTitle", movieTitle);
    if (ratingFilter) params.set("rating", ratingFilter);
    router.replace(`/admin/review?${params.toString()}`);
  };

  const handleMovieChange = (value) => {
    const params = new URLSearchParams(searchParams);
    params.set("page", "1"); 
    if (value && value !== "all") {
      params.set("movieTitle", value);
    } else {
      params.delete("movieTitle");
    }
    router.replace(`/admin/review?${params.toString()}`);
  };

  const handleRatingChange = (value) => {
    setRatingFilter(value);
    const params = new URLSearchParams(searchParams);
    params.set("page", "1"); 
    if (value) params.set("rating", value);
    else params.delete("rating");
    router.replace(`/admin/review?${params.toString()}`);
  };

  const filteredReviews = reviews.filter((review) =>
    movieTitle && movieTitle !== "all"
      ? review.movie.title === movieTitle
      : true
  );

  return (
    <div className="space-y-6">
      {/* Header & Controls */}
      <div className="flex flex-wrap gap-3 justify-between items-center p-4 bg-gray-900/60 rounded-xl ">
        <SearchBar
          placeholder="Tìm theo họ tên hoặc email..."
          isPagination
          pageCursor="1"
          className="w-full sm:w-[300px]"
        />
        <div className="flex gap-2">
          <MovieDropDown
            value={movieTitle}
            onChange={handleMovieChange}
            placeholder="Lọc theo phim..."
          />
          <FilterRating value={ratingFilter} onChange={handleRatingChange} />
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto rounded-xl border border-gray-700 bg-gray-800 shadow-xl">
        <table className="min-w-full divide-y divide-gray-700">
          <thead className="bg-gray-900/70 text-gray-300 uppercase text-xs">
            <tr>
              <th className="px-6 py-3 text-left font-semibold min-w-[120px]">Người dùng</th>
              <th className="px-6 py-3 text-left font-semibold min-w-[150px]">Email</th>
              <th className="px-6 py-3 text-left font-semibold min-w-[150px]">Phim</th>
              <th className="px-6 py-3 text-left font-semibold min-w-[100px]">Đánh giá</th>
              <th className="px-6 py-3 text-left font-semibold min-w-[200px]">Bình luận</th>
              <th className="px-6 py-3 text-left font-semibold min-w-[150px]">
  Ngày đánh giá
</th>

              <th className="px-6 py-3 text-left font-semibold text-center w-[150px]"></th>
            </tr>
          </thead>

          <tbody className="divide-y divide-gray-700 text-gray-200">
            {filteredReviews.length > 0 ? (
              filteredReviews.map((review) => (
                <tr key={review.id} className="hover:bg-gray-700/50 transition duration-200">
                  <td className="px-6 py-3 font-medium text-white">{truncateText(review.user.fullName)}</td>
                  <td className="px-6 py-3 text-gray-400 font-light">{truncateText(review.user.email)}</td>
                  <td className="px-6 py-3 font-medium">{truncateText(review.movie.title)}</td>
                  <td className="px-6 py-3">
                    <Badge className="bg-yellow-500 text-black font-semibold text-sm">{review.rating}⭐</Badge>
                  </td>
                  <td className="px-6 py-3 text-gray-400 font-light">{truncateText(review.comment || "—", 50)}</td>
                  <td className="px-6 py-3 text-gray-400 text-sm">
    {new Date(review.createdAt).toLocaleDateString("vi-VN")}
  </td>
                  <td className="px-6 py-3 flex justify-center gap-2">
                    <Button size="sm" variant="yellow" onClick={() => setEditingReview(review)} className="flex items-center gap-1">
                      <Edit className="w-4 h-4 mr-1" /> Sửa
                    </Button>
                    <DeleteReviewButton reviewId={review.id} onDeleted={handleRefresh} />
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="6" className="text-center text-gray-500 py-10 italic">
                  Không có đánh giá nào để hiển thị
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      {totalPage > 1 && (
        <div className="flex justify-center pt-4">
          <NavPagination
            totalPage={totalPage}
            onPageChange={(newPage) => {
              const params = new URLSearchParams(searchParams);
              params.set("page", newPage);
              router.replace(`/admin/review?${params.toString()}`);
            }}
          />
        </div>
      )}

      {/* Edit Modal */}
      {editingReview && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-gray-900 border border-gray-700 p-6 rounded-xl w-full max-w-4xl">
            <EditReviewForm
              review={editingReview}
              onClose={() => setEditingReview(null)}
              onSaved={() => {
                setEditingReview(null);
                handleRefresh();
              }}
            />
          </div>
        </div>
      )}
    </div>
  );
}