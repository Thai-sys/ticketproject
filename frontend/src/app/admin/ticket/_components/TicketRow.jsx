
import { Badge } from "@/components/ui/badge";
import { Calendar, Clock, Ticket, User, DollarSign, Square, Percent } from "lucide-react";
import React, { useMemo } from "react";

// Hàm rút gọn văn bản 
const truncateText = (text, maxLength = 20) => (!text ? "—" : text.length > maxLength ? text.slice(0, maxLength) + "..." : text);

// Hàm định dạng ngày giờ 
const formatDate = (dateStr) => (!dateStr ? "—" : new Date(dateStr).toLocaleString("vi-VN", { dateStyle: "short", timeStyle: "short" }));

// Hàm định dạng giá tiền 
const formatPrice = (price) => (price === undefined || price === null ? "0 đ" : Number(price).toLocaleString("vi-VN") + " đ");

const TICKET_STATUS_MAP = {
  SUCCESS: { text: "Đã thanh toán", color: "bg-green-600 hover:bg-green-700" },
  REFUNDED: { text: "Đã hoàn tiền", color: "bg-blue-600 hover:bg-blue-700" },
  PENDING: { text: "Chờ thanh toán", color: "bg-yellow-500 hover:bg-yellow-600 text-black" },
  PRINTED: { text: "Đã in", color: "bg-purple-600 hover:bg-purple-700" },
  FAILED: { text: "Thất bại", color: "bg-red-600 hover:bg-red-700" },
};

const getPaymentStatusInfo = (status) => TICKET_STATUS_MAP[status] || TICKET_STATUS_MAP.FAILED;

const TicketRow = React.memo(({ ticket }) => {
  const { movie, showtime, user, bookingId, bookingTime, seats = [], combos = [], totalAmount, totalPrice, discountFromCoupon = 0, discountFromLoyalty = 0, payment } = ticket;

  // Sử dụng useMemo để tính toán trạng thái
  const statusInfo = useMemo(() => getPaymentStatusInfo(payment?.status), [payment?.status]);

  return (
    <tr
      className="hover:bg-gray-700/50 transition duration-200"
    >
      {/* Phim & Suất chiếu */}
      <td className="px-3 py-1">
        <div className="flex items-start gap-3">
          {movie?.poster ? (
            <img
              src={`http://localhost:5000/uploads/Poster/${movie.poster}`}
              alt={movie.title}
              className="w-12 h-16 flex-shrink-0 rounded-md object-cover border border-gray-600"
            />
          ) : (
            <div className="w-12 h-16 flex-shrink-0 bg-gray-600 rounded-md" />
          )}
          <div>
            <p className="font-bold text-base text-white">{truncateText(movie?.title, 20)}</p>
            <p className="text-xs text-gray-400 mt-1 flex items-center gap-1">
              <Calendar className="w-2 h-3 text-gray-500" />
              {showtime?.showDate ? new Date(showtime.showDate).toLocaleDateString("vi-VN") : "—"}
            </p>
           <p className="text-xs text-gray-400 flex items-center gap-1 whitespace-nowrap">
  <Clock className="w-3 h-3 text-gray-500" />
  {showtime?.timeSlot?.startTime
    ? new Date(showtime.timeSlot.startTime).toLocaleTimeString("vi-VN", { hour: "2-digit", minute: "2-digit" })
    : "—"}
  <span className="text-white ml-2">|</span>
  <span className="font-medium">{showtime?.roomName || "—"}</span>
</p>
          </div>
        </div>
      </td>

      {/*Khách hàng & Booking */}
      <td className="px-3 py-1">
        <div className="flex flex-col">
          <p className="font-semibold text-white flex items-center gap-1">
            <User className="w-4 h-4 text-green-400" />
            {user?.fullName || "Khách hàng ẩn danh"}
          </p>
          <p className="text-xs text-gray-400 ml-5">{user?.email || "—"}</p>
          <p className="text-xs text-gray-500 mt-2 flex items-center gap-1">
            <Ticket className="w-3 h-3 text-gray-500" /> ID: <span className="font-mono text-gray-300">{bookingId}</span>
          </p>
          <p className="text-xs text-gray-500 flex items-center gap-1">
            <Clock className="w-3 h-3 text-gray-500" /> Đặt lúc: {formatDate(bookingTime)}
          </p>
        </div>
      </td>

      {/* Ghế & Combo */}
      <td className="px-3 py-1">
        {/* Ghế */}
        <div className="flex flex-wrap gap-1">
  {seats.map((s, i) => (
    <Badge
      key={i}
      variant="default"
     
      className="px-2 py-0.5 bg-white/10 text-white rounded-md text-xs flex items-center gap-1 border border-gray-600"
    >
  
      <Square className="w-3 h-3 text-gray-300" />
      {s.row}{s.seatNumber}
    </Badge>
  ))}
</div>
        <p className="text-xs text-gray-400 mt-1">Tổng tiền ghế: <span className="text-white font-semibold">{formatPrice(seats.reduce((sum, s) => sum + s.price, 0))}</span></p>

        {/* Combo */}
        {combos?.length > 0 && (
          <div className="mt-2 text-xs text-gray-300 space-y-1 pt-2 border-t border-gray-700/50">
            <p className="font-semibold text-white">Combo:</p>
            {combos.map((c, idx) => (
              <p key={idx} className="ml-1 text-gray-400">
                • {c.name} x{c.quantity} <span className="text-white font-semibold">{formatPrice(c.total)}</span>
              </p>
            ))}
          </div>
        )}
      </td>

      {/* Tổng Gốc */}
      <td className="px-3 py-1 text-right">
        <p className="text-gray-400 font-semibold">{formatPrice(totalAmount)}</p>
      </td>
      
      {/* Giảm giá */}
      <td className="px-3 py-1 text-right">
        <div className="flex flex-col items-end">
          <p className="text-white font-semibold">-{formatPrice((discountFromCoupon || 0) + (discountFromLoyalty || 0))}</p>
          {discountFromCoupon > 0 && (
            <p className="text-xs text-gray-400 flex items-center gap-1">
               Coupon: {formatPrice(discountFromCoupon)}
            </p>
          )}
          {discountFromLoyalty > 0 && (
            <p className="text-xs text-gray-400 flex items-center gap-1">
               Điểm: {formatPrice(discountFromLoyalty)}
            </p>
          )}
        </div>
      </td>

      {/* Tổng thanh toán */}
      <td className="px-3 py-1 text-right">
        <p className="text-green-400 font-extrabold text-lg whitespace-nowrap">{formatPrice(totalPrice)}</p>
      </td>

      {/* Trạng thái */}
      <td className="px-3 py-1 text-center">
        <Badge className={`${statusInfo.color} text-xs font-semibold px-3 py-1`}>
          {statusInfo.text}
        </Badge>
      </td>
      
    </tr>
  );
});

TicketRow.displayName = 'TicketRow';
export default TicketRow;