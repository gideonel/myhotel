import { NextResponse } from 'next/server';
import crypto from 'crypto';
import connectDB from '@/lib/mongodb';
import User from '@/models/User';
import { sendPasswordResetEmail } from '@/lib/email';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { email } = body;
    if (!email) return NextResponse.json({ error: 'Email is required' }, { status: 400 });

    await connectDB();
    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user) return NextResponse.json({ ok: true }); // don't leak which emails exist

  const token = crypto.randomBytes(20).toString('hex');
  // store sha256(token) so reset endpoint can look up the user directly
  const tokenHash = crypto.createHash('sha256').update(token).digest('hex');
  user.resetPasswordToken = tokenHash;
    user.resetPasswordExpires = new Date(Date.now() + 60 * 60 * 1000); // 1 hour
    await user.save();

    try {
      await sendPasswordResetEmail(user.email, token);
    } catch (e) {
      console.error('Failed to send reset email', e);
    }

    return NextResponse.json({ ok: true });
  } catch (err: any) {
    console.error('forgot-password error', err);
    return NextResponse.json({ error: err?.message || String(err) }, { status: 500 });
  }
}
