import { NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import User from '@/models/User';

export async function POST(req: Request) {
  try {
    const { email } = await req.json();
    if (!email) return NextResponse.json({ error: 'Email is required' }, { status: 400 });

    await connectDB();

    const user = await User.findOne({ email });
    if (!user) return NextResponse.json({ error: 'User not found' }, { status: 404 });

    // Add a field `isActive` to User schema if you don't have it
    user.role = user.role || 'user'; // optional, adjust your logic
    user['isActive'] = true;
    await user.save();

    return NextResponse.json({ message: 'Account activated successfully!' });
  } catch (err) {
    console.error('Activation error:', err);
    return NextResponse.json({ error: 'Activation failed' }, { status: 500 });
  }
}
