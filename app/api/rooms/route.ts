import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import Room from '@/models/Room';
import { getToken } from 'next-auth/jwt';
import { uploadImage, deleteImage } from '@/lib/cloudinary';

const JWT_SECRET = process.env.NEXTAUTH_SECRET!;

export async function GET(req: NextRequest) {
  try {
    await connectDB();
    const rooms = await Room.find().lean();
    return NextResponse.json({ success: true, rooms });
  } catch (error) {
    console.error('Error fetching rooms:', error);
    return NextResponse.json({ error: 'Failed to fetch rooms' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    // Authenticate via JWT token
    const token = await getToken({ req, secret: JWT_SECRET });
    if (!token || !['admin', 'staff'].includes(token.role as string)) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Support both JSON and multipart/form-data (for creating room + images in one request)
    let formData: FormData | null = null;
    try {
      formData = await req.formData();
    } catch (e) {
      // not multipart, ignore
      formData = null;
    }

    await connectDB();

    if (formData) {
      // Parse fields
      const roomNumber = formData.get('roomNumber') as string | null;
      const type = formData.get('type') as string | null;
      const price = formData.get('price') as string | null;
      const capacity = formData.get('capacity') as string | null;
      const description = formData.get('description') as string | null;
      const status = formData.get('status') as string | null;
      const amenities = formData.getAll('amenities') as string[];

      const roomPayload: any = {
        roomNumber: roomNumber || undefined,
        type: type || undefined,
        price: price ? Number(price) : undefined,
        capacity: capacity ? Number(capacity) : undefined,
        description: description || undefined,
        status: status || 'available',
        amenities: amenities || [],
        images: [],
      };

      const room = await Room.create(roomPayload);

      // Upload images if any
      const files = formData.getAll('image') as any[];
      const uploaded: string[] = [];
      if (files && files.length > 0) {
        for (const f of files) {
          try {
            const url = await uploadImage(f as any, `rooms/${room._id}`);
            uploaded.push(url);
            room.images = room.images || [];
            room.images.push(url);
          } catch (err) {
            console.error('Failed to upload one image during create:', err);
          }
        }
        if (uploaded.length > 0) await room.save();
      }

      return NextResponse.json({ success: true, room, uploaded });
    }

    // Fallback: JSON body
    const data = await req.json();
    const room = await Room.create(data);

    return NextResponse.json({ success: true, room });
  } catch (error) {
    console.error('Error creating room:', error);
    return NextResponse.json({ error: 'Failed to create room' }, { status: 500 });
  }
}
