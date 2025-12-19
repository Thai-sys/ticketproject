const couponService = require("../services/coupon.service");

const couponController = {
  getAllCoupons: async (req, res, next) => {
    try {
      const { usable, isActive, search, page } = req.query;
      // console.log(req.query);

      const { data, totalPage } = await couponService.getAllCoupons({
        usable,
        isActive,
        search,
        page: Number(page) || 1,
      });
      // console.log({ data, totalPage });

      res.json({
        ok: true,
        message: "Lấy danh sách coupon thành công",
        data,
        totalPage,
      });
    } catch (err) {
      next(err);
    }
  },

  // Lấy coupon theo user, có lọc tổng tiền ghế
  getCouponsByUser: async (req, res, next) => {
    try {
      const userId = req.user.id;
      const { totalSeatBill } = req.body; // lấy từ body
        // console.log(req.body)
      if (typeof totalSeatBill !== "number") {
        return res
          .status(400)
          .json({ ok: false, message: "totalSeatBill là bắt buộc" });
      }

      const data = await couponService.getCouponsByUser(userId, totalSeatBill);
        // console.log(data)
      res.json({
        ok: true,
        message: "Lấy danh sách coupon theo user thành công",
        data,
      });
    } catch (err) {
      next(err);
    }
  },

  createCoupon: async (req, res, next) => {
    try {
      const data = req.body;
      const coupon = await couponService.createCoupon(data);

      res.status(201).json({
        ok: true,
        data: coupon,
        message: "Tạo coupon thành công",
      });
    } catch (error) {
      next(error);
    }
  },

  updateCoupon: async (req, res, next) => {
    try {
      const couponId = Number(req.params.couponId);
      const data = req.body;

      const updated = await couponService.updateCoupon(couponId, data);

      if (!updated) {
        return res.status(404).json({ message: "Coupon không tồn tại" });
      }

      res.json({
        ok: true,
        data: updated,
        message: "Cập nhật coupon thành công",
      });
    } catch (error) {
      next(error);
    }
  },

  toggleActive: async (req, res, next) => {
    try {
      const { couponId } = req.params;

      const updated = await couponService.toggleActive(Number(couponId));
      if (!updated) {
        return res.status(404).json({ message: "Coupon không tồn tại" });
      }

      res.json({
        ok: true,
        data: updated,
        message: "Cập nhật trạng thái coupon thành công",
      });
    } catch (error) {
      next(error);
    }
  },
};

module.exports = couponController;
