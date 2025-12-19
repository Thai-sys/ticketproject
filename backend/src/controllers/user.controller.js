const { Role } = require("../generated/prisma");
const { parseBoolean } = require("../libs/utils");
const authService = require("../services/auth.service");
const notificationService = require("../services/notification.service");
const userService = require("../services/user.service");

const userController = {
  editProfile: async (req, res, next) => {
    try {
      const { username, fullName, email, phone, bankAccount, bankName } =
        req.body;

      // console.log(phone);

      // Check username trùng
      if (username && req.user.username !== username) {
        const usernameExist = await userService.findByUsername(username);
        if (usernameExist) {
          throw new Error("Username đã được sử dụng");
        }
      }

      // Check email trùng
      if (email && req.user.email !== email) {
        const emailExist = await userService.findByEmail(email);
        if (emailExist) {
          throw new Error("Email đã được sử dụng");
        }
      }

      // Check phone trùng (MỚI)
      if (phone && req.user.phone !== phone) {
        const phoneExist = await userService.findByPhone(phone);
        if (phoneExist) {
          throw new Error("Số điện thoại đã được sử dụng");
        }
      }

      const user = await userService.updateUserProfile(req.user.id, {
        fullName,
        username,
        email,
        phone, // <--- THÊM PHONE
        bankAccount,
        bankName,
      });

      return res.status(200).json({
        data: { user },
        message: "Đã cập nhật thông tin người dùng thành công",
      });
    } catch (error) {
      next(error);
    }
  },
  editUser: async (req, res, next) => {
    try {
      const userId = Number(req.params.id);
      const { fullName, username, role, email, bankAccount, bankName } =
        req.body;

      //  Kiểm tra người dùng có tồn tại không
      const user = await userService.findById(userId);
      if (!user) {
        throw new Error("Người dùng không tồn tại");
      }

      //  Kiểm tra trùng username (nếu có cập nhật)
      if (username && user.username !== username) {
        const usernameExist = await userService.findByUsername(username);
        if (usernameExist) {
          throw new Error("Username đã được sử dụng");
        }
      }

      //  Kiểm tra trùng email (nếu có cập nhật)
      if (email && user.email !== email) {
        const emailExist = await userService.findByEmail(email);
        if (emailExist) {
          throw new Error("Email đã được sử dụng");
        }
      }

      //  Check role logic
      if (
        req.user.id === user.id &&
        user.role === Role.ADMIN &&
        role &&
        role !== Role.ADMIN
      ) {
        throw new Error("Không thể cập nhật vai trò cho chính mình");
      }

      //  Gom các field cần update
      const updateData = {};
      if (fullName !== undefined) updateData.fullName = fullName;
      if (username !== undefined) updateData.username = username;
      if (email !== undefined) updateData.email = email;
      if (role !== undefined) updateData.role = role;
      if (bankAccount !== undefined) updateData.bankAccount = bankAccount;
      if (bankName !== undefined) updateData.bankName = bankName;

      const updatedUser = await userService.updateUser(userId, updateData);

      return res.status(200).json({
        data: { user: updatedUser },
        message: "Đã cập nhật thông tin cho người dùng thành công",
      });
    } catch (error) {
      next(error);
    }
  },

  resetPassword: async (req, res, next) => {
    try {
      const { newPassword, password } = req.body;

      const user = await userService.findByIdWithPassword(req.user.id);
      if (!user) {
        throw new Error("Người dùng không tồn tại");
      }
      const isMatch = await authService.matchPassword(password, user.password);
      if (!isMatch) {
        throw new Error("Mật khẩu cũ không chính xác");
      }

      const passwordHash = await authService.hashPassword(newPassword);

      await userService.updateNewPassword(req.user.id, passwordHash);

      await authService.expiredAllSession(user.id);

      //TODO: Thông báo email khi người dùng đổi mật khẩu thành công
      notificationService.notifyChangePassword(user.id);

      return res.status(200).json({
        message: "Đã đổi mật khẩu thành công. Vui lòng đăng nhập lại",
      });
    } catch (error) {
      next(error);
    }
  },

  getUsersPagination: async (req, res, next) => {
    try {
      let { query } = req.query;
      const page = Number(req.query.page) || 1;
      const isActive = parseBoolean(req.query.isActive) ?? undefined;
      const { data, totalPage } = await userService.getUsers({
        page,
        query,
        isActive,
      });
      return res.status(200).json({
        data,
        totalPage,
      });
    } catch (error) {
      next(error);
    }
  },

  activeUser: async (req, res, next) => {
    try {
      const userId = Number(req.params.id);
      const user = await userService.findById(userId);
      if (!user) {
        throw new Error("Người dùng không tồn tại");
      }
      await userService.activateUser(userId);

      return res.status(200).json({
        message: "Đã kích hoạt tài khoản người dùng thành công",
      });
    } catch (error) {
      next(error);
    }
  },
  inactiveUser: async (req, res, next) => {
    try {
      const userId = Number(req.params.id);
      const user = await userService.findById(userId);
      if (!user) {
        throw new Error("Người dùng không tồn tại");
      }
      // cho phép ban giám hiệu ngừng kích hoạt tài khoản ban giám hiệu khác, nhưng
      //không thể ngừng kích hoạt tài khoản ban giám hiệu của mình
      if (req.user.id === user.id && user.role === "BAN_GIAM_HIEU") {
        throw new Error(
          "Không thể ngừng kích hoạt tài khoản người dùng của mình"
        );
      }

      await userService.inactivateUser(userId);
      await authService.expiredAllSession(userId);

      return res.status(200).json({
        message: "Đã ngừng kích hoạt tài khoản người dùng thành công",
      });
    } catch (error) {
      next(error);
    }
  },
  getRoles: async (req, res, next) => {
    try {
      // Lấy enum Role từ Prisma
      const roles = Object.values(Role);

      return res.status(200).json({
        data: roles,
        message: "Lấy danh sách vai trò thành công",
      });
    } catch (error) {
      next(error);
    }
  },

  uploadAvatar: async (req, res, next) => {
    try {
      const userId = req.user.id; // lấy user từ token

      if (!req.file) {
        throw new Error("Chưa upload file avatar");
      }

      const updatedUser = await userService.uploadAvatar(
        userId,
        req.file.filename
      );

      return res.status(200).json({
        ok:true,
        data: updatedUser,
        message: "Cập nhật avatar thành công",
      });
    } catch (error) {
      next(error);
    }
  },
};

module.exports = userController;
