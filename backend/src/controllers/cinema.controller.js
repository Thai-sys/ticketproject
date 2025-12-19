const cinemaService = require("../services/cinema.service");

const cinemaController = {
  getCinema: async (req, res, next) => {
    try {
      const page = Number(req.query.page) || 1;
      const search = req.query.search || "";
      const isActive =
        req.query.isActive !== undefined
          ? req.query.isActive === "true"
          : true; // nếu không truyền thì không lọc theo isActive

      const result = await cinemaService.getCinema({ page, search, isActive });

      res.status(200).json({
        data: result.data,
        totalPage: result.totalPage,
        message: "Lấy danh sách rạp chiếu thành công",
      });
    } catch (error) {
      next(error);
    }
  },

  createCinema: async (req, res, next) => {
    try {
      const { name, phone, address } = req.body;
      const cinema = await cinemaService.createCinema({ name, phone, address });
      res.status(201).json({ data: cinema, message: "Tạo rạp thành công" });
    } catch (error) {
      next(error);
    }
  },

  updateCinema: async (req, res, next) => {
    try {
      const cinemaId = Number(req.params.cinemaId);
      const { name, phone, address, isActive } = req.body;

      const updatedCinema = await cinemaService.updateCinema(cinemaId, {
        name,
        phone,
        address,
        isActive:
          isActive !== undefined
            ? typeof isActive === "string"
              ? isActive === "true"
              : Boolean(isActive)
            : undefined,
      });

      if (!updatedCinema) {
        return res.status(404).json({ message: "Rạp không tồn tại" });
      }

      return res.status(200).json({
        data: updatedCinema,
        message: "Cập nhật rạp thành công",
      });
    } catch (error) {
      next(error);
    }
  },

  deleteCinema: async (req, res, next) => {
    try {
      const { cinemaId } = req.params;

      await cinemaService.deleteCinema(Number(cinemaId));

      res.json({ message: "Xóa rạp thành công (đã vô hiệu hóa)" });
    } catch (error) {
      next(error);
    }
  },

 toggleActive: async (req, res, next) => {
  try {
    const { cinemaId } = req.params;
    const { isActive } = req.body;

    await cinemaService.toggleActive(Number(cinemaId), isActive);

    return res.json({
      ok: true,
      message: isActive
        ? "Kích hoạt rạp thành công"
        : "Vô hiệu hóa rạp thành công",
    });
  } catch (error) {
    return res.status(400).json({
      ok: false,
      message: error.message,
    });
  }
},
};

module.exports = cinemaController;
