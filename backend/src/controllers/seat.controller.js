const seatService = require("../services/seat.service");

const seatController = {
  //  Lấy danh sách loại ghế
  getSeatTypes: async (req, res, next) => {
    try {
      const result = await seatService.getSeatTypes();
      res.status(200).json({
        data: result,
        message: "Lấy danh sách loại ghế thành công",
      });
    } catch (error) {
      next(error);
    }
  },

  getSeats: async (req, res, next) => {
    try {
      const page = Number(req.query.page) || 1;
      const cinemaName = req.query.cinemaName;
      const roomName = req.query.roomName;
      // console.log(req.query);
      const result = await seatService.getSeats({ page, cinemaName, roomName });
      // console.log(result);
      res.status(200).json({
        data: result.grouped,
        totalPage: result.totalPage,
      });
    } catch (error) {
      next(error);
    }
  },

  //ds ghế theo showtime
  getSeatsByShowtime: async (req, res, next) => {
    try {
      const { showtimeId } = req.params;
      // console.log(showtimeId)
      const result = await seatService.getSeatsByShowtime(Number(showtimeId));
      // console.log(result)
      res.status(200).json({
        data: result,
        message: "Lấy danh sách ghế của suất chiếu thành công",
      });
    } catch (error) {
      next(error);
    }
  },

  addSeat: async (req, res, next) => {
    try {
      const { roomId } = req.params;
      const { seatType, row, seatNumber } = req.body;

      const seat = await seatService.addSeat({
        roomId: Number(roomId),
        seatType,
        row,
        seatNumber,
      });

      res.json({ success: true, data: seat, message: "Thêm ghế thành công" });
    } catch (error) {
      next(error);
    }
  },

  toggleSeat: async (req, res, next) => {
    try {
      const { seatId } = req.params;
      const { isActive } = req.body;
      console.log(req.params);
      console.log(req.body);
      const seat = await seatService.toggleSeat(Number(seatId), isActive);

      res.json({ data: seat, message: "Cập nhật trạng thái ghế thành công" });
    } catch (error) {
      next(error);
    }
  },

  deleteSeat: async (req, res, next) => {
    try {
      const { seatId } = req.params;

      const result = await seatService.deleteSeat(Number(seatId));
      if (!result) {
        return res.status(404).json({ error: "Ghế không tồn tại" });
      }

      res.json({
        success: true,
        data: result.seat,
        message: result.message,
      });
    } catch (error) {
      next(error);
    }
  },

  //  Thêm giá ghế
  addSeatPrice: async (req, res, next) => {
    try {
      const { seatType, dayOfWeek, price } = req.body;
      // console.log(req.body);
      const seatPrice = await seatService.addSeatPrice({
        seatType,
        dayOfWeek,
        price,
      });

      res.status(201).json({
        ok: true,
        data: seatPrice,
        message: "Thêm giá ghế thành công",
      });
    } catch (error) {
      // Trả JSON lỗi
      res.status(400).json({ error: error.message });
    }
  },

  updateSeat: async (req, res, next) => {
    try {
      const { seatId } = req.params;
      const data = req.body;

      const seat = await seatService.updateSeat(Number(seatId), data);

      res.json({
        success: true,
        data: seat,
        message: "Cập nhật ghế thành công",
      });
    } catch (error) {
      next(error);
    }
  },

  deleteSeatPrice: async (req, res, next) => {
    try {
      const { id } = req.params;
      // console.log(id);
      const seatPrice = await seatService.deleteSeatPrice(Number(id));
      res.json({
        ok: true,
        data: seatPrice,
        message: "Xóa giá ghế thành công",
      });
    } catch (error) {
      next(error);
    }
  },

  updateSeatPrice: async (req, res) => {
    try {
      const updated = await seatService.updateSeatPrice(req.body);

      res.status(200).json({
        message: "Cập nhật giá ghế thành công",
        data: updated,
      });
    } catch (error) {
      res.status(400).json({ error: error.message });
    }
  },

  getSeatPrices: async (req, res) => {
    try {
      const { page, seatType } = req.query;
      const result = await seatService.getSeatPrices({
        page: Number(page) || 1,
        seatType,
      });
      res
        .status(200)
        .json({ data: result, message: "Lấy danh sách giá ghế thành công" });
    } catch (error) {
      res.status(400).json({ error: error.message });
    }
  },
};

module.exports = seatController;
