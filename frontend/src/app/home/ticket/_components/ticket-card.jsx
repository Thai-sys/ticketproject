"use client";

import { useSearchParams } from "next/navigation";
import RequestCancelTicket from "./request-cancel-ticket";
import { useState } from "react";

export default function TicketCard({ ticket }) {
  if (!ticket) return null;

  const [showQR, setShowQR] = useState(false);
  const searchParams = useSearchParams();
  const watchedParam = searchParams.get("watched");

  const {
    movie,
    showtime,
    seats = [],
    payment,
    bookingTime,
    totalPrice,
    totalAmount,
    discountFromCoupon,
    discountFromLoyalty,
    combos = [],
    loyaltyPointsUsed,
    coupon,
    bookingId,
    qrImageUrl,
  } = ticket;

  const formatDate = (d) =>
    new Date(d).toLocaleDateString("vi-VN", { day: "2-digit", month: "2-digit", year: "numeric" });

  const formatTime = (d) =>
    new Date(d).toLocaleTimeString("vi-VN", { hour: "2-digit", minute: "2-digit", hour12: false });

  const formatVND = (n) => `${Number(n).toLocaleString("vi-VN")} đ`;

  const start = showtime?.timeSlot?.startTime;
  const end = showtime?.timeSlot?.duration
    ? new Date(new Date(start).getTime() + showtime.timeSlot.duration * 60000)
    : null;
    
  // Lấy danh sách ghế và giá chi tiết
  const seatPriceText = seats.map((s) => `${s.row}${s.seatNumber} (${formatVND(s.price)})`).join(", ");


  const getPaymentStatusColor = (status) => {
    switch (status?.toLowerCase()) {
      case "paid":
      case "success":
        return "text-green-600";
      case "pending":
        return "text-yellow-600";
      case "failed":
      case "canceled":
        return "text-red-600";
      default:
        return "text-gray-500";
    }
  };
  

  const CARD_BG = "bg-white"; 
  const CARD_BORDER = "border-gray-200"; 
  const TEXT_MAIN = "text-gray-800";
  const TEXT_SUB = "text-gray-500"; 
  const TEXT_ACCENT = "text-red-600"; 
  const TEXT_DISCOUNT = "text-green-600"; 
  const TEXT_TOTAL = "text-blue-600"; 

  return (
    <div className={`${CARD_BG} border ${CARD_BORDER} rounded-2xl shadow-xl relative overflow-hidden`}>
      {/* Header */}
      <div className="flex items-center gap-4 p-4 border-b border-dashed border-gray-300">
        <img
          src={movie?.poster ? `http://localhost:5000/uploads/Poster/${movie.poster}` : "https://i.ibb.co/6P01yF8/mock-poster.jpg"}
          className="w-16 h-20 rounded-lg border border-gray-300 object-cover shadow-md"
          alt={`Poster phim ${movie?.title || "Không rõ"}`}
        />
        <div>
          <h3 className={`text-base font-bold uppercase ${TEXT_MAIN} leading-tight`}>
            {movie?.title || "Không rõ"}
          </h3>
          {showtime?.showDate && start && end && (
            <p className={`text-sm ${TEXT_SUB}`}>
              <span className={`font-bold ${TEXT_ACCENT}`}>{formatTime(start)}</span> ~ <span className={`${TEXT_ACCENT}`}>{formatTime(end)}</span> | {formatDate(showtime.showDate)}
            </p>
          )}
          <p className={`${TEXT_SUB} text-sm`}>
            {showtime?.roomName ? `Phòng: ${showtime.roomName}` : "Phòng: ?"} | {showtime?.cinemaName ? `Rạp: ${showtime.cinemaName}` : "Rạp: ?"}
          </p>
        </div>
      </div>

      {/* Body */}
      <div className="p-4 text-sm space-y-3">
        {/* Ghế */}
        <div className="pb-1 border-b border-gray-100">
          <p className="font-semibold mb-1 text-gray-700"> Ghế đã chọn:</p>
          <div className="flex flex-wrap items-center gap-2 text-xs">
            {seats.map((seat) => (
  <span
    key={`${seat.seatId}-${seat.row}-${seat.seatNumber}`}
    className="bg-red-50 text-red-600 font-semibold px-2 py-1 rounded-full border border-red-200 shadow-sm"
  >
    {seat.row}{seat.seatNumber}
  </span>
))}

          </div>
          {/* Chi tiết giá từng ghế */}
          <div className="pt-2 text-xs text-gray-600 italic border-t border-gray-100 mt-2">
            Chi tiết: {seatPriceText}
          </div>
        </div>

        {/* Combo */}
        <div className="pt-1 border-b border-gray-100 pb-2">
          {/* <span className="font-semibold text-gray-700"> Combo:</span> */}
          {combos.length > 0 ? (
            combos.map((c) => (
              <div key={c.id} className="space-y-0.5 ml-2">
                <div className="flex justify-between text-sm text-gray-700 pt-1">
                  <span className="font-medium">
                    {c.name}
                  </span>
                  <span className="font-semibold text-gray-600">x{c.quantity} ({formatVND(c.total)})</span>
                </div>
               
                {c.description && <p className="text-xs text-gray-400 italic mt-0.5">{c.description}</p>}
              </div>
            ))
          ) : (
            <div className="ml-2 py-1">
              <p className="text-sm italic text-gray-400">Không có Combo nào được đặt.</p>
            </div>
          )}
        </div>

        {/* Chi tiết Thanh Toán */}
        <div className="pt-2 space-y-1">
          <p className="text-gray-700 font-semibold"> Chi tiết thanh toán:</p>
          
          <div className="flex justify-between text-gray-600">
            <span className="text-gray-500">Tổng tiền :</span>
            <span className="font-semibold">{formatVND(totalAmount)}</span>
          </div>

          {/* Giảm giá coupon */}
          <div className="flex justify-between">
            <span className="text-gray-500">
              Coupon{coupon?.code ? ` (${coupon.code})` : ""}:
            </span>
            <span className={`${TEXT_DISCOUNT} text-red-300 font-semibold`}>
              {coupon && discountFromCoupon > 0 ? `-${formatVND(discountFromCoupon)}` : "Không"}
            </span>
          </div>

          {/* Giảm giá loyalty */}
          <div className="flex justify-between">
            <span className="text-gray-500">Điểm thành viên ({loyaltyPointsUsed || 0} điểm):</span>
            <span className={`${TEXT_DISCOUNT} text-red-300 font-semibold`}>
              {loyaltyPointsUsed && discountFromLoyalty > 0 ? `-${formatVND(discountFromLoyalty)}` : "Không"}
            </span>
          </div>

          {/* Tổng thanh toán */}
          <div className="flex justify-between  text-green-400 pt-2 border-t border-gray-300 font-bold">
            <span className={TEXT_MAIN}>TỔNG THANH TOÁN:</span>
            <span className={TEXT_DISCOUNT}>{formatVND(totalPrice)}</span>
          </div>
        </div>

        {/* Thông tin đặt vé */}
        <div className="pt-2 text-xs border-t border-gray-100 text-gray-400">
            <p>Mã đặt vé: <span className="font-mono text-gray-600">{bookingId}</span></p>
            <p>Đặt lúc: {formatTime(bookingTime)} {formatDate(bookingTime)}</p>
            {/* <p>Trạng thái: <span className={`font-semibold ${getPaymentStatusColor(payment?.status)}`}>{payment?.status || "Chưa rõ"}</span></p> */}
        </div>


        {/* Nút xem QR và Hủy vé */}
        {(qrImageUrl || watchedParam === "false") && (
          <div className="pt-4 border-t border-gray-300 flex flex-col gap-2">
            {/* Nút xem QR */}
            {qrImageUrl && watchedParam === "false" && (
              <button onClick={() => setShowQR(true)} className="w-full py-2 rounded-lg bg-blue-600 hover:bg-blue-700 transition text-white font-semibold shadow-md">
                Xem mã QR
              </button>
            )}

            {/* Nút yêu cầu hủy vé */}
            {watchedParam === "false" && (
              <RequestCancelTicket bookingId={bookingId} onSuccess={() => {}} />
            )}
          </div>
        )}
      </div>

      {/* Modal QR */}
      {showQR && (
        <div className="fixed inset-0 bg-black bg-opacity-70 flex items-center justify-center z-[9999] p-4">
          <div className="bg-white p-6 rounded-xl border border-gray-200 text-center relative shadow-2xl">
            <button onClick={() => setShowQR(false)} className="absolute top-2 right-3 text-gray-600 text-xl hover:text-red-500">
              ✕
            </button>
            <h3 className="text-gray-800 font-bold mb-4 text-lg">Mã QR vé xem phim</h3>
            <img
              src={qrImageUrl ? `http://localhost:5000/uploads/QR/${qrImageUrl}` : "https://i.ibb.co/6P01yF8/mock-poster.jpg"}
              alt="QR Code"
              className="w-60 h-60 object-contain mx-auto bg-white p-3 border border-gray-300 rounded-lg shadow-inner"
            />
            <p className="text-sm text-gray-500 mt-4">Quét mã này tại quầy để vào rạp.</p>
          </div>
        </div>
      )}
    </div>
  );
}