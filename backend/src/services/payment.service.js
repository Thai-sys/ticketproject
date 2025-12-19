const prisma = require("../libs/prisma");
const { PaymentMethod } = require("../generated/prisma");
const notificationService = require("./notification.service");

const QRCodeLib = require("qrcode");
const path = require("path");
const fs = require("fs");

const paymentService = {
  //  Lấy danh sách phương thức thanh toán
  getPaymentMethods: async () => Object.keys(PaymentMethod),

confirmPaymentSuccess: async (paymentId, userId, method) => {
  return await prisma.$transaction(async (tx) => {

    // Lấy payment kèm booking + showtime + movie + timeslot + userCoupon
    const payment = await tx.payment.findUnique({
      where: { id: paymentId },
      include: {
        booking: {
          include: {
            showtime: {
              include: {
                movie: true,
                timeSlot: true,
              },
            },
            userCoupon: { include: { coupon: true } },
          },
        },
      },
    });

    if (!payment || !payment.booking)
      throw new Error("Không tìm thấy thanh toán hoặc booking!");

    if (payment.status === "SUCCESS")
      throw new Error("Giao dịch đã được xác nhận trước đó");
    if (payment.status === "FAILED")
      throw new Error("Giao dịch đã bị hủy!");
    if (payment.status !== "PENDING")
      throw new Error("Chỉ trạng thái PENDING mới được xác nhận");

    let finalAmount = Number(payment.booking.totalAmount); // tổng tiền gốc
    const { loyaltyPointsUsed, userCoupon } = payment.booking;

    // Áp dụng coupon nếu có
    let couponDiscount = 0;
    if (userCoupon && userCoupon.coupon && !userCoupon.isUsed) {
      const { value, discountType, maxDiscount } = userCoupon.coupon;

      if (discountType === "AMOUNT") {
        couponDiscount = Math.min(value, finalAmount);
      } else if (discountType === "PERCENT") {
        couponDiscount = (finalAmount * value) / 100;
        if (maxDiscount) couponDiscount = Math.min(couponDiscount, maxDiscount);
      }

      finalAmount -= couponDiscount;

      // đánh dấu coupon đã dùng
      await tx.userCoupon.update({
        where: { id: userCoupon.id },
        data: { isUsed: true },
      });
    }

    // Trừ điểm Loyalty
    let finalEarnedPoints = 0;
    if (loyaltyPointsUsed > 0) {
      const currentLoyalty = await tx.loyaltyPoint.findUnique({
        where: { userId },
      });

      if (currentLoyalty && currentLoyalty.points < loyaltyPointsUsed)
        throw new Error("Không đủ điểm Loyalty!");

      await tx.loyaltyPoint.update({
        where: { userId },
        data: { points: { decrement: loyaltyPointsUsed } },
      });

      finalEarnedPoints -= loyaltyPointsUsed;
      finalAmount -= loyaltyPointsUsed * 1000; // 1 điểm = 1000 VNĐ
    }

    if (finalAmount < 0) finalAmount = 0;

    // Cập nhật trạng thái SUCCESS và số tiền thực tế
    await tx.payment.update({
      where: { id: paymentId },
      data: { status: "SUCCESS", amount: finalAmount, method },
    });

    // Cộng điểm Loyalty mới
    const earnedPoints = Math.floor(finalAmount / 10000);
    await tx.loyaltyPoint.upsert({
      where: { userId },
      update: { points: { increment: earnedPoints } },
      create: { userId, points: earnedPoints },
    });
    finalEarnedPoints += earnedPoints;

    // QR CODE
    const bookingId = payment.booking.bookingId;
    const existingQRCode = await tx.qRCode.findUnique({ where: { bookingId } });
    let qrFileName = null;

    if (!existingQRCode) {
      const qrText = `${bookingId}`;
      const qrFolder = path.join(__dirname, "../uploads/QR");
      if (!fs.existsSync(qrFolder)) fs.mkdirSync(qrFolder, { recursive: true });

      qrFileName = `QR-${bookingId}-${Date.now()}.png`;
      const qrPath = path.join(qrFolder, qrFileName);
      await QRCodeLib.toFile(qrPath, qrText, { width: 300 });

      await tx.qRCode.create({
        data: { bookingId, fileName: qrFileName, isPrinted: false },
      });
    } else {
      qrFileName = existingQRCode.fileName;
    }

    // Format giờ chiếu
    const movieTitle = payment.booking.showtime.movie.title;
    const showDate = payment.booking.showtime.showDate;
    const startTime = payment.booking.showtime.timeSlot.startTime;

    const showDateFormatted = new Date(showDate).toLocaleDateString("vi-VN", { timeZone: "Asia/Ho_Chi_Minh" });
    const startTimeFormatted = new Date(startTime).toLocaleTimeString("vi-VN", { hour: "2-digit", minute: "2-digit", hour12: false, timeZone: "Asia/Ho_Chi_Minh" });
    const finalShowTime = `${startTimeFormatted} ${showDateFormatted}`;

    // Gửi thông báo
    await notificationService.createNotificationAndSendMail({
      userId,
      title: "Đặt vé thành công",
      message: `Bạn đã đặt vé phim **${movieTitle}** thành công! Suất chiếu lúc ${finalShowTime}. Chi tiết vé xin vui lòng xem trên hệ thống.`,
    });

    return {
      paymentId,
      bookingId,
      status: "SUCCESS",
      method: method || payment.method,
      pointsUsed: loyaltyPointsUsed,
      pointsEarned: earnedPoints,
      finalPointChange: finalEarnedPoints,
      couponDiscount,
      qrFileName,
      showTime: finalShowTime,
    };
  });
},

  //  Xác nhận thanh toán thất bại
  confirmPaymentFail: async (paymentId) => {
    return await prisma.$transaction(async (tx) => {
      const payment = await tx.payment.findUnique({
        where: { id: paymentId },
        include: { booking: true },
      });
      if (!payment) throw new Error("Không tìm thấy giao dịch thanh toán");

      // Cập nhật trạng thái FAILED
      const updated = await tx.payment.update({
        where: { id: paymentId },
        data: { status: "FAILED" },
      });

      return {
        paymentId,
        bookingId: payment.bookingId,
        status: "FAILED",
        message: "Thanh toán thất bại, vui lòng thử lại.",
      };
    });
  },
};

module.exports = paymentService;
