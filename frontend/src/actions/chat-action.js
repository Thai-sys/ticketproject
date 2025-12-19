"use server";

import { revalidatePath } from "next/cache";

const {
  default: instanceAPI,
  successResponse,
  errorResponse,
} = require("@/lib/axios");

// --- Tin nhắn ---
export const getMessages = async () => {
  try {
    const res = await instanceAPI.get("/chat/messages");
    return successResponse(res);
  } catch (error) {
    return errorResponse(error);
  }
};


export const sendMessage = async (message) => {
  try {
    const res = await instanceAPI.post("/chat/sendMessage", { message });
    revalidatePath("/home"); // làm mới chat
    return successResponse(res);
  } catch (error) {
    return errorResponse(error);
  }
};

export const sendDynamicMessage = async ({
  id,
  message,
  type = "dynamic",
  genres,
  cinemaName,
  movieName,
  date,
}) => {
  try {
    // Chỉ gửi message là string, các field khác nếu có
    const payload = {
      id,
      message: typeof message === "string" ? message : message.message,
      type,
      ...(genres && { genres }),
      ...(movieName && { movieName }),
      ...(cinemaName && { cinemaName }),
      ...(date && { date }),
    };

    const res = await instanceAPI.post("/chat/sendDynamicMessage", payload);
    revalidatePath("/home");
    return successResponse(res);
  } catch (error) {
    return errorResponse(error);
  }
};



// Xóa tin nhắn cũ
export const deleteOldMessages = async () => {
  try {
    const res = await instanceAPI.delete("/chat/messages");
    revalidatePath("/home");
    return successResponse(res);
  } catch (error) {
    return errorResponse(error);
  }
};

// Lấy danh sách FAQ tĩnh
export const getStaticFAQs = async (params = {}) => {
  try {
    const res = await instanceAPI.get("/chat/faqstatic", {
      params, // gửi nguyên object params
    });
    return successResponse(res);
  } catch (error) {
    return errorResponse(error);
  }
};



export const addStaticFAQ = async (question, answer) => {
  try {
    const res = await instanceAPI.post("/chat/faqstatic", { question, answer });
    revalidatePath("/chat");
    return successResponse(res);
  } catch (error) {
    return errorResponse(error);
  }
};

export const editStaticFAQ = async (id, question, answer) => {
  try {
    const res = await instanceAPI.put(`/chat/${id}/faqstatic/`, {
      question,
      answer,
    });
    revalidatePath("/chat");
    return successResponse(res);
  } catch (error) {
    return errorResponse(error);
  }
};

export const deleteStaticFAQ = async (id) => {
  try {
    const res = await instanceAPI.delete(`/chat/${id}/faqstatic`);
    revalidatePath("/chat");
    return successResponse(res);
  } catch (error) {
    return errorResponse(error);
  }
};

// --- FAQ động ---
export const getDynamicFAQs = async () => {
  try {
    const res = await instanceAPI.get("/chat/faqdynamic");
    return successResponse(res);
  } catch (error) {
    return errorResponse(error);
  }
};
