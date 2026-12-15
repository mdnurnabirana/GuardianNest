/**
 * Registration API Route
 *
 * Handles user registration for the GuardianNest platform.
 *
 * Flow:
 * 1. Validate input data
 * 2. Check if user already exists (email or NID)
 * 3. Hash password with bc rypt
 * 4. Create user in database
 * 5. Return success response
 *
 * Request Body:
 * - nidNo: National ID number
 * - name: Full name
 * - email: Email address
 * - contact: Phone number
 * - password: Plain text password (will be hashed)
 */

import connectDB from "@/lib/mongodb"
import { registerSchema } from "@/lib/validations/auth"
import User from "@/models/User"
import bcrypt from "bcryptjs"
import { NextResponse, type NextRequest } from "next/server"

export async function POST(req: NextRequest) {
  try {
    const parsed = registerSchema.safeParse(await req.json())
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid input" },
        { status: 400 },
      )
    }
    const { nidNo, name, contact, password, profileImage } = parsed.data
    const email = parsed.data.email.toLowerCase()

    // Connect to database
    await connectDB()

    // Check if user already exists (by email or NID)
    const existingUser = await User.findOne({
      $or: [{ email }, { nidNo }],
    })

    if (existingUser) {
      if (existingUser.email === email) {
        return NextResponse.json(
          { error: "Email already registered" },
          { status: 409 }
        )
      }
      if (existingUser.nidNo === nidNo) {
        return NextResponse.json(
          { error: "NID already registered" },
          { status: 409 }
        )
      }
    }

    // Hash password (10 salt rounds)
    const hashedPassword = await bcrypt.hash(password, 10)

    // Create new user
    const user = await User.create({
      nidNo,
      name,
      email,
      contact,
      password: hashedPassword,
      role: "customer", // New signups are customers (legacy accounts: "user")
      profileImage: profileImage || null,
    })

    // Return success response (don't send password)
    return NextResponse.json(
      {
        message: "Registration successful",
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
        },
      },
      { status: 201 }
    )
  } catch (error) {
    console.error("Registration error:", error)

    // Handle MongoDB duplicate key error
    if ((error as { code?: number }).code === 11000) {
      return NextResponse.json(
        { error: "Email or NID already exists" },
        { status: 409 }
      )
    }

    return NextResponse.json(
      { error: "Registration failed. Please try again." },
      { status: 500 }
    )
  }
}
