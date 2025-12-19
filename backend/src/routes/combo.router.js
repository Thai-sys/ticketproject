const express = require("express");
const { Role } = require("../generated/prisma");
const comboController = require("../controllers/combo.controller");
const comboSchema = require("../schemas/combo.schema");

const { validateData } = require("../middlewares/validationMiddleware");

const requireLogin = require("../middlewares/authMiddleware");
const permitRoles = require("../middlewares/roleMiddleware");
const uploadCombo = require("../middlewares/multerCombo"); // 

const router = express.Router();
router.get(
  "/getAllCombo",

  comboController.getAllCombo
);

router.post(
  "/addCombo",
  requireLogin,
  permitRoles(Role.ADMIN),
  validateData(comboSchema.addComboSchema),
  comboController.addCombo
);

router.delete(
  "/:comboId/deleteCombo",
  requireLogin,
  permitRoles(Role.ADMIN),

  comboController.deleteCombo
);

router.patch(
  "/:comboId/updateCombo",
  requireLogin,
  permitRoles(Role.ADMIN),
  // validateData(comboSchema.updateComboSchema),
  comboController.updateCombo
);

//upload ảnh combo
router.patch(
  "/:comboId/uploadComboImage",
  requireLogin,
  permitRoles(Role.ADMIN),
  uploadCombo.single("image"),
  comboController.uploadComboImage
);
router.patch(
  "/:comboId/toggleActive",
  requireLogin,
  permitRoles(Role.ADMIN),
  comboController.toggleComboActive
);


module.exports = router;
