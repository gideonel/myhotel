// pages/api/auth/resend-confirmation.ts
import { NextResponse } from 'next/server';
import { sendConfirmationEmail } from '@/lib/email';

export async function POST(req: Request) {
  try {
    const { email, firstName } = await req.json();

    if (!email) {
      return NextResponse.json({ error: 'Email is required' }, { status: 400 });
    }

    // Use the centralized email function
    await sendConfirmationEmail(email, firstName || '');

    return NextResponse.json(
      { message: 'Confirmation email sent successfully!' },
      { status: 200 }
    );
  } catch (err) {
    console.error('Resend confirmation email error:', err);
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Failed to resend email' },
      { status: 500 }
    );
  }
}
