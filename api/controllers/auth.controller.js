import UserModel from "../models/user.model.js";
import { AppError } from "../utils/error.js";

export const getAvailableUsers = async (req, res, next) => {
  try {
    const users = await UserModel.find()
      .select("_id name email role department")
      .lean();
    res.json(users);
  } catch (error) {
    next(error);
  }
};

export const mockLogin = async (req, res, next) => {
  try {
    const { userId } = req.body;

    if (!userId) {
      throw new AppError("UserId is required", 400);
    }

    const user = await UserModel.findById(userId)
      .select("_id name email role department")
      .lean();

    if (!user) {
      throw new AppError("User not found", 404);
    }

    res.json({
      message: "Login successful",
      user,
    });
  } catch (error) {
    next(error);
  }
};

export const getCurrentUser = async (req, res, next) => {
  try {
    if (!req.user) {
      throw new AppError("Unauthorized", 401);
    }
    res.json(req.user);
  } catch (error) {
    next(error);
  }
};
