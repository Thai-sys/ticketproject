const multer = require("multer");

// Lưu file trong memory, không ghi disk
const storage = multer.memoryStorage();

const uploadQR = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // giới hạn 5MB
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith("image/")) {
      cb(null, true);
    } else {
      cb(new Error("Chỉ nhận file ảnh"));
    }
  },
});

module.exports = uploadQR;
