import dns from "dns";

dns.setServers(["8.8.8.8", "8.8.4.4"]);


import dotenv from "dotenv";
import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import readline from "readline";
import Admin from "../models/Admin.js";

dotenv.config();

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
});

const ask = (question) =>
  new Promise((resolve) => rl.question(question, resolve));

const createAdmin = async () => {
  try {
    if (!process.env.MONGO_URI) {
      throw new Error("MONGO_URI is missing in .env");
    }

    await mongoose.connect(process.env.MONGO_URI);

    console.log("\nCreate Your Portfolio Admin\n");

    const name = (await ask("Admin Name: ")).trim();
    const email = (await ask("Admin Email: ")).trim().toLowerCase();
    const password = await ask("Admin Password: ");

    if (!name || !email || !password) {
      throw new Error("All fields are required");
    }

    if (password.length < 12) {
      throw new Error("Password must be at least 12 characters");
    }

    const existingAdmin = await Admin.findOne({ email });

    if (existingAdmin) {
      throw new Error("An admin with this email already exists");
    }

    const hashedPassword = await bcrypt.hash(password, 12);

    await Admin.create({
      name,
      email,
      password: hashedPassword,
    });

    console.log("\nAdmin account created successfully!");
  } catch (error) {
    console.error("\nAdmin Creation Error:", error.message);
    process.exitCode = 1;
  } finally {
    rl.close();
    await mongoose.disconnect();
  }
};

createAdmin();
