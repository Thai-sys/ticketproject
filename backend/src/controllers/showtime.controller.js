const showtimeService = require("../services/showtime.service");

const showtimeController = {
  getShowtimes: async (req, res, next) => {
    try {
      const { page = 1, title, date, cinemaName, roomName } = req.query;

      const { data, totalPage } = await showtimeService.getShowtimes({
        title,
        date,
        cinemaName,
        roomName,
        page: Number(page),
      });
      // console.log(data)
      return res.status(200).json({
        data,
        totalPage,
        message: "Lấy danh sách suất chiếu thành công",
      });
    } catch (error) {
      next(error);
    }
  },

  //  Lấy danh sách suất chiếu theo rạp
  getShowtimesByCinemaId: async (req, res) => {
    try {
      const { cinemaId } = req.params;
      const { title, date } = req.query; // nhận thêm params lọc

      const showtimes = await showtimeService.getShowtimesByCinemaId({
        cinemaId: Number(cinemaId),
        title,
        date,
      });
      // console.log(showtimes)
      res.json({
        data: showtimes,
        message: "Lấy danh sách suất chiếu theo rạp thành công",
      });
    } catch (error) {
      res.status(400).json({ error: error.message });
    }
  },
  // ds suất chiếu theo id của phim
  // Controller
  getShowtimesByMovieId: async (req, res) => {
    try {
      const { movieId } = req.params;
      const { cinemaId, date } = req.query;

      const showtimes = await showtimeService.getShowtimesByMovieId({
        movieId: Number(movieId),
        cinemaId: cinemaId ? Number(cinemaId) : undefined,
        date,
      });

      return res.json({
        data: showtimes,
        message: "Lấy danh sách suất chiếu theo movieId thành công",
      });
    } catch (error) {
      return res.status(400).json({ error: error.message });
    }
  },

  //  Lấy chi tiết 1 suất chiếu theo ID
  getShowtimeById: async (req, res) => {
    try {
      const { id } = req.params;
      const showtime = await showtimeService.getShowtimeById(Number(id));

      if (!showtime) {
        return res.status(404).json({ message: "Không tìm thấy suất chiếu" });
      }

      res.json({
        data: showtime,
        message: "Lấy thông tin suất chiếu thành công",
      });
    } catch (error) {
      res.status(400).json({ error: error.message });
    }
  },
  addShowtime: async (req, res) => {
    try {
      const { movieId, roomId, timeSlotId, showDate } = req.body;
      const showtime = await showtimeService.addShowtime({
        movieId,
        roomId,
        timeSlotId,
        showDate,
      });

      res
        .status(201)
        .json({ data: showtime, message: "Thêm showtime thành công" });
    } catch (error) {
      res.status(400).json({ error: error.message });
    }
  },

  deleteShowtime: async (req, res) => {
    try {
      const { showtimeId } = req.params;
      const result = await showtimeService.deleteShowtime(Number(showtimeId));

      if (!result.ok) {
        return res.status(400).json(result);
      }

      return res.json(result);
    } catch (error) {
      return res.status(500).json({
        ok: false,
        message: error.message || "Lỗi server",
      });
    }
  },
};

module.exports = showtimeController;
