const authService = require("../services/auth.service");

const parseToken = async (req, res, next) => {
  try {
    const token = req.header("Authorization")?.replace("Bearer ", "");

    if (token) {
      const user = await authService.verifySession(token);
      if (user) {
        req.user = user; // gắn user nếu token hợp lệ
        req.token = token; // lưu token nếu cần
      }
      // Nếu token không hợp lệ, bỏ qua, không báo lỗi
    }

    next(); // luôn gọi next
  } catch (error) {
    // Bỏ qua lỗi token, tiếp tục xử lý
    next();
  }
};

module.exports = parseToken;



// const authService = require("../services/auth.service");
// const { Role } = require("../generated/prisma");

// const parseToken = async (req, res, next) => {
//   try {
//     const token = req.header("Authorization")?.replace("Bearer ", "");

//     if (!token) {
//       // Không có token → tiếp tục mà không gán user
//       return next();
//     }

//     const user = await authService.verifySession(token);

//     if (!user) {
//       // Token không hợp lệ → tiếp tục mà không gán user
//       return next();
//     }

//     if (user.role !== Role.USER) {
//       // Nếu role không phải USER → báo lỗi
//       return res.status(403).json({ message: "Chỉ user role USER mới được phép" });
//     }

//     // Token hợp lệ và role là USER → gán user
//     req.user = user;
//     req.token = token;

//     next();
//   } catch (error) {
//     // Lỗi khi verify token → bỏ qua, tiếp tục
//     next();
//   }
// };

// module.exports = parseToken;
