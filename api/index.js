import dotenv from "dotenv";
dotenv.config();
console.log(process.env.CLIENT);

import mongoose from "mongoose";
mongoose.connect(process.env.DB);

import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";

import AuthRoutes from "./routes/auth.routes.js";
import TaskRoutes from "./routes/task.routes.js";
import UserRoutes from "./routes/user.routes.js";
import AuthMiddleware from "./middleware/auth.middleware.js";
import corsConfig from "./config/cors.js";
import { seedDatabase } from "./utils/seed.js";
import { globalErrorHandler } from "./utils/error.js";

const app = express();
const PORT = process.env.PORT || 8080;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
  seedDatabase();
});

app.use(cors(corsConfig));
app.use(cookieParser());
app.use(express.json());
app.use(express.urlencoded({ extended: false }));

app.use("/auth", AuthRoutes);
app.use("/tasks", AuthMiddleware, TaskRoutes);
app.use("/users", AuthMiddleware, UserRoutes);

app.use((req, res) => {
  res.status(404).json({ message: "Endpoint not found" });
});

app.use(globalErrorHandler);
