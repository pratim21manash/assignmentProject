import UserModel from "../models/user.model.js";
import TaskModel from "../models/task.model.js";
import bcrypt from "bcrypt";

const seedUsers = [
  {
    name: "Alice",
    email: "alice@example.com",
    role: "org_admin",
    department: "engineering",
    password: "password123",
  },
  {
    name: "Bob",
    email: "bob@example.com",
    role: "dept_head",
    department: "engineering",
    password: "password123",
  },
  {
    name: "Charlie",
    email: "charlie@example.com",
    role: "member",
    department: "engineering",
    password: "password123",
  },
  {
    name: "Diana",
    email: "diana@example.com",
    role: "dept_head",
    department: "design",
    password: "password123",
  },
  {
    name: "Eve",
    email: "eve@example.com",
    role: "member",
    department: "design",
    password: "password123",
  },
  {
    name: "Frank",
    email: "frank@example.com",
    role: "member",
    department: "engineering",
    password: "password123",
  },
];

const seedTasks = [
  {
    title: "Fix login bug",
    department: "engineering",
    assignedToEmail: "charlie@example.com",
    status: "in_progress",
  },
  {
    title: "Design new landing page",
    department: "design",
    assignedToEmail: "eve@example.com",
    status: "todo",
  },
  {
    title: "API refactor",
    department: "engineering",
    assignedToEmail: "frank@example.com",
    status: "completed",
  },
];

export const seedDatabase = async () => {
  try {
    const userCount = await UserModel.countDocuments();
    if (userCount === 0) {
      console.log("Seeding users...");
      const saltRounds = parseInt(process.env.BCRYPT_ROUNDS || "12");

      for (const user of seedUsers) {
        const hashedPassword = await bcrypt.hash(user.password, saltRounds);
        await UserModel.create({
          ...user,
          password: hashedPassword,
        });
      }
      console.log("Users seeded");

      console.log("Seeding tasks...");
      for (const task of seedTasks) {
        const assignedUser = await UserModel.findOne({
          email: task.assignedToEmail,
        });
        if (assignedUser) {
          await TaskModel.create({
            title: task.title,
            department: task.department,
            assignedTo: assignedUser._id,
            status: task.status,
            createdBy: assignedUser._id,
          });
        }
      }
      console.log("Tasks seeded");
    }
  } catch (error) {
    console.error("Seeding error:", error);
  }
};
