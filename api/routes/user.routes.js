import { Router } from "express";
import {
  getAllUsers,
  updateUserDepartment,
  updateUserRole,
} from "../controllers/user.controller.js";
import { requirePermission } from "../middleware/rbac.middleware.js";

const UserRouter = Router();

UserRouter.get("/", requirePermission("canViewAllUsers"), getAllUsers);
UserRouter.patch(
  "/:userId/role",
  requirePermission("canChangeUserRole"),
  updateUserRole,
);
UserRouter.patch(
  "/:userId/department",
  requirePermission("canChangeUserDepartment"),
  updateUserDepartment,
);

export default UserRouter;
