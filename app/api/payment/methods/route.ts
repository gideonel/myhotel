import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/app/api/auth/authConfig';
import connectDB from '@/lib/mongodb';
import Payment from '@/models/payment';
import Reservation from '@/models/Reservation';
import User from '@/models/User';

export async function GET(req: Request) {
  const session: any = await getServerSession(authOptions as any);
  if (!session?.user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  let userId = session.user.id;
  if (!userId && session.user.email) {
    await connectDB();
    const u = await User.findOne({ email: session.user.email });
    if (u) userId = u._id.toString();
  }
  if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  await connectDB();

  // Find payments for reservations that belong to this user
  const payments = await Payment.find()
    .populate({ path: 'reservation', select: 'user', populate: { path: 'user', select: '_id' } })
    .sort({ createdAt: -1 })
    .lean();

  const methods: any[] = [];
  const seen = new Set<string>();
  for (const p of payments) {
    const resv = (p as any).reservation;
    if (!resv || !resv.user) continue;
    const uid = String((resv.user as any)._id || resv.user);
    if (uid !== String(userId)) continue;

    if (p.card && p.card.last4) {
      const key = `${p.card.brand || 'card'}_${p.card.last4}`;
      if (!seen.has(key)) {
        seen.add(key);
        methods.push({
          id: key,
          brand: p.card.brand || 'card',
          last4: p.card.last4,
          expiryMonth: p.card.expiryMonth || '',
          expiryYear: p.card.expiryYear || '',
          addedAt: p.createdAt,
        });
      }
    }
  }

  return NextResponse.json({ methods });
}
