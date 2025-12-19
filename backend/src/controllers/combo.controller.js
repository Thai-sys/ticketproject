const comboService = require("../services/combo.service");

const comboController = {
  getAllCombo: async (req, res, next) => {
    try {
      const search = req.query.search || "";
      const page = parseInt(req.query.page, 10) || 1;

      // nếu không truyền isActive → mặc định true
      const isActive =
        req.query.isActive !== undefined ? req.query.isActive === "true" : true;

      const { data, totalPage, totalCount } = await comboService.getAllCombo({
        search,
        page,
        isActive,
      });

      return res.status(200).json({
        data,
        totalPage,
        totalCount,
        message: "Lấy danh sách combo thành công",
      });
    } catch (error) {
      next(error);
    }
  },

  addCombo: async (req, res, next) => {
    try {
      const { name, price, description } = req.body;

      const newCombo = await comboService.addCombo({
        name,
        price,
        description,
      });

      return res.status(201).json({
        data: newCombo,
        message: "Thêm combo thành công",
      });
    } catch (error) {
      next(error);
    }
  },
  deleteCombo: async (req, res, next) => {
    try {
      const { comboId } = req.params;

      const result = await comboService.deleteCombo(Number(comboId));
      console.log(result);
      if (!result.ok) {
        return res.status(400).json(result);
      }

      return res.json(result);
    } catch (error) {
      next(error);
    }
  },
  updateCombo: async (req, res, next) => {
    try {
      const { comboId } = req.params;
      const { name, price, description } = req.body;

      // Kiểm tra price nếu có
      if (price !== undefined) {
        const totalDigits = price.toString().replace(".", "").length;
        if (totalDigits > 10) {
          return res.status(400).json({
            message: "Giá ghế không được vượt quá 10 chữ số",
          });
        }
      }

      // Chỉ gửi những field có giá trị
      const dataToUpdate = { name, description };
      if (price !== undefined) dataToUpdate.price = price;

      const updatedCombo = await comboService.updateCombo(
        Number(comboId),
        dataToUpdate
      );

      return res.status(200).json({
        ok: true,
        data: updatedCombo,
        message: "Cập nhật combo thành công",
      });
    } catch (error) {
      next(error);
    }
  },

  uploadComboImage: async (req, res, next) => {
    try {
      const comboId = Number(req.params.comboId);
      console.log(comboId);
      if (!req.file) {
        return res
          .status(400)
          .json({ message: "Vui lòng chọn ảnh để upload!" });
      }

      // Tạo đường dẫn lưu trong DB
      const imagePath = `${req.file.filename}`;

      // Gọi service
      const updatedCombo = await comboService.updateComboImage(
        comboId,
        imagePath
      );

      return res.status(200).json({
        ok: true,
        data: updatedCombo,
        message: "Upload ảnh combo thành công!",
      });
    } catch (error) {
      next(error);
    }
  },

  toggleComboActive: async (req, res, next) => {
    try {
      const comboId = Number(req.params.comboId);

      const updated = await comboService.toggleComboActive(comboId);

      return res.status(200).json({
        ok: true,
        data: updated,
        message: "Đổi trạng thái combo thành công",
      });
    } catch (error) {
      next(error);
    }
  },
};

module.exports = comboController;
