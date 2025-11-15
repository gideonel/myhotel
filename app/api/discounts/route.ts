import { NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import Discount from '@/models/Discount';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/app/api/auth/authConfig';

export async function GET(request: Request) {
  try {
    await connectDB();

    const url = new URL(request.url);
    const code = (url.searchParams.get('code') || '').trim().toUpperCase();
    const priceParam = url.searchParams.get('price');
    const price = priceParam ? Number(priceParam) : undefined;

    if (code) {
      // validate a single code and optionally compute discount against provided price
      const discount = await Discount.findOne({ code });
      if (!discount || !discount.active) {
        return NextResponse.json({ success: false, valid: false, error: 'Invalid or inactive code' }, { status: 400 });
      }

      const now = new Date();
      if ((discount.startsAt && discount.startsAt > now) || (discount.endsAt && discount.endsAt < now)) {
        return NextResponse.json({ success: false, valid: false, error: 'Code not in active window' }, { status: 400 });
      }

      if (discount.usageLimit && discount.usedCount >= discount.usageLimit) {
        return NextResponse.json({ success: false, valid: false, error: 'Usage limit exceeded' }, { status: 400 });
      }

      let discountAmount = 0;
      if (typeof price === 'number' && !isNaN(price)) {
        if (discount.type === 'percentage') discountAmount = +(price * (discount.value / 100));
        else discountAmount = +discount.value;
        if (discountAmount > price) discountAmount = price;
      }

      return NextResponse.json({ success: true, valid: true, discount: discount.toObject(), discountAmount, finalPrice: typeof price === 'number' ? Math.max(0, price - discountAmount) : undefined });
    }

    // fallback: return all discounts (admin UI uses this)
    const discounts = await Discount.find();
    return NextResponse.json({ success: true, discounts });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: 'Failed to fetch discounts' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const session: any = await getServerSession(authOptions as any);
    if (!session?.user || !['admin', 'staff'].includes(session.user.role)) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const data = await request.json();
    await connectDB();
    const d = await Discount.create(data);
    return NextResponse.json({ success: true, discount: d });
  } catch (err: any) {
    console.error(err);
    return NextResponse.json({ error: err.message || 'Failed to create discount' }, { status: 500 });
  }
}

export async function PUT(request: Request) {
  try {
    const session: any = await getServerSession(authOptions as any);
    if (!session?.user || !['admin', 'staff'].includes(session.user.role)) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const data = await request.json();
    if (!data?.id) return NextResponse.json({ error: 'id required' }, { status: 400 });
    await connectDB();
    const updated = await Discount.findByIdAndUpdate(data.id, data.updates || {}, { new: true });
    if (!updated) return NextResponse.json({ error: 'Not found' }, { status: 404 });
    return NextResponse.json({ success: true, discount: updated });
  } catch (err: any) {
    console.error(err);
    return NextResponse.json({ error: err.message || 'Failed to update discount' }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  try {
    const session: any = await getServerSession(authOptions as any);
    if (!session?.user || !['admin', 'staff'].includes(session.user.role)) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    const data = await request.json();
    if (!data?.id) return NextResponse.json({ error: 'id required' }, { status: 400 });
    await connectDB();
    const deleted = await Discount.findByIdAndDelete(data.id);
    if (!deleted) return NextResponse.json({ error: 'Not found' }, { status: 404 });
    return NextResponse.json({ success: true });
  } catch (err: any) {
    console.error(err);
    return NextResponse.json({ error: err.message || 'Failed to delete discount' }, { status: 500 });
  }
}
