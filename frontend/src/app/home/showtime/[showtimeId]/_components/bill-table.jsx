"use client";

import { useState, useEffect, useMemo } from "react";
import { getShowtimeById } from "@/actions/showtime-action";
import LoyaltyPointInput from "./point";
import BookingButton from "./booking-button";
import PaymentMethods from "./payment";
import UserCouponDropdown from "./coupon-form";
import toast, { Toaster } from "react-hot-toast";

const POINT_VND_RATE = 1000;
const formatVND = (amount) => `${amount.toLocaleString("vi-VN")} đ`;

export default function BillSummary({
  selectedSeats,
  selectedCombos,
  totalBill,
  showtimeId,
  onClose,
}) {
  const [showtimeInfo, setShowtimeInfo] = useState(null);
  const [currentBookingId, setCurrentBookingId] = useState(null);
  const [showPayment, setShowPayment] = useState(false);
  const [usePoints, setUsePoints] = useState(0);
  const [selectedCoupon, setSelectedCoupon] = useState(null);
  const [timeLeft, setTimeLeft] = useState(150);

  const selectedSeatNames = selectedSeats.map((s) => `${s.row}${s.seatNumber}`).join(", ") || "Chưa chọn";
  const totalSeatPrice = selectedSeats.reduce((sum, s) => sum + (s.price || 0), 0);
  const totalComboPrice = selectedCombos.reduce((sum, c) => sum + (c.price * c.qty || 0), 0);

  // Tính coupon, điểm và tổng cuối
  const { couponDiscount, pointDiscount, totalSeatPriceAfterCoupon, finalTotalBill } = useMemo(() => {
    let couponDisc = 0;

    if (selectedCoupon) {
      if (selectedCoupon.type === "PERCENT" && selectedCoupon.maxDiscount != null) {
        couponDisc = Math.min(Math.floor((selectedCoupon.value / 100) * totalSeatPrice), selectedCoupon.maxDiscount);
      } else if (selectedCoupon.type === "AMOUNT") {
        couponDisc = Math.min(selectedCoupon.value, totalSeatPrice);
      }
    }

    const totalSeatAfterCoupon = Math.max(0, totalSeatPrice - couponDisc);
    const intermediateTotal = totalSeatAfterCoupon + totalComboPrice;
    const pointDisc = usePoints * POINT_VND_RATE;
    const finalBill = Math.max(0, intermediateTotal - pointDisc);

    return {
      couponDiscount: couponDisc,
      pointDiscount: pointDisc,
      totalSeatPriceAfterCoupon: totalSeatAfterCoupon,
      finalTotalBill: finalBill,
    };
  }, [selectedCoupon, usePoints, totalSeatPrice, totalComboPrice]);

  useEffect(() => {
    const fetchShowtime = async () => {
      try {
        const res = await getShowtimeById(showtimeId);
        if (res.ok) setShowtimeInfo(res.data);
      } catch {
        setShowtimeInfo(null);
      }
    };
    fetchShowtime();
  }, [showtimeId]);

  // Đồng hồ thanh toán 1 phút, chỉ 1 thông báo khi hết giờ
  useEffect(() => {
    if (!currentBookingId) return;
    setTimeLeft(150);
    const interval = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          setCurrentBookingId(null);
          setShowPayment(false);
          setTimeout(() => toast.error("Thanh toán thất bại!"), 100);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [currentBookingId]);

  if (totalSeatPrice + totalComboPrice <= 0) return null;

  const formatDateTime = (isoDate, isoStartTime, isoEndTime) => {
    const date = new Date(isoDate);
    const startTime = new Date(isoStartTime).toLocaleTimeString("vi-VN", { hour: "2-digit", minute: "2-digit", hour12: false });
    const endTime = new Date(isoEndTime).toLocaleTimeString("vi-VN", { hour: "2-digit", minute: "2-digit", hour12: false });
    const dateText = date.toLocaleDateString("vi-VN", { weekday: "long", day: "2-digit", month: "2-digit", year: "numeric" });
    return { dateText, timeRange: `${startTime}~${endTime}` };
  };

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-md w-full max-w-sm max-h-[90vh] flex flex-col text-gray-800">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-gray-200 flex-shrink-0">
          <button onClick={onClose} className="text-red-500 font-bold text-2xl">&larr;</button>
          <h2 className="text-lg font-semibold">Thanh toán</h2>
        </div>

        {/* Nội dung */}
        <div className="p-4 space-y-4 overflow-y-auto flex-grow">
          {showtimeInfo ? (
            <>
              {/* Thông tin suất chiếu */}
              <div className="flex gap-4">
                <div className="w-1/3">
                  <img
                    src={showtimeInfo.movie?.poster
                      ? `http://localhost:5000/uploads/Poster/${showtimeInfo.movie.poster}`
                      : "https://i.ibb.co/6P01yF8/mock-poster.jpg"}
                    alt={showtimeInfo.movie.title}
                    className="w-full h-auto rounded-sm object-cover shadow"
                  />
                </div>
                <div className="w-2/3 flex flex-col justify-between space-y-1 text-sm">
                  <h3 className="text-base font-bold uppercase">{showtimeInfo.movie.title}</h3>
                  {showtimeInfo.movie.age && <span className="inline-block bg-yellow-300 text-black text-xs font-bold px-2 py-0.5 rounded">{showtimeInfo.movie.age}</span>}
                  {showtimeInfo.movie.ageDescription && <p className="text-xs text-gray-500">{showtimeInfo.movie.ageDescription}.</p>}
                  <p className="font-semibold">{formatDateTime(showtimeInfo.showDate, showtimeInfo.timeSlot.startTime, showtimeInfo.timeSlot.endTime).dateText}.</p>
                  <p className="text-red-600 font-bold">{formatDateTime(showtimeInfo.showDate, showtimeInfo.timeSlot.startTime, showtimeInfo.timeSlot.endTime).timeRange}.</p>
                  <p><span className="font-bold">{showtimeInfo.room.cinema.name}.</span></p>
                  <p className="text-gray-500">{showtimeInfo.room.name}.</p>
                  <p><span className="font-bold">Ghế:</span> {selectedSeatNames}.</p>
                  <p><span className="font-bold">Thời lượng:</span> {showtimeInfo.movie.duration} phút.</p>
                </div>
              </div>

              {/* Ghế + Coupon */}
              <div className="bg-gray-50 p-2 rounded text-sm space-y-1">
                <p className="font-semibold mb-1">Ghế đã chọn:</p>
                <p className="text-gray-700 flex flex-wrap gap-2">
                  {selectedSeats.map((seat) => (
                    <span key={seat.seatId} className="bg-white border px-2 py-0.5 rounded shadow-sm">
                      {seat.row}{seat.seatNumber} ({formatVND(seat.price || 0)})
                    </span>
                  ))}
                </p>
                <p className="flex justify-between font-medium mt-1">
                  <span>Tổng tiền ghế:</span>
                  <span className="text-gray-700">{formatVND(totalSeatPrice)}</span>
                </p>
                {selectedCoupon && couponDiscount > 0 && (
                  <p className="flex justify-between font-medium text-blue-600">
                    <span>Giảm coupon ({selectedCoupon.code}):</span>
                    <span className="text-red-600 font-bold">- {formatVND(couponDiscount)}</span>
                  </p>
                )}
                <p className="flex justify-between font-bold border-t border-dashed border-gray-300 pt-1">
                  <span>Thành tiền ghế:</span>
                  <span className="text-red-600">{formatVND(totalSeatPriceAfterCoupon)}</span>
                </p>
              </div>

              {/* Combo */}
              {selectedCombos.length > 0 && (
                <div className="bg-gray-50 p-2 rounded text-sm space-y-2">
                  <h4 className="font-semibold mb-1">Combo đã chọn:</h4>
                  <ul className="list-disc list-inside">
                    {selectedCombos.map((c) => (
                      <li key={c.id}>
                        <span className="font-semibold">{c.name}</span> x{c.qty} - {formatVND(c.price * c.qty)}
                      </li>
                    ))}
                  </ul>
                  <p className="text-right font-bold mt-2">Tổng tiền combo: <span className="text-red-600">{formatVND(totalComboPrice)}</span></p>
                </div>
              )}

              {/* Điểm */}
              {usePoints > 0 && (
                <div className="bg-green-50 p-2 rounded text-sm space-y-1">
                  <h4 className="font-semibold text-green-700">Chi tiết thanh toán</h4>
                  <div className="flex justify-between">
                    <p className="text-gray-600">Tổng hóa đơn sau coupon:</p>
                    <p className="font-semibold">{formatVND(totalSeatPriceAfterCoupon + totalComboPrice)}</p>
                  </div>
                  <div className="flex justify-between">
                    <p className="text-green-700 font-semibold">Giảm điểm ({usePoints} điểm):</p>
                    <p className="text-red-600 font-bold">- {formatVND(pointDiscount)}</p>
                  </div>
                </div>
              )}

              {/* Coupon + Điểm + Nút đặt vé */}
             {!showPayment && (
  <>
    <UserCouponDropdown
      value={selectedCoupon}
      totalSeatPrice={totalSeatPrice}
      onChange={setSelectedCoupon}
    />
    <LoyaltyPointInput onChange={setUsePoints} />
    {!currentBookingId && (() => {
      const dataToSend = {
        showtimeId: Number(showtimeId),
        seats: selectedSeats.map((s) => s.seatId),
        combos: selectedCombos.map((c) => ({ comboId: c.id, quantity: c.qty })),
        loyaltyPointsToUsed: usePoints,
        userCouponId: selectedCoupon?.id || null,
      };
      // console.log("Data chuẩn bị gửi booking:", dataToSend);
      return (
        <BookingButton
          bookingData={dataToSend}
          onSuccess={(resData) => {
            setCurrentBookingId(resData.id);
            setShowPayment(true);
          }}
        />
      );
    })()}
  </>
)}


              {/* Đồng hồ đếm ngược */}
              {currentBookingId && (
                <p className="text-red-600 font-bold text-sm mt-2">
                  Thời gian thanh toán còn lại: {`${Math.floor(timeLeft / 60).toString().padStart(2,"0")}:${(timeLeft % 60).toString().padStart(2,"0")}`}
                </p>
              )}

              {/* Thanh toán */}
              {currentBookingId && showPayment && (
                <PaymentMethods bookingId={currentBookingId} amount={finalTotalBill} onPaymentSuccess={onClose} />
              )}
            </>
          ) : (
            <p className="text-center">Đang tải thông tin suất chiếu...</p>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-gray-200 bg-gray-50 flex-shrink-0">
          <p className="text-right font-bold text-lg">
            Tổng thanh toán cuối cùng: <span className="text-red-600">{formatVND(finalTotalBill)}</span>
          </p>
          {selectedCoupon && couponDiscount > 0 && (
            <p className="text-right text-xs text-gray-500 mt-1">(Đã giảm {formatVND(couponDiscount)} từ coupon)</p>
          )}
          {usePoints > 0 && (
            <p className="text-right text-xs text-gray-500 mt-1">(Đã trừ {formatVND(pointDiscount)} từ {usePoints} điểm)</p>
          )}
        </div>
      </div>
   
    </div>
  );
}
