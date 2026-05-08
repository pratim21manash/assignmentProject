import UserModel from "../models/user.model.js";
import { AppError } from "../utils/error.js";

const AuthMiddleware = async (req, res, next) => {
  try {
    const userId = req.headers["x-user-id"];

    if (!userId) {
      throw new AppError("Unauthorized: Please login first", 401);
    }

    const user = await UserModel.findById(userId).select("-password").lean();

    if (!user) {
      throw new AppError("Unauthorized: User not found", 401);
    }

    req.user = {
      id: user._id.toString(),
      name: user.name,
      email: user.email,
      role: user.role,
      department: user.department,
    };

    next();
  } catch (error) {
    next(error);
  }
};

export default AuthMiddleware;
