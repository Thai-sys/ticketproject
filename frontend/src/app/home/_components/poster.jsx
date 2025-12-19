"use client";

import { useEffect, useState } from "react";
import { getMovies } from "@/actions/movie-action";
import { motion, AnimatePresence } from "framer-motion";
import Image from "next/image";
import { X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { BookingButton } from "./booking-button";

export const Poster = () => {
  const [movie, setMovie] = useState(null);
  const [visible, setVisible] = useState(false); // ban đầu ẩn

  useEffect(() => {
    //  Kiểm tra nếu đã tắt poster trong phiên này thì không hiển thị nữa
    const closed = sessionStorage.getItem("posterClosed");
    if (closed === "true") return;

    //  Nếu chưa tắt thì hiển thị poster và gọi API
    setVisible(true);

    const fetchMovie = async () => {
      try {
        const res = await getMovies();
        console.log("🎬 Kết quả getMovies:", res);

        const movies = res?.data?.data || res?.data || [];
        if (Array.isArray(movies) && movies.length > 0) {
          const randomMovie = movies[Math.floor(Math.random() * movies.length)];
          setMovie(randomMovie);
        } else {
          console.warn(" Không có phim nào để hiển thị poster");
        }
      } catch (err) {
        console.error(" Lỗi khi lấy movie:", err);
      }
    };

    fetchMovie();
  }, []);

  //  Khi nhấn nút đóng → lưu trạng thái đã tắt vào sessionStorage
  const handleClose = () => {
    sessionStorage.setItem("posterClosed", "true");
    setVisible(false);
  };

  if (!visible || !movie) return null;

  //  URL backend
  const backendURL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";
  const posterURL = movie?.poster
    ? `${backendURL}/uploads/poster/${movie.poster}`
    : "/no-poster.png";

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          className="fixed inset-0 z-50 flex items-center justify-center"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          {/* --- Nền mờ --- */}
          <div className="absolute inset-0 bg-black/70 backdrop-blur-md" />

          {/* --- Poster chính --- */}
          <motion.div
            className="relative w-1/2 h-1/2 rounded-2xl overflow-hidden shadow-2xl border border-red-700"
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.9, opacity: 0 }}
            transition={{ type: "spring", stiffness: 120, damping: 15 }}
          >
            {/* Nút đóng */}
            <Button
              onClick={handleClose}
              size="icon"
              className="absolute top-2 right-2 z-10 bg-black/60 text-white hover:bg-red-700 rounded-full"
            >
              <X className="w-5 h-5" />
            </Button>

            {/* Ảnh Poster */}
            <Image
              src={posterURL}
              alt={movie?.title || "Poster"}
              fill
              className="object-cover"
              unoptimized
               priority={true}
            />

            {/* Thông tin phim */}
            <div className="absolute bottom-0 w-full bg-gradient-to-t from-black/90 to-transparent p-4">
              <h2 className="text-xl font-bold text-red-500">
                {movie?.title || "Không có tiêu đề"}
              </h2>
              <p className="text-gray-300 text-sm line-clamp-2">
                {movie?.description || "Không có mô tả"}
              </p>
               <BookingButton onClick={() => console.log("Đặt vé clicked")} />
            </div>
            
          </motion.div>
        </motion.div>
      )}
      
    </AnimatePresence>
    
  );
};
