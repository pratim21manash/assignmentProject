import { Router } from "express";
import {
  createTask,
  deleteTask,
  getTasks,
  updateTaskStatus,
} from "../controllers/task.controller.js";
import {
  canAccessTask,
  requirePermission,
} from "../middleware/rbac.middleware.js";

const TaskRouter = Router();

TaskRouter.get("/", getTasks);
TaskRouter.post("/", requirePermission("canCreateTask"), createTask);
TaskRouter.patch("/:id/status", canAccessTask, updateTaskStatus);
TaskRouter.delete(
  "/:id",
  requirePermission("canDeleteTask"),
  canAccessTask,
  deleteTask,
);

export default TaskRouter;
