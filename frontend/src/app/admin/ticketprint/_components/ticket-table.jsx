"use client";

import { useState } from "react";
import toast, { Toaster } from "react-hot-toast";
import UploadQR from "./upload-qr";
import InputBooking from "./input-booking";
import { scanQR } from "@/actions/qr-action";
import { printBillPDF } from "./print-bill";

// Hàm định dạng tiền tệ
const formatCurrency = (amount) => {
  if (typeof amount !== "number" || isNaN(amount)) return "0 đ";
  return amount.toLocaleString("vi-VN") + " đ";
};

// Format ngày
const formatDate = (dateString) => {
  const date = new Date(dateString);
  return date.toLocaleDateString("vi-VN", {
    weekday: "long",
    year: "numeric",
    month: "numeric",
    day: "numeric",
  });
};

// Format giờ
const formatTime = (startTime) => {
  if (!startTime) return "";
  let t = startTime.split("T")[1] || startTime;
  t = t.replace("Z", "");
  return t.split(":").slice(0, 2).join(":");
};

// Component hiển thị chi tiết vé
function TicketBillDetails({ ticketData }) {
  return (
    <div className="p-6 bg-white border border-gray-200 rounded-xl shadow-lg h-full text-gray-800 flex flex-col">
      <h2 className="text-2xl font-bold text-red-600 mb-4 border-b border-gray-200 pb-3">
        Thông tin vé ({ticketData.bookingId})
      </h2>

      {/* Phim & Suất chiếu */}
      <div className="mb-4 space-y-2">
        <p className="text-xl font-extrabold text-gray-900 uppercase">{ticketData.movieTitle}</p>
        <p className="text-base font-semibold text-red-600">
          {formatDate(ticketData.showDate)} | {formatTime(ticketData.startTime)}
        </p>
        <p className="text-sm text-gray-600">
          <span className="font-bold">Rạp:</span> {ticketData.cinemaName} |{" "}
          <span className="font-bold">Phòng:</span> {ticketData.roomName}
        </p>
      </div>

      <hr className="my-4" />

      {/* Chi tiết vé & khách hàng */}
      <div className="grid grid-cols-2 gap-x-6 gap-y-3 text-sm flex-grow">
        {/* Khách hàng */}
        <div className="space-y-2">
          <h3 className="text-base font-bold text-gray-700">Khách hàng</h3>
          <p>
            <span className="font-semibold text-gray-600">Khách:</span> {ticketData.userName}
          </p>
          <p>
            <span className="font-semibold text-gray-600">Email:</span> {ticketData.userEmail}
          </p>
        </div>

        {/* Chi tiết vé */}
        <div className="space-y-2">
          <h3 className="text-base font-bold text-gray-700">Chi tiết vé</h3>

          {/* Ghế */}
          <p><span className="font-semibold text-gray-600">Ghế:</span></p>
          <div className="flex flex-wrap gap-2">
            {ticketData.seats.map((s, idx) => (
              <div key={idx} className="px-2 py-1 bg-gray-100 rounded shadow-sm text-xs flex flex-col">
                <span className="font-medium text-gray-800">{s.seatType}
                  {/* {s.row} */}
                  {s.seatNumber}</span>
                <span className="text-green-600 font-semibold text-xs">{formatCurrency(s.price)}</span>
              </div>
            ))}
          </div>

          {/* Combo */}
          <p className="mt-2"><span className="font-semibold text-gray-600">Combo:</span></p>
          {ticketData.combos.length > 0 ? (
            <div className="flex flex-col gap-1 text-xs">
              {ticketData.combos.map((c, idx) => (
                <div key={idx} className="flex justify-between">
                  <span>{c.name} x{c.quantity}</span>
                  <span>{formatCurrency(c.total)}</span>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-gray-500 text-xs">Không có combo</p>
          )}

          {/* Coupon */}
          {ticketData.coupon && (
            <p className="mt-2 text-xs text-gray-700">
              <span className="font-semibold">Mã giảm:</span> {ticketData.coupon.code} (-{formatCurrency(ticketData.discountFromCoupon)})
            </p>
          )}

          {/* Loyalty points */}
          {ticketData.loyaltyPointsUsed > 0 && (
            <p className="text-xs text-gray-700">
              <span className="font-semibold">Điểm tích lũy:</span> {ticketData.loyaltyPointsUsed} (-{formatCurrency(ticketData.discountFromLoyalty)})
            </p>
          )}
        </div>
      </div>

      {/* Tổng tiền */}
      <div className="flex flex-col gap-2 pt-4 mt-auto border-t border-gray-200">
        <div className="flex justify-between text-sm text-gray-600">
          <span>Tổng tiền:</span>
          <span>{formatCurrency(ticketData.totalAmount)}</span>
        </div>
        <div className="flex justify-between text-sm text-gray-600">
          <span>Giảm từ coupon & điểm:</span>
          <span>-{formatCurrency(ticketData.discountAmount)}</span>
        </div>
        <div className="flex justify-between text-lg font-bold text-green-700">
          <span>Tổng thanh toán:</span>
          <span>{formatCurrency(ticketData.totalPrice)}</span>
        </div>

        <button
          onClick={() => printBillPDF(ticketData)}
          className="ml-auto mt-2 p-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition duration-150 flex items-center shadow-md"
          title="In vé"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="w-5 h-5"
          >
            <polyline points="6 9 6 2 18 2 18 9" />
            <path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2" />
            <rect width="12" height="8" x="6" y="14" />
          </svg>
          <span className="ml-2">In vé</span>
        </button>
      </div>
    </div>
  );
}

// Component chính
export default function QRTable() {
  const [ticketData, setTicketData] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleScan = async (payload) => {
    setLoading(true);
    try {
      const res = await scanQR(payload);
      setLoading(false);

      if (res?.success && res?.data) {
        setTicketData(res.data);
        toast.success("Quét/Tìm vé thành công!");
      } else if (res?.data) {
        setTicketData(res.data);
        toast.success("Đã tìm thấy thông tin vé.");
      } else {
        const errorMessage = res.message || "Không tìm thấy thông tin vé hoặc mã không hợp lệ.";
        toast.error(errorMessage);
        setTicketData(null);
      }
    } catch (error) {
      setLoading(false);
      toast.error(error.message || "Lỗi khi quét vé.");
      setTicketData(null);
    }
  };

  return (
    <div className="flex flex-col md:flex-row gap-8 max-w-5xl mx-auto p-4 md:p-8 min-h-[600px]">
      {/* */}
      <div className="md:w-3/5 w-full bg-gray-100 rounded-xl shadow-inner p-4 min-h-[500px] flex justify-center items-center">
        {ticketData ? (
          <TicketBillDetails ticketData={ticketData} />
        ) : (
          <div className="text-center text-gray-500">
            <p className="text-xl font-semibold mb-2">Quét QR hoặc Nhập Booking ID</p>
            <p>Thông tin hóa đơn sẽ hiển thị tại đây.</p>
          </div>
        )}
      </div>

      {/* SCAN QR & INPUT  */}
      <div className="md:w-2/5 w-full space-y-8 flex flex-col justify-start">
        <h2 className="text-2xl font-bold text-gray-900 border-b pb-2">Quét mã hoặc Nhập ID</h2>
        <UploadQR onScan={handleScan} loading={loading} />
        <InputBooking onScan={handleScan} loading={loading} />
      </div>

      <Toaster position="top-right" reverseOrder={false} />
    </div>
  );
}
