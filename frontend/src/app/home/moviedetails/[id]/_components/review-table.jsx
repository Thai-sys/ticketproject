"use client";

import { useEffect, useState } from "react";
import { getReviewsByMovie, addReview } from "@/actions/review-action";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { DeleteReviewButton } from "./delete-button";
export default function ReviewTable({ movieId }) {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);

  // Form state
  const [comment, setComment] = useState("");
  const [rating, setRating] = useState(5);
  const [submitting, setSubmitting] = useState(false);

  const fetchReviews = async () => {
    setLoading(true);
    try {
      const res = await getReviewsByMovie(movieId);
      if (res?.data) {
        setReviews(res.data);
      }
    } catch (err) {
      console.error("Lỗi khi tải review:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleAddReview = async () => {
    if (!comment.trim()) {
      toast.error("Vui lòng nhập bình luận");
      return;
    }

    try {
      setSubmitting(true);
      const res = await addReview({ movieId, rating, comment });
      if (res.ok) {
        toast.success("Thêm review thành công");
        setComment("");
        setRating(5);
        fetchReviews();
      } else {
        toast.error(res.message || "Thêm review thất bại");
      }
    } catch (err) {
      console.error(err);
      toast.error("Có lỗi xảy ra khi thêm review");
    } finally {
      setSubmitting(false);
    }
  };

  useEffect(() => {
    if (movieId) fetchReviews();
  }, [movieId]);

  if (loading) {
    return <p className="text-gray-300 mt-4">Đang tải đánh giá...</p>;
  }

  return (
    <div className="mt-8 space-y-6">
      {/* Thêm review */}
      <div className="bg-gray-800 p-4 rounded-xl border border-gray-700">
        <h3 className="text-lg font-semibold text-white mb-3">Đánh giá phim</h3>
        <div className="flex flex-col md:flex-row gap-2">
          <Input
            placeholder="Viết bình luận..."
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            className="flex-1 bg-gray-900 border-gray-700 text-white"
          />
          <Select value={String(rating)} onValueChange={(v) => setRating(Number(v))}>
            <SelectTrigger className="w-[100px] bg-gray-900 border-gray-700 text-white">
              <SelectValue placeholder="Rating" />
            </SelectTrigger>
            <SelectContent>
              {[1, 2, 3, 4, 5].map((r) => (
                <SelectItem key={r} value={String(r)}>
                  {r} ⭐
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Button onClick={handleAddReview} disabled={submitting}>
            {submitting ? "Đang gửi..." : "Gửi"}
          </Button>
        </div>
      </div>

      {/* Danh sách review */}
      <div className="space-y-4">
        {reviews.length === 0 && (
          <p className="text-gray-400 text-center">Chưa có đánh giá nào cho phim này</p>
        )}
     {reviews.map((r) => (
  <div
    key={r.id}
    className="bg-gray-900 p-4 rounded-xl border border-gray-700"
  >
    <div className="flex items-center justify-between mt-2">
      <div>
        <span className="font-semibold text-red-400">{r.user.fullName}</span>
        <span className="text-gray-400 text-xs ml-2">
          {new Date(r.createdAt).toLocaleDateString("vi-VN", {
            day: "2-digit",
            month: "2-digit",
            year: "numeric",
          })}
        </span>
      </div>
      <div className="flex items-center gap-2">
        <Badge className="bg-yellow-500 text-black">{r.rating} ⭐</Badge>
        {r.user.fullName === "bạn" && (
          <DeleteReviewButton reviewId={r.id} onDeleted={fetchReviews} />
        )}
      </div>
    </div>
    <p className="text-gray-200 mt-2">{r.comment || "—"}</p>
  </div>
))}


      </div>
    </div>
  );
}
