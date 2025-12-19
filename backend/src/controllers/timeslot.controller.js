const timeSlotService = require("../services/timeslot.service");

const timeSlotController = {
  //  Lấy tất cả timeslot
  getAllTimeSlots: async (req, res, next) => {
    try {
      const page = Number(req.query.page) || 1;
      const startTime = req.query.startTime || "";
  
      const result = await timeSlotService.getAllTimeSlots({ page, startTime });
      // console.log("lay ds all timslot",result);

      return res.status(200).json({
        data: result.data,
        totalPage: result.totalPage,
        message: "Lấy danh sách timeSlot thành công",
      });
    } catch (error) {
      next(error);
    }
  },

  // Lấy danh sách timeslot khả dụng cho room + date
  getAvailableTimeSlots: async (req, res, next) => {
    try {
      const { roomId, date } = req.query;

      if (!roomId || !date) {
        return res.status(400).json({ message: "Thiếu roomId hoặc date" });
      }

      const slots = await timeSlotService.getAvailableTimeSlots({
        roomId,
        date,
      });

      return res.status(200).json({
        data: slots,
        message: "Lấy danh sách timeslot khả dụng thành công",
      });
    } catch (error) {
      next(error);
    }
  },

  //  Tạo timeslot mới
  createTimeSlot: async (req, res, next) => {
    try {
      const { startTime, duration } = req.body;
      // console.log("tao moi")
      // console.log(req.body);
      if (!startTime || !duration) {
        return res
          .status(400)
          .json({ message: "Thiếu startTime hoặc duration" });
      }

      const newSlot = await timeSlotService.createTimeSlot({
        startTime,
        duration,
      });

      return res.status(201).json({
        data: newSlot,
        message: "Đã thêm khung giờ mới",
      });
    } catch (error) {
      next(error);
    }
  },

  //  Xóa timeslot (nếu chưa có showtime liên kết)
  deleteTimeSlot: async (req, res, next) => {
    try {
      const { timeSlotId } = req.params;

      if (!timeSlotId) {
        return res.status(400).json({ message: "Thiếu timeSlotId" });
      }

      const deleted = await timeSlotService.deleteTimeSlot(Number(timeSlotId));

      if (!deleted) {
        return res.status(404).json({ message: "TimeSlot không tồn tại" });
      }

      return res.status(200).json({
        data: deleted,
        message: "Xoá Khung giờ thành công",
      });
    } catch (error) {
      // xử lý lỗi khi timeslot có showtime
      if (error.message.includes("được gắn với showtime")) {
        return res.status(400).json({ message: error.message });
      }
      next(error);
    }
  },
  updateTimeSlot: async (req, res, next) => {
    try {
      const { timeSlotId } = req.params;
      const { startTime, duration } = req.body;
      // console.log("khung gio dang chinh sua",req.params);
      // console.log("du lieu la:", req.body)
      const updated = await timeSlotService.updateTimeSlot(Number(timeSlotId), {
        startTime,
        duration,
      });

      return res.status(200).json({
        data: updated,
        message: "Đã cập nhật khung giờ",
      });
    } catch (error) {
      next(error);
    }
  },
};

module.exports = timeSlotController;
