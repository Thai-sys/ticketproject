const prisma = require("../libs/prisma");
const paymentService = require("../services/payment.service");
const crypto = require("crypto");
const axios = require("axios");

const paymentController = {
  //  Danh sách phương thức thanh toán
  getPaymentMethods: async (req, res, next) => {
    try {
      const methods = await paymentService.getPaymentMethods();
      return res.status(200).json({
        ok: true,
        data: methods,
        message: "Danh sách phương thức thanh toán",
      });
    } catch (error) {
      next(error);
    }
  },

  // Thanh toán mock thành công
  mockPaymentSuccess: async (req, res, next) => {
    try {
      const { bookingId, method } = req.body;
      if (!bookingId)
        return res.status(400).json({ ok: false, message: "Thiếu bookingId" });

      const paymentRecord = await prisma.payment.findUnique({
        where: { bookingId: Number(bookingId) },
        select: { id: true },
      });

      if (!paymentRecord)
        return res.status(404).json({
          ok: false,
          message: "Không tìm thấy giao dịch thanh toán cho Booking này",
        });

      const result = await paymentService.confirmPaymentSuccess(
        paymentRecord.id,
        req.user.id,
        method
      );

      return res.status(200).json({
        ok: true,
        data: result,
        message: "Thanh toán giả lập thành công",
      });
    } catch (error) {
      next(error);
    }
  },

  //  Thanh toán mock thất bại
  mockPaymentFail: async (req, res, next) => {
    try {
      const { bookingId } = req.body;
      if (!bookingId)
        return res.status(400).json({ ok: false, message: "Thiếu bookingId" });

      const result = await paymentService.confirmPaymentFail({
        bookingId,
        userId: req.user.id,
        status: "FAILED",
      });

      return res.status(200).json({
        ok: true,
        data: result,
        message: "Thanh toán giả lập thất bại",
      });
    } catch (error) {
      next(error);
    }
  },

  createMomoPayment: async (req, res, next) => {
    try {
      const { bookingId, amount } = req.body;

      if (!bookingId || !amount) {
        return res.status(400).json({ ok: false, message: "Thiếu dữ liệu" });
      }

      const orderId = `${bookingId}_${Date.now()}`;
      const requestId = orderId;

      // RAW STRING (theo docs Momo)
      const rawData =
        `accessKey=${process.env.MOMO_ACCESS_KEY}` +
        `&amount=${amount}` +
        `&extraData=` +
        `&ipnUrl=${process.env.MOMO_IPN_URL}` +
        `&orderId=${orderId}` +
        `&orderInfo=Thanh toán vé xem phim` +
        `&partnerCode=${process.env.MOMO_PARTNER_CODE}` +
        `&redirectUrl=${process.env.MOMO_REDIRECT_URL}` +
        `&requestId=${requestId}` +
        `&requestType=payWithMethod`;
        // `&requestType=captureWallet`;
      // SIGNATURE
      const signature = crypto
        .createHmac("sha256", process.env.MOMO_SECRET_KEY)
        .update(rawData)
        .digest("hex");

      // BODY
      const requestBody = {
        partnerCode: process.env.MOMO_PARTNER_CODE,
        partnerName: "Cinema App",
        storeId: "Cinema01",
        requestId,
        amount,
        orderId,
        orderInfo: "Thanh toán vé xem phim",
        redirectUrl: process.env.MOMO_REDIRECT_URL,
        ipnUrl: process.env.MOMO_IPN_URL,
        requestType: "payWithMethod",
        // requestType:"captureWallet",
        extraData: "",
        lang: "vi",
        signature,
      };

      const momoRes = await axios.post(process.env.MOMO_ENDPOINT, requestBody);
console.log(momoRes)
      return res.json({
        ok: true,
        data: {
          payUrl: momoRes.data.payUrl,
        },
      });
    } catch (error) {
      console.error(error);
      return res
        .status(500)
        .json({ ok: false, message: "Lỗi tạo thanh toán Momo" });
    }
  },
  // createMomoPayment: async (req, res, next) => {
  //   try {
  //     const { bookingId, amount } = req.body;

  //     if (!bookingId || !amount) {
  //       return res.status(400).json({ ok: false, message: "Thiếu dữ liệu" });
  //     }

  //     const orderId = `${bookingId}_${Date.now()}`;
  //     const requestId = orderId;

  //     // RAW SIGNATURE CHUẨN MOMO
  //     const rawData =
  //       `accessKey=${process.env.MOMO_ACCESS_KEY}` +
  //       `&amount=${amount}` +
  //       `&extraData=` +
  //       `&ipnUrl=${process.env.MOMO_IPN_URL}` +
  //       `&orderId=${orderId}` +
  //       `&orderInfo=Thanh toán vé xem phim` +
  //       `&partnerCode=${process.env.MOMO_PARTNER_CODE}` +
  //       `&redirectUrl=${process.env.MOMO_REDIRECT_URL}` +
  //       `&requestId=${requestId}` +
  //       `&requestType=captureWallet`;

  //     const signature = crypto
  //       .createHmac("sha256", process.env.MOMO_SECRET_KEY)
  //       .update(rawData)
  //       .digest("hex");

  //     const requestBody = {
  //       partnerCode: process.env.MOMO_PARTNER_CODE,
  //       accessKey: process.env.MOMO_ACCESS_KEY, // bắt buộc!!!
  //       partnerName: "Cinema App",
  //       storeId: "Cinema01",
  //       requestId,
  //       amount,
  //       orderId,
  //       orderInfo: "Thanh toán vé xem phim",
  //       redirectUrl: process.env.MOMO_REDIRECT_URL,
  //       ipnUrl: process.env.MOMO_IPN_URL,
  //       requestType: "captureWallet",
  //       extraData: "",
  //       lang: "vi",
  //       signature,
  //     };

  //     const momoRes = await axios.post(process.env.MOMO_ENDPOINT, requestBody);

  //     return res.json({
  //       ok: true,
  //       data: {
  //         payUrl: momoRes.data.payUrl,
  //       },
  //     });
  //   } catch (error) {
  //     console.error(error);
  //     return res
  //       .status(500)
  //       .json({ ok: false, message: "Lỗi tạo thanh toán Momo" });
  //   }
  // },

  momoWebhook: async (req, res, next) => {
    try {
      const { orderId, resultCode } = req.body;

      const bookingId = Number(orderId.split("_")[0]);

      const paymentRecord = await prisma.payment.findUnique({
        where: { bookingId },
      });

      if (!paymentRecord) {
        return res.status(404).json({ message: "Không tìm thấy payment" });
      }

      if (resultCode === 0) {
        await paymentService.confirmPaymentSuccess(
          paymentRecord.id,
          paymentRecord.userId,
          "MOMO"
        );
        return res.json({ message: "success" });
      }

      await paymentService.confirmPaymentFail({
        bookingId,
        status: "FAILED",
      });

      return res.json({ message: "fail" });
    } catch (error) {
      console.log(error);
      next(error);
    }
  },
};

module.exports = paymentController;
