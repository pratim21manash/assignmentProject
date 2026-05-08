import { Schema, model } from "mongoose";
import { TASK_STATUS } from "../constants/roles.js";

const taskSchema = new Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },
    description: {
      type: String,
      trim: true,
    },
    department: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
    },
    assignedTo: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    assignedToName: {
      type: String,
    },
    status: {
      type: String,
      enum: Object.values(TASK_STATUS),
      default: TASK_STATUS.TODO,
    },
    createdBy: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
  },
  { timestamps: true },
);

taskSchema.pre("save", async function () {
  if (this.isModified("assignedTo")) {
    const UserModel = await import("./user.model.js");
    const user = await UserModel.default.findById(this.assignedTo);
    if (user) {
      this.assignedToName = user.name;
    }
  }
});

const TaskModel = model("Task", taskSchema);
export default TaskModel;
