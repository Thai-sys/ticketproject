const { Router } = require("express");
const { validateData } = require("../middlewares/validationMiddleware");
const userSchema = require("../schemas/user.schema");
const requireLogin = require("../middlewares/authMiddleware");
const userController = require("../controllers/user.controller");
const uploadAvatar = require("../middlewares/multerAvatar");
const permitRoles = require("../middlewares/roleMiddleware");
const { Role } = require("../generated/prisma");
const userRoute = Router();

userRoute.get(
  "/",
  requireLogin,
  // permitRoles(Role.ADMIN),
  userController.getUsersPagination
);

userRoute.patch(
  "/editProfile",
  requireLogin,
  validateData(userSchema.editProfileSchema),
  userController.editProfile
);
userRoute.patch(
  "/:id/edit",
  requireLogin,
  permitRoles(Role.ADMIN),
  validateData(userSchema.editUserSchema),
  userController.editUser
);

userRoute.patch(
  "/resetPassword",
  requireLogin,
  validateData(userSchema.resetPasswordSchema),
  userController.resetPassword
);

userRoute.patch(
  "/:id/active",
  requireLogin,
  permitRoles(Role.ADMIN),
  userController.activeUser
);
userRoute.patch(
  "/:id/inactive",
  requireLogin,
  permitRoles(Role.ADMIN),
  userController.inactiveUser
);

userRoute.get(
  "/roles",
  requireLogin,
  permitRoles(Role.ADMIN),
  userController.getRoles
);
userRoute.patch(
  "/uploadAvatar",
  requireLogin,
  uploadAvatar.single("avatar"),
  userController.uploadAvatar
);



module.exports = userRoute;
