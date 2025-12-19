const reportsService = require("../services/report.service");

const reportsController = {
  getRevenueReport: async (req, res, next) => {
    try {
      const { from, to, groupBy, cinemaName } = req.query;
      const fromDate = from ? new Date(from) : undefined;
      const toDate = to ? new Date(to) : undefined;
      if (fromDate) fromDate.setHours(0, 0, 0, 0);
      if (toDate) toDate.setHours(23, 59, 59, 999);

      const data = await reportsService.getRevenueReport(
        fromDate,
        toDate,
        groupBy,
        cinemaName
      );

      res.status(200).json({ data, message: "Doanh thu thống kê thành công" });
    } catch (error) {
      next(error);
    }
  },

  getTicketReport: async (req, res, next) => {
    try {
      const { from, to, groupBy, cinemaName } = req.query;
      const fromDate = from ? new Date(from) : undefined;
      const toDate = to ? new Date(to) : undefined;
      if (fromDate) fromDate.setHours(0, 0, 0, 0);
      if (toDate) toDate.setHours(23, 59, 59, 999);

      const data = await reportsService.getTicketReport(
        fromDate,
        toDate,
        groupBy,
        cinemaName
      );
      res.status(200).json({ data, message: "Vé bán ra thống kê thành công" });
    } catch (error) {
      next(error);
    }
  },

  getCustomerReport: async (req, res, next) => {
    try {
      const { from, to, groupBy, cinemaName } = req.query;
      const fromDate = from ? new Date(from) : undefined;
      const toDate = to ? new Date(to) : undefined;
      if (fromDate) fromDate.setHours(0, 0, 0, 0);
      if (toDate) toDate.setHours(23, 59, 59, 999);

      const data = await reportsService.getCustomerReport(
        fromDate,
        toDate,
        groupBy,
        cinemaName
      );

      res.status(200).json({ data, message: "Khách hàng thống kê thành công" });
    } catch (error) {
      next(error);
    }
  },

  getReviewReport: async (req, res, next) => {
    try {
      const { from, to, groupBy, cinemaName } = req.query;
      const fromDate = from ? new Date(from) : undefined;
      const toDate = to ? new Date(to) : undefined;
      if (fromDate) fromDate.setHours(0, 0, 0, 0);
      if (toDate) toDate.setHours(23, 59, 59, 999);

      const data = await reportsService.getReviewReport(
        fromDate,
        toDate,
        groupBy,
        cinemaName
      );
      res
        .status(200)
        .json({ data, message: "Đánh giá phim thống kê thành công" });
    } catch (error) {
      next(error);
    }
  },

  getDashboardInformation: async (req, res, next) => {
    try {
      const data = await reportsService.getDashboardInformation();
      // console.log(data)
      res.status(200).json({
        data,
        message: "Lấy thông tin dashboard thành công",
      });
    } catch (error) {
      next(error);
    }
  },
};

module.exports = reportsController;
