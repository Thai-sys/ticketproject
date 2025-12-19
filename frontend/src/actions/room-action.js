"use server";

const {
  default: instanceAPI,
  successResponse,
  errorResponse,
} = require("@/lib/axios");



//  Lấy danh sách phòng
export const getRooms = async (params = {}) => {
  try {
    const res = await instanceAPI.get("/rooms", { params });
    return successResponse(res);
  } catch (error) {
    return errorResponse(error);
  }
};
// export const getRooms = async ({ cinemaName = "", page = 1, search = "" }) => {
//   try {
//     console
//     const res = await instanceAPI.get(`/rooms`, {
//       params: { cinemaName, page, search },
//     });
//     return successResponse(res);
//   } catch (error) {
//     return errorResponse(error);
//   }
// };


//  Tạo phòng mới
export const createRoom = async (cinemaId, data) => {
  try {
    const res = await instanceAPI.post(`/rooms/${cinemaId}/addRoom`, data);
    return successResponse(res);
  } catch (error) {
    return errorResponse(error);
  }
};

//  Cập nhật phòng
export const updateRoom = async (roomId, data) => {
  try {
    const res = await instanceAPI.patch(`/rooms/${roomId}/updateRoom`, data);
    return successResponse(res);
  } catch (error) {
    return errorResponse(error);
  }
};

//  Xóa phòng
export const deleteRoom = async (roomId) => {
  try {
    const res = await instanceAPI.delete(`/rooms/${roomId}/deleteRoom`);
    return successResponse(res);
  } catch (error) {
    return errorResponse(error);
  }
};

// Toggle trạng thái isActive của phòng
export const toggleRoomActive = async (roomId) => {
  try {
    const res = await instanceAPI.patch(`/rooms/${roomId}/toggleActive`);
    return successResponse(res);
  } catch (error) {
    return errorResponse(error);
  }
};