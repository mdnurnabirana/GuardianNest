import { createHash, randomBytes } from "crypto";
import { sendPasswordResetEmail } from "@/lib/email";
import connectDB from "@/lib/mongodb";
import { forgotPasswordSchema } from "@/lib/validations/auth";
import User from "@/models/User";
import { NextResponse, type NextRequest } from "next/server";

const GENERIC_MESSAGE =
  "If an account exists for that email, a password reset link is on its way.";

export async function POST(req: NextRequest) {
  try {
    const parsed = forgotPasswordSchema.safeParse(await req.json());
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid email" },
        { status: 400 },
      );
    }

    await connectDB();
    const user = await User.findOne({
      email: parsed.data.email.toLowerCase(),
    }).select("+resetTokenHash +resetTokenExpires");

    if (user && user.isActive !== false) {
      const token = randomBytes(32).toString("hex");
      const tokenHash = createHash("sha256").update(token).digest("hex");
      user.resetTokenHash = tokenHash;
      user.resetTokenExpires = new Date(Date.now() + 60 * 60 * 1000);
      await user.save();

      const baseUrl = process.env.NEXTAUTH_URL || "http://localhost:3000";
      await sendPasswordResetEmail({
        to: user.email,
        userName: user.name,
        resetUrl: `${baseUrl}/reset-password?token=${token}`,
      });
    }

    return NextResponse.json({ message: GENERIC_MESSAGE });
  } catch (error) {
    console.error("Forgot password error:", error);
    return NextResponse.json({ message: GENERIC_MESSAGE });
  }
}
