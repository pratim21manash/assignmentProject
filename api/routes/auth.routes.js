import { Router } from "express";
import {
  getAvailableUsers,
  mockLogin,
  getCurrentUser,
} from "../controllers/auth.controller.js";
import AuthMiddleware from "../middleware/auth.middleware.js";

const AuthRouter = Router();

AuthRouter.get("/users", getAvailableUsers);
AuthRouter.post("/login", mockLogin);
AuthRouter.get("/me", AuthMiddleware, getCurrentUser);

export default AuthRouter;
