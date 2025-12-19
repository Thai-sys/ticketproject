"use client";

import { useState } from "react";
import { X, Users, Film, Clock, Ticket, User, Download,Building2,DoorOpen } from "lucide-react";
import { Button } from "@/components/ui/button";
import jsPDF from "jspdf";

// Hàm bỏ dấu tiếng Việt
const removeVietnameseTones = (str) => {
  if (!str) return "";
  return str
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "D");
};

// Định dạng tiền tệ
const formatCurrency = (amount) =>
  amount.toLocaleString("vi-VN") + " VND";

export function ShowtimeBookingInfo({ showtime, onClose }) {
  const [generatingPdf, setGeneratingPdf] = useState(false);

  if (!showtime) return null;

  // Tách mỗi booking thành một row riêng
  const bookingRows = showtime.bookings?.map((b) => {
    const seats = b.bookedSeats.map((bs) => {
      const seat = showtime.room.seats.find((s) => s.seatId === bs.seatId);
      return seat ? `${seat.seatType}${seat.seatNumber}` : "?";
    });
    const totalBookingAmount = Number(b.payment?.amount || 0);
    const totalComboAmount = b.comboOrders.reduce(
      (sum, c) => sum + Number(c.total),
      0
    );
    const totalAmount = totalBookingAmount + totalComboAmount;

    return {
      bookingId: b.bookingId,
      user: b.user,
      seats,
      totalAmount,
    };
  });

  const handleExportPdf = () => {
    setGeneratingPdf(true);
    const doc = new jsPDF();

    doc.setFontSize(16);
    doc.text(removeVietnameseTones("DANH SACH KHACH HANG DAT VE"), 10, 20);

    let y = 30;
    const movieTitle = removeVietnameseTones(showtime.movie?.title);
    const cinemaName = removeVietnameseTones(showtime.room?.cinema?.name);
    const roomName = removeVietnameseTones(showtime.room?.name);
    const showTime = new Date(showtime.timeSlot?.startTime).toLocaleTimeString(
      [],
      { hour: "2-digit", minute: "2-digit" }
    );
    const showDate = new Date(showtime.showDate).toLocaleDateString("vi-VN");

    doc.setFontSize(12);
    doc.text(`Phim: ${movieTitle}`, 10, y);
    y += 6;
    doc.text(`Rap: ${cinemaName} - Phong: ${roomName}`, 10, y);
    y += 6;
    doc.text(`Thoi gian: ${showTime} - ${showDate}`, 10, y);
    y += 10;

    doc.setFontSize(12);
    doc.text(removeVietnameseTones("Danh sach chi tiet:"), 10, y);
    y += 5;

    bookingRows.forEach((row, index) => {
      doc.text(
        `${index + 1}. Khach hang: ${removeVietnameseTones(
          row.user?.fullName
        )} - ${removeVietnameseTones(row.user?.email)}`,
        10,
        y
      );
      y += 5;
      doc.text(
        `   Ghe: ${row.seats.join(", ")} | Tong tien: ${row.totalAmount.toLocaleString()} VND`,
        10,
        y
      );
      y += 5;
      doc.text(
        `   Tai khoan: ${removeVietnameseTones(
          row.user?.bankAccount || "-"
        )} - Ngan hang: ${removeVietnameseTones(row.user?.bankName || "-")}`,
        10,
        y
      );
      y += 8;

      if (y > 280) {
        doc.addPage();
        y = 20;
      }
    });

    doc.save(`Danh_sach_booking_${showtime.showtimeId}.pdf`);
    setGeneratingPdf(false);
  };

  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl w-full max-w-5xl shadow-2xl flex flex-col space-y-6 p-6 sm:p-8 max-h-[90vh] animate-slideInUp">
        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 border-b pb-4 border-gray-200 dark:border-gray-700">
          <h2 className="text-2xl font-extrabold text-gray-900 dark:text-white flex items-center">
            <Users className="w-6 h-6 mr-3 text-indigo-500" />
            Danh Sách Khách Hàng Đặt Vé
          </h2>
          <div className="flex gap-3">
            <Button
              size="sm"
              className="bg-green-600 hover:bg-green-700 text-white flex items-center"
              onClick={handleExportPdf}
              disabled={generatingPdf}
            >
              {generatingPdf ? (
                <>
                  <Download className="w-4 h-4 mr-2 animate-pulse" /> Đang xuất PDF...
                </>
              ) : (
                <>
                  <Download className="w-4 h-4 mr-2" /> Xuất PDF
                </>
              )}
            </Button>
            <Button
              size="sm"
              variant="outline"
              onClick={onClose}
              className="text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 flex items-center"
            >
              <X className="w-4 h-4 mr-2" /> Đóng
            </Button>
          </div>
        </div>

        {/* Thông tin suất chiếu */}
        <div className="bg-gray-50 dark:bg-gray-800 p-4 rounded-xl grid grid-cols-2 lg:grid-cols-4 gap-4 text-sm font-medium border border-gray-200 dark:border-gray-700">
          <InfoItem icon={<Film className="w-4 h-4 text-indigo-500" />} label="Phim" value={showtime.movie?.title} />
          <InfoItem icon={<Building2 className="w-4 h-4 text-indigo-500" />} label="Rạp" value={showtime.room?.cinema?.name} />
          <InfoItem icon={<DoorOpen className="w-4 h-4 text-indigo-500" />} label="Phòng" value={showtime.room?.name} />
          <InfoItem
            icon={<Clock className="w-4 h-4 text-indigo-500" />}
            label="Thời gian"
            value={`${new Date(showtime.timeSlot?.startTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} - ${new Date(showtime.showDate).toLocaleDateString("vi-VN")}`}
          />
        </div>

        {/* Danh sách booking */}
        <div className="flex-1 overflow-y-auto max-h-[50vh]">
          <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
            <thead className="sticky top-0 bg-gray-100 dark:bg-gray-700 shadow-sm z-10">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-bold text-gray-600 dark:text-gray-300 uppercase tracking-wider w-12">STT</th>
                <th className="px-6 py-3 text-left text-xs font-bold text-gray-600 dark:text-gray-300 uppercase tracking-wider">Khách hàng</th>
                <th className="px-6 py-3 text-left text-xs font-bold text-gray-600 dark:text-gray-300 uppercase tracking-wider w-24">Ghế</th>
                <th className="px-6 py-3 text-left text-xs font-bold text-gray-600 dark:text-gray-300 uppercase tracking-wider">Tài khoản</th>
                <th className="px-6 py-3 text-right text-xs font-bold text-gray-600 dark:text-gray-300 uppercase tracking-wider w-32">Tổng tiền</th>
              </tr>
            </thead>
            <tbody className="bg-white dark:bg-gray-900 divide-y divide-gray-200 dark:divide-gray-800">
              {bookingRows?.length === 0 ? (
                <tr>
                  <td colSpan="5" className="px-6 py-4 text-center text-sm text-gray-500 italic">
                    Chưa có khách hàng nào đặt vé.
                  </td>
                </tr>
              ) : (
                bookingRows.map((row, index) => (
                  <tr key={row.bookingId} className="hover:bg-gray-50 dark:hover:bg-gray-800 transition duration-150">
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 dark:text-white">{index + 1}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm">
                      <p className="font-semibold text-gray-900 dark:text-white flex items-center">
                        <User className="w-4 h-4 mr-1 text-indigo-400" /> {row.user?.fullName}
                      </p>
                      <p className="text-gray-500 dark:text-gray-400 text-xs">{row.user?.email}</p>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">
                      <span className="bg-indigo-100 text-indigo-800 text-xs font-medium px-2 py-0.5 rounded-full dark:bg-indigo-900 dark:text-indigo-300">
                        {row.seats.join(", ")}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">
                      <p className="font-medium">{row.user?.bankAccount || "-"}</p>
                      <p className="text-xs italic">{row.user?.bankName || "Chưa cung cấp"}</p>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-bold text-green-600 dark:text-green-400">
                      {formatCurrency(row.totalAmount)}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

function InfoItem({ icon, label, value }) {
  return (
    <div className="flex items-center space-x-2">
      <div className="flex-shrink-0">{icon}</div>
      <div>
        <p className="text-xs text-gray-500 dark:text-gray-400">{label}</p>
        <p className="text-sm font-semibold text-gray-900 dark:text-white">{value}</p>
      </div>
    </div>
  );
}
