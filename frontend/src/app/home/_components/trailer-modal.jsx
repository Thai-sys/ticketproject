"use client";

import { useEffect } from "react";

export const TrailerModal = ({ videoUrl, onClose }) => {
  useEffect(() => {
    // Scroll lên đầu trang mỗi lần modal mở
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, []);

  return (
    <div className="fixed inset-0 z-50 bg-black/80 flex items-start justify-center pt-10">
      <div className="relative w-[90%] max-w-3xl aspect-video bg-black rounded-xl shadow-2xl overflow-hidden transform scale-0 animate-scaleIn">
        <iframe
          className="w-full h-full border-0"
          src={videoUrl}
          title="Trailer"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
        />
        <button
          onClick={onClose}
          className="absolute top-2 right-2 text-white bg-black/50 hover:bg-black/70 rounded-full px-3 py-1"
        >
          X
        </button>
      </div>

      <style jsx>{`
        @keyframes scaleIn {
          0% { transform: scale(0.7); opacity: 0; }
          100% { transform: scale(1); opacity: 1; }
        }
        .animate-scaleIn {
          animation: scaleIn 0.3s ease-out forwards;
        }
      `}</style>
    </div>
  );
};
