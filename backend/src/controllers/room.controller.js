const roomService = require("../services/room.service");

const roomController = {
  getRoom: async (req, res, next) => {
    try {
      const page = Number(req.query.page) || 1;
      const cinemaName = req.query.cinemaName || "";
      const name = req.query.search || "";
      // Nếu không có isActive truyền lên, mặc định là undefined (không lọc)
      const isActive =
        req.query.isActive !== undefined ? req.query.isActive === "true" : true;
      const result = await roomService.getRoom({
        page,
        cinemaName,
        name,
        isActive,
      });
      // console.log(result)
      res.status(200).json({
        data: result.data,
        totalPage: result.totalPage,
      });
    } catch (error) {
      next(error);
    }
  },

  createRoom: async (req, res, next) => {
    try {
      const { cinemaId } = req.params;
      const { name, capacity } = req.body;

      const newRoom = await roomService.createRoom(Number(cinemaId), {
        name,
        capacity,
        isActive: true,
      });

      return res.status(201).json({
        data: newRoom,
        message: "Tạo phòng chiếu thành công",
      });
    } catch (error) {
      next(error);
    }
  },

  updateRoom: async (req, res, next) => {
    try {
      const { roomId } = req.params;
      const { name, capacity, isActive } = req.body;

      const updatedRoom = await roomService.updateRoom(Number(roomId), {
        name,
        capacity: capacity ? Number(capacity) : undefined,
        isActive,
      });

      if (!updatedRoom) {
        return res.status(404).json({ message: "Phòng chiếu không tồn tại" });
      }

      return res.json({
        data: updatedRoom,
        message: "Cập nhật phòng chiếu thành công",
      });
    } catch (error) {
      next(error);
    }
  },

  deleteRoom: async (req, res, next) => {
    try {
      const { roomId } = req.params;

      const deletedRoom = await roomService.deleteRoom(Number(roomId));

      if (!deletedRoom) {
        return res.status(404).json({ message: "Phòng chiếu không tồn tại" });
      }

      return res.json({
        data: deletedRoom,
        message: "Xóa phòng chiếu thành công (đã vô hiệu hóa)",
      });
    } catch (error) {
      next(error);
    }
  },

  toggleActive: async (req, res, next) => {
  try {
    const { roomId } = req.params;

    const updatedRoom = await roomService.toggleActive(Number(roomId));

    if (!updatedRoom) {
      return res.status(404).json({
        ok: false,
        message: "Phòng chiếu không tồn tại",
      });
    }

    return res.json({
      ok: true,
      data: updatedRoom,
      message: `Phòng chiếu đã ${
        updatedRoom.isActive ? "kích hoạt" : "vô hiệu hóa"
      }`,
    });
  } catch (error) {
    // lỗi nghiệp vụ (ví dụ còn suất chưa chiếu)
    return res.status(400).json({
      ok: false,
      message: error.message || "Không thể cập nhật trạng thái phòng",
    });
  }
},
};

module.exports = roomController;
