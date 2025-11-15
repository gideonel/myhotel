import connectDB from '@/lib/mongodb';
import User from '@/models/User';
import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/app/api/auth/authConfig';

// GET -> return current user's profile
export async function PUT(req: Request) {
  const session: any = await getServerSession(authOptions as any);
  if (!session?.user?.id) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  await connectDB();
  const user = await User.findById(session.user.id).select('-password -failedLoginAttempts -lockUntil -resetPasswordToken -resetPasswordExpires');
  if (!user) return NextResponse.json({ error: 'User not found' }, { status: 404 });

  return NextResponse.json({ user });
}

// PATCH -> update current user's profile (partial)
export async function PATCH(req: Request) {
  const session: any = await getServerSession(authOptions as any);
  if (!session?.user?.id) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const body = await req.json().catch(() => ({}));
  const allowed = ['firstName', 'lastName', 'email', 'country', 'city', 'address', 'phoneNumber', 'postalCode', 'countryCode', 'title'];
  const update: any = {};
  for (const k of allowed) {
    if (body[k] !== undefined) update[k] = body[k];
  }

  // allow `name` mapping to first + last
  if (!update.firstName && body.name) {
    const parts = String(body.name).split(' ');
    update.firstName = parts.shift() || '';
    update.lastName = parts.join(' ');
  }

  await connectDB();
  const user = await User.findByIdAndUpdate(session.user.id, { $set: update }, { new: true }).select('-password -failedLoginAttempts -lockUntil -resetPasswordToken -resetPasswordExpires');
  if (!user) return NextResponse.json({ error: 'User not found' }, { status: 404 });

  return NextResponse.json({ user });
}
