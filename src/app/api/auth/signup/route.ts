import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { connectMongoDB } from "@/lib/mongodb";
import { User } from "@/lib/models/User";

export const runtime = "nodejs";

const allowedRoles = ["Admin", "Receptionist"] as const;
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function isAllowedRole(role: string): role is (typeof allowedRoles)[number] {
  return allowedRoles.includes(role as (typeof allowedRoles)[number]);
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const name = String(body.name ?? "").trim();
    const email = String(body.email ?? "").trim().toLowerCase();
    const password = String(body.password ?? "");
    const confirmPassword = String(body.confirmPassword ?? "");
    const role = String(body.role ?? "");

    if (!name || !email || !password || !confirmPassword || !role) {
      return Response.json({ error: "Please fill out all required fields." }, { status: 400 });
    }

    if (!emailPattern.test(email)) {
      return Response.json({ error: "Please enter a valid email address." }, { status: 400 });
    }

    if (!isAllowedRole(role)) {
      return Response.json({ error: "Please choose Admin or Receptionist." }, { status: 400 });
    }

    if (password !== confirmPassword) {
      return Response.json({ error: "Passwords do not match." }, { status: 400 });
    }

    if (password.length < 8) {
      return Response.json({ error: "Password must be at least 8 characters." }, { status: 400 });
    }

    await connectMongoDB();

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return Response.json({ error: "Email is already registered." }, { status: 409 });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const user = await User.create({
      name,
      email,
      password: hashedPassword,
      role,
    });

    const token = jwt.sign(
      {
        id: user._id,
        email: user.email,
        role: user.role,
      },
      process.env.JWT_SECRET ?? "hotel-management-development-secret",
      { expiresIn: "7d" },
    );

    return Response.json(
      {
        message: "User registered successfully.",
        token,
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          role: user.role,
          createdAt: user.createdAt,
        },
      },
      { status: 201 },
    );
  } catch (error: unknown) {
    console.error("Signup route error:", error);

    if (typeof error === "object" && error !== null && "code" in error && error.code === 11000) {
      return Response.json({ error: "Email is already registered." }, { status: 409 });
    }

    return Response.json(
      { error: "Unable to complete signup. Please try again." },
      { status: 500 },
    );
  }
}
