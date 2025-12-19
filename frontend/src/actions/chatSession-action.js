"use server";

import { revalidatePath } from "next/cache";

const {
  default: instanceAPI,
  successResponse,
  errorResponse,
} = require("@/lib/axios");

// --- Lấy hoặc tạo session ---
export const getOrCreateSession = async () => {
  try {
    const res = await instanceAPI.get("/chatSession/session");
    return successResponse(res);
  } catch (error) {
    return errorResponse(error);
  }
};

// --- Lấy tin nhắn theo sessionId ---
export const getMessages = async (sessionId) => {
  try {
    const res = await instanceAPI.get(
      `/chatSession/session/${sessionId}/messages`
    );
    return successResponse(res);
  } catch (error) {
    return errorResponse(error);
  }
};

// --- Gửi tin nhắn ---
export const sendMessage = async (payload) => {
  try {
    const res = await instanceAPI.post(
      "/chatSession/session/sendMessage",
      payload
    );
    revalidatePath("/home"); // làm mới chat nếu cần
    return successResponse(res);
  } catch (error) {
    return errorResponse(error);
  }
};

// --- Đóng session ---
export const closeSession = async (sessionId) => {
  try {
    const res = await instanceAPI.post(
      `/chatSession/session/${sessionId}/close`
    );
    return successResponse(res);
  } catch (error) {
    return errorResponse(error);
  }
};
// --- Lấy danh sách session đang active cho ADMIN ---
export const getMessageByAdmin = async () => {
  try {
    const res = await instanceAPI.get("/chatSession/admin/active-sessions");
    return successResponse(res);
  } catch (error) {
    return errorResponse(error);
  }
};
