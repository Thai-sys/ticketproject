const prisma = require("../libs/prisma");

const LIMIT = 10;

const couponService = {
  getAllCoupons: async ({ usable, isActive, search, page = 1 }) => {
    const now = new Date();
    const skip = (page - 1) * LIMIT;

    // Chuyển query string "true"/"false" thành boolean
    const activeFilter =
      typeof isActive !== "undefined" ? isActive === "true" : true;

    const where = {
      isActive: activeFilter,
      ...(search && { code: { contains: search } }),
    };

    // Lấy dữ liệu và tổng số
    const [coupons, total] = await prisma.$transaction([
      prisma.coupon.findMany({
        where,
        skip,
        take: LIMIT,
        orderBy: { couponId: "asc" },
      }),
      prisma.coupon.count({ where }),
    ]);

    // map để thêm trường expired và usable
    const result = coupons.map((coupon) => {
      const startDate = new Date(coupon.startDate);
      const endDate = new Date(coupon.endDate);
      const expired = endDate < now;
      const usableNow = startDate <= now && endDate >= now;

      return { ...coupon, expired, usable: usableNow };
    });

    // lọc thêm theo usable nếu có
    let filtered = result;
    if (usable === "true") filtered = filtered.filter((c) => c.usable);
    if (usable === "false") filtered = filtered.filter((c) => !c.usable);

    // Tính tổng trang sau khi lọc usable
    const totalPage = Math.ceil(total / LIMIT);

    return { data: filtered, totalPage };
  },
  //lấy mã của mỗi user
  getCouponsByUser: async (userId, totalSeatBill) => {
    const now = new Date();

    return await prisma.userCoupon.findMany({
      where: {
        userId,
        isUsed: false, // chỉ lấy coupon chưa sử dụng
        coupon: {
          isActive: true, // coupon đang hoạt động
          startDate: { lte: now },
          endDate: { gte: now },
          minPrice: { lte: totalSeatBill }, // chỉ lấy coupon minPrice <= tổng tiền ghế
        },
      },
      include: {
        coupon: true,
      },
    });
  },

  createCoupon: async (data) => {
    // Parse ngày
    const startDate = data.startDate ? new Date(data.startDate) : null;
    const endDate = data.endDate ? new Date(data.endDate) : null;

    // Parse số
    const value = Number(data.value);
    const minPrice = Number(data.minPrice) || 0;
    const maxDiscount = Number(data.maxDiscount) || 0;

    // 1️ Kiểm tra trùng code
    const existingCoupon = await prisma.coupon.findUnique({
      where: { code: data.code },
    });
    if (existingCoupon) {
      throw new Error(`Coupon với mã "${data.code}" đã tồn tại`);
    }

    // 2️ Tạo coupon mới
    const coupon = await prisma.coupon.create({
      data: {
        code: data.code,
        discountType: data.discountType,
        value,
        minPrice,
        maxDiscount,
        startDate,
        endDate,
      },
    });

    // couponId có giá trị đúng
    const couponId = coupon.couponId;

    // 3️ Xử lý target
    if (data.target) {
      if (data.target === "all") {
        const users = await prisma.user.findMany({ select: { id: true } });
        const userCoupons = users.map((u) => ({
          couponId,
          userId: u.id,
        }));
        if (userCoupons.length > 0) {
          await prisma.userCoupon.createMany({
            data: userCoupons,
            skipDuplicates: true, // tránh duplicate
          });
        }
      } else {
        const user = await prisma.user.findUnique({
          where: { email: data.target },
        });
        if (user) {
          await prisma.userCoupon.create({
            data: {
              couponId,
              userId: user.id,
            },
          });
        }
      }
    }

    return coupon;
  },

  updateCoupon: async (couponId, data) => {
    // Lọc những trường undefined
    const filtered = Object.fromEntries(
      Object.entries(data).filter(([_, v]) => v !== undefined)
    );

    // Parse ngày
    if (filtered.startDate) filtered.startDate = new Date(filtered.startDate);
    if (filtered.endDate) filtered.endDate = new Date(filtered.endDate);

    // Parse số
    if (filtered.value !== undefined) filtered.value = Number(filtered.value);
    if (filtered.minPrice !== undefined)
      filtered.minPrice = Number(filtered.minPrice);
    if (filtered.maxDiscount !== undefined)
      filtered.maxDiscount = Number(filtered.maxDiscount);

    // Tìm coupon
    const coupon = await prisma.coupon.findUnique({ where: { couponId } });
    if (!coupon) return null;

    // Update coupon không đổi target)
    const updatedCoupon = await prisma.coupon.update({
      where: { couponId },
      data: filtered,
    });

    // Không xử lý target nữa
    return updatedCoupon;
  },

  toggleActive: async (couponId) => {
    const coupon = await prisma.coupon.findUnique({
      where: { couponId },
    });

    if (!coupon) return null;

    return prisma.coupon.update({
      where: { couponId },
      data: { isActive: !coupon.isActive },
    });
  },
};

module.exports = couponService;
