const jsQR = require("jsqr");
const sharp = require("sharp");
const prisma = require("../libs/prisma");

const POINT_VND_RATE = 1000; // Ví dụ: 1 điểm = 1000 VND
function formatTimeToHHMM(dateObj) {
  if (!dateObj) return null;

  // Lấy giờ theo local time (UTC+7)
  const hours = dateObj.getHours().toString().padStart(2, "0");
  const minutes = dateObj.getMinutes().toString().padStart(2, "0");

  return `${hours}:${minutes}`;
}
const qrService = {
  // QUÉT BẰNG ẢNH
  scanQRBuffer: async (buffer) => {
    if (!buffer) throw new Error("Không nhận được ảnh");

    const image = await sharp(buffer).raw().ensureAlpha().toBuffer({
      resolveWithObject: true,
    });

    const { data, info } = image;
    const qr = jsQR(data, info.width, info.height);

    if (!qr) throw new Error("Không phát hiện mã QR trong hình");

    let bookingId = Number(qr.data);
    if (isNaN(bookingId)) throw new Error("QR không hợp lệ");

    return await qrService.scanByBookingId(bookingId);
  },

  // QUÉT BẰNG BOOKING ID
  scanByBookingId: async (bookingId) => {
    if (!bookingId) throw new Error("bookingId không hợp lệ");

    const bookingData = await prisma.booking.findUnique({
      where: { bookingId },
      include: {
        qrCode: true,
        payment: true,
        user: true,
        showtime: {
          include: {
            timeSlot: true,
            room: { include: { cinema: true } },
            movie: true,
          },
        },
        bookedSeats: {
          include: { seat: true },
        },
        comboOrders: { include: { combo: true } },
        userCoupon: { include: { coupon: true } },
      },
    });

    if (!bookingData) throw new Error("Không tìm thấy thông tin đặt vé");
    if (!bookingData.qrCode)
      throw new Error("Vé này chưa được tạo mã QR để in");
    if (bookingData.qrCode.isPrinted) throw new Error("Vé này đã được in");
    if (!bookingData.payment || bookingData.payment.status === "FAILED")
      throw new Error("Vé này chưa được thanh toán (thất bại)");
    if (!bookingData.payment || bookingData.payment.status === "REFUNDED")
      throw new Error("Vé này đã được hoàn");
    if (!bookingData.payment || bookingData.payment.status !== "SUCCESS")
      throw new Error("Vé chưa thanh toán");

// Kiểm tra kiểu startTime
let startHours = 0;
let startMinutes = 0;

const startTime = bookingData.showtime.timeSlot.startTime;
if (typeof startTime === "string") {
  [startHours, startMinutes] = startTime.split(":").map(Number);
} else if (startTime instanceof Date) {
  startHours = startTime.getHours();
  startMinutes = startTime.getMinutes();
} else {
  throw new Error("startTime không hợp lệ");
}

const showtimeStart = new Date(bookingData.showtime.showDate);
showtimeStart.setHours(startHours, startMinutes, 0, 0);

const now = new Date();
const diffMinutes = (now - showtimeStart) / 1000 / 60; // phút

if (diffMinutes > 60) {
  throw new Error("Vé đã quá giờ, không được phép in (quá 1 tiếng sau giờ chiếu)");
}

    // Cập nhật trạng thái
    await prisma.$transaction([
      prisma.qRCode.update({
        where: { bookingId },
        data: { isPrinted: true },
      }),
      prisma.payment.update({
        where: { id: bookingData.payment.id },
        data: { status: "PRINTED" },
      }),
    ]);

    // Tính combo tổng
    const combos = bookingData.comboOrders.map((c) => ({
      id: c.id,
      name: c.combo.name,
      quantity: c.quantity,
      price: Number(c.combo.price),
      total: Number(c.total),
    }));
    const comboTotal = combos.reduce((sum, c) => sum + c.total, 0);

    // Ghế
    const seats = bookingData.bookedSeats.map((s) => ({
      row: s.seat.row,
      seatNumber: s.seat.seatNumber,
      seatType: s.seat.seatType,
      price: Number(s.price),
    }));
    const totalSeatPrice = seats.reduce((sum, s) => sum + s.price, 0);

    // Coupon
    let discountFromCoupon = 0;
    let coupon = null;
    if (bookingData.userCoupon?.coupon) {
      coupon = {
        code: bookingData.userCoupon.coupon.code,
        value: bookingData.userCoupon.coupon.value,
        discountType: bookingData.userCoupon.coupon.discountType,
        maxDiscount: bookingData.userCoupon.coupon.maxDiscount || null,
      };
      if (coupon.discountType === "PERCENT") {
        discountFromCoupon = Math.min(
          (coupon.value / 100) * totalSeatPrice,
          coupon.maxDiscount || totalSeatPrice
        );
      } else if (coupon.discountType === "AMOUNT") {
        discountFromCoupon = Math.min(coupon.value, totalSeatPrice);
      }
    }

    // Loyalty points
    const discountFromLoyalty =
      (bookingData.loyaltyPointsUsed || 0) * POINT_VND_RATE;

    // Tổng tiền
    const totalAmount = totalSeatPrice + comboTotal;
    const discountAmount = discountFromCoupon + discountFromLoyalty;
    const totalPrice = Math.max(0, totalAmount - discountAmount);

    return {
      bookingId,
      userName: bookingData.user.fullName,
      userEmail: bookingData.user.email,
      movieTitle: bookingData.showtime.movie.title,
      showDate: bookingData.showtime.showDate,
      startTime: formatTimeToHHMM(bookingData.showtime.timeSlot?.startTime),

      cinemaName: bookingData.showtime.room.cinema.name,
      roomName: bookingData.showtime.room.name,
      seats,
      combos,
      paymentAmount: Number(bookingData.payment.amount),
      totalSeatPrice,
      comboTotal,
      coupon,
      loyaltyPointsUsed: bookingData.loyaltyPointsUsed || 0,
      discountFromCoupon,
      discountFromLoyalty,
      discountAmount,
      totalAmount,
      totalPrice,
    };
  },
};

module.exports = qrService;
