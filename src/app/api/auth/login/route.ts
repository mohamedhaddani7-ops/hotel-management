import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { connectMongoDB } from "@/lib/mongodb";
import { User } from "@/lib/models/User";

export const runtime = "nodejs";

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const email = String(body.email ?? "").trim().toLowerCase();
    const password = String(body.password ?? "");

    if (!email || !password) {
      return Response.json({ error: "Please enter your email and password." }, { status: 400 });
    }

    if (!emailPattern.test(email)) {
      return Response.json({ error: "Please enter a valid email address." }, { status: 400 });
    }

    await connectMongoDB();

    const user = await User.findOne({ email }).select("+password");
    if (!user) {
      return Response.json({ error: "Invalid email or password." }, { status: 401 });
    }

    const passwordMatches = await bcrypt.compare(password, user.password);
    if (!passwordMatches) {
      return Response.json({ error: "Invalid email or password." }, { status: 401 });
    }

    const token = jwt.sign(
      {
        id: user._id,
        email: user.email,
        role: user.role,
      },
      process.env.JWT_SECRET ?? "hotel-management-development-secret",
      { expiresIn: "7d" },
    );

    return Response.json({
      message: "Login successful.",
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        createdAt: user.createdAt,
      },
    });
  } catch (error) {
    console.error("Login route error:", error);
    return Response.json(
      { error: "Unable to login. Please try again." },
      { status: 500 },
    );
  }
}
