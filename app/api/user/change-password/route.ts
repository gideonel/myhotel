import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/app/api/auth/authConfig';
import connectDB from '@/lib/mongodb';
import User from '@/models/User';
import bcrypt from 'bcryptjs';

export async function POST(req: Request) {
  const session: any = await getServerSession(authOptions as any);
  if (!session?.user?.id) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const body = await req.json().catch(() => ({}));
  const { currentPassword, newPassword } = body || {};
  if (!currentPassword || !newPassword) return NextResponse.json({ error: 'Missing fields' }, { status: 400 });

  // basic password strength check
  if (String(newPassword).length < 8) return NextResponse.json({ error: 'Password too short (min 8 chars)' }, { status: 400 });

  await connectDB();
  const user = await User.findById(session.user.id).select('+password');
  if (!user) return NextResponse.json({ error: 'User not found' }, { status: 404 });

  const ok = await bcrypt.compare(currentPassword, user.password);
  if (!ok) return NextResponse.json({ error: 'Current password is incorrect' }, { status: 403 });

  const hash = await bcrypt.hash(newPassword, 10);
  user.password = hash;
  await user.save();

  return NextResponse.json({ ok: true });
}
