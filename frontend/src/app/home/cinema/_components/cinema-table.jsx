"use client";

import { useRouter } from "next/navigation";
import { FaMapMarkerAlt, FaPhoneAlt } from "react-icons/fa";

export default function CinemaTable({ cinemas }) {
  const router = useRouter();

  if (!cinemas || cinemas.length === 0) {
    return <p className="text-gray-400 text-center mt-4">Chưa có rạp chiếu nào trong hệ thống.</p>;
  }

  return (
 
    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 justify-center">
      {cinemas.map((cinema, index) => (
        <div
          key={cinema.cinemaId || index}
          className="bg-gradient-to-br from-red-800 to-black rounded-lg p-4 shadow-lg cursor-pointer transform transition duration-300 hover:scale-[1.02] hover:shadow-2xl"
          onClick={() => router.push(`/home/cinema/${cinema.cinemaId}`)}
        >
          <h3 className="text-white font-bold text-lg mb-2">{cinema.name}</h3>

          {cinema.address && (
            <p className="text-gray-300 text-sm flex items-center gap-2 mb-1">
              <FaMapMarkerAlt className="text-red-500 flex-shrink-0" />
              <span className="truncate">{cinema.address}</span>
            </p>
          )}

          {cinema.hotline && (
            <p className="text-gray-300 text-sm flex items-center gap-2">
              <FaPhoneAlt className="text-red-500 flex-shrink-0" />
              <span>{cinema.hotline}</span>
            </p>
          )}

          {!cinema.address && !cinema.hotline && (
            <p className="text-gray-400 text-sm">Thông tin chưa đầy đủ</p>
          )}
        </div>
      ))}
    </div>
  );
}