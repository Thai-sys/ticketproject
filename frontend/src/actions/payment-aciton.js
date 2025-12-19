"use server";

import {
  successResponse,
  errorResponse,
  default as instanceAPI,
} from "@/lib/axios";


export const getPaymentMethods = async () => {
  try {
    const res = await instanceAPI.get("/payment/methods");
    return successResponse(res);
  } catch (error) {
    return errorResponse(error);
  }
};


export const confirmPaymentMock = async (data) => {
  try {
    const res = await instanceAPI.post("/payment/mock/success", data);
    return successResponse(res);
  } catch (error) {
    return errorResponse(error);
  }
};


export const mockPaymentFail = async (data) => {
  try {
    const res = await instanceAPI.post("/payment/mock/fail", data);
    return successResponse(res);
  } catch (error) {
    return errorResponse(error);
  }
};
export const createMomoPayment = async (data) => {
  try {
    const res = await instanceAPI.post("/payment/momo/create", data);
    return successResponse(res);
  } catch (error) {
    return errorResponse(error);
  }
};
