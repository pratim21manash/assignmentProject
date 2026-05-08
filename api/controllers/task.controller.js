import TaskModel from "../models/task.model.js";
import UserModel from "../models/user.model.js";
import { AppError } from "../utils/error.js";
import { ROLES } from "../constants/roles.js";

export const getTasks = async (req, res, next) => {
  try {
    if (!req.user) {
      throw new AppError("Unauthorized", 401);
    }

    let filter = {};

    if (req.user.role === ROLES.ORG_ADMIN) {
      filter = {};
    } else if (req.user.role === ROLES.DEPT_HEAD) {
      filter.department = req.user.department;
    } else {
      filter.assignedTo = req.user.id;
    }

    const tasks = await TaskModel.find(filter)
      .populate("assignedTo", "name email department")
      .populate("createdBy", "name email")
      .sort({ createdAt: -1 })
      .lean();

    res.json(tasks);
  } catch (error) {
    next(error);
  }
};

export const createTask = async (req, res, next) => {
  try {
    if (!req.user) {
      throw new AppError("Unauthorized", 401);
    }

    const { title, description, assignedTo } = req.body;

    if (!title) {
      throw new AppError("Title is required", 400);
    }

    if (req.user.role === ROLES.DEPT_HEAD && !assignedTo) {
      throw new AppError("assignedTo is required for Dept Head", 400);
    }

    let taskAssignedTo = assignedTo;
    let taskDepartment = req.user.department;

    if (req.user.role === ROLES.MEMBER) {
      taskAssignedTo = req.user.id;
      taskDepartment = req.user.department;
    }

    if (req.user.role === ROLES.DEPT_HEAD && assignedTo) {
      const assignedUser = await UserModel.findById(assignedTo);
      if (!assignedUser) {
        throw new AppError("Assigned user not found", 404);
      }
      if (assignedUser.department !== req.user.department) {
        throw new AppError(
          "Forbidden: Can only assign tasks to your department members",
          403,
        );
      }
      taskAssignedTo = assignedTo;
      taskDepartment = req.user.department;
    }

    const task = await TaskModel.create({
      title,
      description: description || "",
      department: taskDepartment,
      assignedTo: taskAssignedTo,
      status: "todo",
      createdBy: req.user.id,
    });

    const populatedTask = await TaskModel.findById(task._id)
      .populate("assignedTo", "name email department")
      .populate("createdBy", "name email")
      .lean();

    res.status(201).json(populatedTask);
  } catch (error) {
    next(error);
  }
};

export const updateTaskStatus = async (req, res, next) => {
  try {
    if (!req.user) {
      throw new AppError("Unauthorized", 401);
    }

    const { status } = req.body;
    const taskId = req.params.id;

    if (!status || !["todo", "in_progress", "completed"].includes(status)) {
      throw new AppError("Valid status is required", 400);
    }

    const task = await TaskModel.findById(taskId);

    if (!task) {
      throw new AppError("Task not found", 404);
    }

    const isDeptHead = req.user.role === ROLES.DEPT_HEAD;
    const isAssignedMember = task.assignedTo.toString() === req.user.id;

    if (!isDeptHead && !isAssignedMember) {
      throw new AppError(
        "Forbidden: You cannot update this task's status",
        403,
      );
    }

    if (isDeptHead && task.department !== req.user.department) {
      throw new AppError(
        "Forbidden: Can only update tasks from your department",
        403,
      );
    }

    task.status = status;
    await task.save();

    const updatedTask = await TaskModel.findById(taskId)
      .populate("assignedTo", "name email department")
      .populate("createdBy", "name email")
      .lean();

    res.json(updatedTask);
  } catch (error) {
    next(error);
  }
};

export const deleteTask = async (req, res, next) => {
  try {
    if (!req.user) {
      throw new AppError("Unauthorized", 401);
    }

    if (
      req.user.role !== ROLES.ORG_ADMIN &&
      req.user.role !== ROLES.DEPT_HEAD
    ) {
      throw new AppError(
        "Forbidden: Only Org Admin and Dept Head can delete tasks",
        403,
      );
    }

    const taskId = req.params.id;
    const task = await TaskModel.findById(taskId);

    if (!task) {
      throw new AppError("Task not found", 404);
    }

    if (
      req.user.role === ROLES.DEPT_HEAD &&
      task.department !== req.user.department
    ) {
      throw new AppError(
        "Forbidden: Can only delete tasks from your department",
        403,
      );
    }

    await TaskModel.findByIdAndDelete(taskId);
    res.json({ message: "Task deleted successfully" });
  } catch (error) {
    next(error);
  }
};
