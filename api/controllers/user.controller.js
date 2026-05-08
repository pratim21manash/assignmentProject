import UserModel from "../models/user.model.js";
import { AppError } from "../utils/error.js";
import { ROLES } from "../constants/roles.js";

export const getAllUsers = async (req, res, next) => {
  try {
    if (!req.user) {
      throw new AppError("Unauthorized", 401);
    }

    if (
      req.user.role !== ROLES.ORG_ADMIN &&
      req.user.role !== ROLES.DEPT_HEAD
    ) {
      throw new AppError("Forbidden: You cannot view all users", 403);
    }

    let filter = {};
    if (req.user.role === ROLES.DEPT_HEAD) {
      filter.department = req.user.department;
    }

    const users = await UserModel.find(filter).select("-password").lean();

    res.json(users);
  } catch (error) {
    next(error);
  }
};

export const updateUserRole = async (req, res, next) => {
  try {
    if (!req.user) {
      throw new AppError("Unauthorized", 401);
    }

    if (
      req.user.role !== ROLES.ORG_ADMIN &&
      req.user.role !== ROLES.DEPT_HEAD
    ) {
      throw new AppError("Forbidden: You cannot change user roles", 403);
    }

    const { userId } = req.params;
    const { role } = req.body;

    if (!role || !["org_admin", "dept_head", "member"].includes(role)) {
      throw new AppError("Valid role is required", 400);
    }

    const targetUser = await UserModel.findById(userId);
    if (!targetUser) {
      throw new AppError("User not found", 404);
    }

    if (
      req.user.role === ROLES.DEPT_HEAD &&
      targetUser.department !== req.user.department
    ) {
      throw new AppError(
        "Forbidden: Can only change roles for your department members",
        403,
      );
    }

    const user = await UserModel.findByIdAndUpdate(
      userId,
      { role },
      { new: true },
    ).select("-password");

    res.json({ message: "User role updated successfully", user });
  } catch (error) {
    next(error);
  }
};

export const updateUserDepartment = async (req, res, next) => {
  try {
    if (!req.user) {
      throw new AppError("Unauthorized", 401);
    }

    if (
      req.user.role !== ROLES.ORG_ADMIN &&
      req.user.role !== ROLES.DEPT_HEAD
    ) {
      throw new AppError("Forbidden: You cannot change user departments", 403);
    }

    const { userId } = req.params;
    const { department } = req.body;

    if (!department || typeof department !== "string") {
      throw new AppError("Department is required", 400);
    }

    const targetUser = await UserModel.findById(userId);
    if (!targetUser) {
      throw new AppError("User not found", 404);
    }

    if (
      req.user.role === ROLES.DEPT_HEAD &&
      targetUser.department !== req.user.department
    ) {
      throw new AppError(
        "Forbidden: Can only change departments for your department members",
        403,
      );
    }

    const user = await UserModel.findByIdAndUpdate(
      userId,
      { department: department.toLowerCase() },
      { new: true },
    ).select("-password");

    res.json({ message: "User department updated successfully", user });
  } catch (error) {
    next(error);
  }
};
