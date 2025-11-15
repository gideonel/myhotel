import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import connectDB from '@/lib/mongodb';
import User from '@/models/User';
import { sendPasswordResetEmail } from '@/lib/email';
import crypto from 'crypto';

/**
 * POST handler supports two flows:
 * - Password reset request: { email }
 * - Password reset perform: { token, password }
 *
 * The reset token is stored hashed (bcrypt). On reset we compare the
 * provided token against stored hash using bcrypt.compare.
 */
export async function POST(req: Request) {
  try {
    const body = await req.json().catch(() => ({}));

    // --- RESET (token + password) ---
    if (body?.token && body?.password) {
      const token: string = String(body.token);
      const newPassword: string = String(body.password);

      if (!token || !newPassword) {
        return NextResponse.json({ error: 'Token and password are required' }, { status: 400 });
      }

      await connectDB();

      // Use deterministic sha256 hash to find the user directly
      const tokenHash = crypto.createHash('sha256').update(token).digest('hex');
      const user = await User.findOne({ resetPasswordToken: tokenHash, resetPasswordExpires: { $gt: new Date() } });
      if (!user) {
        return NextResponse.json({ error: 'Invalid or expired token' }, { status: 400 });
      }

      // Hash and set the new password, clear token fields
      const hashed = await bcrypt.hash(newPassword, 10);
      user.password = hashed;
      user.resetPasswordToken = undefined as any;
      user.resetPasswordExpires = undefined as any;
      await user.save();

      return NextResponse.json({ ok: true });
    }

    // --- REQUEST RESET (email) ---
    if (body?.email) {
      const email = String(body.email).trim().toLowerCase();
      if (!email) return NextResponse.json({ error: 'Email is required' }, { status: 400 });

      await connectDB();
      const user = await User.findOne({ email });
      if (!user) {
        // For privacy, you might still return success. Here return 404 to match prior behavior.
        return NextResponse.json({ error: 'No account found with this email' }, { status: 404 });
      }

  // Generate reset token and store its sha256 hash for DB lookup
  const resetToken = crypto.randomBytes(32).toString('hex');
  const tokenHash = crypto.createHash('sha256').update(resetToken).digest('hex');

      const tokenExpiry = new Date();
      tokenExpiry.setHours(tokenExpiry.getHours() + 1);

      user.resetPasswordToken = tokenHash;
      user.resetPasswordExpires = tokenExpiry;
      await user.save();

      // Send email with the plain reset token
      await sendPasswordResetEmail(email, resetToken);

      return NextResponse.json({ success: true, message: 'Password reset email sent' });
    }

    return NextResponse.json({ error: 'Invalid request' }, { status: 400 });
  } catch (err: any) {
    console.error('reset-password handler error', err);
    return NextResponse.json({ error: err?.message || String(err) }, { status: 500 });
  }
}