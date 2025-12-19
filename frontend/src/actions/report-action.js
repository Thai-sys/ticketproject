"use server";

import { revalidatePath } from "next/cache";

const {
  default: instanceAPI,
  successResponse,
  errorResponse,
} = require("@/lib/axios");

// 1️ Lấy báo cáo doanh thu
export const getRevenueReport = async (params = {}) => {
  try {
    const res = await instanceAPI.get("/reports/revenue", { params });
    return successResponse(res);
  } catch (error) {
    return errorResponse(error);
  }
};

// 2️ Lấy báo cáo vé bán ra
export const getTicketReport = async (params = {}) => {
  try {
    const res = await instanceAPI.get("/reports/tickets", { params });
    return successResponse(res);
  } catch (error) {
    return errorResponse(error);
  }
};

// 3️ Lấy báo cáo khách hàng
export const getCustomerReport = async (params = {}) => {
  try {
    const res = await instanceAPI.get("/reports/customers", { params });
    return successResponse(res);
  } catch (error) {
    return errorResponse(error);
  }
};

// 4️ Lấy báo cáo đánh giá phim
export const getReviewReport = async (params = {}) => {
  try {
    const res = await instanceAPI.get("/reports/reviews", { params });
    return successResponse(res);
  } catch (error) {
    return errorResponse(error);
  }
};

// 5️ Dashboard 
export const getDashboardInformation = async () => {
  try {
    const res = await instanceAPI.get("/reports/dashboard-information");
    return successResponse(res);
  } catch (error) {
    return errorResponse(error);
  }
};