const multer = require("multer");
const path = require("path");
const fs = require("fs");

// Cấu hình nơi lưu file và cách đặt tên
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadPath = path.join(__dirname, "../uploads/avatar");

    // Tạo thư mục nếu chưa có
    if (!fs.existsSync(uploadPath)) {
      fs.mkdirSync(uploadPath, { recursive: true });
    }

    cb(null, uploadPath);
  },

  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
    cb(null, "avatar-" + uniqueSuffix + path.extname(file.originalname));
  },
});

// Kiểm tra file upload có phải ảnh hay không
const fileFilter = (req, file, cb) => {
  const allowedMime = ["image/jpeg", "image/png", "image/jpg", "image/webp"];

  if (!allowedMime.includes(file.mimetype)) {
    return cb(new Error("Chỉ được upload file ảnh!"), false);
  }

  cb(null, true);
};

const uploadAvatar = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 5 * 1024 * 1024, // giới hạn 5MB
  },
});

module.exports = uploadAvatar;
