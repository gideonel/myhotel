import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import connectDB from '@/lib/mongodb';
import User from '@/models/User';
import { sendConfirmationEmail } from '@/lib/email';

export async function POST(req: Request) {
  try {
    const {
      title,
      firstName,
      lastName,
      email,
      confirmEmail,
      password,
      confirmPassword,
      countryCode,
      phoneNumber,
      country,
      address,
      city,
      postalCode,
      request
    } = await req.json();

    // Validate required fields
    if (
      !title ||
      !firstName ||
      !lastName ||
      !email ||
      !confirmEmail ||
      !password ||
      !confirmPassword ||
      !countryCode ||
      !phoneNumber ||
      !country ||
      !address ||
      !city ||
      !postalCode
    ) {
      return NextResponse.json(
        { error: 'Please provide all required fields' },
        { status: 400 }
      );
    }

    // Check email/password confirmation
    if (email !== confirmEmail) {
      return NextResponse.json({ error: 'Emails do not match' }, { status: 400 });
    }
    if (password !== confirmPassword) {
      return NextResponse.json({ error: 'Passwords do not match' }, { status: 400 });
    }

    // Strong password policy: minimum 8 chars, at least one uppercase, one lowercase, one digit and one special char
    const passwordPolicy = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*()_\-+=\[\]{};':"\\|,.<>\/?]).{8,}$/;
    if (!passwordPolicy.test(password)) {
      return NextResponse.json(
        { error: 'Password must be at least 8 characters and include uppercase, lowercase, number and special character' },
        { status: 400 }
      );
    }

    await connectDB();

    // Check if user already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return NextResponse.json(
        { error: 'User with this email already exists' },
        { status: 400 }
      );
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 12);

    // Create new user and send all required fields separately
    const user = await User.create({
      title,
      firstName,
      lastName,
      email,
      password: hashedPassword,
      countryCode,        // <- send as separate field
      phoneNumber,        // <- keep raw number
      country,
      address,
      city,
      postalCode,
      request,
      role: 'user'
    });

    // Send confirmation email
    try {
      await sendConfirmationEmail(email, firstName);
    } catch (err) {
      console.error('Error sending confirmation email:', err);
    }

    // Return user data without password
    const newUser = {
      _id: user._id,
      title: user.title,
      firstName: user.firstName,
      lastName: user.lastName,
      email: user.email,
      countryCode: user.countryCode,
      phoneNumber: user.phoneNumber,
      country: user.country,
      address: user.address,
      city: user.city,
      postalCode: user.postalCode,
      request: user.request,
      role: user.role
    };

    return NextResponse.json(
      {
        message: 'Profile Created Successfully! Please check your email to activate your account.',
        user: newUser
      },
      { status: 201 }
    );
  } catch (error) {
    console.error('Signup error:', error);
    return NextResponse.json(
      { error: 'An error occurred during signup' },
      { status: 500 }
    );
  }
}
