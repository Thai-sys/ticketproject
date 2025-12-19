"use server";

const {
  default: instanceAPI,
  successResponse,
  errorResponse,
} = require("@/lib/axios");

// Lấy danh sách tất cả coupon
export const getAllCoupons = async (params = {}) => {
  try {
    const res = await instanceAPI.get("/coupon/getAllCoupons", {
      params,
    });
    return successResponse(res);
  } catch (error) {
    return errorResponse(error);
  }
};

// Lấy coupon theo user
export const getCouponsByUser = async ({totalSeatBill}) => {
  try {
    const res = await instanceAPI.post(`/coupon/getCouponByUser`,{
        totalSeatBill,
    });
    return successResponse(res);
  } catch (error) {
    return errorResponse(error);
  }
};

// Thêm coupon
export const createCoupon = async (values) => {
  try {
    const res = await instanceAPI.post("/coupon/addCoupon", values);
    return successResponse(res);
  } catch (error) {
    return errorResponse(error);
  }
};

// Sửa coupon
export const updateCoupon = async (couponId, values) => {
  try {
    const res = await instanceAPI.patch(
      `/coupon/${couponId}/updateCoupon`,
      values
    );
    return successResponse(res);
  } catch (error) {
    return errorResponse(error);
  }
};

// Toggle active / inactive
export const toggleActiveCoupon = async (couponId) => {
  try {
    const res = await instanceAPI.patch(`/coupon/${couponId}/toggleActive`);
    return successResponse(res);
  } catch (error) {
    return errorResponse(error);
  }
};
