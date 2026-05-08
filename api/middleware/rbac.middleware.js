import { ROLES } from "../constants/roles.js";
import { AppError } from "../utils/error.js";
import TaskModel from "../models/task.model.js";

const permissions = {
  canCreateTask: (role) => {
    return role === ROLES.DEPT_HEAD || role === ROLES.MEMBER;
  },
  canDeleteTask: (role) => {
    return role === ROLES.ORG_ADMIN || role === ROLES.DEPT_HEAD;
  },
  canViewAllUsers: (role) => {
    return role === ROLES.ORG_ADMIN || role === ROLES.DEPT_HEAD;
  },
  canChangeUserRole: (role) => {
    return role === ROLES.ORG_ADMIN || role === ROLES.DEPT_HEAD;
  },
  canChangeUserDepartment: (role) => {
    return role === ROLES.ORG_ADMIN || role === ROLES.DEPT_HEAD;
  },
  canUpdateTaskStatus: (role, task, userId) => {
    if (role === ROLES.DEPT_HEAD) return true;
    return task.assignedTo.toString() === userId;
  },
  canViewTask: (userRole, userDepartment, userId, task) => {
    if (userRole === ROLES.ORG_ADMIN) return true;
    if (userRole === ROLES.DEPT_HEAD) return task.department === userDepartment;
    if (userRole === ROLES.MEMBER) return task.assignedTo.toString() === userId;
    return false;
  },
};

export const requirePermission = (permissionName) => {
  return async (req, res, next) => {
    try {
      if (!req.user) {
        throw new AppError("Unauthorized", 401);
      }

      let hasPermission = false;

      switch (permissionName) {
        case "canCreateTask":
          hasPermission = permissions.canCreateTask(req.user.role);
          break;
        case "canDeleteTask":
          hasPermission = permissions.canDeleteTask(req.user.role);
          break;
        case "canViewAllUsers":
          hasPermission = permissions.canViewAllUsers(req.user.role);
          break;
        case "canChangeUserRole":
          hasPermission = permissions.canChangeUserRole(req.user.role);
          break;
        case "canChangeUserDepartment":
          hasPermission = permissions.canChangeUserDepartment(req.user.role);
          break;
        default:
          hasPermission = false;
      }

      if (!hasPermission) {
        throw new AppError("Forbidden: Insufficient permissions", 403);
      }

      next();
    } catch (error) {
      next(error);
    }
  };
};

export const canAccessTask = async (req, res, next) => {
  try {
    if (!req.user) {
      throw new AppError("Unauthorized", 401);
    }

    const taskId = req.params.id;
    const task = await TaskModel.findById(taskId);

    if (!task) {
      throw new AppError("Task not found", 404);
    }

    const canView = permissions.canViewTask(
      req.user.role,
      req.user.department,
      req.user.id,
      task,
    );

    if (!canView) {
      throw new AppError("Forbidden: You cannot access this task", 403);
    }

    next();
  } catch (error) {
    next(error);
  }
};
