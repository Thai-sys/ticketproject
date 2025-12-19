const qrService = require("../services/qr.service");

const qrController = {
  scanQR: async (req, res, next) => {
    try {
      const { bookingId } = req.body;

      // 1. Nếu có ảnh → ưu tiên xử lý ảnh
      if (req.file && req.file.buffer) {
        const result = await qrService.scanQRBuffer(req.file.buffer);
        return res.status(200).json({ data: result });
      }

      // 2. Nếu có bookingId → xử lý bookingId
      if (bookingId) {
        const result = await qrService.scanByBookingId(Number(bookingId));
        return res.status(200).json({success:true, data: result });
      }

      // 3. Không có gì
      return res.status(400).json({
        success:false,
        message: "Vui lòng upload ảnh QR hoặc truyền bookingId",
      });
    } catch (err) {
      next(err);
    }
  },
};

module.exports = qrController;
